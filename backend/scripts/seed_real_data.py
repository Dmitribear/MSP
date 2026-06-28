"""
Seed real clinic data: KDL, Gemotest, Invitro.

Usage (from backend/):
    python -m scripts.seed_real_data

Steps:
  1. Run alembic upgrade head (DDL)
  2. Create Clinic rows + ParserSource rows
  3. Run each parser and ingest rows into DB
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
from app.parsers.sites.kdl_parser import KDLParser
from app.parsers.sites.gemotest_parser import GemotestParser
from app.parsers.sites.invitro_parser import InvitroParser
from app.services.price_service import PriceIngestService
from app.services.geocoding import geocode

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("seed")

# ── Clinic definitions ────────────────────────────────────────────────────────

CLINICS = [
    {
        "slug":    "kdl",
        "name":    "КДЛ Олимп",
        "city":    "Алматы",
        "website": "https://www.kdlolymp.kz",
        "parser":  KDLParser,
        "source_url": "https://www.kdlolymp.kz/almaty/pricelist/",
    },
    {
        "slug":    "gemotest",
        "name":    "Гемотест",
        "city":    "Алматы",
        "website": "https://gemotest.kz",
        "parser":  GemotestParser,
        "source_url": "https://gemotest.kz/catalog/",
    },
    {
        "slug":    "invitro",
        "name":    "Инвитро",
        "city":    "Алматы",
        "website": "https://invitro.kz",
        "parser":  InvitroParser,
        "source_url": "https://invitro.kz/analizes/for-doctors/almaty/",
    },
]


async def _get_or_create_clinic(session, data: dict) -> Clinic:
    res = await session.execute(select(Clinic).where(Clinic.slug == data["slug"]))
    clinic = res.scalar_one_or_none()
    if clinic is None:
        clinic = Clinic(
            slug=data["slug"],
            name=data["name"],
            city=data["city"],
            website=data["website"],
            address=data.get("address"),
        )
        session.add(clinic)
        await session.flush()
        logger.info("Created clinic: %s", clinic.slug)

    # Geocode if coordinates are missing (newly created or legacy rows).
    if clinic.lat is None or clinic.lon is None:
        coords = await geocode(
            name=clinic.name,
            address=clinic.address,
            city=clinic.city,
        )
        if coords is not None:
            clinic.lat, clinic.lon = coords
            await session.flush()
            logger.info("Set coordinates for %s -> %s", clinic.slug, coords)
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
    async with AsyncSessionLocal() as session:
        async with session.begin():
            for entry in CLINICS:
                await _get_or_create_clinic(session, entry)
                # just ensure clinic exists; source created below
        await session.commit()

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
                    logger.warning("%s returned 0 rows — skipping ingest", parser_cls.parser_class)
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
                    updated = s.increases + s.decreases
                    unchanged = s.total_rows - s.new_services - updated
                    logger.info(
                        "%s ingest done: total=%d new=%d updated=%d unchanged=%d",
                        parser_cls.parser_class,
                        s.total_rows,
                        s.new_services,
                        updated,
                        max(unchanged, 0),
                    )
            except Exception as exc:
                logger.error("%s failed: %s", parser_cls.parser_class, exc, exc_info=True)


if __name__ == "__main__":
    asyncio.run(run())
