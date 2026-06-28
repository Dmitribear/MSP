"""
Gemotest.kz (Алматы) — parser via server-rendered HTML.

Strategy:
  1. Fetch the catalog page with Playwright to get navigation links.
  2. Extract 2-level-deep subcategory URLs: /almaty/catalog/<cat>/<sub>/
  3. Fetch each subcategory page with plain httpx (server-rendered HTML).
  4. Extract .analysis items via BeautifulSoup.
"""
from __future__ import annotations

import logging
import re
from typing import List

import httpx

from app.parsers.base import BaseSiteParser, RawRow

logger = logging.getLogger(__name__)

_CATALOG_URL = "https://gemotest.kz/almaty/catalog/"
_BASE_URL    = "https://gemotest.kz"
_SUBCAT_RE   = re.compile(r"^/almaty/catalog/[^/]+/[^/]+/$")

_HEADERS = {
    "User-Agent":      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120",
    "Accept-Language": "ru-RU,ru;q=0.9",
    "Accept":          "text/html,application/xhtml+xml,*/*",
}


def _parse_page(html: str, category: str | None = None) -> List[RawRow]:
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    rows: List[RawRow] = []
    for card in soup.find_all(class_="analysis"):
        name_el  = card.select_one(".analysis-name")
        price_el = card.select_one(".analysis-price")
        code_el  = card.select_one(".analysis-info__code")
        if not name_el or not price_el:
            continue
        name  = name_el.get_text(strip=True)
        price_text = price_el.get_text(strip=True)
        price = _clean_price(price_text)
        code  = code_el.get_text(strip=True) if code_el else None
        rows.append(RawRow(name=name, price=price, category=category or code, currency="KZT"))
    return rows


def _clean_price(text: str) -> float | None:
    digits = re.sub(r"[^\d]", "", text)
    try:
        v = float(digits)
        return v if v > 0 else None
    except ValueError:
        return None


def _get_subcat_links_from_html(html: str) -> list[str]:
    from bs4 import BeautifulSoup
    soup = BeautifulSoup(html, "html.parser")
    links: set[str] = set()
    for a in soup.find_all("a", href=True):
        if _SUBCAT_RE.match(a["href"]):
            links.add(a["href"])
    return sorted(links)


class GemotestParser(BaseSiteParser):
    parser_class = "GemotestParser"
    source_url   = _CATALOG_URL

    async def fetch_rows(self) -> List[RawRow]:
        subcat_urls: list[str] = []

        # 1. Get subcategory links via Playwright (nav requires JS)
        try:
            subcat_urls = await self._get_subcats_playwright()
        except Exception as exc:
            logger.warning("Gemotest: Playwright nav failed (%s), trying plain HTTP", exc)

        # 2. Fallback: plain HTTP fetch of catalog (might not have full nav)
        if not subcat_urls:
            try:
                async with httpx.AsyncClient(headers=_HEADERS, timeout=20, verify=False) as client:
                    r = await client.get(_CATALOG_URL)
                    subcat_urls = _get_subcat_links_from_html(r.text)
            except Exception as exc:
                logger.warning("Gemotest: catalog fetch failed: %s", exc)

        logger.info("Gemotest: found %d subcategory pages", len(subcat_urls))

        if not subcat_urls:
            return []

        # 3. Scrape each subcategory page
        rows: List[RawRow] = []
        seen: set[str] = set()

        async with httpx.AsyncClient(headers=_HEADERS, timeout=20, verify=False) as client:
            for path in subcat_urls:
                url = _BASE_URL + path
                # Category name from URL
                parts = path.strip("/").split("/")
                cat = parts[2] if len(parts) >= 3 else None
                try:
                    resp = await client.get(url)
                    if resp.status_code != 200:
                        continue
                    page_rows = _parse_page(resp.text, category=cat)
                    new = 0
                    for r in page_rows:
                        if r.name not in seen:
                            seen.add(r.name)
                            rows.append(r)
                            new += 1
                    if new:
                        logger.debug("Gemotest %s: %d new items", path, new)
                except Exception as exc:
                    logger.warning("Gemotest %s: %s", path, exc)

        logger.info("Gemotest total: %d unique rows", len(rows))
        return rows

    async def _get_subcats_playwright(self) -> list[str]:
        from playwright.async_api import async_playwright

        async with async_playwright() as pw:
            browser = await pw.chromium.launch(headless=True)
            ctx = await browser.new_context(
                locale="ru-RU",
                extra_http_headers={"Accept-Language": "ru-RU,ru;q=0.9"},
            )
            page = await ctx.new_page()
            await page.goto(_CATALOG_URL, wait_until="networkidle", timeout=30_000)
            html = await page.content()
            await browser.close()

        return _get_subcat_links_from_html(html)
