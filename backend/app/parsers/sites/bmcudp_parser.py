"""
БМЦ УДП РК — Больница медицинского центра Управления делами Президента.

Прейскурант (казахский): https://bmcudp.kz/kz/services/tsena-dlya-grazhdan-respubliki-kazakhstan/
Обходим все подкатегории, каждая — отдельная HTML-страница с таблицей.
Колонки: р/с №, Қызметтер атауы, Өлшем бірлігі, Бағасы (теңге)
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

_BASE = "https://bmcudp.kz"
_INDEX = "/kz/services/tsena-dlya-grazhdan-respubliki-kazakhstan/"
_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120",
    "Accept-Language": "kk-KZ,kk;q=0.9,ru;q=0.8",
}

# Category slug → Russian name mapping for normalization
_SLUG_TO_CATEGORY: dict[str, str] = {
    "dariger-qabyldauy": "Консультации врачей",
    "klinikalyq-diagnostikalyq-zertkhana": "Лабораторная диагностика",
    "udz-diagnostika": "УЗИ диагностика",
    "kt-zhane-mrt": "КТ и МРТ",
    "rentgendiagnostika": "Рентгенодиагностика",
    "funktsiyalyq-diagnostika-qyzmetteri": "Функциональная диагностика",
    "stomatologiya": "Стоматология",
    "ginekologiya-qyzmetteri": "Гинекология",
    "khirurgiya-qyzmetteri": "Хирургия",
    "fizioterapiya-qyzmetteri": "Физиотерапия",
    "oftalmologiya-qyzmetteri": "Офтальмология",
    "otorinolaringologiya-qyzmetteri": "Оториноларингология",
    "dermatovenerologiya-qyzmetteri": "Дерматовенерология",
    "emsharalyq-kabinet": "Процедурный кабинет",
    "allergolog-qyzmetteri": "Аллергология",
    "urologiya-qyzmetteri": "Урология",
    "endoskopiya-qyzmetteri": "Эндоскопия",
}


def _parse_price(text: str) -> float | None:
    cleaned = re.sub(r"[^\d.,]", "", text.replace("\xa0", "").replace(" ", "")).replace(",", ".")
    try:
        return float(cleaned) if cleaned else None
    except ValueError:
        return None


def _slug_from_url(url: str) -> str:
    parts = url.rstrip("/").split("/")
    return parts[-1] if parts else ""


class BmcudpParser(BaseSiteParser):
    parser_class = "BmcudpParser"
    source_url = "https://bmcudp.kz"

    @async_retry(max_attempts=3, delay=2.0)
    async def fetch_rows(self) -> List[RawRow]:
        rows: List[RawRow] = []

        async with httpx.AsyncClient(headers=_HEADERS, timeout=30, follow_redirects=True) as client:
            # 1. Get index page to extract subcategory links
            resp = await client.get(_BASE + _INDEX)
            resp.raise_for_status()
            soup = BeautifulSoup(resp.text, "html.parser")

            links: list[str] = []
            for a in soup.find_all("a", href=True):
                href: str = a["href"]
                if _INDEX in href and href != _INDEX:
                    full = href if href.startswith("http") else _BASE + href
                    if full not in links:
                        links.append(full)

            if not links:
                logger.warning("BmcUDP: no subcategory links found on index page")
                return rows

            logger.info("BmcUDP: found %d subcategory pages", len(links))

            # 2. Parse each subcategory page
            for url in links:
                try:
                    page_rows = await self._parse_page(client, url)
                    rows.extend(page_rows)
                except Exception as exc:
                    logger.warning("BmcUDP: failed to parse %s: %s", url, exc)

        logger.info("BmcUDP: total %d rows", len(rows))
        return rows

    async def _parse_page(self, client: httpx.AsyncClient, url: str) -> List[RawRow]:
        resp = await client.get(url)
        resp.raise_for_status()
        soup = BeautifulSoup(resp.text, "html.parser")

        slug = _slug_from_url(url)
        category = _SLUG_TO_CATEGORY.get(slug, "Медицинские услуги")

        page_rows: List[RawRow] = []
        for table in soup.find_all("table"):
            for tr in table.find_all("tr"):
                tds = tr.find_all("td")
                if len(tds) < 3:
                    continue
                # Columns: №, Қызметтер атауы, Өлшем бірлігі, Бағасы
                name_idx = 1
                price_idx = len(tds) - 1

                name = tds[name_idx].get_text(strip=True)
                price_text = tds[price_idx].get_text(strip=True)

                if not name or len(name) < 3:
                    continue

                price = _parse_price(price_text)
                if price is None or price <= 0:
                    continue

                page_rows.append(RawRow(
                    name=name,
                    price=price,
                    category=category,
                    currency="KZT",
                ))

        return page_rows
