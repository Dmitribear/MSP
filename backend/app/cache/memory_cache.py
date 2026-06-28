"""In-process TTL cache backed by a plain dict.

Thread-safe for asyncio (single-threaded event loop). Uses asyncio.Lock to
prevent race conditions when multiple coroutines invalidate the same key.
"""
from __future__ import annotations

import asyncio
import time
from typing import Any, Optional

from app.cache.base import BaseCache


class MemoryCache(BaseCache):
    def __init__(self) -> None:
        self._store: dict[str, tuple[Any, float]] = {}  # key → (value, expires_at)
        self._lock = asyncio.Lock()

    async def get(self, key: str) -> Optional[Any]:
        async with self._lock:
            entry = self._store.get(key)
            if entry is None:
                return None
            value, expires_at = entry
            if time.monotonic() > expires_at:
                del self._store[key]
                return None
            return value

    async def set(self, key: str, value: Any, ttl: int = 300) -> None:
        async with self._lock:
            self._store[key] = (value, time.monotonic() + ttl)

    async def delete(self, key: str) -> None:
        async with self._lock:
            self._store.pop(key, None)

    async def clear_prefix(self, prefix: str) -> int:
        async with self._lock:
            keys = [k for k in self._store if k.startswith(prefix)]
            for k in keys:
                del self._store[k]
            return len(keys)

    async def exists(self, key: str) -> bool:
        return await self.get(key) is not None

    async def clear_all(self) -> None:
        async with self._lock:
            self._store.clear()

    def __len__(self) -> int:
        return len(self._store)
