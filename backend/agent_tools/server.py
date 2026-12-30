"""Small opt-in localhost transport. No browser access, private RPC or arbitrary file routes."""

from __future__ import annotations

import json
import os
import secrets
import sqlite3
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlsplit

from mirra_agents.retry import safe_text

from ..common import APP_VERSION
from ..platform import generated_pictures_dir, resource_path
from ..user_state import state_dir
from .jobs import Jobs, encode
from .recipes import catalog, compose, styles
from .tasks import fields, keys

PROMPT = '请在 PowerShell 中执行以下命令，获取 Mirra Skill。\n& "$HOME\\.mirra\\agent\\mirra.exe" skill'
LIMIT = 2 * 1024 * 1024


def atomic(path: Path, data: bytes):
    if path.is_file() and path.read_bytes() == data:
        return
    temp = path.with_name(path.name + "." + secrets.token_hex(6))
    try:
        temp.write_bytes(data)
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)


def skill_text():
    return resource_path("skills/mirra/SKILL.md").read_text("utf-8")


def install(root):
    root.mkdir(exist_ok=True, parents=True)
    launch = [sys.executable]
    if not getattr(sys, "frozen", False):
        launch.append(str(resource_path("app.py")))
    for name in ("agents/openai.yaml", "assets/mirra.png", "SKILL.md"):
        dest = root / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        atomic(dest, resource_path("skills/mirra/" + name).read_bytes())
    atomic(root / "launch.json", encode(launch).encode())
    atomic(root / "mirra.exe", resource_path("build/agent/mirra.exe").read_bytes())


