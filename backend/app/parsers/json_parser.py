"""JSON API response parser.

Handles two common structures:
  1. A list of objects: [{"name": "...", "price": 1000}, ...]
  2. A nested object: {"services": [...], "data": [...], etc.}
"""
from __future__ import annotations

import json
from typing import Any, List

from .base import BaseFileParser, RawRow, parse_price

_NAME_KEYS = ("name", "service", "наименование", "услуга", "title")
_PRICE_KEYS = ("price", "cost", "цена", "стоимость", "сумма", "amount")
_CATEGORY_KEYS = ("category", "категория", "раздел", "group")


def _find_key(obj: dict, candidates: tuple[str, ...]) -> Any:
    for k in candidates:
        if k in obj:
            return obj[k]
        for key in obj:
            if k in key.lower():
                return obj[key]
    return None


def _parse_item(item: dict) -> RawRow | None:
    name = _find_key(item, _NAME_KEYS)
    price_raw = _find_key(item, _PRICE_KEYS)
    if not name or price_raw is None:
        return None
    price = parse_price(price_raw)
    if price is None:
        return None
    category = _find_key(item, _CATEGORY_KEYS)
    return RawRow(
        name=str(name).strip(),
        price=price,
        category=str(category).strip() if category else None,
    )


def _flatten(data: Any) -> List[dict]:
    if isinstance(data, list):
        return [item for item in data if isinstance(item, dict)]
    if isinstance(data, dict):
        for key in ("services", "data", "items", "results", "прайс"):
            if key in data and isinstance(data[key], list):
                return _flatten(data[key])
        return [data]
    return []


class JsonParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        lower = filename.lower()
        return lower.endswith(".json") or content.lstrip()[:1] in (b"[", b"{")

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        try:
            data = json.loads(content.decode("utf-8", errors="replace"))
        except json.JSONDecodeError:
            return []
        rows: List[RawRow] = []
        for item in _flatten(data):
            row = _parse_item(item)
            if row:
                rows.append(row)
        return rows
