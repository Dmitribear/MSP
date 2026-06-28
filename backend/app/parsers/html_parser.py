"""HTML parser — extracts price tables from HTML content via BeautifulSoup."""
from __future__ import annotations

import re
from typing import List

from .base import BaseFileParser, RawRow, find_columns, parse_price

_PRICE_RE = re.compile(r"\d[\d\s.,]*")


class HtmlParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        lower = filename.lower()
        return lower.endswith((".html", ".htm")) or content.lstrip()[:5].lower() == b"<!doc"

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        try:
            from bs4 import BeautifulSoup
        except ImportError as exc:
            raise RuntimeError("beautifulsoup4 is required for HTML parsing") from exc

        soup = BeautifulSoup(content, "html.parser")
        rows: List[RawRow] = []

        for table in soup.find_all("table"):
            grid = []
            for tr in table.find_all("tr"):
                row = [td.get_text(strip=True) for td in tr.find_all(["td", "th"])]
                if row:
                    grid.append(row)
            if grid:
                rows.extend(_extract_table(grid))

        return rows


def _extract_table(grid: list[list[str]]) -> List[RawRow]:
    from .csv_parser import _extract
    return _extract(grid)
