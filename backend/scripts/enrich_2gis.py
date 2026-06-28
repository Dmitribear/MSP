"""Enrich clinics with public 2GIS business metadata.

Requires a 2GIS Catalog API key:
    $env:DGIS_API_KEY="..."
    python -m scripts.enrich_2gis

The script keeps price data untouched. It only fills clinic profile fields:
address, phone, working_hours, rating, review_count, photo_url, lat/lon and
2GIS identifiers/links.
"""
from __future__ import annotations

import asyncio
import logging
import os
import sys
from pathlib import Path
from typing import Any

import httpx
from sqlalchemy import select

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.clinic import Clinic

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("enrich_2gis")
logging.getLogger("httpx").setLevel(logging.WARNING)

API_URL = "https://catalog.api.2gis.com/3.0/items"
FIELDS = ",".join(
    [
        "items.point",
        "items.address_name",
        "items.contact_groups",
        "items.schedule",
        "items.reviews",
        "items.external_content",
        "items.links",
        "items.photos",
    ]
)


def _load_local_env() -> None:
    """Load backend/.env for direct script runs without overriding shell env."""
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
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def _first_phone(item: dict[str, Any]) -> str | None:
    for group in item.get("contact_groups") or []:
        for contact in group.get("contacts") or []:
            if contact.get("type") == "phone":
                value = contact.get("value") or contact.get("text")
                if value:
                    return str(value)
    return None


def _schedule_text(item: dict[str, Any]) -> str | None:
    schedule = item.get("schedule") or {}
    text = schedule.get("description") or schedule.get("comment")
    if text:
        return str(text)
    days = schedule.get("working_hours") or []
    if isinstance(days, list) and days:
        first = days[0]
        if isinstance(first, dict):
            return str(first.get("from") or "") + "-" + str(first.get("to") or "")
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


async def _find_2gis_item(client: httpx.AsyncClient, api_key: str, clinic: Clinic) -> dict[str, Any] | None:
    query = ", ".join(part for part in [clinic.name, clinic.city] if part)
    params = {
        "q": query,
        "key": api_key,
        "fields": FIELDS,
        "page_size": 5,
    }
    response = await client.get(API_URL, params=params)
    response.raise_for_status()
    items = (response.json().get("result") or {}).get("items") or []
    if not items:
        return None

    name_token = clinic.name.lower().replace("(", " ").split()[0]
    return next((item for item in items if name_token in (item.get("name") or "").lower()), None)


async def run() -> None:
    _load_local_env()
    api_key = os.getenv("DGIS_API_KEY") or os.getenv("TWO_GIS_API_KEY") or os.getenv("GIS_2_API_KEY")
    if not api_key:
        raise RuntimeError("Set DGIS_API_KEY with a 2GIS Catalog API key before running enrich_2gis.")

    updated = 0
    async with httpx.AsyncClient(timeout=20, follow_redirects=True) as client:
        async with AsyncSessionLocal() as session:
            clinics = (await session.execute(select(Clinic).where(Clinic.is_active == True))).scalars().all()  # noqa: E712
            for clinic in clinics:
                try:
                    item = await _find_2gis_item(client, api_key, clinic)
                except Exception as exc:
                    logger.warning("%s: 2GIS lookup failed: %s", clinic.slug, exc)
                    continue
                if not item:
                    logger.info("%s: no 2GIS match", clinic.slug)
                    continue

                point = item.get("point") or {}
                rating, review_count = _review_stats(item)
                clinic.two_gis_id = str(item.get("id") or "") or clinic.two_gis_id
                clinic.two_gis_url = item.get("link") or item.get("url") or clinic.two_gis_url
                clinic.address = item.get("address_name") or clinic.address
                clinic.phone = _first_phone(item) or clinic.phone
                clinic.working_hours = _schedule_text(item) or clinic.working_hours
                clinic.rating = rating if rating is not None else clinic.rating
                clinic.review_count = review_count if review_count is not None else clinic.review_count
                clinic.photo_url = _photo_url(item) or clinic.photo_url
                clinic.lat = float(point["lat"]) if point.get("lat") is not None else clinic.lat
                clinic.lon = float(point["lon"]) if point.get("lon") is not None else clinic.lon
                updated += 1
                logger.info("%s <- %s", clinic.slug, item.get("name"))

            await session.commit()
    logger.info("2GIS enrichment complete: %d clinics updated", updated)


if __name__ == "__main__":
    if sys.platform.startswith("win"):
        asyncio.set_event_loop_policy(asyncio.WindowsSelectorEventLoopPolicy())
    asyncio.run(run())
