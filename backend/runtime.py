from __future__ import annotations

from .common import *
from . import platform as platform_module
from .platform import *
from .rpc import ControllerRpcClient, ControllerRpcServer
from .controller import AppController
from .web_api import WebApi
from .agent_tools.server import LocalAgent
from .user_state import DesktopSetupRequired, state_dir

class BackgroundApp:
    def __init__(self, asset_cache: StaticAssetCache | None = None, *, headless=False) -> None:
        self.headless = headless
        self.rpc_address = rf"\\.\pipe\API_TOOLS_{os.getpid()}_{uuid.uuid4().hex}"
        self.rpc_authkey = os.urandom(32)
        self.ui_process: multiprocessing.Process | None = None
        self.ui_lock = threading.Lock()
        self.controller = AppController(
            asset_cache,
            ui_show_callback=self.show_ui,
            ui_hide_callback=self.hide_ui,
            import_environment=not headless,
        )
        self.controller.visible = not headless
        self.controller.local_agent = LocalAgent(self.controller, background_only=lambda: self.headless)
        self.rpc_server = ControllerRpcServer(
            self.controller, self.rpc_address, self.rpc_authkey
        )
        self.show_event_handle = kernel32.CreateEventW(None, False, False, SHOW_EVENT_NAME)
        if not self.show_event_handle:
            raise ctypes.WinError()
        # A request stays pending across a UI shutdown until the window that
        # actually owns the WebView has shown itself.
        self.restore_name = rf"Local\Mirra_Restore_{uuid.uuid4().hex}"
        self.restore_handle = kernel32.CreateEventW(None, True, False, self.restore_name)
        if not self.restore_handle:
            kernel32.CloseHandle(self.show_event_handle)
            raise ctypes.WinError()

    def start(self) -> None:
        self.rpc_server.start()
        self.controller.local_agent.initialize(self.headless)
        if not self.headless:
            self.controller.start_workers()
            self.show_ui()
        # The icon belongs to the background instance, even before the first
        # WebView. Promoting a CLI instance to a desktop session keeps it.
        self.controller.start_tray()
        threading.Thread(target=self._show_event_loop, name="show-window-event", daemon=True).start()

    def _show_event_loop(self) -> None:
        while not self.controller.stopping.is_set():
            result = kernel32.WaitForSingleObject(self.show_event_handle, 500)
            if result == WAIT_OBJECT_0:
                self.show_ui()
            elif result != WAIT_TIMEOUT:
                break

    def _watch_ui_process(self, process: multiprocessing.Process) -> None:
        process.join()
        reopen = False
        with self.ui_lock:
            if self.ui_process is process:
                self.ui_process = None
                reopen = (not self.controller.stopping.is_set() and
                          kernel32.WaitForSingleObject(self.restore_handle, 0) == WAIT_OBJECT_0)
                if not reopen:
                    self.hide_ui()
        trace_startup("ui_process_exited", exitCode=process.exitcode)
        if reopen:
            self.show_ui()

    def show_ui(self) -> None:
        with self.ui_lock:
            if self.controller.stopping.is_set():
                return
            if self.headless:
                self.headless = False
                self.controller.start_workers()
            process = self.ui_process
            if process and process.is_alive():
                self.controller.set_ui_visible(True)
                user32.AllowSetForegroundWindow(process.pid)
                kernel32.SetEvent(self.restore_handle)
                return
            kernel32.ResetEvent(self.restore_handle)
            process = multiprocessing.Process(
                target=run_ui_process,
                args=(self.rpc_address, self.rpc_authkey, self.restore_name),
                name="API_TOOLS_UI",
            )
            process.start()
            user32.AllowSetForegroundWindow(process.pid)
            self.ui_process = process
            self.controller.set_ui_visible(True)
            threading.Thread(
                target=self._watch_ui_process,
                args=(process,),
                name="ui-process-monitor",
                daemon=True,
            ).start()
            trace_startup("ui_process_started", pid=process.pid)

    def hide_ui(self) -> None:
        self.controller.set_ui_visible(False)

    def stop(self) -> None:
        self.controller.stopping.set()
        self.controller.local_agent.close()
        self.controller.refresh_wakeup.set()
        self.rpc_server.stop()
        if self.controller.tray:
            self.controller.tray.stop()
        with self.ui_lock:
            process = self.ui_process
            if process and process.is_alive():
                process.terminate()
                process.join(timeout=3)
            if self.restore_handle:
                kernel32.CloseHandle(self.restore_handle)
                self.restore_handle = None
        if self.show_event_handle:
            kernel32.CloseHandle(self.show_event_handle)
            self.show_event_handle = None


