"""Geocoding service — resolves clinic addresses to lat/lon coordinates.

Uses OpenStreetMap Nominatim (free, no API key). Respects the usage policy:
a descriptive User-Agent and at most ~1 request/second. Results are cached
in-process for the lifetime of the run so repeated lookups are cheap.

If geocoding fails, falls back to the city centre (so a clinic still lands
on the map roughly in the right place) and finally returns None.
"""
from __future__ import annotations

import asyncio
import logging
from typing import Optional, Tuple

import httpx

logger = logging.getLogger(__name__)

_NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
_USER_AGENT = "MedServicePrice.kz/1.0 (clinic price aggregator; +https://medserviceprice.kz)"
_MIN_INTERVAL = 1.1  # seconds between Nominatim requests (usage policy)

# Approximate city-centre coordinates for Kazakhstan cities — last-resort fallback.
_CITY_CENTERS: dict[str, Tuple[float, float]] = {
    "алматы": (43.2389, 76.8897),
    "астана": (51.1605, 71.4704),
    "нур-султан": (51.1605, 71.4704),
    "шымкент": (42.3174, 69.5901),
    "караганда": (49.8047, 73.1094),
    "актобе": (50.2839, 57.1670),
    "тараз": (42.9000, 71.3667),
    "павлодар": (52.2873, 76.9674),
    "усть-каменогорск": (49.9787, 82.6014),
    "семей": (50.4111, 80.2275),
    "атырау": (47.0945, 51.9238),
    "костанай": (53.2144, 63.6246),
    "кызылорда": (44.8488, 65.4823),
    "уральск": (51.2270, 51.3865),
    "петропавловск": (54.8753, 69.1628),
    "актау": (43.6510, 51.1426),
}

_cache: dict[str, Optional[Tuple[float, float]]] = {}
_last_request_at: float = 0.0
_lock = asyncio.Lock()


def _city_center(city: Optional[str]) -> Optional[Tuple[float, float]]:
    if not city:
        return None
    return _CITY_CENTERS.get(city.strip().lower())


async def _nominatim(query: str) -> Optional[Tuple[float, float]]:
    """Single rate-limited Nominatim lookup. Returns (lat, lon) or None."""
    global _last_request_at
    async with _lock:
        # Respect the 1 req/sec usage policy.
        wait = _MIN_INTERVAL - (asyncio.get_event_loop().time() - _last_request_at)
        if wait > 0:
            await asyncio.sleep(wait)
        try:
            async with httpx.AsyncClient(timeout=15) as client:
                resp = await client.get(
                    _NOMINATIM_URL,
                    params={"q": query, "format": "json", "limit": 1},
                    headers={"User-Agent": _USER_AGENT, "Accept-Language": "ru"},
                )
            _last_request_at = asyncio.get_event_loop().time()
            if resp.status_code != 200:
                logger.warning("Nominatim %s for %r", resp.status_code, query)
                return None
            data = resp.json()
            if not data:
                return None
            return float(data[0]["lat"]), float(data[0]["lon"])
        except Exception as exc:  # network / parse errors are non-fatal
            logger.warning("Nominatim lookup failed for %r: %s", query, exc)
            return None


async def geocode(
    *,
    name: Optional[str] = None,
    address: Optional[str] = None,
    city: Optional[str] = None,
    country: str = "Казахстан",
) -> Optional[Tuple[float, float]]:
    """Resolve a clinic to (lat, lon).

    Tries, in order:
      1. "<address>, <city>, <country>"  (most precise)
      2. "<name>, <city>, <country>"      (chain / POI search)
      3. city centre fallback
    Returns None only if even the city is unknown.
    """
    # Build the most specific query we can.
    queries: list[str] = []
    if address:
        queries.append(", ".join(p for p in (address, city, country) if p))
    if name:
        queries.append(", ".join(p for p in (name, city, country) if p))

    for q in queries:
        if q in _cache:
            if _cache[q] is not None:
                return _cache[q]
            continue
        result = await _nominatim(q)
        _cache[q] = result
        if result is not None:
            logger.info("Geocoded %r -> %s", q, result)
            return result

    # Fallback: city centre so the clinic still appears on the map.
    center = _city_center(city)
    if center is not None:
        logger.info("Geocode fallback to city centre for %r/%r -> %s", name, city, center)
    return center
