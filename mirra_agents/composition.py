"""Structured framing shared by the desktop agent and the gateway worker."""

from typing import Any, Literal

from pydantic import BaseModel
from pydantic_core import from_json


class AspectChoice(BaseModel):
    aspectRatio: Literal["9:16", "2:3", "3:4", "1:1", "4:3", "3:2", "16:9", "21:9"]


class AspectPlan(AspectChoice):
    text: str


def preview_text(raw: str) -> str:
    """Show just the public text, even when a chunk ends inside an escape."""
    try:
        partial = from_json(raw, allow_partial="trailing-strings")
    except ValueError:
        return ""
    text = partial.get("text") if isinstance(partial, dict) else None
    return text if isinstance(text, str) else ""


def unpack_turn(output_type: type[AspectChoice], response: dict[str, Any]) -> dict[str, Any]:
    """Validate inside the existing retry boundary, ignoring intermediate tool turns."""
    items = response.get("output") or []
    if any(item.get("type") == "function_call" for item in items):
        return response
    raw = "".join(part.get("text", "") for item in items
                  for part in item.get("content") or [] if part.get("type") == "output_text")
    try:
        choice = output_type.model_validate_json(raw)
    except ValueError as exc:
        raise ConnectionError("智能比例未返回有效画幅，请重试或选择固定比例") from exc
    # Keep all citations and hosted search events for reference selection.
    decoded = []
    for item in items:
        if item.get("type") != "message":
            decoded.append(item)
        elif isinstance(choice, AspectPlan):
            content = [{**part, "text": choice.text} if part.get("type") == "output_text" else part
                       for part in item.get("content") or []]
            decoded.append({**item, "content": content})
    return {**response, "output": decoded}
