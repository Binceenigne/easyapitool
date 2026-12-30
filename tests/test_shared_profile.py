"""Windows desktop and MSIX users share one account store and one Skill."""
import sqlite3
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

from backend.store import Store
from backend.user_state import prepare_state, state_dir


class SharedStateTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        home = patch.object(Path, "home", return_value=root)
        home.start()
        self.addCleanup(home.stop)
        self.legacy = root / "AppData/Local/API_TOOLS"
        self.legacy.mkdir(parents=True)

    def test_desktop_migration_preserves_wal_and_never_imports_a_virtual_shadow(self):
        store = Store(self.legacy / "api_tools.db")
        agent = self.legacy / "agent"
        agent.mkdir()
        (agent / "enabled").touch()
        (agent / "connection.json").write_text("stale")
        with closing(sqlite3.connect(agent / "jobs.db")) as jobs:
            jobs.execute("CREATE TABLE example(id INTEGER)")
            jobs.execute("INSERT INTO example VALUES(100)")
            jobs.commit()
        with closing(sqlite3.connect(store.path)) as keeper:
            keeper.execute("PRAGMA journal_mode=WAL")
            key = store.add_key("active", "test-only", "https://example.com")
            self.assertTrue(Path(str(store.path) + "-wal").is_file())
            with patch("backend.user_state._packaged", return_value=False):
                root = prepare_state(self.legacy)
        self.assertTrue(store.path.is_file())
        self.assertTrue((root / "agent/enabled").is_file())
        self.assertFalse((root / "agent/connection.json").exists())
        with closing(sqlite3.connect(root / "agent/jobs.db")) as jobs:
            self.assertEqual(jobs.execute("SELECT id FROM example").fetchone(), (100,))
        store.delete_key(key)
        store.add_key("old", "bad", "https://example.com")
        with patch("backend.user_state._packaged", return_value=True):
            db = Store(prepare_state(self.legacy) / "api_tools.db")
            self.assertEqual(db.active_key_id(), key)
            self.assertEqual(db.get_secret(key), "test-only")
            self.assertEqual(len(db.list_key_records()), 1)

    def test_packaged_first_start_cannot_seed_shared_keys(self):
        Store(self.legacy / "api_tools.db").add_key("old", "dummy", "https://example.com")
        with patch("backend.user_state._packaged", return_value=True), self.assertRaises(RuntimeError):
            prepare_state(self.legacy)
        self.assertFalse((state_dir() / "api_tools.db").exists())