class UiController(AppController):
    def __init__(self, rpc_client: ControllerRpcClient, asset_cache: StaticAssetCache) -> None:
        super().__init__(asset_cache)
        self.rpc_client = rpc_client
        self.release_timer: threading.Timer | None = None
        self.benchmark_window: webview.Window | None = None

    def listen_for_restore(self, name: str) -> None:
        handle = kernel32.OpenEventW(SYNCHRONIZE | EVENT_MODIFY_STATE, False, name)
        if not handle:
            raise ctypes.WinError()
        try:
            while not self.stopping.is_set():
                result = kernel32.WaitForSingleObject(handle, 500)
                if result == WAIT_TIMEOUT:
                    continue
                if result != WAIT_OBJECT_0 or self.stopping.is_set():
                    break
                try:
                    if self.release_timer:
                        self.release_timer.cancel()
                        self.release_timer = None
                    # Window.show marshals Show + Activate onto the WinForms thread.
                    # Using a title lookup here can find a different, hidden window.
                    self.window.show()
                    hwnd = self._window_handle()
                    if user32.IsIconic(hwnd):
                        user32.ShowWindow(hwnd, SW_RESTORE)
                    user32.SetForegroundWindow(hwnd)
                    self.visible = True
                except Exception as exc:
                    trace_startup("restore_window_failed", error=str(exc))
                    if not self.stopping.is_set():
                        self._destroy_ui()
                    break
                if not self.stopping.is_set():
                    kernel32.ResetEvent(handle)
        finally:
            kernel32.CloseHandle(handle)

    def _destroy_ui(self) -> None:
        self.stopping.set()
        if self.window:
            threading.Timer(0.01, self.window.destroy).start()

    def _release_if_still_hidden(self, visibility_token: int) -> None:
        try:
            result = self.rpc_client.call("claim_ui_release", visibility_token)
        except Exception:
            result = {"release": True}
        if result.get("release"):
            self._destroy_ui()

    def hide_window(self) -> None:
        if self.release_timer:
            self.release_timer.cancel()
            self.release_timer = None
        try:
            state = self.rpc_client.call("notify_ui_hidden")
        except Exception:
            self._destroy_ui()
            return
        mode = normalize_background_ui_mode(state.get("backgroundUiMode"))
        AppController.hide_window(self)
        if mode == "active":
            return
        if mode == "low_power":
            self._destroy_ui()
            return
        visibility_token = int(state.get("visibilityToken") or -1)
        self.release_timer = threading.Timer(
            BACKGROUND_UI_RELEASE_DELAY,
            self._release_if_still_hidden,
            args=(visibility_token,),
        )
        self.release_timer.daemon = True
        self.release_timer.start()

    def exit_app(self) -> None:
        if self.release_timer:
            self.release_timer.cancel()
        self._flush_window_size()
        try:
            self.rpc_client.call("exit_app")
        finally:
            self.stopping.set()
            if self.window:
                self.window.destroy()

    def push_image_generation_event(self, event: dict[str, Any]) -> None:
        if not self.window:
            return
        payload = json.dumps(event, ensure_ascii=False)
        try:
            self.window.evaluate_js(f"window.applyImageGenerationEvent({payload});")
        except Exception:
            pass

    def push_benchmark_event(self, event: dict[str, Any]) -> None:
        if not self.benchmark_window:
            return
        payload = json.dumps(event, ensure_ascii=False)
        try:
            self.benchmark_window.evaluate_js(f"window.applyBenchmarkEvent({payload});")
        except Exception:
            pass

    def open_benchmark(self, js_api: Any) -> dict[str, Any]:
        if not self.asset_cache.is_ready():
            return {"ok": False, "error": "Benchmark 静态资源尚未就绪"}
        if self.benchmark_window is not None:
            try:
                self.benchmark_window.show()
                return {"ok": True, "reused": True}
            except Exception:
                self.benchmark_window = None
        benchmark_page = self.asset_cache.release_dir / "frontend/benchmark.html"
        if not benchmark_page.is_file():
            return {"ok": False, "error": "Benchmark 页面不存在"}
        try:
            benchmark_window = webview.create_window(
                "API_TOOLS Benchmark",
                url=benchmark_page.as_uri(),
                js_api=js_api,
                width=1500,
                height=960,
                min_size=(900, 640),
                resizable=True,
                background_color="#06121d",
            )
            if benchmark_window is None:
                return {"ok": False, "error": "无法创建 Benchmark 窗口"}
            self.benchmark_window = benchmark_window

            def clear_benchmark_window(*_args: Any) -> None:
                if self.benchmark_window is benchmark_window:
                    self.benchmark_window = None

            benchmark_window.events.closed += clear_benchmark_window
            return {"ok": True, "reused": False}
        except Exception as exc:
            trace_startup("benchmark_window_failed", error=str(exc))
            return {"ok": False, "error": f"无法打开 Benchmark：{exc}"}

    def restart_app(self) -> dict[str, Any]:
        self._flush_window_size()
        return self.rpc_client.call("restart_app")

    def restart_update(self) -> dict[str, Any]:
        return self.rpc_client.call("restart_update")

    def complete_initialization(self) -> dict[str, Any]:
        if not self.asset_cache.is_ready() or not self.window:
            return {"ok": False, "error": "静态资源缓存尚未就绪"}
        url = self.asset_cache.main_page.as_uri()
        self.window.load_url(url)
        return {"ok": True, "url": url}

    def set_always_on_top(self, enabled: Any) -> dict[str, Any]:
        clean = bool(enabled)
        native_form = getattr(self.window, "native", None)
        previous = bool(getattr(self, "always_on_top", False))

        def apply(value: bool) -> None:
            if native_form is not None:
                # The setter also updates WinForms.TopMost, so a later Show()
                # cannot reapply the startup value over the user's choice.
                if native_form.InvokeRequired:
                    from System import Action
                    native_form.Invoke(Action(lambda: setattr(self.window, "on_top", value)))
                else:
                    self.window.on_top = value
                return
            hwnd = self._window_handle()
            if not hwnd or not user32.SetWindowPos(
                hwnd, HWND_TOPMOST if value else HWND_NOTOPMOST, 0, 0, 0, 0,
                SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE,
            ):
                raise RuntimeError("无法修改窗口置顶状态")

        try:
            apply(clean)
        except Exception as exc:
            return {"ok": False, "error": str(exc)}
        try:
            result = self.rpc_client.call("set_always_on_top", clean)
            if not result.get("ok") or result.get("alwaysOnTop") is not clean:
                raise RuntimeError(result.get("error") or "无法保存窗口置顶状态")
        except Exception as exc:
            try:
                apply(previous)
            except Exception:
                trace_startup("pin_rollback_failed")
            return {"ok": False, "error": str(exc)}
        self.always_on_top = clean
        return result

    def set_window_size(self, width: Any, height: Any) -> dict[str, Any]:
        result = self.rpc_client.call("set_window_size", width, height)
        window_size = result.get("windowSize") if isinstance(result, dict) else None
        if isinstance(window_size, dict):
            clean = normalize_window_size(
                window_size.get("width"), window_size.get("height")
            )
            self._last_saved_window_size = (clean["width"], clean["height"])
        return result


