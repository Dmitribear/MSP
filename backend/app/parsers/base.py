"""Abstract base classes for all parsers."""
from __future__ import annotations

import re
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import List, Optional

SERVICE_KEYS = ("услуг", "наименование", "service", "name", "процедура", "анализ", "исследование")
PRICE_KEYS = ("цена", "стоимост", "price", "тариф", "сумма", "kzt", "стоим")
CATEGORY_KEYS = ("категор", "category", "раздел", "группа", "секция")
CURRENCY_KEYS = ("валют", "currency")

_DIGITS_RE = re.compile(r"[\d\s.,]+")


@dataclass
class RawRow:
    name: str
    price: Optional[float]
    category: Optional[str] = None
    currency: str = "KZT"


def parse_price(value: object) -> Optional[float]:
    """Extract a numeric price from messy cell values like '38 500 ₸' or '7,500'."""
    if value is None:
        return None
    if isinstance(value, (int, float)):
        v = float(value)
        return v if v > 0 else None
    text = str(value).strip()
    match = _DIGITS_RE.search(text)
    if not match:
        return None
    token = match.group().strip().replace(" ", "").replace(" ", "")
    if "," in token and "." in token:
        token = token.replace(",", "")
    elif "," in token:
        head, _, tail = token.rpartition(",")
        token = f"{head}.{tail}" if len(tail) in (1, 2) else token.replace(",", "")
    try:
        v = float(token)
        return v if v > 0 else None
    except ValueError:
        return None


def _match_column(header: str, keys: tuple[str, ...]) -> bool:
    lowered = header.lower()
    return any(key in lowered for key in keys)


def find_columns(header: list[str]) -> Optional[dict[str, int]]:
    columns: dict[str, int] = {}
    for index, cell in enumerate(header):
        title = str(cell or "")
        if "service" not in columns and _match_column(title, SERVICE_KEYS):
            columns["service"] = index
        elif "price" not in columns and _match_column(title, PRICE_KEYS):
            columns["price"] = index
        elif "category" not in columns and _match_column(title, CATEGORY_KEYS):
            columns["category"] = index
        elif "currency" not in columns and _match_column(title, CURRENCY_KEYS):
            columns["currency"] = index
    return columns if "service" in columns and "price" in columns else None


# ── File-format parsers ───────────────────────────────────────────────────────

class BaseFileParser(ABC):
    """Parses a raw bytes payload into a list of RawRow."""

    @abstractmethod
    def can_handle(self, filename: str, content: bytes) -> bool:
        """Return True if this parser can handle the given file."""

    @abstractmethod
    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        """Parse content and return extracted rows."""


# ── Web-source (site) parsers ─────────────────────────────────────────────────

class BaseSiteParser(ABC):
    """
    Fetches and parses price data from one specific website.

    Each clinic that requires web scraping should have its own subclass.
    Register it in app/parsers/sites/__init__.py.
    """

    # Override in subclass, must match ParserSource.parser_class
    parser_class: str = ""
    source_url: str = ""

    @abstractmethod
    async def fetch_rows(self) -> List[RawRow]:
        """
        Fetch the price list and return raw rows.
        Must not raise on network errors — catch them and return [].
        """
