"""
КНЦДИЗ — Казахский научный центр дерматологии и инфекционных заболеваний.

Прейскурант: https://kncdiz.kz/ru/uslugi/preiskuran_medicinskih_uslug/
HTML-таблица: №, Наименование услуг, Единица измерения, Стоимость тенге
"""
from __future__ import annotations

import logging
import re
from typing import List

import httpx
from bs4 import BeautifulSoup

from app.parsers.base import BaseSiteParser, RawRow
from app.utils.retry import async_retry

logger = logging.getLogger(__name__)

_URL = "https://kncdiz.kz/ru/uslugi/preiskuran_medicinskih_uslug/"
_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120",
    "Accept-Language": "ru-RU,ru;q=0.9",
}


def _parse_price(text: str) -> float | None:
    cleaned = re.sub(r"[^\d.,]", "", text.replace(" ", "")).replace(",", ".")
    try:
        return float(cleaned) if cleaned else None
    except ValueError:
        return None


class KncdizkzParser(BaseSiteParser):
    parser_class = "KncdizkzParser"
    source_url = "https://kncdiz.kz"

    @async_retry(max_attempts=3, delay=2.0)
    async def fetch_rows(self) -> List[RawRow]:
        async with httpx.AsyncClient(headers=_HEADERS, timeout=30, follow_redirects=True) as client:
            resp = await client.get(_URL)
            resp.raise_for_status()

        soup = BeautifulSoup(resp.text, "html.parser")
        rows: List[RawRow] = []

        current_category = "Медицинские услуги"
        for table in soup.find_all("table"):
            # Detect section heading above each table
            prev = table.find_previous(["h2", "h3", "h4", "strong", "b"])
            if prev:
                heading = prev.get_text(strip=True)
                if len(heading) > 3:
                    current_category = heading

            for tr in table.find_all("tr"):
                tds = tr.find_all("td")
                if len(tds) < 3:
                    continue
                # Columns: №, Наименование, Единица, Стоимость
                name_idx, price_idx = 1, 3
                if len(tds) == 3:
                    name_idx, price_idx = 0, 2

                name = tds[name_idx].get_text(strip=True)
                price_text = tds[price_idx].get_text(strip=True)
                if not name or name.lower() in ("наименование", "услуг", "наименование услуг"):
                    continue

                price = _parse_price(price_text)
                if price is None or price <= 0:
                    continue

                rows.append(RawRow(
                    name=name,
                    price=price,
                    category=current_category,
                    currency="KZT",
                ))

        logger.info("КНЦДИЗ: parsed %d rows", len(rows))
        return rows
