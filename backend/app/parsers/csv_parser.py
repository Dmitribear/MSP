"""CSV file parser with auto-detected delimiter and encoding."""
from __future__ import annotations

import csv
import io
from typing import List

from .base import BaseFileParser, RawRow, find_columns, parse_price


def _decode(content: bytes) -> str:
    for encoding in ("utf-8-sig", "utf-8", "cp1251"):
        try:
            return content.decode(encoding)
        except UnicodeDecodeError:
            continue
    return content.decode("utf-8", errors="replace")


def _sniff_delimiter(sample: str) -> str:
    try:
        return csv.Sniffer().sniff(sample, delimiters=";,\t").delimiter
    except csv.Error:
        return ";" if sample.count(";") >= sample.count(",") else ","


class CsvParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        return filename.lower().endswith(".csv")

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        text = _decode(content)
        delimiter = _sniff_delimiter(text[:2048])
        reader = csv.reader(io.StringIO(text), delimiter=delimiter)
        all_rows = list(reader)
        return _extract(all_rows)


def _extract(grid: list[list[str]]) -> List[RawRow]:
    columns = None
    rows: List[RawRow] = []
    current_category: str | None = None
    for raw_row in grid:
        cells = [str(c) if c is not None else "" for c in raw_row]
        if columns is None:
            cols = find_columns(cells)
            if cols:
                columns = cols
            continue
        non_empty = [c for c in cells if c.strip()]
        if len(non_empty) == 1 and parse_price(non_empty[0]) is None:
            current_category = non_empty[0].strip()
            continue
        name = cells[columns["service"]].strip() if len(cells) > columns["service"] else ""
        price_raw = cells[columns["price"]] if len(cells) > columns["price"] else None
        price = parse_price(price_raw)
        if not name or price is None:
            continue
        category = (
            cells[columns["category"]].strip()
            if "category" in columns and len(cells) > columns["category"]
            else current_category
        )
        rows.append(RawRow(name=name, price=price, category=category))
    return rows
