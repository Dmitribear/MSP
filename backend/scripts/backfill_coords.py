"""Backfill lat/lon for clinics that don't have coordinates yet.

Geocodes each clinic with a missing lat/lon via the geocoding service
(OpenStreetMap Nominatim, with city-centre fallback) and persists the result.

Usage (from backend/):
    python -m scripts.backfill_coords
"""
from __future__ import annotations

import asyncio
import logging
import sys

from sqlalchemy import or_, select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic
from app.services.geocoding import geocode

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("backfill_coords")


async def run() -> None:
    async with AsyncSessionLocal() as session:
        res = await session.execute(
            select(Clinic).where(or_(Clinic.lat.is_(None), Clinic.lon.is_(None)))
        )
        clinics = list(res.scalars().all())
        logger.info("Clinics needing coordinates: %d", len(clinics))

        updated = 0
        for clinic in clinics:
            coords = await geocode(name=clinic.name, address=clinic.address, city=clinic.city)
            if coords is None:
                logger.warning("Could not geocode %s (%s)", clinic.slug, clinic.city)
                continue
            clinic.lat, clinic.lon = coords
            updated += 1
            logger.info("%s -> %s", clinic.slug, coords)

        await session.commit()
        logger.info("Done. Updated %d/%d clinics.", updated, len(clinics))


if __name__ == "__main__":
    asyncio.run(run())
