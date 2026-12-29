"""Read the same declarative recipes the desktop UI uses. No JavaScript execution."""

from __future__ import annotations

import json
import math
from functools import lru_cache
from pathlib import Path
from typing import Any

from PIL import Image

from ..image_editor import IMAGE_SIZES_BY_RATIO
from ..pixel_grid import LONGEST_EDGES, pixel_grid_options, prepare_pixel_grid_outputs
from ..platform import resource_path


@lru_cache(maxsize=1)
def catalog():
    raw = resource_path("frontend/scripts/visual-skill-catalog.js").read_text("utf-8-sig")
    rows, _ = json.JSONDecoder().raw_decode(raw.split("const IMAGE_VISUAL_SKILLS =", 1)[1].lstrip())
    return {row["id"]: row for row in rows}


def styles():
    return [
        dict(
            id=s["id"],
            name=s["name"],
            summary=s.get("summary", ""),
            tags=s.get("tags", []),
            agent=bool(s.get("agent")),
            edit=bool(s.get("edit")),
            steps=[step["id"] for step in s["steps"]],
        )
        for s in catalog().values()
    ]


def compose(prompt: str, selected: list) -> dict[str, Any]:
    if not isinstance(prompt, str) or not isinstance(selected, list):
        raise ValueError("prompt 需要文本，styles 需要数组")
    prompt = prompt.strip()
    blocks, resolved, instructions = [], {}, []
    for selection in selected:
        if isinstance(selection, str):
            selection = {"id": selection}
        if not isinstance(selection, dict) or set(selection) - {"id", "choices"}:
            raise ValueError("风格使用 id 和 choices")
        name, given = selection.get("id"), selection.get("choices", {})
        if (
            not isinstance(given, dict)
            or not isinstance(name, str)
            or name not in catalog()
            or name in resolved
        ):
            raise ValueError("风格不存在、重复或选项格式错误，请先查询 styles")
        skill = catalog()[name]
        choices, rows = {}, []
        for step in skill["steps"]:
            if any(choices.get(k) not in allowed for k, allowed in step.get("when", {}).items()):
                continue
            key = step["id"]
            enabled = [c for c in step["choices"] if c["id"] != choices.get(step.get("exclude"))]
            value = str(given[key]) if key in given else enabled[0]["id"]
            item = next((c for c in enabled if c["id"] == value), None)
            if not item:
                raise ValueError(f"{name}.{key} 可选 " + ", ".join(c["id"] for c in enabled))
            choices[key] = value
            rows.append(item)
        if set(given) - set(choices):
            raise ValueError(f"{name} 当前分支没有选项 " + ", ".join(sorted(set(given) - set(choices))))
        resolved[name] = choices
        agents = [s["agent"] for s in [skill, *rows] if s.get("agent")]
        instructions.extend(agents)
        blocks.append(
            "\n".join(
                [
                    skill["name"],
                    skill.get("prompt", ""),
                    *(f"{c['name']}：{c['prompt']}" for c in rows if c.get("prompt")),
                    *("Agent 规划：" + a for a in agents),
                ]
            )
        )
    result = prompt
    if blocks:
        result += (
            "\n\n【已选视觉风格】\n按用户的主题、参考图和所选输出规格使用下列配方。按现有素材理解模板变量，组合多个风格时融合相容特征。\n\n"
            + "\n\n".join(blocks)
        )
    if len(result) > 32000:
        raise ValueError("合成提示词超过 32000 字符")
    return {
        "prompt": result,
        "choices": resolved,
        "needsAgent": bool(instructions),
        "instructions": instructions,
    }


