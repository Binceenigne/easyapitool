"""Translate small, explicit tool requests into normal Mirra generation calls."""

from __future__ import annotations

import copy
import re
import uuid
from pathlib import Path
from urllib.parse import urlsplit

from PIL import Image

from mirra_agents.retry import safe_text

from ..common import (
    is_mirra_api_url,
    normalize_api_base_url,
    resolve_image_reasoning_config,
)
from ..image_editor import (
    IMAGE_MODEL_IDS,
    OUTPUT_IMAGE_SUFFIXES,
    ImageGenerationClient,
    ImageGenerationService,
    prepare_image_generation,
    size_for,
)
from ..pixel_grid import LONGEST_EDGES, pixel_grid_options
from ..prompt_targets import apply_reasoning_profile, permits
from .recipes import LOCAL, compose, gray_orm, local_tool, map_prompt

FIELDS = set(
    "op name prompt refs styles keyId model quality complexity ratio size resolution count "
    "format background frames reasoning reasoningModel effort search parent session style palette".split()
)
DEFAULTS = FIELDS - {"op", "name", "prompt", "parent", "session", "refs"}
OPTIONS = {
    "name": "task",
    "op": "generate",
    "quality": "medium",
    "format": "png",
    "count": 1,
    "ratio": "auto",
    "resolution": "sd",
    "background": "auto",
    "search": False,
}


def identifier(value, field):
    if not isinstance(value, str) or not re.fullmatch(r"[\w-]{1,72}", value) or Path(value).is_reserved():
        raise ValueError(f"{field} 仅允许 1 至 72 个字母、汉字、数字、下划线或连字符")
    return value


def fields(value, allowed):
    if not isinstance(value, dict):
        raise ValueError("需要 JSON 对象")
    unknown = value.keys() - allowed
    if unknown:
        raise ValueError("未知字段 " + ", ".join(sorted(unknown)))
    return value


def options_config(value, allowed):
    fields(value, allowed)
    for k, v in value.items():
        if k in ("refs", "styles"):
            if not isinstance(v, list):
                raise ValueError(k + " 需要数组")
        elif k in ("count", "frames"):
            if type(v) is not int:
                raise ValueError(k + " 需要整数")
        elif k == "search":
            if type(v) is not bool:
                raise ValueError("search 需要布尔值")
        elif not isinstance(v, str):
            raise ValueError(k + " 需要字符串")
    return value


def defaults_config(value):
    options_config(value, DEFAULTS)
    if "styles" in value:
        compose("", value["styles"])
    return value


def provider_url(value):
    if not isinstance(value, str):
        raise ValueError("baseUrl 必须是字符串")
    url = urlsplit(value)
    if url.scheme == "http" and url.hostname in {"127.0.0.1", "::1", "localhost"}:
        return "http:" + normalize_api_base_url("https:" + value[5:])[6:]
    return normalize_api_base_url(value)


class ExternalKey:
    """Only the explicitly supplied credential exists in this request's view."""

    def __init__(self, url, secret, model, agent_model):
        self.url, self.secret = url, secret
        self.models = {"defaultImage": model, "imageModels": [model]}
        if agent_model:
            self.models["reasoning"] = {slot: {"model": agent_model} for slot in ("luna", "terra", "sol")}
            self.models["polish"] = {"model": agent_model, "effort": "medium"}
            self.models["continuation"] = {"model": agent_model, "effort": "medium"}
            self.models["reasoningModes"] = {
                mode: {"model": agent_model} for mode in ("flash", "medium", "high", "extra", "max")
            }

    def latest_payload(self, key):
        return {"appModels": self.models}

    def get_key_record(self, key):
        return {"base_url": self.url, "id": key, "name": "外部 API"}

    def get_secret(self, key):
        return self.secret


class MinimalImagesClient(ImageGenerationClient):
    """A compatibility mode for providers accepting only image, model, prompt and size."""

    @staticmethod
    def _minimal(data):
        return {
            k: v
            for k, v in data.items()
            if k in {"model", "prompt", "size"} and (k != "size" or v != "auto")
        }

    @classmethod
    def generate_image(cls, base_url, secret, fields, **kwargs):
        return super().generate_image(base_url, secret, cls._minimal(fields), **kwargs)

    @classmethod
    def edit_images(cls, base_url, secret, image_paths, fields, **kwargs):
        return super().edit_images(base_url, secret, image_paths, cls._minimal(fields), **kwargs)


