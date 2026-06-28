"""Seed additional clinics whose parsers already exist but weren't activated:
KNCDIZ (Алматы) and BMC UDP (Астана).

Usage (from backend/):
    python -m scripts.seed_extra_clinics
"""
from __future__ import annotations

import asyncio
import logging
import sys

from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic
from app.models.parser_source import ParserSource
from app.parsers.sites.kncdiz_parser import KncdizkzParser
from app.parsers.sites.bmcudp_parser import BmcudpParser
from app.services.price_service import PriceIngestService
from app.services.geocoding import geocode

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("seed_extra")

CLINICS = [
    {
        "slug": "kncdiz",
        "name": "КНЦДИЗ",
        "city": "Алматы",
        "website": "https://kncdiz.kz",
        "parser": KncdizkzParser,
        "source_url": "https://kncdiz.kz/ru/uslugi/preiskuran_medicinskih_uslug/",
    },
    {
        "slug": "bmcudp",
        "name": "БМЦ УДП РК",
        "city": "Астана",
        "website": "https://bmcudp.kz",
        "parser": BmcudpParser,
        "source_url": "https://bmcudp.kz/kz/services/tsena-dlya-grazhdan-respubliki-kazakhstan/",
    },
]


async def _get_or_create_clinic(session, data: dict) -> Clinic:
    res = await session.execute(select(Clinic).where(Clinic.slug == data["slug"]))
    clinic = res.scalar_one_or_none()
    if clinic is None:
        clinic = Clinic(slug=data["slug"], name=data["name"], city=data["city"], website=data["website"])
        session.add(clinic)
        await session.flush()
        logger.info("Created clinic: %s", clinic.slug)
    if clinic.lat is None or clinic.lon is None:
        coords = await geocode(name=clinic.name, address=clinic.address, city=clinic.city)
        if coords:
            clinic.lat, clinic.lon = coords
            await session.flush()
            logger.info("Geocoded %s -> %s", clinic.slug, coords)
    return clinic


async def _get_or_create_source(session, clinic: Clinic, data: dict) -> ParserSource:
    parser_cls = data["parser"]
    res = await session.execute(
        select(ParserSource).where(
            ParserSource.clinic_id == clinic.id,
            ParserSource.parser_class == parser_cls.parser_class,
        )
    )
    src = res.scalar_one_or_none()
    if src is None:
        src = ParserSource(
            clinic_id=clinic.id,
            name=f"{clinic.name} — автопарсер",
            parser_class=parser_cls.parser_class,
            url=data["source_url"],
            schedule="0 4 * * *",
            is_active=True,
        )
        session.add(src)
        await session.flush()
        logger.info("Created source: %s", src.parser_class)
    return src


async def run() -> None:
    for entry in CLINICS:
        parser_cls = entry["parser"]
        logger.info("=" * 60)
        logger.info("Running parser: %s", parser_cls.parser_class)
        async with AsyncSessionLocal() as session:
            async with session.begin():
                clinic = await _get_or_create_clinic(session, entry)
                await _get_or_create_source(session, clinic, entry)
            try:
                parser = parser_cls()
                rows = await parser.fetch_rows()
                logger.info("%s fetched %d rows", parser_cls.parser_class, len(rows))
                if not rows:
                    logger.warning("%s returned 0 rows — skipping", parser_cls.parser_class)
                    continue
                async with session.begin():
                    ingestor = PriceIngestService(session)
                    result = await ingestor.ingest(
                        clinic_slug=entry["slug"],
                        rows=rows,
                        source_url=entry["source_url"],
                        file_name=f"{entry['slug']}_seed",
                        file_format="html",
                    )
                    s = result.summary
                    logger.info("%s ingest: total=%d new=%d", parser_cls.parser_class, s.total_rows, s.new_services)
            except Exception as exc:
                logger.error("%s failed: %s", parser_cls.parser_class, exc, exc_info=True)


if __name__ == "__main__":
    asyncio.run(run())
