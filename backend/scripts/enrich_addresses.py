"""Enrich clinics with REAL branch address + precise coordinates scraped from
the chains' office pages (Invitro `/offices/{city}/`). Replaces the city-centre
fallback coordinates with an actual medical-office location per city.

Usage (from backend/):
    python -m scripts.enrich_addresses
"""
from __future__ import annotations

import asyncio
import logging
import sys

import httpx
from bs4 import BeautifulSoup
from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("enrich")

_HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120"}

# clinic slug -> Invitro offices city slug
SLUG_TO_OFFICE = {
    "invitro": "almaty",
    "invitro-astana": "astana", "invitro-shymkent": "shymkent",
    "invitro-karaganda": "karaganda", "invitro-pavlodar": "pavlodar",
    "invitro-aktobe": "aktobe", "invitro-taraz": "taraz",
    "invitro-atyrau": "atyrau", "invitro-kostanay": "kostanay",
    "invitro-uralsk": "uralsk", "invitro-petropavlovsk": "petropavlovsk",
    "invitro-ust-kamenogorsk": "ust-kamenogorsk", "invitro-semey": "semey",
    "invitro-aktau": "aktau", "invitro-kyzylorda": "kyzylorda",
    "invitro-taldykorgan": "taldykorgan", "invitro-konaev": "konaev",
}


def _first_office(html: str) -> tuple[str, float, float] | None:
    """Return (address, lat, lon) of the first real medical office on the page."""
    soup = BeautifulSoup(html, "html.parser")
    for card in soup.select(".offices_card"):
        dis = card.get("data-office-dis", "")
        addr_el = card.select_one(".offices_card__address")
        if not dis or "," not in dis or not addr_el:
            continue
        try:
            lat_s, lon_s = dis.split(",")[:2]
            lat, lon = float(lat_s), float(lon_s)
        except ValueError:
            continue
        address = addr_el.get_text(" ", strip=True)
        if address and -90 <= lat <= 90:
            return address, lat, lon
    return None


async def run() -> None:
    async with httpx.AsyncClient(timeout=25, follow_redirects=True, headers=_HEADERS) as client:
        async with AsyncSessionLocal() as session:
            clinics = (await session.execute(
                select(Clinic).where(Clinic.slug.in_(list(SLUG_TO_OFFICE.keys())))
            )).scalars().all()

            updated = 0
            for clinic in clinics:
                office_slug = SLUG_TO_OFFICE.get(clinic.slug)
                if not office_slug:
                    continue
                url = f"https://invitro.kz/offices/{office_slug}/"
                try:
                    r = await client.get(url)
                    r.raise_for_status()
                    office = _first_office(r.text)
                except Exception as exc:
                    logger.warning("%s: fetch/parse failed: %s", clinic.slug, exc)
                    continue
                if not office:
                    logger.warning("%s: no office found", clinic.slug)
                    continue
                address, lat, lon = office
                clinic.address = address
                clinic.lat = lat
                clinic.lon = lon
                updated += 1
                logger.info("%s -> %s (%.5f, %.5f)", clinic.slug, address[:50], lat, lon)

            await session.commit()
            logger.info("Enriched %d clinics with real address + coordinates", updated)


if __name__ == "__main__":
    asyncio.run(run())