def size_for(ratio, resolution, fixed=False):
    if ratio not in IMAGE_SIZES_BY_RATIO and ratio != "auto":
        raise ValueError("未知画幅比例")
    if resolution not in LONGEST_EDGES:
        raise ValueError("resolution 仅支持 sd / hd / uhd")
    if ratio == "auto":
        if resolution == "sd":
            return "auto"
        ratio = "1:1"
    if fixed:
        sizes = {"1:1": "1024x1024", "3:2": "1536x1024", "2:3": "1024x1536"}
        if ratio not in sizes or resolution != "sd":
            raise ValueError("这个固定尺寸模型仅支持 sd 及 1:1、3:2、2:3")
        return sizes[ratio]
    w, h = map(int, ratio.split(":"))
    edge = LONGEST_EDGES[resolution]
    while True:
        short = math.floor(edge * min(w, h) / max(w, h) / 16 + 0.5) * 16
        if edge * short <= 8_294_400:
            return f"{edge}x{short}" if w >= h else f"{short}x{edge}"
        edge -= 16


@lru_cache(maxsize=1)
def map_recipes():
    raw = resource_path("frontend/scripts/pbr-workflow.js").read_text("utf-8-sig")
    return json.JSONDecoder().raw_decode(raw.split("const PBR_MAP_RECIPE =", 1)[1].lstrip())[0]


def map_prompt(channel, title):
    hint = "材质描述，仅用于判别材质：" + title[:1600] + "\n" if channel in ("base", "orm") else ""
    return (
        "只输出一张与参考图逐像素对齐的贴图。保持视角、轮廓和遮挡关系。不要画文字、图例、色标、边框或分屏。\n"
        + hint
        + map_recipes()[channel]
        + ("\n灰度 R=G=B。" if channel == "depth" else "")
        + ("\n数值按线性数据写入，禁用色调映射和伽马校正。" if channel != "base" else "")
    )


def gray_orm(image):
    colors = list(image.convert("RGBA").resize((192, 192), Image.Resampling.NEAREST).getdata())
    spread = [max(r, g, b) - min(r, g, b) for r, g, b, a in colors if a >= 128]
    return not spread or (
        sum(spread) < 4 * len(spread) and sum(d >= 16 for d in spread) < 0.002 * len(spread)
    )


LOCAL = {"pixel": 1, "pack-orm": 3, "split-orm": 1, "inspect": 1}


def local_tool(task, directory: Path):
    op = task["op"]
    paths = list(map(Path, task["refs"]))
    directory.mkdir(exist_ok=False, parents=True)
    outputs = []

    def write(img, label):
        dest = directory / f"{label}.png"
        img.save(dest, "PNG")
        outputs.append({"role": label, "path": str(dest), "width": img.width, "height": img.height})

    if op == "pixel":
        mode = pixel_grid_options(
            {"style": task.get("style", "auto"), "palette": task.get("palette", "auto")}, "png"
        )
        result = prepare_pixel_grid_outputs(
            paths[0].read_bytes(), mode, "png", LONGEST_EDGES[task.get("resolution", "sd")]
        )
        for label, data in [("standard", result.standard), ("native", result.native)]:
            if data:
                dest = directory / (label + (".gif" if data.startswith(b"GIF") else ".png"))
                dest.write_bytes(data)
                outputs.append({"role": label, "path": str(dest)})
        return {"matched": result.matched, "outputs": outputs}
    if op == "pack-orm":
        channels = []
        for path in paths:
            with Image.open(path) as image:
                channels.append(image.convert("L"))
        if len({im.size for im in channels}) != 1:
            raise ValueError("AO、粗糙度和金属度的尺寸必须相同")
        write(Image.merge("RGB", channels), "ORM")
    else:
        with Image.open(paths[0]) as image:
            if op == "inspect":
                return {
                    "width": image.width,
                    "height": image.height,
                    "format": image.format,
                    "mode": image.mode,
                    "frames": image.n_frames if hasattr(image, "n_frames") else 1,
                    "outputs": [],
                }
            for channel, name in zip(image.convert("RGB").split(), ["AO", "Roughness", "Metallic"]):
                write(channel, name)
    return {"outputs": outputs}
