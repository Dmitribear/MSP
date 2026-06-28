"""Cache subsystem — exposes a singleton cache instance."""
from __future__ import annotations

from functools import lru_cache

from app.cache.base import BaseCache


@lru_cache(maxsize=1)
def get_cache() -> BaseCache:
    """Return the configured cache backend singleton.

    Tries Redis first (if REDIS_URL is set), falls back to in-memory.
    """
    try:
        from app.config import settings
        redis_url = getattr(settings, "redis_url", None)
    except Exception:
        redis_url = None

    if redis_url:
        from app.cache.redis_cache import RedisCache
        return RedisCache(redis_url)

    from app.cache.memory_cache import MemoryCache
    return MemoryCache()


__all__ = ["get_cache", "BaseCache"]
