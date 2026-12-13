package cn.easyapitool.mobile;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.SystemClock;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.BufferedOutputStream;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.security.KeyStore;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.LongConsumer;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import org.json.JSONException;

@CapacitorPlugin(name = "AndroidStorage")
public class AndroidStoragePlugin extends Plugin {

    private static final int MAX_REFERENCE_COUNT = 16;
    private static final long MAX_ASSET_BYTES = 50L * 1024L * 1024L;
    private static final long MAX_AGENT_RESPONSE_BYTES = 16L * 1024L * 1024L;
    private static final long MAX_UPDATE_BYTES = 200L * 1024L * 1024L;
    private static final int BUFFER_BYTES = 64 * 1024;
    private static final String KEYSTORE = "AndroidKeyStore";
    private static final String MASTER_KEY_ALIAS = "easyapitool.master.v1";
    private static final String KEY_PREFS = "easyapitool.secure.keys";
    private static final String SERVICE_PREFS = "easyapitool.secure.service";
    private final ExecutorService ioExecutor = Executors.newSingleThreadExecutor();
    private final ExecutorService apiExecutor = Executors.newFixedThreadPool(2);
    private final ConcurrentHashMap<String, HttpURLConnection> directRequests = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, ConcurrentHashMap<String, JSObject>> directVisualResults = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> cancelledDirectRequests = new ConcurrentHashMap<>();
    private StorageDatabase database;

    @Override
    public void load() {
        database = new StorageDatabase();
        getSecureKeyStore().edit().clear().apply();
    }

