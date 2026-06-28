"""Parser dispatcher — auto-detects file format and delegates to the right parser."""
from __future__ import annotations

from typing import List, Tuple

from .base import BaseFileParser, RawRow
from .csv_parser import CsvParser
from .docx_parser import DocxParser
from .excel_parser import ExcelParser
from .html_parser import HtmlParser
from .json_parser import JsonParser
from .pdf_parser import PdfParser

# Order matters — more-specific checks first
_FILE_PARSERS: List[BaseFileParser] = [
    PdfParser(),
    ExcelParser(),
    DocxParser(),
    HtmlParser(),
    JsonParser(),
    CsvParser(),  # last — most permissive
]


def dispatch(filename: str, content: bytes) -> Tuple[str, List[RawRow]]:
    """
    Detect the format of *content* and parse it.

    Returns (format_tag, rows) where format_tag is one of:
    "pdf", "xlsx", "docx", "html", "json", "csv".
    Raises ValueError if no parser can handle the file.
    """
    for parser in _FILE_PARSERS:
        if parser.can_handle(filename, content):
            fmt = _format_tag(parser)
            rows = parser.parse(filename, content)
            return fmt, rows
    raise ValueError(f"Unsupported file format: {filename!r}")


def _format_tag(parser: BaseFileParser) -> str:
    mapping = {
        PdfParser: "pdf",
        ExcelParser: "xlsx",
        DocxParser: "docx",
        HtmlParser: "html",
        JsonParser: "json",
        CsvParser: "csv",
    }
    return mapping.get(type(parser), "unknown")
