"""Discover real clinic directory entries from 2GIS and upsert them.

This expands the clinic directory with real addresses, phones, websites,
ratings and coordinates. It does not invent prices: official parsers remain
responsible for price records.

Usage from backend/:
    python -m scripts.discover_2gis_clinics --target 100
"""
from __future__ import annotations

import argparse
import asyncio
import logging
import os
import re
import sys
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import func, select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("discover_2gis_clinics")
logging.getLogger("httpx").setLevel(logging.WARNING)

API_URL = "https://catalog.api.2gis.com/3.0/items"
DEFAULT_CITIES = [
    "Алматы",
    "Астана",
    "Шымкент",
    "Караганда",
    "Актобе",
    "Тараз",
    "Атырау",
    "Усть-Каменогорск",
    "Костанай",
    "Павлодар",
    "Кызылорда",
    "Актау",
    "Уральск",
]
CITY_ALIASES = {
    "Алматы": "Almaty",
    "Астана": "Astana",
    "Шымкент": "Shymkent",
    "Караганда": "Karaganda",
    "Актобе": "Aktobe",
    "Тараз": "Taraz",
    "Атырау": "Atyrau",
    "Усть-Каменогорск": "Ust-Kamenogorsk",
    "Костанай": "Kostanay",
    "Павлодар": "Pavlodar",
    "Кызылорда": "Kyzylorda",
    "Актау": "Aktau",
    "Уральск": "Uralsk",
}
QUERIES = [
    "медицинская лаборатория",
    "медицинский центр",
    "клиника",
    "диагностический центр",
    "medical laboratory",
    "medical center",
    "clinic",
    "diagnostic center",
    "Invitro",
    "KDL",
    "КДЛ Олимп",
]
FIELDS = ",".join(
    [
        "items.point",
        "items.address_name",
        "items.contact_groups",
        "items.schedule",
        "items.reviews",
        "items.links",
        "items.photos",
        "items.external_content",
    ]
)


def _load_local_env() -> None:
    candidates = [
        Path.cwd() / ".env",
        Path.cwd() / "backend" / ".env",
        Path(__file__).resolve().parents[1] / ".env",
    ]
    env_path = next((path for path in candidates if path.exists()), None)
    if env_path is None:
        return
    for raw_line in env_path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def _slug(value: str, item_id: str) -> str:
    base = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    suffix = item_id[-10:] if item_id else "clinic"
    return f"2gis-{base or 'clinic'}-{suffix}".strip("-")[:120]


def _contact(item: dict[str, Any], contact_type: str) -> str | None:
    for group in item.get("contact_groups") or []:
        for contact in group.get("contacts") or []:
            if contact.get("type") == contact_type:
                value = contact.get("value") or contact.get("text")
                if value:
                    return str(value)
    return None


def _first_phone(item: dict[str, Any]) -> str | None:
    return _contact(item, "phone")


def _website(item: dict[str, Any]) -> str | None:
    value = _contact(item, "website")
    if value and not value.startswith(("http://", "https://")):
        return f"https://{value}"
    return value


def _schedule_text(item: dict[str, Any]) -> str | None:
    schedule = item.get("schedule") or {}
    text = schedule.get("description") or schedule.get("comment")
    if text:
        return str(text)
    days = schedule.get("working_hours") or []
    if isinstance(days, list) and days:
        first = days[0]
        if isinstance(first, dict):
            start = first.get("from")
            end = first.get("to")
            if start and end:
                return f"{start}-{end}"
    return None


def _review_stats(item: dict[str, Any]) -> tuple[float | None, int | None]:
    reviews = item.get("reviews") or {}
    rating = reviews.get("rating") or reviews.get("general_rating")
    count = reviews.get("count") or reviews.get("review_count")
    return (float(rating) if rating is not None else None, int(count) if count is not None else None)


def _photo_url(item: dict[str, Any]) -> str | None:
    for block in [item.get("external_content"), item.get("links"), item]:
        if not isinstance(block, dict):
            continue
        for key in ("photo_url", "image_url", "main_photo_url", "preview_url"):
            value = block.get(key)
            if value:
                return str(value)
        photos = block.get("photos")
        if isinstance(photos, list) and photos:
            first = photos[0]
            if isinstance(first, dict):
                for key in ("url", "photo_url", "preview_url", "image_url", "large_url", "medium_url", "small_url"):
                    if first.get(key):
                        return str(first[key])
                urls = first.get("urls")
                if isinstance(urls, dict):
                    for key in ("original", "large", "medium", "small", "preview"):
                        if urls.get(key):
                            return str(urls[key])
    return None