    @PluginMethod
    public void pickImages(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/*");
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        startActivityForResult(call, intent, "pickImagesResult");
    }

    @ActivityCallback
    private void pickImagesResult(PluginCall call, ActivityResult activityResult) {
        if (activityResult.getResultCode() != Activity.RESULT_OK || activityResult.getData() == null) {
            call.resolve(new JSObject().put("files", new JSArray()));
            return;
        }
        List<Uri> uris = selectedUris(activityResult.getData());
        JSArray files = new JSArray();
        List<String> warnings = new ArrayList<>();
        for (int index = 0; index < Math.min(MAX_REFERENCE_COUNT, uris.size()); index++) {
            Uri uri = uris.get(index);
            try {
                JSObject metadata = copyPickedImage(uri);
                if (metadata != null) files.put(metadata);
            } catch (IOException exception) {
                warnings.add("第 " + (index + 1) + " 张图片无法读取");
            }
        }
        if (uris.size() > MAX_REFERENCE_COUNT) {
            warnings.add("参考图片最多 16 张");
        }
        JSObject result = new JSObject();
        result.put("files", files);
        result.put("warning", String.join("；", warnings));
        call.resolve(result);
    }

    @PluginMethod
    public void uploadReference(PluginCall call) {
        String path = call.getString("path");
        String endpoint = call.getString("endpoint");
        String bearerToken = call.getString("bearerToken");
        if (path == null || endpoint == null || bearerToken == null) {
            call.reject("上传参数不完整");
            return;
        }
        File source = managedFile(path);
        if (source == null || !source.isFile()) {
            call.reject("参考图不存在");
            return;
        }
        String mimeType = mimeForPath(source.getName());
        ioExecutor.execute(() -> {
            try {
                JSObject response = uploadMultipart(source, mimeType, endpoint, bearerToken);
                call.resolve(response);
            } catch (Exception exception) {
                call.reject("参考图上传失败", exception);
            }
        });
    }

    @PluginMethod
    public void downloadAsset(PluginCall call) {
        String endpoint = call.getString("endpoint");
        String bearerToken = call.getString("bearerToken");
        String resourceId = safeId(call.getString("resourceId"));
        String sessionId = safeId(call.getString("sessionId"));
        String setId = safeId(call.getString("setId"));
        boolean preview = Boolean.TRUE.equals(call.getBoolean("preview", false));
        String mimeType = call.getString("mimeType", preview ? "image/jpeg" : "image/png");
        if (endpoint == null || bearerToken == null || resourceId.isEmpty()) {
            call.reject("下载参数不完整");
            return;
        }
        ioExecutor.execute(() -> {
            try {
                JSObject response = downloadToManagedFile(
                    endpoint,
                    bearerToken,
                    resourceId,
                    sessionId,
                    setId,
                    mimeType,
                    preview
                );
                call.resolve(response);
            } catch (Exception exception) {
                call.reject("图片下载失败", exception);
            }
        });
    }

    @PluginMethod
    public void getAppUpdateInfo(PluginCall call) {
        try {
            android.content.pm.PackageInfo packageInfo = getContext().getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                ? packageInfo.getLongVersionCode()
                : packageInfo.versionCode;
            call.resolve(new JSObject()
                .put("packageName", getContext().getPackageName())
                .put("versionCode", versionCode)
                .put("versionName", packageInfo.versionName == null ? "" : packageInfo.versionName)
                .put("buildTimestampMs", BuildConfig.BUILD_TIMESTAMP_MS));
        } catch (Exception exception) {
            call.reject("无法读取应用版本", exception);
        }
    }

    @PluginMethod
    public void downloadAppUpdate(PluginCall call) {
        String endpoint = call.getString("endpoint", "").trim();
        String expectedSha256 = call.getString("sha256", "").trim().toLowerCase();
        // The JSON bridge decodes ordinary APK sizes as Integer.
        Long declaredSize = call.getLong("sizeBytes");
        long expectedSize = declaredSize != null ? declaredSize : call.getInt("sizeBytes", 0);
        if (!endpoint.startsWith("https://") || !expectedSha256.matches("[a-f0-9]{64}")
            || expectedSize <= 0 || expectedSize > MAX_UPDATE_BYTES) {
            call.reject("更新下载参数无效");
            return;
        }
        ioExecutor.execute(() -> {
            File target = new File(new File(getContext().getCacheDir(), "updates"), "easyapitool-update.apk");
            try {
                if (!target.getParentFile().isDirectory() && !target.getParentFile().mkdirs()) {
                    throw new IOException("无法创建更新目录");
                }
                HttpURLConnection connection = openConnection(endpoint, null, "GET");
                long sizeBytes;
                try {
                    int status = connection.getResponseCode();
                    if (status < 200 || status >= 300) throw new IOException("HTTP " + status);
                    sizeBytes = copyLimited(connection.getInputStream(), target, expectedSize, downloaded ->
                        notifyListeners("appUpdateProgress", new JSObject().put("bytes", downloaded)));
                } finally {
                    connection.disconnect();
                }
                notifyListeners("appUpdateProgress", new JSObject().put("bytes", sizeBytes).put("verifying", true));
                if (sizeBytes != expectedSize || !expectedSha256.equals(sha256File(target))) {
                    target.delete();
                    throw new IOException("更新安装包校验失败");
                }
                call.resolve(new JSObject()
                    .put("ok", true)
                    .put("path", target.getAbsolutePath())
                    .put("sizeBytes", sizeBytes)
                    .put("sha256", expectedSha256));
            } catch (Exception exception) {
                target.delete();
                call.reject("更新下载失败", exception);
            }
        });
    }

    @PluginMethod
    public void installAppUpdate(PluginCall call) {
        String path = call.getString("path", "");
        File source = new File(path);
        if (!isManagedUpdatePath(source) || !source.isFile()) {
            call.reject("更新安装包不存在");
            return;
        }
        try {
            Uri contentUri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                source
            );
            Intent intent = new Intent(Intent.ACTION_VIEW);
            intent.setDataAndType(contentUri, "application/vnd.android.package-archive");
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve(new JSObject().put("ok", true));
        } catch (Exception exception) {
            call.reject("无法打开系统安装器", exception);
        }
    }

    @PluginMethod
    public void listAssets(PluginCall call) {
        call.resolve(new JSObject().put("assets", database.list(safeId(call.getString("sessionId")))));
    }

    @PluginMethod
    public void deleteAsset(PluginCall call) {
        String resourceId = safeId(call.getString("resourceId"));
        for (File path : database.pathsFor(resourceId)) {
            if (path != null && isManagedPath(path)) path.delete();
        }
        database.delete(resourceId);
        call.resolve(new JSObject().put("resourceId", resourceId));
    }

    @PluginMethod
    public void importReferenceDataUrl(PluginCall call) {
        String dataUrl = call.getString("dataUrl", "");
        String name = call.getString("name", "reference.png");
        try {
            int comma = dataUrl.indexOf(',');
            if (!dataUrl.startsWith("data:image/") || comma < 0 || !dataUrl.substring(0, comma).contains(";base64")) {
                throw new IOException("只支持 PNG、JPEG 或 WebP 图片");
            }
            String mimeType = dataUrl.substring(5, dataUrl.indexOf(';'));
            if (suffixForMime(mimeType) == null) throw new IOException("仅支持 PNG、JPEG 或 WebP 图片");
            byte[] bytes = Base64.decode(dataUrl.substring(comma + 1), Base64.DEFAULT);
            if (bytes.length > MAX_ASSET_BYTES) throw new IOException("图片超过 50 MB");
            call.resolve(saveReferenceBytes(bytes, name, mimeType));
        } catch (Exception exception) {
            call.resolve(new JSObject().put("ok", false).put("error", exception.getMessage()));
        }
    }

    @PluginMethod
    public void readAsset(PluginCall call) {
        File source = managedFile(call.getString("path"));
        if (source == null || !source.isFile()) {
            call.reject("图片不存在");
            return;
        }
        try {
            byte[] bytes;
            try (InputStream input = new BufferedInputStream(new FileInputStream(source));
                 java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream()) {
                copy(input, output, MAX_ASSET_BYTES);
                bytes = output.toByteArray();
            }
            if (bytes.length > MAX_ASSET_BYTES) throw new IOException("图片超过 50 MB");
            String mimeType = mimeForPath(source.getName());
            call.resolve(new JSObject()
                .put("ok", true)
                .put("path", source.getAbsolutePath())
                .put("dataUrl", "data:" + mimeType + ";base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)));
        } catch (Exception exception) {
            call.reject("图片读取失败", exception);
        }
    }

    @PluginMethod
    public void savePbrExport(PluginCall call) {
        String data = call.getString("dataUrl", "");
        String name = call.getString("name", "");
        boolean zip = data.startsWith("data:application/zip;base64,UEsDB");
        if ((!zip && !data.startsWith("data:image/png;base64,iVBORw0KGgo"))
                || data.length() > 68 * 1024 * 1024 || !name.matches("[A-Za-z0-9_-]{1,80}\\." + (zip ? "zip" : "png"))) {
            call.reject("导出格式无效或文件过大");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(zip ? "application/zip" : "image/png")
                .putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "savePbrResult");
    }

    @ActivityCallback
    private void savePbrResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri target = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || target == null) {
            call.resolve(new JSObject().put("ok", true).put("cancelled", true));
            return;
        }
        ioExecutor.execute(() -> {
            try {
                String data = call.getString("dataUrl", "");
                try (OutputStream stream = getContext().getContentResolver().openOutputStream(target, "wt")) {
                    if (stream == null) throw new IOException("无法打开目标文件");
                    for (int i = data.indexOf(',') + 1; i < data.length(); i += 65536) {
                        stream.write(Base64.decode(data.substring(i, Math.min(i + 65536, data.length())), Base64.DEFAULT));
                    }
                }
                call.resolve(new JSObject().put("ok", true).put("path", call.getString("name")));
            } catch (Exception error) {
                call.reject("保存失败：" + error.getMessage());
            }
        });
    }

    @PluginMethod
    public void saveAssetToGallery(PluginCall call) {
        File source = managedFile(call.getString("path"));
        if (source == null || !source.isFile()) {
            call.reject("图片不存在");
            return;
        }
        String mimeType = call.getString("mimeType", mimeForPath(source.getName()));
        String displayName = call.getString("name", source.getName());
        ContentResolver resolver = getContext().getContentResolver();
        ContentValues values = new ContentValues();
        values.put(MediaStore.Images.Media.DISPLAY_NAME, displayName);
        values.put(MediaStore.Images.Media.MIME_TYPE, mimeType);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_DCIM + "/API_TOOLS");
            values.put(MediaStore.Images.Media.IS_PENDING, 1);
        }
        Uri target = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
        if (target == null) {
            call.reject("无法创建系统图片文件");
            return;
        }
        try (InputStream input = new BufferedInputStream(new FileInputStream(source));
             OutputStream output = new BufferedOutputStream(resolver.openOutputStream(target))) {
            if (output == null) throw new IOException("无法打开系统图片文件");
            copy(input, output, MAX_ASSET_BYTES);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues ready = new ContentValues();
                ready.put(MediaStore.Images.Media.IS_PENDING, 0);
                resolver.update(target, ready, null, null);
            }
            call.resolve(new JSObject()
                .put("ok", true)
                .put("uri", target.toString())
                .put("name", displayName)
                .put("path", "DCIM/API_TOOLS/" + displayName));
        } catch (Exception exception) {
            resolver.delete(target, null, null);
            call.reject("图片保存失败", exception);
        }
    }

    @PluginMethod
    public void listSecureKeys(PluginCall call) {
        try {
            call.resolve(new JSObject().put("keys", secureKeysMetadata()));
        } catch (Exception exception) {
            call.reject("无法读取安全密钥", exception);
        }
    }

    @PluginMethod
    public void saveSecureKey(PluginCall call) {
        String keyId = safeId(call.getString("keyId"));
        String name = call.getString("name", "API Key").trim();
        String value = call.getString("value");
        if (keyId.isEmpty() || name.isEmpty() || value == null || value.isEmpty()) {
            call.reject("安全密钥参数不完整");
            return;
        }
        try {
            String endpoint = DirectImageApi.endpoint(call.getString("baseUrl", ""));
            if (DirectImageApi.isGateway(endpoint) && !value.startsWith("sk-mirra-")) {
                throw new IOException("Mirra 网关需要分发密钥");
            }
            if (!endpoint.isEmpty() && value.startsWith("sk-proj-") && !DirectImageApi.OPENAI.equals(endpoint)) {
                throw new IOException("OpenAI 项目密钥请绑定官方 API 地址");
            }
            database.upsertKey(keyId, name, encrypt(value), endpoint);
            call.resolve(new JSObject().put("keyId", keyId));
        } catch (Exception exception) {
            call.reject(exception instanceof IOException ? exception.getMessage() : "无法保存安全密钥");
        }
    }

    @PluginMethod
    public void requestDirectApi(PluginCall call) {
        String keyId = safeId(call.getString("keyId"));
        String requestId = safeId(call.getString("requestId"));
        String operation = call.getString("operation", "");
        boolean sdkTransport = Boolean.TRUE.equals(call.getBoolean("sdkTransport", false));
        JSArray paths = call.getArray("paths", new JSArray());
        JSObject body = call.getObject("body", new JSObject());
        if (keyId.isEmpty() || paths.length() > MAX_REFERENCE_COUNT) {
            call.reject("直连接口参数无效");
            return;
        }
        apiExecutor.execute(() -> {
            HttpURLConnection connection = null;
            String secret = "";
            int status = 0;
            try {
                if (sdkTransport && (!"respond".equals(operation) || body.optBoolean("stream", false))) {
                    throw new IOException("SDK 仅支持非流式 Responses 请求");
                }
                JSObject key = database.key(keyId);
                if (key == null) throw new IOException("安全密钥不存在");
                String base = DirectImageApi.endpoint(key.getString("baseUrl", ""));
                if (base.isEmpty() || DirectImageApi.isGateway(base)) throw new IOException("此密钥使用 Mirra 网关");
                secret = decrypt(key.getString("encrypted", ""));
                List<File> references = new ArrayList<>();
                for (int i = 0; i < paths.length(); i++) {
                    File file = managedFile(paths.getString(i));
                    if (file == null || !file.isFile() || file.length() > MAX_ASSET_BYTES) {
                        throw new IOException("参考图无效或过大");
                    }
                    references.add(file);
                }
                String route = switch (operation) {
                    case "models" -> "/models";
                    case "usage" -> "/usage";
                    case "respond" -> "/responses";
                    case "generate" -> references.isEmpty() ? "/images/generations" : "/images/edits";
                    default -> throw new IOException("不支持的直连接口");
                };
                boolean models = "models".equals(operation) || "usage".equals(operation);
                connection = openConnection(base + route, secret, models ? "GET" : "POST");
                String reasoningMode = call.getString("reasoningMode", "");
                if (sdkTransport && reasoningMode.matches("instant|flash|medium|high|extra|max|advanced|polish|continuation")) {
                    connection.setRequestProperty("X-Mirra-Reasoning-Mode", reasoningMode);
                }
                connection.setInstanceFollowRedirects(false);
                if (models) connection.setReadTimeout(20_000);
                if (!requestId.isEmpty() && directRequests.putIfAbsent(requestId, connection) != null) {
                    throw new IOException("同一任务正在生成");
                }
                if (!models) {
                    if (references.isEmpty()) DirectImageApi.writeJson(connection, body);
                    else DirectImageApi.writeEdit(connection, body, references);
                }
                if (sdkTransport) {
                    status = connection.getResponseCode();
                    String payload = readDirectPayload(connection, status, MAX_AGENT_RESPONSE_BYTES);
                    if (status >= 200 && status < 300) rememberVisualResults(keyId, requestId, payload);
                    call.resolve(new JSObject().put("status", status).put("body", DirectImageApi.redactResponsePayload(payload, secret))
                        .put("headers", directResponseHeaders(connection)));
                    return;
                }
                if (!"generate".equals(operation)) {
                    call.resolve(new JSObject(readResponse(connection)));
                    return;
                }
                status = connection.getResponseCode();
                if (status < 200 || status >= 300) {
                    String payload = readDirectPayload(connection, status);
                    JSObject upstream;
                    try { upstream = new JSObject(payload); } catch (JSONException ignored) { upstream = new JSObject(); }
                    org.json.JSONObject error = upstream.optJSONObject("error");
                    String message = DirectImageApi.redact(error == null ? payload : error.optString("message", payload), secret);
                    String code = error == null ? "http_" + status : error.optString("code", "http_" + status);
                    call.resolve(directFailure("image", code, "HTTP " + status + ": " + message, status, connection, secret));
                    return;
                }
                byte[] bytes = DirectImageApi.readImage(connection.getInputStream(), MAX_ASSET_BYTES);
                DirectImageApi.Image image = DirectImageApi.validateImage(bytes, body.getString("output_format", "png"));
                call.resolve(saveDirectImage(image, safeId(call.getString("sessionId")), safeId(call.getString("setId"))));
            } catch (Exception exception) {
                String message = exception.getMessage();
                if (message == null || message.isEmpty()) message = "请检查接口地址和设备网络";
                String certificateCause = DirectImageApi.certificateFailureCause(exception);
                if (!certificateCause.isEmpty() && !message.contains(certificateCause)) message += ": " + certificateCause;
                message = DirectImageApi.redact(message, secret);
                if (sdkTransport || "generate".equals(operation)) {
                    String code = !certificateCause.isEmpty() ? "tls_certificate_invalid"
                        : connection == null ? "invalid_request" : status >= 200 && status < 300 ? "invalid_response" : "network_error";
                    call.resolve(directFailure(sdkTransport ? "agent" : "image", code, message,
                        connection == null ? 400 : status, connection, secret));
                } else {
                    call.reject("API 直连失败：" + message.substring(0, Math.min(message.length(), 400)));
                }
            } finally {
                if (connection != null) {
                    if (!requestId.isEmpty()) directRequests.remove(requestId, connection);
                    connection.disconnect();
                }
            }
        });
    }

    private void rememberVisualResults(String keyId, String requestId, String payload) {
        if (requestId.isEmpty()) return;
        try {
            JSObject response = new JSObject(payload);
            if (!"completed".equals(response.optString("status", "completed"))) return;
            String scope = keyId + ":" + requestId;
            ConcurrentHashMap<String, JSObject> known = directVisualResults.computeIfAbsent(scope, ignored -> new ConcurrentHashMap<>());
            org.json.JSONArray output = response.optJSONArray("output");
            if (output == null) return;
            for (int i = 0; i < output.length(); i++) {
                org.json.JSONObject item = output.optJSONObject(i);
                if (item == null || !"web_search_call".equals(item.optString("type"))) continue;
                org.json.JSONArray results = item.optJSONArray("results");
                if (results == null) continue;
                for (int j = 0; j < results.length() && known.size() < 48; j++) {
                    org.json.JSONObject image = results.optJSONObject(j);
                    if (image == null || !"image_result".equals(image.optString("type"))) continue;
                    String url = image.optString("image_url");
                    String thumbnailUrl = image.optString("thumbnail_url");
                    if (!(url.startsWith("https://") || url.startsWith("http://") && thumbnailUrl.startsWith("https://")) || url.length() > 4096) continue;
                    known.putIfAbsent(url, new JSObject().put("imageUrl", url).put("sourceUrl", image.optString("source_website_url"))
                        .put("thumbnailUrl", image.optString("thumbnail_url")).put("caption", image.optString("caption")).put("title", image.optString("title")));
                }
            }
            if (directVisualResults.size() > 64) {
                for (String old : directVisualResults.keySet()) { if (!old.equals(scope)) { directVisualResults.remove(old); break; } }
            }
        } catch (Exception ignored) { /* Invalid responses never authorize reference downloads. */ }
    }

    @PluginMethod
    public void clearVisualReferences(PluginCall call) {
        directVisualResults.remove(safeId(call.getString("keyId")) + ":" + safeId(call.getString("requestId")));
        call.resolve(new JSObject().put("ok", true));
    }

    @PluginMethod
    public void fetchVisualReference(PluginCall call) {
        String keyId = safeId(call.getString("keyId")), requestId = safeId(call.getString("requestId"));
        String imageUrl = call.getString("imageUrl", "");
        apiExecutor.execute(() -> {
            HttpURLConnection connection = null;
            try {
                if (cancelledDirectRequests.containsKey(requestId)) throw new IOException("生成已停止");
                Map<String, JSObject> known = directVisualResults.get(keyId + ":" + requestId);
                if (database.key(keyId) == null || known == null || !known.containsKey(imageUrl)) throw new IOException("只能读取本轮 OpenAI 图片搜索的真实图片结果");
                String downloadedUrl = Boolean.TRUE.equals(call.getBoolean("useThumbnail", false)) ? known.get(imageUrl).optString("thumbnailUrl") : imageUrl;
                if (downloadedUrl.isEmpty()) throw new IOException("当前官方搜索结果没有可用的缩略图");
                URL target = DirectImageApi.publicReferenceURL(downloadedUrl);
                for (int redirect = 0; ; redirect++) {
                    if (cancelledDirectRequests.containsKey(requestId)) throw new IOException("生成已停止");
                    connection = openConnection(target.toString(), "", "GET");
                    connection.setInstanceFollowRedirects(false); connection.setConnectTimeout(10_000); connection.setReadTimeout(15_000);
                    connection.setRequestProperty("Accept", "image/png,image/jpeg,image/webp,image/gif");
                    if (directRequests.putIfAbsent(requestId, connection) != null) throw new IOException("同一任务正在请求图片");
                    int code = connection.getResponseCode();
                    if (code >= 300 && code < 400 && redirect < 3) {
                        String location = connection.getHeaderField("Location");
                        URL next = new URL(target, location == null ? "" : location);
                        directRequests.remove(requestId, connection); connection.disconnect();
                        target = DirectImageApi.publicReferenceURL(next.toString()); continue;
                    }
                    if (code != 200) throw new IOException("参考图下载返回 HTTP " + code);
                    break;
                }
                java.io.ByteArrayOutputStream source = new java.io.ByteArrayOutputStream();
                try (InputStream input = connection.getInputStream()) { copy(input, source, 12L * 1024 * 1024); }
                directRequests.remove(requestId, connection); connection.disconnect(); connection = null;
                byte[] bytes = source.toByteArray();
                BitmapFactory.Options bounds = new BitmapFactory.Options(); bounds.inJustDecodeBounds = true;
                BitmapFactory.decodeByteArray(bytes, 0, bytes.length, bounds);
                if (bounds.outWidth < 32 || bounds.outHeight < 32 || (long)bounds.outWidth * bounds.outHeight > 9_000_000
                    || !java.util.Arrays.asList("image/png", "image/jpeg", "image/webp", "image/gif").contains(bounds.outMimeType)) throw new IOException("参考图片的类型或像素尺寸无效");
                BitmapFactory.Options decode = new BitmapFactory.Options();
                decode.inSampleSize = Math.max(1, Math.max(bounds.outWidth, bounds.outHeight) / 1536);
                Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length, decode);
                if (bitmap == null) throw new IOException("参考图片解码失败");
                Bitmap thumbnail = null;
                try {
                    java.io.ByteArrayOutputStream full = new java.io.ByteArrayOutputStream(); bitmap.compress(Bitmap.CompressFormat.PNG, 100, full);
                    JSObject result = saveDirectImage(new DirectImageApi.Image(full.toByteArray(), "image/png", bitmap.getWidth(), bitmap.getHeight()), safeId(call.getString("sessionId")), safeId(call.getString("setId")));
                    int longSide = Math.max(bitmap.getWidth(), bitmap.getHeight());
                    thumbnail = Bitmap.createScaledBitmap(bitmap, Math.max(1, bitmap.getWidth() * Math.min(384, longSide) / longSide), Math.max(1, bitmap.getHeight() * Math.min(384, longSide) / longSide), true);
                    java.io.ByteArrayOutputStream preview = new java.io.ByteArrayOutputStream(); thumbnail.compress(Bitmap.CompressFormat.JPEG, 65, preview);
                    if (preview.size() > 96 * 1024) throw new IOException("参考图片预览过大");
                    byte[] hash = MessageDigest.getInstance("SHA-256").digest(imageUrl.getBytes(StandardCharsets.UTF_8));
                    StringBuilder id = new StringBuilder("webref-");for (int i = 0; i < 6; i++) id.append(String.format(java.util.Locale.ROOT, "%02x", hash[i] & 255));
                    JSObject candidate = known.get(imageUrl);
                    result.put("id", id.toString()).put("imageUrl", imageUrl).put("actualDownloadedUrl", downloadedUrl).put("sourceUrl", candidate.optString("sourceUrl")).put("thumbnailUrl", candidate.optString("thumbnailUrl"))
                        .put("caption", candidate.optString("caption")).put("title", candidate.optString("title")).put("provider", "OpenAI")
                        .put("previewDataUrl", "data:image/jpeg;base64," + Base64.encodeToString(preview.toByteArray(), Base64.NO_WRAP));
                    call.resolve(result);
                } finally { if (thumbnail != null && thumbnail != bitmap) thumbnail.recycle(); bitmap.recycle(); }
            } catch (Exception error) {
                if (connection != null) { directRequests.remove(requestId, connection); connection.disconnect(); connection = null; }
                call.resolve(new JSObject().put("ok", false).put("error", DirectImageApi.redact(error.getMessage(), "")));
            }
            finally { if (connection != null) { directRequests.remove(requestId, connection); connection.disconnect(); } }
        });
    }

    // One HTTP exchange only. The JS runner owns the shared, cancellable three-attempt budget.
    private JSObject directResponseHeaders(HttpURLConnection connection) {
        JSObject headers = new JSObject();
        if (connection != null) {
            for (String name : new String[] { "retry-after", "x-request-id" }) {
                String value = connection.getHeaderField(name);
                if (value != null) headers.put(name, DirectImageApi.redact(value, ""));
            }
        }
        return headers;
    }

    private JSObject directFailure(String stage, String code, String message, int status,
                                   HttpURLConnection connection, String secret) {
        String cause = DirectImageApi.redact(message, secret);
        cause = cause.substring(0, Math.min(cause.length(), 1200));
        JSObject headers = directResponseHeaders(connection);
        return new JSObject().put("ok", false).put("error", cause).put("headers", headers)
            .put("errorDetails", new JSObject().put("stage", stage).put("code", DirectImageApi.redact(code, secret))
                .put("status", status).put("cause", cause).put("lastCause", cause)
                .put("diagnosticId", headers.optString("x-request-id", "")));
    }

    private String readDirectPayload(HttpURLConnection connection, int status) throws IOException {
        return readDirectPayload(connection, status, 2L * 1024L * 1024L);
    }

    private String readDirectPayload(HttpURLConnection connection, int status, long limit) throws IOException {
        InputStream stream = status >= 200 && status < 300 ? connection.getInputStream() : connection.getErrorStream();
        if (stream == null) return "";
        try (InputStream input = stream; java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream()) {
            copy(input, output, limit);
            return output.toString(StandardCharsets.UTF_8.name());
        }
    }

    @PluginMethod
    public void cancelDirectApi(PluginCall call) {
        String requestId = safeId(call.getString("requestId"));
        cancelledDirectRequests.put(requestId, SystemClock.elapsedRealtime());
        if (cancelledDirectRequests.size() > 128) cancelledDirectRequests.entrySet().removeIf(entry -> SystemClock.elapsedRealtime() - entry.getValue() > 60_000);
        HttpURLConnection connection = directRequests.get(requestId);
        if (connection != null) connection.disconnect();
        call.resolve(new JSObject().put("ok", true));
    }

    private JSObject saveDirectImage(DirectImageApi.Image image, String sessionId, String setId) throws IOException {
        String resourceId = UUID.randomUUID().toString();
        File directory = new File(getContext().getFilesDir(), "easyapitool/assets");
        if (!directory.isDirectory() && !directory.mkdirs() && !directory.isDirectory()) {
            throw new IOException("无法创建图片目录");
        }
        File target = new File(directory, resourceId + suffixForMime(image.mime()));
        long size = copyLimited(new ByteArrayInputStream(image.bytes()), target, MAX_ASSET_BYTES);
        database.upsert(resourceId, assetValues(resourceId, target, false, sessionId, setId, image.mime(), size));
        return new JSObject().put("resourceId", resourceId).put("path", target.getAbsolutePath())
            .put("mimeType", image.mime()).put("sizeBytes", size).put("width", image.width()).put("height", image.height());
    }

    @PluginMethod
    public void savePixelGrid(PluginCall call) {
        String resourceId = safeId(call.getString("resourceId"));
        String setId = safeId(call.getString("setId", resourceId));
        String format = call.getString("format", "png");
        String mime = "image/" + format;
        String dataUrl = call.getString("dataUrl", "");
        String nativeDataUrl = call.getString("nativeDataUrl", "");
        String nativeFormat = "gif".equals(format) ? "gif" : "png";
        String prefix = "data:image/" + nativeFormat + ";base64,";
        long maxPayload = ((MAX_ASSET_BYTES + 2) / 3) * 4;
        if (resourceId.isEmpty() || !java.util.Arrays.asList("png", "jpeg", "webp", "gif").contains(format)
            || !dataUrl.startsWith(prefix) || dataUrl.length() - prefix.length() > maxPayload
            || (!nativeDataUrl.isEmpty() && (!nativeDataUrl.startsWith(prefix) || nativeDataUrl.length() - prefix.length() > maxPayload))) {
            call.reject("像素画保存参数无效");
            return;
        }
        ioExecutor.execute(() -> {
            List<File> staged = new ArrayList<>();
            try {
                File[] old = database.pathsFor(resourceId);
                File source = old.length == 0 ? null : old[3] != null ? old[3] : old[0];
                if (source == null || !isManagedPath(source) || !source.isFile()) {
                    throw new IOException("像素画源文件不存在");
                }
                File directory = new File(getContext().getFilesDir(), "easyapitool/assets/" + (setId.isEmpty() ? resourceId : setId) + "/Output");
                if (!isManagedPath(directory) || !directory.isDirectory() && !directory.mkdirs() && !directory.isDirectory()) {
                    throw new IOException("无法创建像素画输出目录");
                }
                byte[] bytes = Base64.decode(dataUrl.substring(prefix.length()), Base64.DEFAULT);
                DirectImageApi.Image image = DirectImageApi.validateImage(bytes, nativeFormat);
                if ("jpeg".equals(format) || "webp".equals(format)) {
                    Bitmap bitmap = BitmapFactory.decodeByteArray(bytes, 0, bytes.length);
                    if (bitmap == null) throw new IOException("恢复后的像素画无法解码");
                    try {
                        java.io.ByteArrayOutputStream encoded = new java.io.ByteArrayOutputStream();
                        Bitmap.CompressFormat encoder = "jpeg".equals(format) ? Bitmap.CompressFormat.JPEG
                            : Build.VERSION.SDK_INT >= Build.VERSION_CODES.R ? Bitmap.CompressFormat.WEBP_LOSSY
                            : Bitmap.CompressFormat.WEBP;
                        if (!bitmap.compress(encoder, 75, encoded)) throw new IOException("像素画编码失败");
                        bytes = encoded.toByteArray();
                    } finally {
                        bitmap.recycle();
                    }
                } else if (!mime.equals(image.mime())) {
                    throw new IOException("恢复后的像素画格式无效");
                }
                File target = File.createTempFile(resourceId + "-standard-", suffixForMime(mime), directory);
                staged.add(target);
                long size = copyLimited(new ByteArrayInputStream(bytes), target, MAX_ASSET_BYTES);
                File nativePath = null;
                JSObject nativeResult = null;
                if (!nativeDataUrl.isEmpty()) {
                    byte[] nativeBytes = Base64.decode(nativeDataUrl.substring(prefix.length()), Base64.DEFAULT);
                    DirectImageApi.Image nativeImage = DirectImageApi.validateImage(nativeBytes, nativeFormat);
                    int scale = image.width() / nativeImage.width();
                    if (!nativeImage.mime().equals("image/" + nativeFormat) || scale < 2
                        || image.width() != nativeImage.width() * scale || image.height() != nativeImage.height() * scale) {
                        throw new IOException("像素画的两个尺寸不匹配");
                    }
                    nativePath = File.createTempFile(resourceId + "-native-", suffixForMime(nativeImage.mime()), directory);
                    staged.add(nativePath);
                    long nativeSize = copyLimited(new ByteArrayInputStream(nativeBytes), nativePath, MAX_ASSET_BYTES);
                    nativeResult = new JSObject().put("path", nativePath.getAbsolutePath())
                        .put("width", nativeImage.width()).put("height", nativeImage.height())
                        .put("format", nativeFormat).put("sizeBytes", nativeSize);
                }
                File sourcePath = File.createTempFile(resourceId + "-source-", suffixForMime(mimeForPath(source.getName())), directory);
                staged.add(sourcePath);
                copyLimited(new FileInputStream(source), sourcePath, MAX_ASSET_BYTES);
                if (!database.replacePixelGrid(resourceId, target, nativePath, sourcePath, mime, size)) {
                    throw new IOException("待更新的作品不存在");
                }
                staged.clear();
                for (File previous : old) {
                    if (previous != null && isManagedPath(previous)) previous.delete();
                }
                JSObject result = new JSObject().put("resourceId", resourceId).put("path", target.getAbsolutePath())
                    .put("mimeType", mime).put("sizeBytes", size).put("width", image.width()).put("height", image.height());
                if (nativeResult != null) result.put("pixelNative", nativeResult);
                call.resolve(result);
            } catch (Exception exception) {
                for (File path : staged) path.delete();
                call.reject("像素画保存失败：" + exception.getMessage(), exception);
            }
        });
    }

    @PluginMethod
    public void readSecureKey(PluginCall call) {
        String keyId = safeId(call.getString("keyId"));
        if (keyId.isEmpty()) {
            call.reject("安全密钥编号无效");
            return;
        }
        try {
            JSObject storedKey = database.key(keyId);
            if (storedKey == null) throw new IOException("安全密钥不存在");
            JSObject result = new JSObject();
            result.put("keyId", keyId);
            result.put("name", storedKey.getString("name", "API Key"));
            result.put("value", decrypt(storedKey.getString("encrypted", "")));
            call.resolve(result);
        } catch (Exception exception) {
            call.reject("无法读取安全密钥", exception);
        }
    }

    @PluginMethod
    public void deleteSecureKey(PluginCall call) {
        String keyId = safeId(call.getString("keyId"));
        if (keyId.isEmpty()) {
            call.reject("安全密钥编号无效");
            return;
        }
        database.deleteKey(keyId);
        call.resolve(new JSObject().put("keyId", keyId));
    }

    @PluginMethod
    public void saveServiceConfig(PluginCall call) {
        String serviceUrl = call.getString("serviceUrl", "").trim().replaceAll("/+$", "");
        String bearerToken = call.getString("bearerToken", "").trim();
        if (!serviceUrl.startsWith("https://")) {
            call.reject("服务地址必须使用 HTTPS");
            return;
        }
        if (bearerToken.isEmpty()) {
            call.reject("设备访问令牌不能为空");
            return;
        }
        try {
            getServiceStore().edit()
                .putString("serviceUrl", serviceUrl)
                .putString("bearerToken", encrypt(bearerToken))
                .apply();
            call.resolve(new JSObject().put("ok", true));
        } catch (Exception exception) {
            call.reject("无法保存设备连接配置", exception);
        }
    }

    @PluginMethod
    public void getOrCreateDeviceId(PluginCall call) {
        String deviceId = getServiceStore().getString("deviceId", "");
        if (deviceId.isEmpty()) {
            deviceId = UUID.randomUUID().toString();
            getServiceStore().edit().putString("deviceId", deviceId).apply();
        }
        call.resolve(new JSObject().put("deviceId", deviceId));
    }

    @PluginMethod
    public void readServiceConfig(PluginCall call) {
        try {
            String serviceUrl = getServiceStore().getString("serviceUrl", "");
            String encryptedToken = getServiceStore().getString("bearerToken", "");
            if (serviceUrl.isEmpty() || encryptedToken.isEmpty()) {
                throw new IOException("设备尚未完成服务配对");
            }
            call.resolve(new JSObject()
                .put("serviceUrl", serviceUrl)
                .put("bearerToken", decrypt(encryptedToken)));
        } catch (Exception exception) {
            call.reject("无法读取设备连接配置", exception);
        }
    }

    @PluginMethod
    public void clearServiceConfig(PluginCall call) {
        String deviceId = getServiceStore().getString("deviceId", "");
        getServiceStore().edit().clear().putString("deviceId", deviceId).apply();
        call.resolve(new JSObject().put("ok", true));
    }

    @Override
    protected void handleOnDestroy() {
        ioExecutor.shutdownNow();
        if (database != null) database.close();
        super.handleOnDestroy();
    }

    private List<Uri> selectedUris(Intent intent) {
        List<Uri> uris = new ArrayList<>();
        ClipData clipData = intent.getClipData();
        if (clipData != null) {
            for (int index = 0; index < clipData.getItemCount(); index++) {
                uris.add(clipData.getItemAt(index).getUri());
            }
        } else if (intent.getData() != null) {
            uris.add(intent.getData());
        }
        return uris;
    }

    private android.content.SharedPreferences getSecureKeyStore() {
        return getContext().getSharedPreferences(KEY_PREFS, android.content.Context.MODE_PRIVATE);
    }

    private android.content.SharedPreferences getServiceStore() {
        return getContext().getSharedPreferences(SERVICE_PREFS, android.content.Context.MODE_PRIVATE);
    }

    private JSArray secureKeysMetadata() {
        JSArray keys = database.listKeys();
        for (int index = 0; index < keys.length(); index++) {
            if (!(keys.optJSONObject(index) instanceof JSObject item)) continue;
            try {
                JSObject stored = database.key(item.getString("id", ""));
                item.put("distributed", stored != null && decrypt(stored.getString("encrypted", "")).startsWith("sk-mirra-"));
            } catch (Exception unavailable) { item.put("distributed", false); }
        }
        return keys;
    }

    private SecretKey getMasterKey() throws Exception {
        KeyStore keyStore = KeyStore.getInstance(KEYSTORE);
        keyStore.load(null);
        if (keyStore.containsAlias(MASTER_KEY_ALIAS)) {
            return ((KeyStore.SecretKeyEntry) keyStore.getEntry(MASTER_KEY_ALIAS, null)).getSecretKey();
        }
        KeyGenerator generator = KeyGenerator.getInstance("AES", KEYSTORE);
        generator.init(new KeyGenParameterSpec.Builder(
            MASTER_KEY_ALIAS,
            KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT
        )
            .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
            .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
            .setKeySize(256)
            .build());
        return generator.generateKey();
    }

    private String encrypt(String value) throws Exception {
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.ENCRYPT_MODE, getMasterKey());
        byte[] iv = cipher.getIV();
        byte[] encrypted = cipher.doFinal(value.getBytes(StandardCharsets.UTF_8));
        return Base64.encodeToString(iv, Base64.NO_WRAP) + "." + Base64.encodeToString(encrypted, Base64.NO_WRAP);
    }

    private String decrypt(String encoded) throws Exception {
        String[] parts = encoded.split("\\.", 2);
        if (parts.length != 2) throw new IOException("安全密钥密文无效");
        byte[] iv = Base64.decode(parts[0], Base64.DEFAULT);
        byte[] encrypted = Base64.decode(parts[1], Base64.DEFAULT);
        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        cipher.init(Cipher.DECRYPT_MODE, getMasterKey(), new GCMParameterSpec(128, iv));
        return new String(cipher.doFinal(encrypted), StandardCharsets.UTF_8);
    }

    private JSObject copyPickedImage(Uri uri) throws IOException {
        ContentResolver resolver = getContext().getContentResolver();
        String mimeType = resolver.getType(uri);
        String suffix = suffixForMime(mimeType);
        if (suffix == null) return null;
        String displayName = displayName(uri, "reference" + suffix);
        File directory = new File(getContext().getFilesDir(), "easyapitool/references");
        if (!directory.isDirectory() && !directory.mkdirs()) {
            throw new IOException("无法创建参考图目录");
        }
        String resourceId = "local-ref-" + UUID.randomUUID().toString().replace("-", "");
        File destination = new File(directory, resourceId + suffix);
        long sizeBytes = copyLimited(resolver.openInputStream(uri), destination, MAX_ASSET_BYTES);
        return saveReferenceMetadata(destination, displayName, mimeType, sizeBytes);
    }

    private JSObject saveReferenceBytes(byte[] bytes, String name, String mimeType) throws IOException {
        String suffix = suffixForMime(mimeType);
        if (suffix == null) throw new IOException("不支持的图片格式");
        File directory = new File(getContext().getFilesDir(), "easyapitool/references");
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("无法创建参考图目录");
        String resourceId = "local-ref-" + UUID.randomUUID().toString().replace("-", "");
        File destination = new File(directory, resourceId + suffix);
        long sizeBytes = copyLimited(new ByteArrayInputStream(bytes), destination, MAX_ASSET_BYTES);
        return saveReferenceMetadata(destination, name, mimeType, sizeBytes);
    }

    private JSObject saveReferenceMetadata(File destination, String displayName, String mimeType, long sizeBytes) {
        String resourceId = destination.getName().substring(0, destination.getName().lastIndexOf('.'));
        ContentValues values = assetValues(
            resourceId,
            destination,
            false,
            "",
            "",
            mimeType,
            sizeBytes
        );
        database.upsert(resourceId, values);
        JSObject result = new JSObject();
        result.put("ok", true);
        result.put("resourceId", resourceId);
        result.put("path", destination.getAbsolutePath());
        result.put("uri", Uri.fromFile(destination).toString());
        result.put("name", displayName);
        result.put("sizeBytes", sizeBytes);
        result.put("mimeType", mimeType);
        return result;
    }

    private JSObject uploadMultipart(
        File source,
        String mimeType,
        String endpoint,
        String bearerToken
    ) throws IOException {
        String boundary = "----EasyApiTool" + UUID.randomUUID().toString().replace("-", "");
        HttpURLConnection connection = openConnection(endpoint, bearerToken, "POST");
        connection.setDoOutput(true);
        connection.setChunkedStreamingMode(BUFFER_BYTES);
        connection.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + boundary);
        try (OutputStream raw = new BufferedOutputStream(connection.getOutputStream())) {
            writeText(raw, "--" + boundary + "\r\n");
            writeText(
                raw,
                "Content-Disposition: form-data; name=\"file\"; filename=\"" + source.getName() + "\"\r\n"
            );
            writeText(raw, "Content-Type: " + mimeType + "\r\n\r\n");
            try (InputStream input = new BufferedInputStream(new FileInputStream(source))) {
                copy(input, raw, Long.MAX_VALUE);
            }
            writeText(raw, "\r\n--" + boundary + "--\r\n");
        }
        String response = readResponse(connection);
        connection.disconnect();
        try {
            return new JSObject(response);
        } catch (JSONException exception) {
            throw new IOException("服务端返回无效 JSON", exception);
        }
    }

    private JSObject downloadToManagedFile(
        String endpoint,
        String bearerToken,
        String resourceId,
        String sessionId,
        String setId,
        String mimeType,
        boolean preview
    ) throws IOException {
        String suffix = suffixForMime(mimeType);
        if (suffix == null) suffix = preview ? ".jpg" : ".png";
        File directory = new File(getContext().getFilesDir(), "easyapitool/assets");
        if (!directory.isDirectory() && !directory.mkdirs()) {
            throw new IOException("无法创建图片目录");
        }
        File target = new File(directory, resourceId + (preview ? "-preview" : "") + suffix);
        HttpURLConnection connection = openConnection(endpoint, bearerToken, "GET");
        int status = connection.getResponseCode();
        if (status < 200 || status >= 300) {
            connection.disconnect();
            throw new IOException("HTTP " + status);
        }
        long sizeBytes = copyLimited(connection.getInputStream(), target, MAX_ASSET_BYTES);
        connection.disconnect();
        database.upsert(
            resourceId,
            assetValues(resourceId, target, preview, sessionId, setId, mimeType, sizeBytes)
        );
        JSObject result = new JSObject();
        result.put("resourceId", resourceId);
        result.put("path", target.getAbsolutePath());
        result.put("uri", Uri.fromFile(target).toString());
        result.put("sizeBytes", sizeBytes);
        result.put("mimeType", mimeType);
        result.put("preview", preview);
        return result;
    }

    private HttpURLConnection openConnection(
        String endpoint,
        String bearerToken,
        String method
    ) throws IOException {
        URL url = new URL(endpoint);
        String protocol = url.getProtocol();
        if (!"https".equals(protocol) && !"http".equals(protocol)) {
            throw new IOException("仅允许 HTTP 或 HTTPS 服务地址");
        }
        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setRequestMethod(method);
        connection.setConnectTimeout(15_000);
        connection.setReadTimeout(15 * 60_000);
        if (bearerToken != null && !bearerToken.isEmpty()) {
            connection.setRequestProperty("Authorization", "Bearer " + bearerToken);
        }
        connection.setRequestProperty("Accept", "application/json, image/*");
        return connection;
    }

    private String readResponse(HttpURLConnection connection) throws IOException {
        int status = connection.getResponseCode();
        InputStream stream = status >= 200 && status < 300
            ? connection.getInputStream()
            : connection.getErrorStream();
        if (stream == null) throw new IOException("HTTP " + status);
        byte[] bytes;
        try (InputStream input = stream; java.io.ByteArrayOutputStream output = new java.io.ByteArrayOutputStream()) {
            copy(input, output, 2 * 1024 * 1024);
            bytes = output.toByteArray();
        }
        String body = new String(bytes, StandardCharsets.UTF_8);
        if (status < 200 || status >= 300) throw new IOException("HTTP " + status + ": " + body);
        return body;
    }

    private long copyLimited(InputStream input, File destination, long maximum) throws IOException {
        return copyLimited(input, destination, maximum, null);
    }

    private long copyLimited(InputStream input, File destination, long maximum, LongConsumer progress) throws IOException {
        if (input == null) throw new IOException("无法读取文件");
        try (InputStream source = new BufferedInputStream(input); OutputStream output = new BufferedOutputStream(new FileOutputStream(destination))) {
            return copy(source, output, maximum, progress);
        } catch (IOException exception) {
            destination.delete();
            throw exception;
        }
    }

    private long copy(InputStream input, OutputStream output, long maximum) throws IOException {
        return copy(input, output, maximum, null);
    }

    private long copy(InputStream input, OutputStream output, long maximum, LongConsumer progress) throws IOException {
        byte[] buffer = new byte[BUFFER_BYTES];
        long total = 0;
        long nextProgress = 0;
        int read;
        while ((read = input.read(buffer)) != -1) {
            total += read;
            if (total > maximum) throw new IOException("文件超过大小限制");
            output.write(buffer, 0, read);
            if (progress != null) {
                long now = SystemClock.elapsedRealtime();
                if (now >= nextProgress) {
                    progress.accept(total);
                    nextProgress = now + 120;
                }
            }
        }
        output.flush();
        return total;
    }

    private String sha256File(File source) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new BufferedInputStream(new FileInputStream(source))) {
            byte[] buffer = new byte[BUFFER_BYTES];
            int read;
            while ((read = input.read(buffer)) != -1) digest.update(buffer, 0, read);
        }
        StringBuilder result = new StringBuilder(64);
        for (byte value : digest.digest()) result.append(String.format("%02x", value));
        return result.toString();
    }

    private void writeText(OutputStream output, String value) throws IOException {
        output.write(value.getBytes(StandardCharsets.UTF_8));
    }

    private ContentValues assetValues(
        String resourceId,
        File path,
        boolean preview,
        String sessionId,
        String setId,
        String mimeType,
        long sizeBytes
    ) {
        ContentValues values = new ContentValues();
        values.put("resource_id", resourceId);
        values.put(preview ? "preview_path" : "local_path", path.getAbsolutePath());
        values.put("session_id", sessionId);
        values.put("set_id", setId);
        values.put("mime_type", mimeType);
        values.put("size_bytes", sizeBytes);
        values.put("created_at", System.currentTimeMillis());
        return values;
    }

    private File managedFile(String path) {
        if (path == null) return null;
        File file = new File(path);
        return isManagedPath(file) ? file : null;
    }

    private boolean isManagedPath(File path) {
        try {
            File root = new File(getContext().getFilesDir(), "easyapitool").getCanonicalFile();
            File candidate = path.getCanonicalFile();
            return candidate.toPath().startsWith(root.toPath());
        } catch (IOException exception) {
            return false;
        }
    }

    private boolean isManagedUpdatePath(File path) {
        try {
            File root = new File(getContext().getCacheDir(), "updates").getCanonicalFile();
            File candidate = path.getCanonicalFile();
            return candidate.toPath().startsWith(root.toPath());
        } catch (IOException exception) {
            return false;
        }
    }

    private String displayName(Uri uri, String fallback) {
        try (Cursor cursor = getContext().getContentResolver().query(
            uri,
            new String[] { OpenableColumns.DISPLAY_NAME },
            null,
            null,
            null
        )) {
            if (cursor != null && cursor.moveToFirst()) {
                String value = cursor.getString(0);
                if (value != null && !value.isEmpty()) return value;
            }
        }
        return fallback;
    }

    private static String safeId(String value) {
        if (value == null) return "";
        String clean = value.replaceAll("[^A-Za-z0-9_-]", "");
        return clean.substring(0, Math.min(96, clean.length()));
    }

    private static String suffixForMime(String mimeType) {
        if ("image/png".equals(mimeType)) return ".png";
        if ("image/jpeg".equals(mimeType)) return ".jpg";
        if ("image/webp".equals(mimeType)) return ".webp";
        if ("image/svg+xml".equals(mimeType)) return ".svg";
        if ("image/gif".equals(mimeType)) return ".gif";
        return null;
    }

    private static String mimeForPath(String name) {
        String lower = name.toLowerCase();
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".gif")) return "image/gif";
        return "image/png";
    }

    private class StorageDatabase extends SQLiteOpenHelper {

        StorageDatabase() {
            super(getContext(), "easyapitool-index.db", null, 4);
        }

        @Override
        public void onCreate(SQLiteDatabase db) {
            db.execSQL(
                "CREATE TABLE assets (" +
                "resource_id TEXT PRIMARY KEY," +
                "local_path TEXT NOT NULL DEFAULT ''," +
                "preview_path TEXT NOT NULL DEFAULT ''," +
                "pixel_native_path TEXT NOT NULL DEFAULT ''," +
                "pixel_source_path TEXT NOT NULL DEFAULT ''," +
                "session_id TEXT NOT NULL DEFAULT ''," +
                "set_id TEXT NOT NULL DEFAULT ''," +
                "mime_type TEXT NOT NULL," +
                "size_bytes INTEGER NOT NULL," +
                "created_at INTEGER NOT NULL)"
            );
            db.execSQL("CREATE INDEX idx_assets_session ON assets(session_id, created_at)");
            createKeyTable(db);
        }

        @Override
        public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
            if (oldVersion < 2) createKeyTable(db);
            else if (oldVersion < 3) db.execSQL("ALTER TABLE api_keys ADD COLUMN base_url TEXT NOT NULL DEFAULT ''");
            if (oldVersion < 4) {
                db.execSQL("ALTER TABLE assets ADD COLUMN pixel_native_path TEXT NOT NULL DEFAULT ''");
                db.execSQL("ALTER TABLE assets ADD COLUMN pixel_source_path TEXT NOT NULL DEFAULT ''");
            }
        }

        private void createKeyTable(SQLiteDatabase db) {
            db.execSQL(
                "CREATE TABLE IF NOT EXISTS api_keys (" +
                "key_id TEXT PRIMARY KEY," +
                "name TEXT NOT NULL," +
                "secret_encrypted TEXT NOT NULL," +
                "base_url TEXT NOT NULL DEFAULT ''," +
                "created_at INTEGER NOT NULL)"
            );
        }

        void upsertKey(String keyId, String name, String encrypted, String endpoint) {
            ContentValues values = new ContentValues();
            values.put("key_id", keyId);
            values.put("name", name);
            values.put("secret_encrypted", encrypted);
            values.put("base_url", endpoint);
            values.put("created_at", System.currentTimeMillis());
            getWritableDatabase().insertWithOnConflict(
                "api_keys", null, values, SQLiteDatabase.CONFLICT_REPLACE
            );
        }

        JSObject key(String keyId) {
            try (Cursor cursor = getReadableDatabase().query(
                "api_keys",
                new String[] { "name", "secret_encrypted", "base_url" },
                "key_id=?",
                new String[] { keyId },
                null,
                null,
                null,
                "1"
            )) {
                if (!cursor.moveToFirst()) return null;
                return new JSObject()
                    .put("name", cursor.getString(0))
                    .put("encrypted", cursor.getString(1))
                    .put("baseUrl", cursor.getString(2));
            }
        }

        JSArray listKeys() {
            JSArray keys = new JSArray();
            try (Cursor cursor = getReadableDatabase().query(
                "api_keys",
                new String[] { "key_id", "name", "base_url" },
                null,
                null,
                null,
                null,
                "created_at ASC"
            )) {
                while (cursor.moveToNext()) {
                    keys.put(new JSObject()
                        .put("id", cursor.getString(0))
                        .put("name", cursor.getString(1))
                        .put("baseUrl", cursor.getString(2)));
                }
            }
            return keys;
        }

        void deleteKey(String keyId) {
            getWritableDatabase().delete("api_keys", "key_id=?", new String[] { keyId });
        }

        void upsert(String resourceId, ContentValues values) {
            SQLiteDatabase db = getWritableDatabase();
            db.insertWithOnConflict("assets", null, values, SQLiteDatabase.CONFLICT_IGNORE);
            db.update("assets", values, "resource_id=?", new String[] { resourceId });
        }

        boolean replacePixelGrid(String resourceId, File path, File nativePath, File sourcePath, String mime, long size) {
            ContentValues values = new ContentValues();
            values.put("local_path", path.getAbsolutePath());
            values.put("preview_path", path.getAbsolutePath());
            values.put("pixel_native_path", nativePath == null ? "" : nativePath.getAbsolutePath());
            values.put("pixel_source_path", sourcePath.getAbsolutePath());
            values.put("mime_type", mime);
            values.put("size_bytes", size);
            return getWritableDatabase().update("assets", values, "resource_id=?", new String[] { resourceId }) == 1;
        }

        File[] pathsFor(String resourceId) {
            try (Cursor cursor = getReadableDatabase().query(
                "assets",
                new String[] { "local_path", "preview_path", "pixel_native_path", "pixel_source_path" },
                "resource_id=?",
                new String[] { resourceId },
                null,
                null,
                null,
                "1"
            )) {
                if (!cursor.moveToFirst()) return new File[0];
                File[] paths = new File[4];
                for (int index = 0; index < paths.length; index++) {
                    String path = cursor.getString(index);
                    if (!path.isEmpty()) paths[index] = new File(path);
                }
                return paths;
            }
        }

        JSArray list(String sessionId) {
            JSArray assets = new JSArray();
            String selection = sessionId.isEmpty() ? null : "session_id=?";
            String[] arguments = sessionId.isEmpty() ? null : new String[] { sessionId };
            try (Cursor cursor = getReadableDatabase().query(
                "assets",
                new String[] {
                    "resource_id", "local_path", "preview_path", "session_id", "set_id",
                    "mime_type", "size_bytes", "created_at", "pixel_native_path"
                },
                selection,
                arguments,
                null,
                null,
                "created_at DESC"
            )) {
                while (cursor.moveToNext()) {
                    JSObject asset = new JSObject();
                    asset.put("resourceId", cursor.getString(0));
                    asset.put("path", cursor.getString(1));
                    asset.put("exists", new File(cursor.getString(1)).isFile());
                    asset.put("previewPath", cursor.getString(2));
                    asset.put("sessionId", cursor.getString(3));
                    asset.put("setId", cursor.getString(4));
                    asset.put("mimeType", cursor.getString(5));
                    asset.put("sizeBytes", cursor.getLong(6));
                    asset.put("createdAt", cursor.getLong(7));
                    String nativePath = cursor.getString(8);
                    if (!nativePath.isEmpty() && new File(nativePath).isFile()) asset.put("pixelNativePath", nativePath);
                    assets.put(asset);
                }
            }
            return assets;
        }

        void delete(String resourceId) {
            getWritableDatabase().delete("assets", "resource_id=?", new String[] { resourceId });
        }
    }
}
