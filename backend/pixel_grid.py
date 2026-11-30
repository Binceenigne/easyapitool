from __future__ import annotations

import ctypes
import io
import sys
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from PIL import Image


STYLES = ("auto", "close", "flat", "perspective", "rpg")
PALETTES = ("auto", "lcd", "ega", "mono", "true-color")
LONGEST_EDGES = {"sd": 1536, "hd": 2560, "uhd": 3840}


@dataclass(frozen=True)
class PixelGridOutputs:
    standard: bytes
    native: bytes | None
    source_format: str
    matched: bool


def pixel_grid_options(value: object, output_format: str) -> tuple[int, int] | None:
    if value is None:
        return None
    if output_format not in {"png", "jpeg", "webp", "gif"}:
        raise ValueError("像素网格恢复需要 PNG、JPEG、WebP 或 GIF 格式")
    if not isinstance(value, dict) or value.get("style") not in STYLES or value.get("palette") not in PALETTES:
        raise ValueError("像素画的画面类型或色板无效")
    return STYLES.index(value["style"]), PALETTES.index(value["palette"])


@lru_cache(maxsize=1)
def _engine() -> ctypes.CDLL:
    root = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parents[1]))
    try:
        lib = ctypes.CDLL(str(root / "resources/pixel-grid/mirra_pixel_grid.dll"))
    except OSError as exc:
        raise ValueError("无法加载像素网格恢复组件") from exc
    lib.pixel_grid_process.argtypes = (
        ctypes.c_char_p, ctypes.c_uint32, ctypes.c_uint32, ctypes.c_uint32, ctypes.POINTER(ctypes.c_uint32)
    )
    lib.pixel_grid_process.restype = ctypes.c_void_p
    lib.pixel_grid_scale.argtypes = (
        ctypes.c_char_p, ctypes.c_uint32, ctypes.c_uint32, ctypes.POINTER(ctypes.c_uint32)
    )
    lib.pixel_grid_scale.restype = ctypes.c_void_p
    lib.pixel_grid_free.argtypes = (ctypes.c_void_p, ctypes.c_uint32)
    lib.pixel_grid_free.restype = None
    return lib


def _transform(operation: str, data: bytes, *options: int) -> bytes:
    lib = _engine()
    length = ctypes.c_uint32()
    output = getattr(lib, operation)(data, len(data), *options, ctypes.byref(length))
    if not output:
        error = "像素画放大失败" if operation == "pixel_grid_scale" else "像素网格恢复失败"
        raise ValueError(f"{error}，请检查源图尺寸和格式")
    try:
        return ctypes.string_at(output, length.value)
    finally:
        lib.pixel_grid_free(output, length.value)


def prepare_pixel_grid_outputs(
    data: bytes, mode: tuple[int, int], output_format: str, longest_edge: int
) -> PixelGridOutputs:
    recovered = _transform("pixel_grid_process", data, *mode)
    with Image.open(io.BytesIO(data)) as original, Image.open(io.BytesIO(recovered)) as native:
        source_format = str(original.format or "PNG")
        matched = original.size != native.size
        enlarge = matched and longest_edge >= 2 * max(native.size)
    standard = _transform("pixel_grid_scale", recovered, longest_edge) if enlarge else recovered
    if not matched and mode[1] in {0, 4} and source_format.lower() == output_format:
        standard = data
    elif output_format in {"jpeg", "webp"}:
        buffer = io.BytesIO()
        with Image.open(io.BytesIO(standard)) as image:
            if output_format == "jpeg":
                image = image.convert("RGB")
            image.save(buffer, format=output_format.upper(), quality=75)
        standard = buffer.getvalue()
    return PixelGridOutputs(standard, recovered if enlarge else None, source_format, matched)
