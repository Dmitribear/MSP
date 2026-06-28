"""DOCX parser — extracts price rows from Word document tables and paragraphs."""
from __future__ import annotations

import io
from typing import List

from .base import BaseFileParser, RawRow, find_columns, parse_price


class DocxParser(BaseFileParser):
    def can_handle(self, filename: str, content: bytes) -> bool:
        return filename.lower().endswith(".docx")

    def parse(self, filename: str, content: bytes) -> List[RawRow]:
        try:
            from docx import Document
        except ImportError as exc:
            raise RuntimeError("python-docx is required for DOCX parsing") from exc

        doc = Document(io.BytesIO(content))
        rows: List[RawRow] = []

        for table in doc.tables:
            grid = [[cell.text for cell in row.cells] for row in table.rows]
            rows.extend(_extract_table(grid))

        return rows


def _extract_table(grid: list[list[str]]) -> List[RawRow]:
    from .csv_parser import _extract
    return _extract(grid)
