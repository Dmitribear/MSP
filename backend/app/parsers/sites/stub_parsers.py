"""
Stub parsers for ТЗ sites that are currently inaccessible:
  - olymp.kz       — connection timeout
  - helix.kz       — redirects to helix.ru (Russia)
  - medel.kz       — domain parking page
  - aksai_clinic   — DNS resolution failure
  - mck.kz         — parking/placeholder page

Each stub logs a warning and returns an empty list so the scheduler
can include them without crashing. Once the sites become accessible,
replace stub bodies with real HTTP + parsing logic.
"""
from __future__ import annotations

import logging
from typing import List

from app.parsers.base import BaseSiteParser, RawRow

logger = logging.getLogger(__name__)


class OlympKzParser(BaseSiteParser):
    """olymp.kz — currently unreachable (connection timeout)."""
    parser_class = "OlympKzParser"
    source_url = "https://olymp.kz/"

    async def fetch_rows(self) -> List[RawRow]:
        logger.warning("OlympKzParser: site unreachable (timeout). Returning empty.")
        return []


class HelixKzParser(BaseSiteParser):
    """helix.kz — redirects to helix.ru (Russian domain, out of scope)."""
    parser_class = "HelixKzParser"
    source_url = "https://helix.kz/"

    async def fetch_rows(self) -> List[RawRow]:
        logger.warning("HelixKzParser: site redirects to helix.ru. Returning empty.")
        return []


class MedelKzParser(BaseSiteParser):
    """medel.kz — domain parking page, no price data."""
    parser_class = "MedelKzParser"
    source_url = "https://medel.kz/"

    async def fetch_rows(self) -> List[RawRow]:
        logger.warning("MedelKzParser: domain is parked. Returning empty.")
        return []


class AksaiClinicParser(BaseSiteParser):
    """aksai-clinic.kz — DNS resolution failure."""
    parser_class = "AksaiClinicParser"
    source_url = "https://aksai-clinic.kz/"

    async def fetch_rows(self) -> List[RawRow]:
        logger.warning("AksaiClinicParser: DNS resolution failed. Returning empty.")
        return []


class MckKzParser(BaseSiteParser):
    """mck.kz — placeholder/parking page."""
    parser_class = "MckKzParser"
    source_url = "https://mck.kz/"

    async def fetch_rows(self) -> List[RawRow]:
        logger.warning("MckKzParser: site is a parking page. Returning empty.")
        return []
