"""Persistent job receipts, with a small global pool shared by all agent callers."""

from __future__ import annotations

import hashlib
import json
import queue
import sqlite3
import threading
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

from mirra_agents.retry import safe_text

from .tasks import defaults_config, fields, identifier, plan, provider_url, run_task

TERMINAL = {"completed", "failed", "cancelled", "interrupted"}
MAX_ACTIVE = 4


def encode(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":"), sort_keys=True, allow_nan=False)


@dataclass
class Live:
    job: dict
    plans: list
    provider: dict
    secret: str = field(repr=False)
    cancel: threading.Event = field(default_factory=threading.Event)
    active: dict = field(default_factory=dict)
    next: int = 0


class Jobs:
    def __init__(self, controller, root: Path, outputs: Path):
        self.controller = controller
        self.outputs = outputs
        self.lock = threading.RLock()
        self.live: dict[str, Live] = {}
        self.closed = False
        self.closing_done = False
        self.revision = 0
        self.pool = queue.Queue()
        self.db = sqlite3.connect(root / "jobs.db", check_same_thread=False, isolation_level=None)
        self.db.executescript("""
            CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, workspace TEXT, fingerprint TEXT,
                 status TEXT, updated INTEGER, receipt TEXT);
            CREATE TABLE IF NOT EXISTS workspaces(name TEXT PRIMARY KEY, config TEXT);
        """)
        for (receipt,) in self.db.execute(
            "SELECT receipt FROM jobs WHERE status IN ('queued','running','cancelling')"
        ).fetchall():
            job = json.loads(receipt)
            for item in job["tasks"]:
                if item["status"] not in TERMINAL:
                    item.update(status="interrupted", error="服务退出，任务未自动重发")
            job["status"] = "interrupted"
            self._save(job)
        for i in range(MAX_ACTIVE):
            threading.Thread(target=self._worker, name=f"mirra-tools-{i}", daemon=True).start()

    def _save(self, job):
        job["updated"] = int(time.time() * 1000)
        self.db.execute(
            "UPDATE jobs SET status=?,updated=?,receipt=? WHERE id=?",
            (job["status"], job["updated"], encode(job), job["id"]),
        )

    def workspace(self, name=None, data=None):
        with self.lock:
            if name is None:
                return [a for (a,) in self.db.execute("SELECT name FROM workspaces ORDER BY name")]
            name = identifier(name, "workspace")
            if data is not None:
                fields(data, {"defaults"})
                defaults = defaults_config(data.get("defaults"))
                self.db.execute("INSERT OR REPLACE INTO workspaces VALUES(?,?)", (name, encode(defaults)))
            row = self.db.execute("SELECT config FROM workspaces WHERE name=?", (name,)).fetchone()
            return {"workspace": name, "defaults": json.loads(row[0]) if row else {}}

    def get(self, job_id):
        with self.lock:
            if job_id in self.live:
                return json.loads(encode(self.live[job_id].job))
            row = self.db.execute("SELECT receipt FROM jobs WHERE id=?", (job_id,)).fetchone()
            if not row:
                raise KeyError("任务不存在")
            return json.loads(row[0])

    def history(self, workspace):
        with self.lock:
            rows = self.db.execute(
                "SELECT id,workspace,status,updated FROM jobs "
                "WHERE (?='' OR workspace=?) ORDER BY updated DESC LIMIT 100",
                (workspace, workspace),
            )
            return [dict(id=i, workspace=w, status=s, updated=t) for i, w, s, t in rows]

    def submit(self, data, secret="", dry=False):
        if "tasks" not in data:
            envelope = ("workspace", "requestId", "provider", "parallel", "defaults")
            data = {
                **{k: v for k, v in data.items() if k in envelope},
                "tasks": [{k: v for k, v in data.items() if k not in envelope}],
            }
        fields(data, {"tasks", "workspace", "defaults", "provider", "parallel", "requestId"})
        workspace = identifier(data.get("workspace", "default"), "workspace")
        job_id = identifier(data.get("requestId", uuid.uuid4().hex), "requestId")
        digest = hashlib.sha256(encode(data).encode()).hexdigest()

        def existing():
            if self.closed:
                raise ValueError("接口正在关闭")
            row = self.db.execute("SELECT fingerprint FROM jobs WHERE id=?", (job_id,)).fetchone()
            if row and not dry:
                if row[0] != digest:
                    raise ValueError("requestId 已用于其他配置，请使用新的编号")
                return self.get(job_id)

        with self.lock:
            if old := existing():
                return old
        rows, parallel = data["tasks"], data.get("parallel", 2)
        if not isinstance(rows, list) or not 1 <= len(rows) <= 200:
            raise ValueError("tasks 需要 1 至 200 项")
        if type(parallel) is not int or not 1 <= parallel <= MAX_ACTIVE:
            raise ValueError("parallel 需要 1 至 4")
        provider = fields(data.get("provider", {}), {"baseUrl", "minimal", "agentModel"}).copy()
        if provider:
            provider["baseUrl"] = provider_url(provider.get("baseUrl"))
            if "agentModel" in provider and (
                not isinstance(provider["agentModel"], str)
                or not provider["agentModel"].isprintable()
                or not 1 <= len(provider["agentModel"].strip()) <= 128
            ):
                raise ValueError("无效的 agentModel")
            if type(provider.get("minimal", False)) is not bool:
                raise ValueError("minimal 需要布尔值")
        if secret and not provider:
            raise ValueError("临时密钥需要外部 API 地址")
        defaults = self.workspace(workspace)["defaults"]
        defaults.update(defaults_config(data.get("defaults", {})))
        # Freeze the selection for this batch. Local-only operations and external
        # providers should never consult the user's saved accounts.
        active = None
        resolved = False
        plans = []
        for i, row in enumerate(rows):
            if not isinstance(row, dict):
                raise ValueError(f"第 {i + 1} 项需要 JSON 对象")
            try:
                task = {"name": f"task-{i + 1}", **defaults, **row}
                if not provider and "keyId" not in task and task.get("op", "generate") in ("generate", "polish", "pbr"):
                    if not resolved:
                        active = self.controller.store.active_key_id()
                        resolved = True
                    if active:
                        task["keyId"] = active
                plans.append(
                    plan(
                        self.controller,
                        task,
                        provider,
                        secret,
                        dry=dry,
                    )
                )
            except (TypeError, AttributeError, ValueError, OSError) as exc:
                raise ValueError(f"第 {i + 1} 项出错，{exc}") from None
        counts = {
            "images": sum(p["images"] for p in plans),
            "agentTasks": sum(bool(p.get("agent")) for p in plans),
            "local": all(p["local"] for p in plans),
        }
        if provider and not counts["local"]:
            counts["provider"] = provider
        if dry:
            return {"workspace": workspace, "parallel": parallel, "tasks": plans, **counts}
        now = int(time.time() * 1000)
        job = {
            "id": job_id,
            "workspace": workspace,
            "parallel": parallel,
            "status": "queued",
            "created": now,
            "updated": now,
            "tasks": [dict(name=p["name"], op=p["op"], status="queued") for p in plans],
            **counts,
        }
        with self.lock:
            if old := existing():
                return old
            self.db.execute("INSERT OR IGNORE INTO workspaces VALUES(?,?)", (workspace, "{}"))
            self.db.execute(
                "INSERT INTO jobs VALUES(?,?,?,?,?,?)",
                (job_id, workspace, digest, "queued", now, encode(job)),
            )
            live = self.live[job_id] = Live(job, plans, provider, secret)
            for _ in range(min(parallel, len(plans))):
                self._schedule(live)
            return self.get(job_id)

    def _schedule(self, live):
        if not live.cancel.is_set() and live.next < len(live.plans):
            self.pool.put((live, live.next))
            live.next += 1

    def _worker(self):
        while entry := self.pool.get():
            self._process(*entry)
            del entry

    def _process(self, live, index):
        job = live.job
        item = job["tasks"][index]
        with self.lock:
            if live.cancel.is_set():
                return
            job["status"] = item["status"] = "running"
            live.active[index] = ""
            self._save(job)
        try:

            def report(request_id, step, event, result):
                with self.lock:
                    live.active[index] = request_id
                    item.update(step=step, event=event)
                    if result is not None:
                        item["result"] = json.loads(encode(result))
                        self._save(job)

            dest = self.outputs / job["workspace"] / job["id"] / str(index + 1)
            result = run_task(
                self.controller, live.plans[index], live.provider, live.secret, dest, live.cancel, report
            )
            outcome = dict(status="completed", result=result)
        except Exception as exc:
            outcome = dict(status="failed", error=safe_text(exc, (live.secret,)) or "任务失败")
        with self.lock:
            live.active.pop(index)
            if live.cancel.is_set():
                item.update(status="cancelled")
            else:
                item.update(outcome)
            self._schedule(live)
            self._finish(live)
            if self.closed and self.closing_done and not self.live:
                self.db.close()

    def _finish(self, live):
        job = live.job
        states = {i["status"] for i in job["tasks"]}
        if states <= TERMINAL:
            job["status"] = (
                "cancelled" if live.cancel.is_set() else "failed" if "failed" in states else "completed"
            )
            live.secret = ""
            self.live.pop(job["id"], None)
            if job["images"]:
                self.revision += 1
        self._save(job)

    def cancel(self, job_id):
        with self.lock:
            live = self.live.get(job_id)
            if not live:
                return self.get(job_id)
            live.cancel.set()
            live.job["status"] = "cancelling"
            for item in live.job["tasks"]:
                if item["status"] == "queued":
                    item["status"] = "cancelled"
            active = list(live.active.values())
            self._finish(live)
        for rid in active:
            if rid:
                self.controller.cancel_image_generation(rid)
        return self.get(job_id)

    def stop_if_idle(self):
        with self.lock:
            if self.live:
                raise ValueError("有任务正在进行，请先取消或等待完成")
            self.closed = True

    def close(self):
        with self.lock:
            self.closing_done = False
            self.closed = True
            ids = list(self.live)
        for job_id in ids:
            self.cancel(job_id)
        for _ in range(MAX_ACTIVE):
            self.pool.put(None)
        with self.lock:
            self.closing_done = True
            if not self.live:
                self.db.close()
