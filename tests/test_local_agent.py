"""Real loopback requests and saved image sessions, with no upstream bill or user database."""

import base64
import http.client
import json
import os
import tempfile
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from unittest.mock import patch

from PIL import Image

from backend.agent_tools.recipes import catalog, compose
from backend.agent_tools.server import PROMPT, LocalAgent, skill_text
from backend.controller import AppController
from backend.image_editor import ImageSessionStore


class MockImages(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_POST(self):
        data = self.rfile.read(int(self.headers["Content-Length"]))
        self.server.received.append((self.path, data, self.headers.get("Authorization")))
        body = json.dumps({"data": [{"b64_json": self.server.sample}]}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


class LocalToolsTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        env = patch.dict(os.environ, LOCALAPPDATA=temp.name, NO_PROXY="127.0.0.1,localhost")
        env.start()
        self.addCleanup(env.stop)
        with patch("backend.controller.prepare_state", return_value=self.root / "API_TOOLS"):
            self.controller = AppController(import_environment=False)
        self.controller._image_session_store = lambda: ImageSessionStore(self.root / "pictures")
        self.access = LocalAgent(self.controller, self.root / "agent", self.root / "outputs")
        self.access.start()
        self.addCleanup(self.access.close)
        self.sample = self.root / "fixture.png"
        Image.new("RGB", (64, 64), (224, 128, 48)).save(self.sample)

    def provider(self, minimal=True):
        server = ThreadingHTTPServer(("127.0.0.1", 0), MockImages)
        server.received = []
        server.sample = base64.b64encode(self.sample.read_bytes()).decode()
        threading.Thread(target=server.serve_forever, args=(0.05,), daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        self.received = server.received
        return {"baseUrl": f"http://127.0.0.1:{server.server_port}/v1", "minimal": minimal}

    def api(self, path, data=None, status=200, *, method=None, headers=None):
        server = self.access.server
        conn = http.client.HTTPConnection("127.0.0.1", server.server_port, timeout=10)
        try:
            conn.request(
                method or ("POST" if data is not None else "GET"),
                "/v1/" + path,
                None if data is None else json.dumps(data).encode(),
                {
                    "Authorization": "Bearer " + server.token,
                    "Content-Type": "application/json",
                    **(headers or {}),
                },
            )
            resp = conn.getresponse()
            result = json.loads(resp.read())
            self.assertEqual(resp.status, status, result)
            return result
        finally:
            conn.close()

    def wait(self, jid, expected="completed"):
        for _ in range(200):
            result = self.api("jobs/" + jid)
            if result["status"] not in ("queued", "running", "cancelling"):
                self.assertEqual(result["status"], expected, result)
                return result
            time.sleep(0.04)
        self.fail("Timed out " + str(result))

    def test_loopback(self):
        self.api("keys", status=401, headers={"Authorization": ""})
        self.api("styles", status=403, headers={"Origin": "https://example.com"})
        self.api("keys", status=403, headers={"Host": "other-host"})
        self.api("stop", {}, 400)
        self.api("../keys", status=404)
        secret = "test-key-not-for-return"
        self.controller.store.add_key("sandbox", secret, "https://example.com/v1")
        data = self.api("keys")
        self.assertEqual(data["keys"][0]["name"], "sandbox")
        self.assertNotIn(secret, json.dumps(data))
        self.assertEqual(self.api("skill")["skill"], skill_text())
        self.assertNotIn(self.access.server.token, PROMPT)
        self.assertEqual(
            PROMPT.splitlines()[1:], [r'& "$HOME\.mirra\agent\mirra.exe" skill']
        )

    def test_skill_bundle_keeps_metadata_and_icon_next_to_instructions(self):
        from backend.agent_tools import server
        original = server.resource_path
        cli = self.root / "fixture.exe"
        cli.write_bytes(b"cli")
        with patch.object(server, "resource_path", side_effect=lambda name: cli if name == "build/agent/mirra.exe" else original(name)):
            server.install(self.access.root)
        for name in ("SKILL.md", "agents/openai.yaml", "assets/mirra.png"):
            self.assertEqual((self.access.root / name).read_bytes(), original("skills/mirra/" + name).read_bytes())
        self.assertTrue(self.api("status")["version"])

    def test_catalog_and_planning(self):
        self.assertEqual(len(self.api("styles")["styles"]), len(catalog()))
        for style in catalog():
            self.assertTrue(compose("海风", [style])["prompt"].startswith("海风"))
        opts = {"prompt": "灯塔", "styles": [{"id": "pixel-art", "choices": {"palette": "lcd"}}]}
        self.assertTrue(self.api("compose", opts)["needsAgent"])
        self.assertEqual(self.api("plan", opts)["tasks"][0]["options"]["reasoningMode"], "flash")
        self.api("plan", {**opts, "reasoning": "instant"}, 400)
        self.api(
            "plan",
            {
                "prompt": "1",
                "styles": [{"id": "pbr-material", "choices": {"scene": "photo", "surface": "wood"}}],
            },
            400,
        )
        self.assertEqual(self.api("plan", {"prompt": "1", "styles": ["pbr-material"]})["images"], 5)
        self.api("plan", {"tasks": [{"op": "compose", "prompt": "ok"}, {"op": "bad"}]}, 400)
        self.assertEqual(self.api("jobs")["jobs"], [])

    def test_config_and_local(self):
        config = {"defaults": {"quality": "high", "ratio": "16:9", "resolution": "uhd"}}
        self.api("workspaces/my-pack", config, method="PUT")
        self.api("workspaces/private", {"defaults": {"apiKey": "x"}}, 400, method="PUT")
        self.assertEqual(
            self.api("plan", {"workspace": "my-pack", "prompt": "hi"})["tasks"][0]["options"]["size"],
            "3840x2160",
        )
        data = {
            "workspace": "my-pack",
            "requestId": "test-1",
            "tasks": [
                {"op": "inspect", "refs": [str(self.sample)]},
                {"op": "compose", "prompt": "你好"},
                {"op": "split-orm", "refs": [str(self.sample)]},
            ],
        }
        self.api("jobs", data, 202)
        self.assertEqual(self.api("jobs", data, 202)["id"], "test-1")
        self.api("jobs", {**data, "workspace": "changed"}, 400)
        result = self.wait("test-1")
        self.assertEqual(result["tasks"][0]["result"]["width"], 64)
        channels = [o["path"] for o in result["tasks"][2]["result"]["outputs"]]
        packed = self.api("jobs", {"op": "pack-orm", "refs": channels}, 202)
        path = self.wait(packed["id"])["tasks"][0]["result"]["outputs"][0]["path"]
        with Image.open(path) as img:
            self.assertEqual(img.getpixel((0, 0)), (224, 128, 48))
        self.access.close()
        self.access.start()
        self.assertEqual(self.api("jobs/test-1"), result)
        self.assertEqual(self.api("workspaces/my-pack")["defaults"], config["defaults"])

    def test_cancel(self):
        started = threading.Event()

        def fake(controller, plan, provider, secret, directory, cancel, report):
            report("", "prepare", "loading", None)
            started.set()
            cancel.wait(3)
            return {}

        with patch("backend.agent_tools.jobs.run_task", fake):
            job = self.api("jobs", {"tasks": [{"op": "compose", "prompt": "ok"}] * 3, "parallel": 1}, 202)
            self.assertTrue(started.wait(2))
            self.api("jobs/" + job["id"] + "/cancel", {})
            result = self.wait(job["id"], "cancelled")
            self.assertTrue(all(t["status"] == "cancelled" for t in result["tasks"]))

    def test_settings_enable_and_disable(self):
        from backend.web_api import WebApi

        self.controller.local_agent = self.access
        api = WebApi(self.controller)
        self.assertTrue(api.agent_tools("status")["running"])
        old_token = self.access.server.token
        self.assertFalse(api.agent_tools("disable")["running"])
        self.assertFalse((self.access.root / "connection.json").exists())
        with patch("backend.agent_tools.server.install"):
            state = api.agent_tools("enable")
            self.assertTrue(state["running"])
            self.assertNotIn(old_token, json.dumps(state))
            self.assertEqual(state["prompt"], PROMPT)
            self.api("keys", status=401, headers={"Authorization": "Bearer " + old_token})
            self.access.close()
            self.access.initialize()
            self.assertTrue(api.agent_tools("status")["running"])
            self.assertFalse(api.agent_tools("disable")["running"])
            self.access.initialize()
            self.assertFalse(api.agent_tools("status")["running"])

    def test_saved_profile_and_tier(self):
        upstream = self.provider(False)
        key = self.controller.store.add_key("QA", "dummy-test-only", upstream["baseUrl"])
        data = {"keyId": key, "prompt": "林间小屋", "model": "gpt-image-2"}
        with patch.object(
            self.controller.store,
            "latest_payload",
            return_value={
                "appModels": {
                    "imageModels": ["gpt-image-2"],
                    "tier": {
                        "imageEditing": False,
                        "webSearch": False,
                        "maxResolution": 1536,
                        "qualities": ["medium"],
                        "formats": ["png"],
                        "visualSkills": False,
                    },
                }
            },
        ):
            for extra in (
                {"quality": "max"},
                {"format": "webp"},
                {"styles": ["pbr-material"]},
                {"ratio": "16:9", "resolution": "hd"},
                {"size": "2560x1440"},
                {"refs": [str(self.sample)]},
                {"background": "transparent"},
            ):
                self.api("jobs", {**data, **extra}, 400)
            self.assertFalse(self.received)
            job = self.api("jobs", {**data, "ratio": "auto", "resolution": "uhd"}, 202)
            result = self.wait(job["id"])
            self.assertEqual(json.loads(self.received[0][1])["size"], "auto")
            self.assertEqual(self.received[0][2], "Bearer dummy-test-only")
            self.assertNotIn("dummy-test-only", json.dumps(result))
            self.assertEqual(
                self.controller.list_image_sets()["sets"][0]["setId"],
                result["tasks"][0]["result"]["setId"],
            )

    def test_current_key_is_automatic_and_overridable_for_one_job(self):
        upstream = self.provider(False)
        store = self.controller.store
        self.assertIsNone(self.api("current")["key"])
        self.api("jobs", {"prompt": "海"}, 400)
        first = store.add_key("first", "first-credential", upstream["baseUrl"])
        second = store.add_key("current", "second-credential", upstream["baseUrl"])
        self.controller.set_active_key(second)
        self.assertEqual(self.api("status")["activeKeyId"], second)
        current = self.api("current")
        self.assertEqual(current["key"]["id"], second)
        self.assertNotIn("first", json.dumps(current))
        self.assertEqual([k["active"] for k in self.api("keys")["keys"]], [False, True])
        data = {"prompt": "海", "requestId": "active-default"}
        self.assertEqual(self.api("plan", data)["tasks"][0]["keyId"], second)
        job = self.api("jobs", data, 202)
        self.wait(job["id"])
        self.assertEqual(self.received[-1][2], "Bearer second-credential")
        override = self.api("jobs", {"prompt": "山", "keyId": first}, 202)
        self.wait(override["id"])
        self.assertEqual(self.received[-1][2], "Bearer first-credential")
        self.assertEqual(store.active_key_id(), second)
        self.api("jobs", {"prompt": "海", "keyId": "missing"}, 400)
        self.api("jobs", {"prompt": "海", "keyId": ""}, 400)
        store.delete_key(second)
        self.assertEqual(self.api("current")["key"]["id"], first)
        self.assertEqual(self.api("jobs", data, 202)["id"], job["id"])
        self.assertEqual(len(self.received), 2)

    def test_batch_key_snapshot_and_external_isolation(self):
        store = self.controller.store
        first, second = [store.add_key(name, name, "https://example.com/v1") for name in ("one", "two")]
        self.controller.set_active_key(second)
        with patch.object(store, "active_key_id", side_effect=[second, first]) as active:
            batch = self.api("plan", {"tasks": [{"prompt": "甲"}, {"prompt": "乙"}, {"prompt": "丙", "keyId": first}]})
            self.assertEqual([task["keyId"] for task in batch["tasks"]], [second, second, first])
            active.assert_called_once()
        self.api("workspaces/alt", {"defaults": {"keyId": first}}, method="PUT")
        self.assertEqual(self.api("plan", {"workspace": "alt", "prompt": "灯"})["tasks"][0]["keyId"], first)
        with patch.object(store, "active_key_id", side_effect=AssertionError("account access")):
            self.api("plan", {"op": "compose", "prompt": "城市"})
            plan = self.api("plan", {"prompt": "灯", "model": "external", "provider": {"baseUrl": "https://example.com"}})
            self.assertIsNone(plan["tasks"][0]["keyId"])

    def test_external_batch(self):
        data = {
            "provider": self.provider(),
            "defaults": {"model": "fixture-xl"},
            "tasks": [{"prompt": "商品"}, {"prompt": "调色", "refs": [str(self.sample)]}],
        }
        headers = {"X-Mirra-Provider-Key": "temporary-test-key"}
        self.api(
            "jobs",
            {"prompt": "a", "keyId": "existing", "model": "model", "provider": data["provider"]},
            400,
            headers=headers,
        )
        self.api(
            "jobs", {"prompt": "a", "provider": {"baseUrl": "http://example.com"}}, 400, headers=headers
        )
        self.api("plan", data)
        self.assertEqual(self.received, [])
        job = self.api("jobs", data, 202, headers=headers)
        result = self.wait(job["id"])
        self.assertEqual(len(self.received), 2)
        for path, body, bearer in self.received:
            self.assertEqual(bearer, "Bearer temporary-test-key")
            if path.endswith("generations"):
                self.assertEqual(json.loads(body), {"model": "fixture-xl", "prompt": "商品"})
            else:
                self.assertTrue(path.endswith("edits"))
                self.assertIn(self.sample.read_bytes(), body)
        self.assertNotIn("temporary-test-key", json.dumps(result))
        self.assertNotIn(b"temporary-test-key", (self.root / "agent/jobs.db").read_bytes())
        self.assertEqual(self.api("keys")["keys"], [])
        for task in result["tasks"]:
            self.assertTrue(Path(task["result"]["outputs"][0]["path"]).is_file())

    def test_pbr_flow(self):
        job = self.api(
            "jobs",
            {"op": "pbr", "prompt": "tile", "model": "fixture", "provider": self.provider(False)},
            202,
        )
        outputs = self.wait(job["id"])["tasks"][0]["result"]["outputs"]
        self.assertEqual([o["role"] for o in outputs], ["reference", "base", "normal", "depth", "orm"])
        self.assertEqual(
            [x[0] for x in self.received], ["/v1/images/generations"] + ["/v1/images/edits"] * 4
        )
