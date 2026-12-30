"""User-wide state shared by a normal Windows app and MSIX-hosted CLI clients."""

from __future__ import annotations

import ctypes
import os
import sqlite3
import tempfile
from contextlib import closing
from pathlib import Path


class DesktopSetupRequired(RuntimeError):
    pass


def state_dir() -> Path:
    # %LOCALAPPDATA% can transparently resolve to an old per-package copy.
    return Path.home() / ".mirra"


def _packaged() -> bool:
    if os.name != "nt":
        return False
    size = ctypes.c_uint32()
    # APPMODEL_ERROR_NO_PACKAGE is the only affirmative unpackaged result.
    return ctypes.windll.kernel32.GetCurrentPackageFullName(ctypes.byref(size), None) != 15700


def _copy_database(source: Path, dest: Path) -> None:
    if dest.exists() or not source.is_file():
        return
    # Include the WAL. Publish only a complete snapshot, retaining the old DB
    # for rollback. The background instance mutex serializes first startup.
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as temp:
        staged = Path(temp) / dest.name
        with closing(sqlite3.connect(source.as_uri() + "?mode=ro", uri=True)) as src, \
                closing(sqlite3.connect(staged)) as dst:
            src.backup(dst)
            dst.execute("PRAGMA journal_mode=DELETE")
            if dst.execute("PRAGMA quick_check").fetchone() != ("ok",):
                raise sqlite3.DatabaseError("旧版数据校验失败，已保留原文件")
        staged.rename(dest)


def prepare_state(legacy: Path) -> Path:
    root = state_dir()
    db = root / "api_tools.db"
    if db.is_file():
        return root
    if _packaged() or "localcache" in (part.lower() for part in (legacy / db.name).resolve().parts):
        raise DesktopSetupRequired("请先从 Windows 文件资源管理器打开一次新版 Mirra，初始化桌面账号后再启动本机服务。")
    root.mkdir(parents=True, exist_ok=True)
    # Never import an old endpoint, token, executable path or cached CLI.
    _copy_database(legacy / "agent/jobs.db", root / "agent/jobs.db")
    if (legacy / "agent/enabled").is_file():
        (root / "agent").mkdir(exist_ok=True)
        (root / "agent/enabled").touch()
    _copy_database(legacy / db.name, db)
    return root
