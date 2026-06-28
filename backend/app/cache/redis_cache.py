"""Redis-backed cache (optional — falls back to MemoryCache if unavailable)."""
from __future__ import annotations

import json
import logging
from typing import Any, Optional

from app.cache.base import BaseCache

logger = logging.getLogger(__name__)


class RedisCache(BaseCache):
    """Async Redis cache using redis.asyncio.

    If the Redis connection fails on any operation the error is logged and
    the cache behaves as a no-op (returns None / no-stores).
    """

    def __init__(self, url: str) -> None:
        self._url = url
        self._client = None

    async def _get_client(self):
        if self._client is not None:
            return self._client
        try:
            import redis.asyncio as aioredis  # type: ignore
            self._client = aioredis.from_url(self._url, decode_responses=True)
            await self._client.ping()
            logger.info("Redis connected: %s", self._url)
        except Exception as exc:
            logger.warning("Redis unavailable (%s); using no-op mode", exc)
            self._client = None
        return self._client

    async def get(self, key: str) -> Optional[Any]:
        client = await self._get_client()
        if client is None:
            return None
        try:
            raw = await client.get(key)
            return json.loads(raw) if raw is not None else None
        except Exception as exc:
            logger.debug("Redis GET error: %s", exc)
            return None

    async def set(self, key: str, value: Any, ttl: int = 300) -> None:
        client = await self._get_client()
        if client is None:
            return
        try:
            await client.setex(key, ttl, json.dumps(value, default=str))
        except Exception as exc:
            logger.debug("Redis SET error: %s", exc)

    async def delete(self, key: str) -> None:
        client = await self._get_client()
        if client is None:
            return
        try:
            await client.delete(key)
        except Exception as exc:
            logger.debug("Redis DEL error: %s", exc)

    async def clear_prefix(self, prefix: str) -> int:
        client = await self._get_client()
        if client is None:
            return 0
        try:
            keys = [k async for k in client.scan_iter(f"{prefix}*")]
            if keys:
                await client.delete(*keys)
            return len(keys)
        except Exception as exc:
            logger.debug("Redis SCAN error: %s", exc)
            return 0

    async def exists(self, key: str) -> bool:
        client = await self._get_client()
        if client is None:
            return False
        try:
            return bool(await client.exists(key))
        except Exception:
            return False
