from __future__ import annotations

import ctypes
import io
import sys
from functools import lru_cache
from pathlib import Path

from PIL import Image


STYLES = ("auto", "close", "flat", "perspective", "rpg")
PALETTES = ("auto", "lcd", "ega", "mono", "true-color")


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
    lib.pixel_grid_free.argtypes = (ctypes.c_void_p, ctypes.c_uint32)
    lib.pixel_grid_free.restype = None
    return lib


def recover_pixel_grid(data: bytes, mode: tuple[int, int], output_format: str) -> bytes:
    lib = _engine()
    length = ctypes.c_uint32()
    output = lib.pixel_grid_process(data, len(data), *mode, ctypes.byref(length))
    if not output:
        raise ValueError("像素网格恢复失败，请检查源图尺寸和格式")
    try:
        recovered = ctypes.string_at(output, length.value)
    finally:
        lib.pixel_grid_free(output, length.value)
    if output_format in {"png", "gif"}:
        return recovered
    with Image.open(io.BytesIO(recovered)) as image:
        buffer = io.BytesIO()
        if output_format == "jpeg":
            image = image.convert("RGB")
        image.save(buffer, format=output_format.upper(), quality=75)
    return buffer.getvalue()