def saved_profile(store, record):
    snapshot = store.latest_payload(record["id"]) or {}
    profile = snapshot.get("appModels")
    if isinstance(profile, dict):
        return profile
    if is_mirra_api_url(record["base_url"]):
        return {}
    ids = [v for v in snapshot.get("_models") or [] if v.startswith("gpt-image-")]
    ids = ids or sorted(IMAGE_MODEL_IDS)
    return {"defaultImage": "gpt-image-2" if "gpt-image-2" in ids else ids[0], "imageModels": ids}


def keys(store, *, current_only=False):
    result = []
    active = store.active_key_id()
    if current_only:
        rows = [store.get_key_record(active)] if active else []
    else:
        rows = store.list_key_records()
    for row in rows:
        if row is None:
            continue
        profile = saved_profile(store, row)
        result.append(
            {
                "id": row["id"],
                "name": safe_text(row["name"]),
                "active": row["id"] == active,
                "host": urlsplit(row["base_url"]).hostname,
                **{
                    k: profile[k]
                    for k in (
                        "imageModels",
                        "defaultImage",
                        "tier",
                        "reasoningModes",
                        "reasoning",
                        "imageCapabilities",
                        "svg",
                    )
                    if k in profile
                },
            }
        )
    return result


def validate_refs(refs):
    if not isinstance(refs, list) or len(refs) > 16:
        raise ValueError("refs 需要至多 16 个本机文件路径")
    paths = []
    for ref in refs:
        if not isinstance(ref, str) or ref.startswith(("\\\\", "//")) or not Path(ref).is_absolute():
            raise ValueError("参考图需要本机绝对路径")
        path = Path(ref).resolve()
        if (
            str(path).startswith("\\\\")
            or path.suffix.lower() not in OUTPUT_IMAGE_SUFFIXES
            or not path.is_file()
            or path.stat().st_size > 50 * 1024 * 1024
        ):
            raise ValueError("图片无效、超过 50 MB 或格式不支持")
        paths.append(str(path))
    return paths


