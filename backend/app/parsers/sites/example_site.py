"""
Example site parser — template for adding new clinic crawlers.

To add a new clinic:
  1. Copy this file, rename the class.
  2. Set parser_class to a unique slug that matches ParserSource.parser_class in DB.
  3. Implement fetch_rows().
  4. Register the class in app/parsers/sites/__init__.py REGISTRY dict.
"""
from __future__ import annotations

import logging
from typing import List

import httpx

from app.parsers.base import BaseSiteParser, RawRow
from app.utils.retry import async_retry

logger = logging.getLogger(__name__)


class ExampleClinicParser(BaseSiteParser):
    parser_class = "ExampleClinicParser"
    source_url = "https://example-clinic.kz/prices"

    @async_retry(max_attempts=3, delay=2.0)
    async def fetch_rows(self) -> List[RawRow]:
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                response = await client.get(self.source_url)
                response.raise_for_status()
        except Exception as exc:
            logger.warning("ExampleClinicParser failed to fetch: %s", exc)
            return []

        # Parse HTML with BeautifulSoup
        from bs4 import BeautifulSoup
        from app.parsers.html_parser import HtmlParser

        parser = HtmlParser()
        return parser.parse("page.html", response.content)