async def _fetch(client: httpx.AsyncClient, api_key: str, query: str, city: str, page: int) -> list[dict[str, Any]]:
    city_query = CITY_ALIASES.get(city, city)
    response = await client.get(
        API_URL,
        params={
            "q": f"{query} {city_query}",
            "key": api_key,
            "fields": FIELDS,
            "page": page,
            "page_size": 10,
        },
    )
    if response.status_code == 404:
        return []
    response.raise_for_status()
    return (response.json().get("result") or {}).get("items") or []


async def _upsert_item(session, item: dict[str, Any], city: str) -> bool:
    item_id = str(item.get("id") or "")
    if not item_id or not item.get("name"):
        return False

    result = await session.execute(select(Clinic).where(Clinic.two_gis_id == item_id))
    clinic = result.scalar_one_or_none()
    if clinic is None:
        slug = _slug(str(item.get("name")), item_id)
        existing = await session.execute(select(Clinic).where(Clinic.slug == slug))
        clinic = existing.scalar_one_or_none()
    created = clinic is None
    if clinic is None:
        clinic = Clinic(slug=_slug(str(item.get("name")), item_id), name=str(item.get("name")), city=city)
        session.add(clinic)

    point = item.get("point") or {}
    rating, review_count = _review_stats(item)
    clinic.two_gis_id = item_id
    clinic.two_gis_url = item.get("link") or item.get("url") or clinic.two_gis_url
    clinic.name = str(item.get("name") or clinic.name)
    clinic.city = city or clinic.city
    clinic.address = item.get("address_name") or clinic.address
    clinic.phone = _first_phone(item) or clinic.phone
    clinic.website = _website(item) or clinic.website
    clinic.working_hours = _schedule_text(item) or clinic.working_hours
    clinic.rating = rating if rating is not None else clinic.rating
    clinic.review_count = review_count if review_count is not None else clinic.review_count
    clinic.photo_url = _photo_url(item) or clinic.photo_url
    clinic.lat = float(point["lat"]) if point.get("lat") is not None else clinic.lat
    clinic.lon = float(point["lon"]) if point.get("lon") is not None else clinic.lon
    clinic.is_active = True
    return created


async def run(target: int, cities: list[str]) -> None:
    _load_local_env()
    api_key = os.getenv("DGIS_API_KEY") or os.getenv("TWO_GIS_API_KEY") or os.getenv("GIS_2_API_KEY")
    if not api_key:
        raise RuntimeError("Set DGIS_API_KEY with a 2GIS Catalog API key.")

    async with AsyncSessionLocal() as session:
        current = await session.scalar(select(func.count()).select_from(Clinic).where(Clinic.is_active == True))  # noqa: E712
        logger.info("Current active clinics: %d; target: %d", current or 0, target)
        if (current or 0) >= target:
            return

    created_total = 0
    seen: set[str] = set()
    async with httpx.AsyncClient(timeout=25, follow_redirects=True) as client:
        for city in cities:
            for query in QUERIES:
                for page in range(1, 4):
                    items = await _fetch(client, api_key, query, city, page)
                    if not items:
                        break
                    async with AsyncSessionLocal() as session:
                        for item in items:
                            item_id = str(item.get("id") or "")
                            if item_id in seen:
                                continue
                            seen.add(item_id)
                            if await _upsert_item(session, item, city):
                                created_total += 1
                        await session.commit()

                        current = await session.scalar(select(func.count()).select_from(Clinic).where(Clinic.is_active == True))  # noqa: E712
                        logger.info("%s / %s page %d: active=%d created=%d", city, query, page, current or 0, created_total)
                        if (current or 0) >= target:
                            logger.info("Target reached: %d active clinics", current)
                            return
                    await asyncio.sleep(0.15)
    logger.info("Discovery finished. Created %d new clinics.", created_total)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", type=int, default=100)
    parser.add_argument("--cities", default=",".join(DEFAULT_CITIES), help="Comma-separated city list")
    return parser.parse_args()


if __name__ == "__main__":
    if sys.platform.startswith("win"):
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    args = parse_args()
    asyncio.run(run(args.target, [city.strip() for city in args.cities.split(",") if city.strip()]))
