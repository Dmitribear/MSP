"""
KDL Олимп — parser via REST JSON API.

API: https://www.kdlolymp.kz/api/analysis
     ?lang=ru-RU&city_id={city_id}&per-page=100&page={page}

Returns paginated JSON; `_meta.pageCount` gives total pages.
"""
from __future__ import annotations

import logging
from typing import List

import httpx

from app.parsers.base import BaseSiteParser, RawRow
from app.utils.retry import async_retry

logger = logging.getLogger(__name__)

# Main cities: id → slug
KDL_CITIES: dict[int, str] = {
    136: "almaty",
    98:  "astana",
    21:  "shymkent",
    15:  "karaganda",
    77:  "pavlodar",
    99:  "aktobe",
}

_BASE = "https://www.kdlolymp.kz/api/analysis"
_HEADERS = {
    "User-Agent":      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120",
    "Accept":          "application/json, */*",
    "Accept-Language": "ru-RU,ru;q=0.9",
    "Referer":         "https://www.kdlolymp.kz/almaty/pricelist/",
    "Origin":          "https://www.kdlolymp.kz",
}


class KDLParser(BaseSiteParser):
    parser_class = "KDLParser"
    source_url   = "https://www.kdlolymp.kz"

    @async_retry(max_attempts=3, delay=2.0)
    async def fetch_rows(self) -> List[RawRow]:
        rows: List[RawRow] = []
        seen_names: set[str] = set()

        async with httpx.AsyncClient(
            headers=_HEADERS,
            timeout=30,
            verify=False,
            follow_redirects=True,
        ) as client:
            for city_id, city_slug in KDL_CITIES.items():
                try:
                    city_rows = await self._fetch_city(client, city_id, city_slug)
                    for r in city_rows:
                        if r.name not in seen_names:
                            seen_names.add(r.name)
                            rows.append(r)
                    logger.info("KDL %s: %d unique rows", city_slug, len(city_rows))
                except Exception as exc:
                    logger.warning("KDL city %s failed: %s", city_slug, exc)

        logger.info("KDL total unique rows: %d", len(rows))
        return rows

    async def _fetch_city(
        self,
        client: httpx.AsyncClient,
        city_id: int,
        city_slug: str,
    ) -> List[RawRow]:
        params = {"lang": "ru-RU", "city_id": city_id, "per-page": 100, "page": 1}
        resp = await client.get(_BASE, params=params)
        resp.raise_for_status()
        data = resp.json()

        total_pages: int = data.get("_meta", {}).get("pageCount", 1)
        items = list(data.get("data", []))

        for page in range(2, total_pages + 1):
            params["page"] = page
            r = await client.get(_BASE, params=params)
            r.raise_for_status()
            items.extend(r.json().get("data", []))

        rows: List[RawRow] = []
        for item in items:
            name = (item.get("translation") or {}).get("title", "").strip()
            if not name:
                continue
            price_obj = item.get("price") or {}
            price_val = price_obj.get("price")
            price = float(price_val) if price_val else None

            category_id = item.get("category_id")
            category = str(category_id) if category_id else None

            rows.append(RawRow(name=name, price=price, category=category, currency="KZT"))

        return rows
