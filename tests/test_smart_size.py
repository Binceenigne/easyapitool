import json
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import httpx2
from PIL import Image

import app
import backend.controller_mixins.image_files as image_files
import backend.controller_mixins.image_reasoning as reasoning
import backend.image_editor as images
from mirra_agents import run_agent
from mirra_agents.composition import preview_text
from tests.test_agents_runtime import sse_response


class SmartSizeTests(unittest.TestCase):
    def exercise(self, mode="instant", resolution="hd", count=1, ceiling=3840, size="auto", smart=True, ratio="16:9"):
        calls, images_sent, events = [], [], []
        profile = {"imageModels": ["gpt-image-2.6-flare"], "defaultImage": "gpt-image-2.6-flare",
                   "tier": {"imageEditing": False, "maxResolution": ceiling, "maxReferences": 0, "webSearch": False,
                            "reasoningModels": [] if mode == "instant" else ["gpt-6-luna"],
                            "reasoningEfforts": ["medium"], "reasoningModes": ["instant", "flash"]},
                   "continuation": {"model": "gpt-6-luna", "effort": "low"},
                   "reasoningCapabilities": {"gpt-6-luna": {"efforts": ["medium"]}},
                   "reasoningModes": {"instant": {"model": "", "effort": ""},
                                      "flash": {"model": "gpt-6-luna", "effort": "medium"}}}
        controller = app.AppController.__new__(app.AppController)
        controller.store = SimpleNamespace(latest_payload=lambda key: {"appModels": profile},
            get_key_record=lambda key: {"id": key, "base_url": "https://provider.test/v1"}, get_secret=lambda key: "fixture")

        def handler(request):
            body = json.loads(request.content)
            calls.append((request.headers["X-Mirra-Reasoning-Mode"], body))
            reply = {"aspectRatio": ratio}
            if mode != "instant":
                reply["text"] = "横向构图。\n<<<FINAL_PROMPT>>>宽阔的河谷"
            return sse_response(json.dumps(reply, ensure_ascii=False))

        def sdk(request, **kwargs):
            request.http_client = httpx2.AsyncClient(transport=httpx2.MockTransport(handler))
            return run_agent(request, **kwargs)

        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            final = root / "final.png"
            Image.new("RGB", (12, 8), "blue").save(final)

            def generate(_base, _secret, request, output_dir, **kwargs):
                images_sent.append(request.fields)
                return {"ok": True, "path": str(final), "uri": final.as_uri(), "format": "png", "width": 12, "height": 8}

            controller._run_sdk_agent = sdk
            controller.image_generator = SimpleNamespace(generate=generate)
            with patch.object(image_files, "generated_pictures_dir", return_value=root / "Pictures"), patch.object(reasoning, "app_data_dir", return_value=root / "data"):
                result = controller.generate_image("key", "河谷", [], {
                    "requestId": "batch", "aspectRatio": "auto", "size": size, "resolution": resolution,
                    "smartSize": smart, "imageCount": count, "reasoningMode": mode, "webSearchEnabled": False,
                }, events.append)
        return result, calls, images_sent, events

    def test_once_per_instant_batch_on_a_key_without_editing_or_advanced_models(self):
        result, calls, images_sent, events = self.exercise(count=3)
        self.assertTrue(result["ok"], result.get("error"))
        self.assertEqual(len(calls), 1)
        mode, body = calls[0]
        self.assertEqual((mode, body["model"], body["reasoning"]["effort"]), ("composition", "gpt-6-luna", "low"))
        self.assertEqual(list(body["text"]["format"]["schema"]["properties"]), ["aspectRatio"])
        self.assertFalse(body.get("tools"))
        self.assertEqual(result["reasoningUsage"]["callCount"], 1)
        self.assertEqual(result["reasoningUsage"]["totalTokens"], 13)
        self.assertEqual([f["size"] for f in images_sent], ["2560x1440"] * 3)
        self.assertTrue(all(f["prompt"] == "河谷" and "smartSize" not in f for f in images_sent))
        self.assertFalse(any(e["type"].startswith("react_") for e in events))

    def test_instant_ultrawide_uses_full_long_edge(self):
        result, calls, images_sent, _ = self.exercise(resolution="uhd", ratio="21:9")
        self.assertTrue(result["ok"], result.get("error"))
        self.assertEqual(len(calls), 1)
        self.assertEqual(images_sent[0]["size"], "3840x1648")

    def test_flash_reuses_agent_turn_preserves_prompt_and_respects_pixel_limit(self):
        result, calls, images_sent, events = self.exercise(mode="flash", resolution="uhd", ratio="1:1")
        self.assertTrue(result["ok"], result.get("error"))
        self.assertEqual([key for key, _ in calls], ["flash"])
        self.assertEqual(images_sent[0]["size"], "2880x2880")
        self.assertEqual(images_sent[0]["prompt"], "宽阔的河谷")
        self.assertEqual(result["aspectRatio"], "auto")
        self.assertEqual(result["reasoningSummary"], "横向构图。")
        self.assertNotIn("aspectRatio", "".join(e.get("delta", "") for e in events))

    def test_no_spend_for_denied_and_no_extra_call_for_manual_and_legacy(self):
        result, calls, images_sent, _ = self.exercise(ceiling=1536)
        self.assertFalse(result["ok"])
        self.assertIn("分辨率", result["error"])
        self.assertFalse(calls or images_sent)
        for size, smart in [("auto", False), ("1536x1024", True)]:
            result, calls, images_sent, _ = self.exercise(size=size, smart=smart)
            self.assertTrue(result["ok"], result.get("error"))
            self.assertFalse(calls)
            self.assertEqual(images_sent[0]["size"], size)

    def test_valid_grid_for_all_presets_and_no_square_fallback(self):
        for ratio in images.IMAGE_SIZES_BY_RATIO:
            for resolution in ("sd", "hd", "uhd"):
                size = images.size_for(ratio, resolution)
                w, h = map(int, size.split("x"))
                self.assertEqual((w % 16, h % 16), (0, 0))
                self.assertLessEqual(w*h, 8294400)
                self.assertLessEqual(max(w, h), images.LONGEST_EDGES[resolution])
        with self.assertRaises(ValueError):
            images.size_for("wrong", "uhd")
        self.assertEqual(preview_text('{"aspectRatio":"2:3","text":"海报'), "海报")
