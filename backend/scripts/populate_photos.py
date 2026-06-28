"""Populate clinics.photo_url by scraping each chain's site (og:image / a
prominent photo). Clinics are matched to a chain by their website domain, so
every per-city branch of a chain gets the chain's image.

Usage (from backend/):
    python -m scripts.populate_photos
"""
from __future__ import annotations

import asyncio
import logging
import re
import sys
from urllib.parse import urljoin

import httpx
from bs4 import BeautifulSoup
from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("photos")

# chain domain → homepage to scrape (og:image)
CHAIN_SITES = {
    "invitro.kz": "https://invitro.kz/",
    "kdlolymp.kz": "https://www.kdlolymp.kz/",
    "gemotest.kz": "https://gemotest.kz/",
    "kncdiz.kz": "https://kncdiz.kz/",
    "bmcudp.kz": "https://bmcudp.kz/",
}
_HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120"}


async def _og_image(client: httpx.AsyncClient, url: str) -> str | None:
    try:
        r = await client.get(url, headers=_HEADERS)
        r.raise_for_status()
    except Exception as exc:
        logger.warning("fetch %s failed: %s", url, exc)
        return None
    soup = BeautifulSoup(r.text, "html.parser")
    for sel, attr in [
        ('meta[property="og:image"]', "content"),
        ('meta[name="twitter:image"]', "content"),
        ('meta[itemprop="image"]', "content"),
        ('link[rel="image_src"]', "href"),
    ]:
        el = soup.select_one(sel)
        if el and el.get(attr):
            return urljoin(url, el[attr].strip())
    return None


async def run() -> None:
    images: dict[str, str] = {}
    async with httpx.AsyncClient(timeout=20, follow_redirects=True, verify=False) as client:
        for domain, url in CHAIN_SITES.items():
            img = await _og_image(client, url)
            if img:
                images[domain] = img
                logger.info("%s -> %s", domain, img)
            else:
                logger.warning("%s: no image found", domain)

    if not images:
        logger.error("No images scraped; aborting.")
        return

    async with AsyncSessionLocal() as session:
        clinics = (await session.execute(select(Clinic))).scalars().all()
        updated = 0
        for clinic in clinics:
            site = (clinic.website or "").lower()
            for domain, img in images.items():
                if domain in site:
                    if clinic.photo_url != img:
                        clinic.photo_url = img
                        updated += 1
                    break
        await session.commit()
        logger.info("Updated photo_url for %d clinics", updated)


if __name__ == "__main__":
    asyncio.run(run())
