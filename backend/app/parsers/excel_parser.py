"""Excel (.xlsx / .xls) file parser."""
from __future__ import annotations

import io
from typing import List

import openpyxl

from .base import BaseFileParser, RawRow, find_columns, parse_price


class ExcelParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        return filename.lower().endswith((".xlsx", ".xls"))

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True, data_only=True)
        rows: List[RawRow] = []
        for ws in wb.worksheets:
            rows.extend(self._parse_sheet(ws))
        return rows

    def _parse_sheet(self, ws) -> List[RawRow]:
        all_rows = list(ws.iter_rows(values_only=True))
        if not all_rows:
            return []
        rows: List[RawRow] = []
        columns = None
        current_category: str | None = None

        for row in all_rows:
            cells = [str(c) if c is not None else "" for c in row]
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
            currency = (
                cells[columns["currency"]].strip()
                if "currency" in columns and len(cells) > columns["currency"]
                else "KZT"
            ) or "KZT"
            rows.append(RawRow(name=name, price=price, category=category, currency=currency))
        return rows
