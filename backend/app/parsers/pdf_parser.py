"""PDF parser: table extraction first, line-by-line text fallback."""
from __future__ import annotations

import io
import re
from typing import List

import pdfplumber

from .base import BaseFileParser, RawRow, find_columns, parse_price

_LINE_RE = re.compile(
    r"^(.+?)\s+(\d[\d.,]*(?:\s\d{3})*)\s*(?:₸|тг|kzt)?$", re.IGNORECASE
)
_HEADER_WORDS = ("service", "price", "услуг", "цена", "наименование", "валюта", "прайс")


class PdfParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        return filename.lower().endswith(".pdf") or content[:4] == b"%PDF"

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        rows: List[RawRow] = []
        with pdfplumber.open(io.BytesIO(content)) as pdf:
            for page in pdf.pages:
                for table in page.extract_tables():
                    rows.extend(_extract_table(table))
            if rows:
                return rows
            # Fallback to text-line parsing
            for page in pdf.pages:
                text = page.extract_text() or ""
                for line in text.splitlines():
                    row = _parse_line(line)
                    if row:
                        rows.append(row)
        return rows


def _extract_table(table: list) -> List[RawRow]:
    from .csv_parser import _extract
    return _extract([[str(c or "") for c in row] for row in table])


def _parse_line(line: str) -> RawRow | None:
    line = line.strip()
    if not line or any(w in line.lower() for w in _HEADER_WORDS):
        return None
    match = _LINE_RE.match(line)
    if not match:
        return None
    name = match.group(1).strip(" .\t")
    if len(name) < 3 or not any(ch.isalpha() for ch in name):
        return None
    price = parse_price(match.group(2))
    if price is None:
        return None
    return RawRow(name=name, price=price)