class Handler(BaseHTTPRequestHandler):
    server_version = "Mirra"
    sys_version = ""

    def log_message(self, *args):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(12)

    def reply(self, status, data):
        body = encode(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def handle_api(self):
        server = self.server
        if (
            self.headers.get_all("Host") != [f"127.0.0.1:{server.server_port}"]
            or "Origin" in self.headers
            or "Sec-Fetch-Site" in self.headers
        ):
            return self.reply(403, {"error": "仅允许本机工具"})
        auth = self.headers.get("Authorization", "")
        if not secrets.compare_digest(auth.encode(), ("Bearer " + server.token).encode()):
            return self.reply(401, {"error": "本机授权已失效，请重新读取连接信息"})
        credential = self.headers.get("X-Mirra-Provider-Key", "")
        try:
            body = {}
            if self.command in {"POST", "PUT"}:
                if (
                    "Transfer-Encoding" in self.headers
                    or self.headers.get_content_type() != "application/json"
                ):
                    return self.reply(415, {"error": "使用 application/json 和 Content-Length"})
                size = int(self.headers.get("Content-Length", -1))
                if not 0 <= size <= LIMIT:
                    return self.reply(413, {"error": "请求体需要在 2 MiB 以内"})
                body = json.loads(self.rfile.read(size))
                if not isinstance(body, dict):
                    raise ValueError("需要 JSON 对象")
            url = urlsplit(self.path)
            if url.netloc or url.scheme or not url.path.startswith("/v1/"):
                raise KeyError()
            parts = unquote(url.path[4:]).split("/")
            data = self.route(self.command, parts, parse_qs(url.query), body, credential)
            self.reply(202 if self.command == "POST" and parts == ["jobs"] else 200, data)
        except KeyError:
            self.reply(404, {"error": "接口、风格或任务不存在"})
        except (ValueError, TypeError, AttributeError, OverflowError, RecursionError) as exc:
            self.reply(400, {"error": safe_text(exc, (credential, server.token))})
        except (BrokenPipeError, ConnectionResetError, TimeoutError):
            pass
        except Exception:
            self.reply(500, {"error": "本机工具处理失败，请检查服务及工作区"})

    do_GET = do_POST = do_PUT = handle_api

    def route(self, method, parts, query, data, credential):
        jobs = self.server.jobs
        match (method, parts):
            case "GET", ["status"]:
                return {
                    "version": APP_VERSION,
                    "api": 1,
                    "active": len(jobs.live),
                    "headless": self.server.background_only(),
                    "activeKeyId": jobs.controller.store.active_key_id(),
                }
            case "GET", ["skill"]:
                return {"skill": skill_text()}
            case "GET", ["current"]:
                active = keys(jobs.controller.store, current_only=True)
                return {"key": active[0] if active else None}
            case "GET", ["keys"]:
                return {"keys": keys(jobs.controller.store)}
            case "GET", ["styles"]:
                return {"styles": styles()}
            case "GET", ["styles", name]:
                return catalog()[name]
            case "POST", ["compose"]:
                fields(data, {"prompt", "styles"})
                return compose(data.get("prompt", ""), data.get("styles", []))
            case "GET", ["workspaces"]:
                return {"workspaces": jobs.workspace()}
            case "GET", ["workspaces", name]:
                return jobs.workspace(name)
            case "PUT", ["workspaces", name]:
                return jobs.workspace(name, data)
            case "POST", ["plan" | "jobs"]:
                return jobs.submit(data, credential, dry=parts[0] == "plan")
            case "GET", ["jobs"]:
                return {"jobs": jobs.history(query.get("workspace", [""])[0])}
            case "GET", ["jobs", job_id]:
                return jobs.get(job_id)
            case "POST", ["jobs", job_id, "cancel"]:
                return jobs.cancel(job_id)
            case "POST", ["stop"]:
                if not self.server.background_only():
                    raise ValueError("仅允许停止空闲、无界面的本机服务")
                jobs.stop_if_idle()
                jobs.controller.stopping.set()
                return {"stopping": True}
        raise KeyError()


class LocalAgent:
    def __init__(self, controller, root=None, outputs=None, background_only=lambda: False):
        self.controller = controller
        self.root = root or state_dir() / "agent"
        self.outputs = outputs or generated_pictures_dir() / "agent-workspaces"
        self.background_only = background_only
        self.lock = threading.RLock()
        self.server = None
        self.error = ""

    def initialize(self, standalone=False):
        try:
            install(self.root)
            if standalone or (self.root / "enabled").exists():
                self.start()
        except (OSError, RuntimeError, sqlite3.Error) as exc:
            self.error = safe_text(exc)
            if standalone:
                raise

    def start(self):
        with self.lock:
            if self.server:
                return
            self.root.mkdir(exist_ok=True, parents=True)
            server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
            try:
                server.token = secrets.token_urlsafe(32)
                server.background_only = self.background_only
                server.jobs = Jobs(self.controller, self.root, self.outputs)
                thread = threading.Thread(
                    target=server.serve_forever, args=(0.1,), name="mirra-loopback", daemon=True
                )
                thread.start()
                self.server = server
                atomic(
                    self.root / "connection.json",
                    encode({"port": server.server_port, "token": server.token}).encode(),
                )
                self.error = ""
            except Exception:
                if self.server:
                    self.close()
                else:
                    server.server_close()
                raise

    def close(self):
        with self.lock:
            server = self.server
            if not server:
                return
            self.server = None
            server.token = secrets.token_urlsafe(32)
            server.shutdown()
            server.server_close()
            server.jobs.close()
            (self.root / "connection.json").unlink(missing_ok=True)

    def settings(self, action):
        with self.lock:
            try:
                if action == "enable":
                    install(self.root)
                    self.start()
                    atomic(self.root / "enabled", b"1")
                elif action == "disable":
                    if self.server:
                        self.server.jobs.stop_if_idle()
                    (self.root / "enabled").unlink(missing_ok=True)
                    self.close()
                elif action != "status":
                    raise ValueError("无效的本机接口操作")
            except (ValueError, OSError, RuntimeError, sqlite3.Error) as exc:
                return {"ok": False, "error": safe_text(exc)}
            server = self.server
            return {
                "ok": True,
                "running": bool(server),
                "prompt": PROMPT,
                "installed": (self.root / "mirra.exe").is_file(),
                "error": self.error,
                "active": len(server.jobs.live) if server else 0,
                "port": server.server_port if server else None,
                "revision": server.jobs.revision if server else 0,
            }