class RemoteWebApi(WebApi):
    def agent_tools(self, action: str = "status"):
        return self._remote("agent_tools", action)

    def __init__(self, controller: UiController, rpc_client: ControllerRpcClient) -> None:
        super().__init__(controller)
        self._rpc_client = rpc_client

    def _remote(self, method: str, *arguments: Any) -> Any:
        return self._rpc_client.call(method, *arguments)

    def get_state(self) -> dict[str, Any]:
        state = self._remote("get_state")
        state["isForeground"] = True
        return state

    def initialize_assets(self, retry: Any = False) -> dict[str, Any]:
        return self._remote("initialize_assets", retry)

    def get_asset_status(self) -> dict[str, Any]:
        return self._remote("get_asset_status")

    def open_image_session_folder(self, session_id: str, set_id: str = "") -> dict[str, Any]:
        return self._controller.open_image_session_folder(session_id, set_id)

    def open_generated_pictures(self) -> dict[str, Any]:
        return self._remote("open_generated_pictures")

    def load_generated_image(self, source_path: str) -> dict[str, Any]:
        return self._remote("load_generated_image", source_path)

    def add_key(self, name: str, value: str, base_url: str = "") -> dict[str, Any]:
        return self._remote("add_key", name, value, base_url)

    def set_active_key(self, key_id: str) -> dict[str, Any]:
        return self._remote("set_active_key", key_id)

    def delete_key(self, key_id: str) -> dict[str, Any]:
        return self._remote("delete_key", key_id)

    def delete_image_set(self, session_id: str, set_id: str) -> dict[str, Any]:
        return self._remote("delete_image_set", session_id, set_id)

    def list_image_sets(self) -> dict[str, Any]:
        return self._remote("list_image_sets")

    def append_image_stream_debug(self, records: Any) -> dict[str, Any]:
        return self._remote("append_image_stream_debug", records)

    def generate_image(
        self,
        key_id: str,
        prompt: str,
        image_paths: list[str],
        options: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        return self._rpc_client.call_with_events(
            "generate_image",
            key_id,
            prompt,
            image_paths,
            options,
            on_event=self._controller.push_image_generation_event,
        )

    def open_benchmark(self) -> dict[str, Any]:
        return self._controller.open_benchmark(self)

    def benchmark_run(
        self,
        key_id: str,
        prompt: str,
        image_paths: list[str],
        options: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        return self._rpc_client.call_with_events(
            "benchmark_run",
            key_id,
            prompt,
            image_paths,
            options,
            on_event=self._controller.push_benchmark_event,
        )

    def cancel_image_generation(self, request_id: str) -> dict[str, Any]:
        return self._remote("cancel_image_generation", request_id)

    def polish_prompt(self, key_id: str, prompt: str, options: dict[str, Any] | None = None) -> dict[str, Any]:
        return self._rpc_client.call_with_events(
            "polish_prompt",
            key_id,
            prompt,
            *([options] if options is not None else []),
            on_event=self._controller.push_image_generation_event,
        )

    def refresh_now(self, trace_id: Any = None) -> dict[str, Any]:
        return self._remote("refresh_now", trace_id)

    def update_thresholds(self, thresholds: dict[str, Any]) -> dict[str, Any]:
        return self._remote("update_thresholds", thresholds)

    def update_rate_limit_progress_mode(self, mode: Any) -> dict[str, Any]:
        return self._remote("update_rate_limit_progress_mode", mode)

    def update_refresh_intervals(self, foreground: Any, background: Any) -> dict[str, Any]:
        return self._remote("update_refresh_intervals", foreground, background)

    def update_app_preferences(
        self,
        update_frequency: Any,
        close_action: Any,
        startup_enabled: Any,
        title_bar_mode: Any = None,
        background_ui_mode: Any = None,
    ) -> dict[str, Any]:
        return self._remote(
            "update_app_preferences",
            update_frequency,
            close_action,
            startup_enabled,
            title_bar_mode,
            background_ui_mode,
        )

    def check_for_updates(self) -> dict[str, Any]:
        return self._remote("check_for_updates")

    def download_update(self) -> dict[str, Any]:
        return self._remote("download_update")

    def defer_update_restart(self) -> dict[str, Any]:
        return self._remote("defer_update_restart")

    def dismiss_update_prompt(self) -> dict[str, Any]:
        return self._remote("dismiss_update_prompt")

    def ignore_update_version(self, version: Any) -> dict[str, Any]:
        return self._remote("ignore_update_version", version)

    def report_startup(self, stage: str, navigation_ms: Any = 0) -> dict[str, Any]:
        return self._remote("report_startup", stage, navigation_ms)


def run_ui_process(rpc_address: str, rpc_authkey: bytes, restore_name: str = "") -> None:
    rpc_client = ControllerRpcClient(rpc_address, rpc_authkey)
    asset_cache = StaticAssetCache()
    state = rpc_client.call("get_state")
    title_bar_mode = state.get("titleBarMode") or "default"
    frame_options = window_frame_options(title_bar_mode)
    minimum_size = window_min_size(title_bar_mode)
    saved_window_size = state.get("windowSize")
    window_size = normalize_window_size(
        saved_window_size.get("width") if isinstance(saved_window_size, dict) else None,
        saved_window_size.get("height") if isinstance(saved_window_size, dict) else None,
    )
    window_size["width"] = max(minimum_size[0], window_size["width"])
    window_size["height"] = max(minimum_size[1], window_size["height"])
    initial_page = (
        asset_cache.main_page if asset_cache.is_ready() else resource_path("frontend/initialize.html")
    )
    controller = UiController(rpc_client, asset_cache)
    controller.active_title_bar_mode = normalize_title_bar_mode(title_bar_mode)
    window = webview.create_window(
        WINDOW_TITLE,
        url=str(initial_page),
        js_api=RemoteWebApi(controller, rpc_client),
        width=window_size["width"],
        height=window_size["height"],
        min_size=minimum_size,
        resizable=True,
        frameless=frame_options["frameless"],
        easy_drag=frame_options["easy_drag"],
        shadow=True,
        on_top=bool(state.get("alwaysOnTop")),
        background_color="#0f172a",
    )
    if window is None:
        return
    controller.bind_window(window)
    if restore_name:
        threading.Thread(target=controller.listen_for_restore, args=(restore_name,),
                         name="restore-window", daemon=True).start()
    webview.start(gui="edgechromium", icon=str(resource_path("resources/api_tools_icon.ico")))


def main() -> None:
    if "--install-agent" in sys.argv:
        from .agent_tools.server import install
        install(state_dir() / "agent")
        return
    platform_module.startup_trace = StartupTrace(app_data_dir() / "startup.log")
    trace_startup(
        "python_ready",
        frozen=bool(getattr(sys, "frozen", False)),
        bundlePath=str(getattr(sys, "_MEIPASS", "source")),
    )
    mutex_handle = acquire_single_instance()
    if mutex_handle is None:
        trace_startup("existing_instance_activated")
        return
    headless = "--agent-server" in sys.argv
    try:
        try:
            background_app = BackgroundApp(StaticAssetCache(), headless=headless)
        except DesktopSetupRequired as exc:
            trace_startup("desktop_setup_required")
            if not headless:
                ctypes.windll.user32.MessageBoxW(None, str(exc), "Mirra", 0x40)
            return
        try:
            background_app.start()
            background_app.controller.stopping.wait()
        finally:
            background_app.stop()
    finally:
        kernel32.CloseHandle(mutex_handle)


if __name__ == "__main__":
    multiprocessing.freeze_support()
    main()
