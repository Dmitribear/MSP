"""
Invitro.kz (Алматы) — server-rendered Bitrix catalog parser.

Fetches /analizes/for-doctors/city/ with CITY_ID=137 (Almaty) cookie.
The full catalog (~2100 services) is rendered in one HTML response.
"""
from __future__ import annotations

import logging
import re
from typing import List

import httpx
from bs4 import BeautifulSoup

from app.parsers.base import BaseSiteParser, RawRow

logger = logging.getLogger(__name__)

_CATALOG_URL = "https://invitro.kz/analizes/for-doctors/almaty/"
_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120",
    "Accept-Language": "ru-RU,ru;q=0.9",
}
_PRICE_RE = re.compile(r"[\d\s ]+")


def _clean_price(text: str) -> float | None:
    m = _PRICE_RE.search(text)
    if not m:
        return None
    digits = m.group().replace(" ", "").replace(" ", "").replace("\xa0", "")
    try:
        v = float(digits)
        return v if v > 0 else None
    except ValueError:
        return None


class InvitroParser(BaseSiteParser):
    parser_class = "InvitroParser"
    source_url = _CATALOG_URL

    async def fetch_rows(self) -> List[RawRow]:
        try:
            async with httpx.AsyncClient(timeout=60, follow_redirects=True) as client:
                resp = await client.get(_CATALOG_URL, headers=_HEADERS)
                resp.raise_for_status()
                return _parse_catalog(resp.text)
        except Exception as exc:
            logger.warning("InvitroParser failed: %s", exc)
            return []


def _parse_catalog(html: str) -> List[RawRow]:
    soup = BeautifulSoup(html, "html.parser")
    rows: List[RawRow] = []
    seen: set[str] = set()

    cards = soup.select(".analyzes-item")
    logger.info("Invitro: found %d cards", len(cards))

    for card in cards:
        # Name
        title_el = card.select_one(".analyzes-item__title a, .analyzes-item__title")
        if not title_el:
            continue
        name = title_el.get_text(separator=" ", strip=True)
        # Remove analysis number if present in head
        number_el = card.select_one(".analyzes-item__head--number")
        if number_el:
            number_text = number_el.get_text(strip=True)
            name = name.replace(number_text, "").strip()
        if not name or name in seen:
            continue

        # Price
        price_el = card.select_one(".analyzes-item__total--sum")
        price = _clean_price(price_el.get_text(strip=True)) if price_el else None

        # Category from breadcrumb or section header (not available per-card, use None)
        seen.add(name)
        rows.append(RawRow(name=name, price=price, category=None, currency="KZT"))

    logger.info("Invitro: parsed %d unique services", len(rows))
    return rows