def plan(controller, raw, provider, secret, *, dry=False):
    task = {**OPTIONS, **options_config(raw, FIELDS)}
    op = task["op"]
    identifier(task["name"], "name")
    task["refs"] = validate_refs(task.get("refs", []))
    if op in LOCAL:
        if len(task["refs"]) != LOCAL[op]:
            raise ValueError(f"{op} 需要 {LOCAL[op]} 张输入图片")
        if op == "pixel":
            pixel_grid_options(
                {"style": task.get("style", "auto"), "palette": task.get("palette", "auto")}, "png"
            )
            if task["resolution"] not in LONGEST_EDGES:
                raise ValueError("resolution 仅支持 sd / hd / uhd")
        return {"name": task["name"], "op": op, "local": True, "images": 0, "input": task}
    if op not in ("generate", "polish", "pbr", "compose"):
        raise ValueError("未知操作")
    prompt = task.get("prompt")
    if not isinstance(prompt, str) or not prompt.strip():
        raise ValueError("请输入 prompt")
    recipe = compose(prompt, task.get("styles", []))
    if op == "compose":
        return {"name": task["name"], "op": op, "local": True, "images": 0, **recipe}
    key = task.get("keyId")
    model = task.get("model")
    if provider:
        if key or not model:
            raise ValueError("外部接口需要显式指定 model，不能同时使用已保存的 keyId")
        if not secret and not dry and urlsplit(provider["baseUrl"]).scheme != "http":
            raise ValueError("外部 HTTPS 接口需要独立密钥")
        profile = ExternalKey(provider["baseUrl"], "", model, provider.get("agentModel")).models
        if provider.get("minimal") and (
            task["format"] != "png"
            or task["background"] != "auto"
            or task.get("complexity")
            or "quality" in raw
        ):
            raise ValueError("minimal 仅发送模型、提示词、尺寸和参考图，请去掉其他图像参数")
    else:
        if secret:
            raise ValueError("临时密钥必须配合独立的 provider.baseUrl")
        if "keyId" in task and not key:
            raise ValueError("keyId 不能为空，使用当前密钥请省略该字段")
        if not key and not dry:
            raise ValueError("未绑定密钥，请在 Mirra 添加密钥或指定外部 API")
        record = controller.store.get_key_record(key) if key else None
        if key and not record:
            raise ValueError("keyId 不存在")
        profile = saved_profile(controller.store, record) if record else {}
        if record and is_mirra_api_url(record["base_url"]) and not profile.get("imageModels"):
            raise ValueError("本机尚无该密钥的模型配置，请先在客户端刷新")
    model = model or profile.get("defaultImage") or "gpt-image-2"
    if not isinstance(model, str) or not model.strip() or len(model) > 200 or not model.isprintable():
        raise ValueError("无效的模型")
    if type(task["count"]) is not int or not 1 <= task["count"] <= 9 or type(task["search"]) is not bool:
        raise ValueError("count 应为 1 至 9 的整数，search 应为布尔值")
    mode = task.get("reasoning", "flash" if recipe["needsAgent"] else "instant")
    if (recipe["needsAgent"] or task["search"]) and mode == "instant":
        raise ValueError("当前风格或搜索需要 Flash 或更高思维模式")
    config = (
        resolve_image_reasoning_config(mode, task.get("reasoningModel"), task.get("effort"))
        if mode != "instant"
        else None
    )
    apply_reasoning_profile(profile, mode, config, resolve_image_reasoning_config("flash"))
    tier = profile.get("tier") or {}
    if tier and recipe["choices"] and tier.get("visualSkills") is False:
        raise ValueError("当前密钥档位未开放视觉风格")
    if task.get("parent") or task.get("session"):
        identifier(task.get("parent"), "parent")
        identifier(task.get("session"), "session")
    pbr = recipe["choices"].get("pbr-material")
    if pbr and op == "generate":
        op = "pbr"
    if op == "pbr" and (
        task["format"] != "png"
        or task["count"] != 1
        or task.get("parent")
        or task["background"] == "transparent"
        or "pixel-art" in recipe["choices"]
    ):
        raise ValueError("PBR 每个任务生成一套 PNG，不支持透明背景、续作或像素后处理")
    if tier:
        if op == "polish" and not tier.get("promptPolish"):
            raise ValueError("当前档位未开放提示词润色")
        if op != "polish":
            for field, value in (
                ("qualities", task["quality"]),
                ("formats", task["format"]),
                ("complexities", task.get("complexity")),
            ):
                if field in tier and value and not permits(tier[field], value):
                    raise ValueError(f"当前档位未开放 {field} 中的 {value}")
            if task["background"] == "transparent" and not tier.get("transparency"):
                raise ValueError("当前档位未开放透明背景")
        if (task["refs"] or task.get("parent") or op == "pbr") and (
            not tier.get("imageEditing") or max(len(task["refs"]), 1) > int(tier.get("maxReferences", 16))
        ):
            raise ValueError("当前档位不允许本次图片编辑或参考图数量")
        if task["search"] and not tier.get("webSearch"):
            raise ValueError("当前档位未开放搜索")
        if (task["ratio"] != "auto" or "pixel-art" in recipe["choices"]) and (
            LONGEST_EDGES.get(task["resolution"], 0) > int(tier.get("maxResolution", 3840))
        ):
            raise ValueError("超出档位分辨率限制")
    size = size_for(task["ratio"], task["resolution"], model.startswith("gpt-image-1"))
    if "size" in task:
        if "ratio" in raw or "resolution" in raw:
            raise ValueError("size 和 ratio / resolution 请任选一种指定方式")
        size = task["size"]
        if re.fullmatch(r"\d{1,4}x\d{1,4}", size):
            edge = max(map(int, size.split("x")))
            task["resolution"] = "sd" if edge <= 1536 else "hd" if edge <= 2560 else "uhd"
    if (
        tier
        and size != "auto"
        and re.fullmatch(r"\d+x\d+", str(size))
        and max(map(int, size.split("x"))) > int(tier.get("maxResolution", 3840))
    ):
        raise ValueError("超出档位分辨率限制")
    options = dict(
        imageModel=model,
        imageCount=task["count"],
        quality=task["quality"],
        size=size,
        output_format=task["format"],
        aspectRatio=task["ratio"],
        resolution=task["resolution"],
        transparency="opaque" if op == "pbr" else task["background"],
        reasoningMode=mode,
        webSearchEnabled=task["search"],
        originalPrompt=prompt.strip(),
    )
    for src, dest in [
        ("complexity", "complexity"),
        ("reasoningModel", "reasoningModel"),
        ("effort", "reasoningEffort"),
        ("parent", "parentSetId"),
        ("session", "sessionId"),
    ]:
        if src in task:
            options[dest] = task[src]
    if "frames" in task and task["format"] != "gif":
        raise ValueError("只有 GIF 可以指定帧数")
    if task["format"] == "gif":
        if task.get("frames", 9) not in (4, 9, 12, 16):
            raise ValueError("GIF 帧数可选 4/9/12/16")
        options.update(frame_count=task.get("frames", 9), frame_duration_ms=200)
    if "pixel-art" in recipe["choices"] and op != "polish":
        options["pixelArt"] = recipe["choices"]["pixel-art"]
        pixel_grid_options(options["pixelArt"], task["format"])
    if op == "pbr":
        recipe["prompt"] += (
            "\n本轮只生成一张完整彩色参考图，保留自然光影和表面细节，不输出通道图、分屏或文字。"
        )
    if op != "polish":
        prepare_image_generation(recipe["prompt"], task["refs"], options, app_models=profile)
    return {
        "name": task["name"],
        "op": op,
        "local": False,
        "images": 5 if op == "pbr" else 0 if op == "polish" else task["count"],
        "agent": mode != "instant" or bool(task.get("parent")) or op == "polish",
        "keyId": key,
        "options": options,
        "refs": task["refs"],
        **recipe,
    }


