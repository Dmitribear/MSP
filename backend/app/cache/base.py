"""Abstract cache interface."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any, Optional


class BaseCache(ABC):
    """Interface every cache backend must implement."""

    @abstractmethod
    async def get(self, key: str) -> Optional[Any]:
        """Return cached value or None if missing/expired."""

    @abstractmethod
    async def set(self, key: str, value: Any, ttl: int = 300) -> None:
        """Store *value* under *key* with TTL in seconds."""

    @abstractmethod
    async def delete(self, key: str) -> None:
        """Remove a single key."""

    @abstractmethod
    async def clear_prefix(self, prefix: str) -> int:
        """Delete all keys starting with *prefix*. Returns count deleted."""

    @abstractmethod
    async def exists(self, key: str) -> bool:
        """Return True if key exists and is not expired."""
