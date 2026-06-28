"""Multi-city expansion: turn lab chains into per-city clinic branches so the
catalogue covers many Kazakhstan cities (the TЗ asks for max city coverage).

KDL Olymp exposes a per-city pricing API, so each city becomes its own clinic
("КДЛ Олимп (Астана)", …) with that city's real prices.

Usage (from backend/):
    python -m scripts.seed_multicity
"""
from __future__ import annotations

import asyncio
import logging
import sys

import httpx
from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic
from app.models.parser_source import ParserSource
from app.parsers.sites.kdl_parser import KDLParser, KDL_CITIES, _BASE, _HEADERS
from app.parsers.sites import invitro_parser as inv
from app.services.geocoding import geocode
from app.services.price_service import PriceIngestService

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("seed_multicity")

CITY_RU = {
    "almaty": "Алматы", "astana": "Астана", "shymkent": "Шымкент",
    "karaganda": "Караганда", "pavlodar": "Павлодар", "aktobe": "Актобе",
    "taraz": "Тараз", "atyrau": "Атырау", "kostanay": "Костанай",
    "uralsk": "Уральск", "petropavlovsk": "Петропавловск",
    "ust-kamenogorsk": "Усть-Каменогорск", "semey": "Семей", "aktau": "Актау",
    "kyzylorda": "Кызылорда", "taldykorgan": "Талдыкорган", "konaev": "Конаев",
}

# Invitro publishes a per-city catalogue for these 17 region centres.
INVITRO_CITIES = [
    "almaty", "astana", "shymkent", "karaganda", "pavlodar", "aktobe",
    "taraz", "atyrau", "kostanay", "uralsk", "petropavlovsk",
    "ust-kamenogorsk", "semey", "aktau", "kyzylorda", "taldykorgan", "konaev",
]


async def _ensure_clinic(session, slug: str, name: str, city: str, website: str) -> Clinic:
    clinic = (await session.execute(select(Clinic).where(Clinic.slug == slug))).scalar_one_or_none()
    if clinic is None:
        clinic = Clinic(slug=slug, name=name, city=city, website=website)
        session.add(clinic)
        await session.flush()
        logger.info("Created clinic: %s", slug)
    if clinic.lat is None or clinic.lon is None:
        coords = await geocode(name=name, city=city)
        if coords:
            clinic.lat, clinic.lon = coords
            await session.flush()
    return clinic


async def _ensure_source(session, clinic: Clinic, parser_class: str, url: str) -> None:
    exists = (await session.execute(
        select(ParserSource).where(
            ParserSource.clinic_id == clinic.id,
            ParserSource.parser_class == parser_class,
        )
    )).scalar_one_or_none()
    if exists is None:
        session.add(ParserSource(
            clinic_id=clinic.id, name=f"{clinic.name} — автопарсер",
            parser_class=parser_class, url=url, schedule="0 4 * * *", is_active=True,
        ))
        await session.flush()


async def seed_kdl_cities() -> None:
    parser = KDLParser()
    async with httpx.AsyncClient(headers=_HEADERS, timeout=30, verify=False, follow_redirects=True) as client:
        for city_id, slug in KDL_CITIES.items():
            if slug == "almaty":
                continue  # the original `kdl` clinic already covers Алматы
            city_ru = CITY_RU.get(slug, slug.title())
            logger.info("=" * 60)
            logger.info("KDL %s", city_ru)
            try:
                rows = await parser._fetch_city(client, city_id, slug)
            except Exception as exc:
                logger.warning("KDL %s fetch failed: %s", city_ru, exc)
                continue
            logger.info("  fetched %d rows", len(rows))
            if not rows:
                continue

            clinic_slug = f"kdl-{slug}"
            async with AsyncSessionLocal() as session:
                async with session.begin():
                    clinic = await _ensure_clinic(
                        session, clinic_slug, f"КДЛ Олимп ({city_ru})", city_ru,
                        "https://www.kdlolymp.kz",
                    )
                    await _ensure_source(session, clinic, "KDLParser", f"https://www.kdlolymp.kz/{slug}/pricelist/")
                async with session.begin():
                    res = await PriceIngestService(session).ingest(
                        clinic_slug=clinic_slug, rows=rows,
                        source_url=f"https://www.kdlolymp.kz/{slug}/pricelist/",
                        file_name=f"{clinic_slug}_seed", file_format="json",
                    )
                    logger.info("  ingested: total=%d new=%d", res.summary.total_rows, res.summary.new_services)


async def seed_invitro_cities() -> None:
    async with httpx.AsyncClient(timeout=60, follow_redirects=True) as client:
        for slug in INVITRO_CITIES:
            if slug == "almaty":
                continue  # original "invitro" clinic already covers Алматы
            city_ru = CITY_RU.get(slug, slug.title())
            url = f"https://invitro.kz/analizes/for-doctors/{slug}/"
            logger.info("=" * 60)
            logger.info("Invitro %s", city_ru)
            try:
                resp = await client.get(url, headers=inv._HEADERS)
                resp.raise_for_status()
                rows = inv._parse_catalog(resp.text)
            except Exception as exc:
                logger.warning("Invitro %s failed: %s", city_ru, exc)
                continue
            logger.info("  parsed %d rows", len(rows))
            if not rows:
                continue

            clinic_slug = f"invitro-{slug}"
            async with AsyncSessionLocal() as session:
                async with session.begin():
                    clinic = await _ensure_clinic(
                        session, clinic_slug, f"Инвитро ({city_ru})", city_ru, "https://invitro.kz",
                    )
                    await _ensure_source(session, clinic, "InvitroParser", url)
                async with session.begin():
                    res = await PriceIngestService(session).ingest(
                        clinic_slug=clinic_slug, rows=rows, source_url=url,
                        file_name=f"{clinic_slug}_seed", file_format="html",
                    )
                    logger.info("  ingested: total=%d new=%d", res.summary.total_rows, res.summary.new_services)


async def run() -> None:
    await seed_kdl_cities()
    await seed_invitro_cities()


if __name__ == "__main__":
    asyncio.run(run())