def run_task(controller, plan, provider, secret, directory, cancel, report):
    op = plan["op"]
    if op in LOCAL:
        return local_tool(plan["input"], directory)
    if op == "compose":
        return {k: plan[k] for k in ("prompt", "choices", "instructions", "needsAgent")}
    options = plan["options"]
    key = plan["keyId"]
    if provider:
        # Never mutate the app's shared Store. Share cancellation and session locks only.
        controller = copy.copy(controller)
        key = "external"
        controller.store = ExternalKey(
            provider["baseUrl"], secret, options["imageModel"], provider.get("agentModel")
        )
        if provider.get("minimal"):
            controller.image_generator = ImageGenerationService(MinimalImagesClient())
    if op == "polish":
        reply = controller.polish_prompt(key, plan["prompt"], options)
        if not reply.get("ok"):
            raise ValueError(reply.get("error") or "润色失败")
        return {"prompt": reply["prompt"]}
    preset = plan["choices"].get("pbr-material", {})
    label = preset.get("surface") or preset.get("scene") or "auto"
    root = ("pbr-ref-" + label + "-" if op == "pbr" else "") + uuid.uuid4().hex
    session = options.get("sessionId", root)
    outputs = []
    result = {"session": session, "setId": root, "outputs": outputs}
    for step in ["reference", "base", "normal", "depth", "orm"] if op == "pbr" else ["image"]:
        if cancel.is_set():
            break
        request_id = root
        prompt, refs, params = plan["prompt"], plan["refs"], dict(options)
        if step not in ("image", "reference"):
            request_id = "pm-" + step + "-" + uuid.uuid4().hex
            prompt = map_prompt(step, options["originalPrompt"])
            refs = [outputs[0]["path"]]
            params.update(reasoningMode="instant", webSearchEnabled=False, originalPrompt="PBR · " + step)
        params.update(requestId=request_id, sessionId=session)
        report(request_id, step, "starting", result)

        def event(data, request_id=request_id, step=step):
            if cancel.is_set():
                controller.cancel_image_generation(request_id)
            report(request_id, step, data.get("type", "processing"), None)

        reply = controller.generate_image(key, prompt, refs, params, event_callback=event)
        if reply.get("cancelled") and not cancel.is_set():
            raise ValueError("图片生成已被用户停止")
        if cancel.is_set():
            break
        for item in reply.get("items", []):
            if item.get("ok") and item.get("path"):
                output = {
                    k: item[k]
                    for k in (
                        "path",
                        "width",
                        "height",
                        "assetId",
                        "itemIndex",
                        "format",
                        "usage",
                        "quality",
                    )
                    if k in item
                }
                if item.get("pixelNative"):
                    output["native"] = item["pixelNative"]["path"]
                outputs.append({"role": step, **output})
        report(request_id, step, "received", result)
        failures = [i for i in reply.get("items", []) if not i.get("ok")]
        if not reply.get("ok") or failures:
            raise ValueError(reply.get("error") or (failures and failures[0].get("error")) or "生成失败")
        if step == "orm":
            with Image.open(outputs[-1]["path"]) as image:
                if gray_orm(image):
                    raise ValueError("ORM 三通道近灰度，原文件已保留")
        if step in ("reference", "image"):
            result["prompt"] = reply.get("prompt", prompt)
    return result
