"""Finish clinic enrichment: drop the kdl-almaty duplicate (the original `kdl`
already covers Almaty) and reverse-geocode a street address for the remaining
single-location clinics that already have coordinates.

Usage (from backend/):
    python -m scripts.enrich_remaining
"""
from __future__ import annotations

import asyncio
import logging
import sys

import httpx
from sqlalchemy import delete, select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("enrich_remaining")

_HEADERS = {"User-Agent": "MedServicePrice.kz/1.0 (clinic aggregator)"}


async def _reverse(client: httpx.AsyncClient, lat: float, lon: float) -> str | None:
    try:
        await asyncio.sleep(1.1)
        r = await client.get(
            "https://nominatim.openstreetmap.org/reverse",
            params={"lat": lat, "lon": lon, "format": "json", "zoom": 18},
            headers={**_HEADERS, "Accept-Language": "ru"},
        )
        if r.status_code != 200:
            return None
        a = r.json().get("address", {})
        road = a.get("road") or a.get("pedestrian") or a.get("neighbourhood")
        house = a.get("house_number")
        city = a.get("city") or a.get("town")
        parts = [p for p in [city, road, house] if p]
        return ", ".join(parts) if parts else None
    except Exception:
        return None


async def run() -> None:
    async with AsyncSessionLocal() as session:
        # 1. remove the kdl-almaty duplicate
        await session.execute(delete(Clinic).where(Clinic.slug == "kdl-almaty"))
        await session.commit()
        logger.info("Removed kdl-almaty duplicate")

    async with httpx.AsyncClient(timeout=25, follow_redirects=True, headers=_HEADERS) as client:
        async with AsyncSessionLocal() as session:
            rows = (await session.execute(
                select(Clinic).where(
                    Clinic.slug.in_(["gemotest", "kncdiz", "bmcudp"]),
                    Clinic.lat.isnot(None),
                )
            )).scalars().all()
            updated = 0
            for clinic in rows:
                if clinic.address:
                    continue
                addr = await _reverse(client, clinic.lat, clinic.lon)
                if addr:
                    clinic.address = addr
                    updated += 1
                    logger.info("%s -> %s", clinic.slug, addr)
                else:
                    logger.warning("%s: no reverse address", clinic.slug)
            await session.commit()
            logger.info("Filled address for %d clinics", updated)


if __name__ == "__main__":
    asyncio.run(run())
