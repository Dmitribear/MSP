"""Enrich KDL Olymp clinics with real branch coordinates scraped from the chain's
contacts page (kdlolymp.kz/contacts/), matched to each city by proximity, plus a
reverse-geocoded street address.

Usage (from backend/):
    python -m scripts.enrich_kdl
"""
from __future__ import annotations

import asyncio
import logging
import math
import re
import sys

import httpx
from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("enrich_kdl")

_HEADERS = {"User-Agent": "MedServicePrice.kz/1.0 (clinic aggregator)"}

# KDL clinic slug -> city centre (lat, lon)
KDL_CENTERS = {
    "kdl": (43.238, 76.945),  # Almaty (original)
    "kdl-astana": (51.16, 71.47),
    "kdl-shymkent": (42.32, 69.59),
    "kdl-karaganda": (49.80, 73.10),
    "kdl-pavlodar": (52.29, 76.97),
    "kdl-aktobe": (50.28, 57.17),
}


def _extract_coords(html: str) -> list[tuple[float, float]]:
    """Return KZ-range (lat, lon) pairs from the contacts page (stored as lon,lat)."""
    pairs = re.findall(r'"(\d{2}\.\d{4,})","(\d{2}\.\d{4,})"', html)
    out = []
    for lon_s, lat_s in pairs:
        lon, lat = float(lon_s), float(lat_s)
        if 46 < lon < 88 and 40 < lat < 56:
            out.append((lat, lon))
    return out


async def _reverse(client: httpx.AsyncClient, lat: float, lon: float) -> str | None:
    try:
        await asyncio.sleep(1.1)  # Nominatim usage policy
        r = await client.get(
            "https://nominatim.openstreetmap.org/reverse",
            params={"lat": lat, "lon": lon, "format": "json", "zoom": 18},
            headers={**_HEADERS, "Accept-Language": "ru"},
        )
        if r.status_code != 200:
            return None
        addr = r.json().get("address", {})
        road = addr.get("road") or addr.get("pedestrian") or addr.get("neighbourhood")
        house = addr.get("house_number")
        city = addr.get("city") or addr.get("town")
        parts = [p for p in [city, road, house] if p]
        return ", ".join(parts) if parts else r.json().get("display_name")
    except Exception:
        return None


async def run() -> None:
    async with httpx.AsyncClient(timeout=25, follow_redirects=True, verify=False, headers=_HEADERS) as client:
        resp = await client.get("https://www.kdlolymp.kz/contacts/")
        coords = _extract_coords(resp.text)
        logger.info("Extracted %d KZ coordinates", len(coords))

        async with AsyncSessionLocal() as session:
            clinics = (await session.execute(
                select(Clinic).where(Clinic.slug.in_(list(KDL_CENTERS.keys())))
            )).scalars().all()

            updated = 0
            for clinic in clinics:
                center = KDL_CENTERS.get(clinic.slug)
                if not center or not coords:
                    continue
                clat, clon = center
                near = min(coords, key=lambda p: (p[0] - clat) ** 2 + (p[1] - clon) ** 2)
                if math.hypot(near[0] - clat, near[1] - clon) > 0.5:
                    continue  # no branch near this city
                clinic.lat, clinic.lon = near
                addr = await _reverse(client, near[0], near[1])
                if addr:
                    clinic.address = addr
                updated += 1
                logger.info("%s -> (%.5f, %.5f) | %s", clinic.slug, near[0], near[1], addr or "(no addr)")

            await session.commit()
            logger.info("Enriched %d KDL clinics", updated)


if __name__ == "__main__":
    asyncio.run(run())
