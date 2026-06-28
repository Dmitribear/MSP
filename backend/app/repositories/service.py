"""Service and NormalizedService repositories."""
from __future__ import annotations

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.service import NormalizedService, Service
from .base import BaseRepository


class NormalizedServiceRepository(BaseRepository[NormalizedService]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(NormalizedService, session)

    async def get_by_standard_name(self, name: str) -> Optional[NormalizedService]:
        result = await self.session.execute(
            select(NormalizedService).where(NormalizedService.standard_name == name)
        )
        return result.scalar_one_or_none()

    async def get_or_create(self, standard_name: str, category: str) -> NormalizedService:
        obj = await self.get_by_standard_name(standard_name)
        if obj is None:
            obj = await self.create({"standard_name": standard_name, "category": category})
        return obj

    async def search(self, query: str, category: Optional[str] = None) -> list[NormalizedService]:
        q = select(NormalizedService)
        if query:
            q = q.where(NormalizedService.standard_name.ilike(f"%{query}%"))
        if category:
            q = q.where(NormalizedService.category.ilike(f"%{category}%"))
        result = await self.session.execute(q.order_by(NormalizedService.standard_name))
        return list(result.scalars().all())


class ServiceRepository(BaseRepository[Service]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Service, session)

    async def get_by_raw_name(self, raw_name: str) -> Optional[Service]:
        result = await self.session.execute(
            select(Service).where(Service.raw_name == raw_name)
        )
        return result.scalar_one_or_none()

    async def get_or_create(self, raw_name: str) -> Service:
        obj = await self.get_by_raw_name(raw_name)
        if obj is None:
            obj = await self.create({"raw_name": raw_name})
        return obj
