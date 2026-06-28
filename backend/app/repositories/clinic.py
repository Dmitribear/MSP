"""Clinic repository."""
from __future__ import annotations

from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.clinic import Clinic
from .base import BaseRepository


class ClinicRepository(BaseRepository[Clinic]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(Clinic, session)

    async def get_by_slug(self, slug: str) -> Optional[Clinic]:
        result = await self.session.execute(select(Clinic).where(Clinic.slug == slug))
        return result.scalar_one_or_none()

    async def search(self, query: str, city: Optional[str] = None) -> list[Clinic]:
        q = select(Clinic).where(Clinic.is_active == True)  # noqa: E712
        if query:
            q = q.where(Clinic.name.ilike(f"%{query}%"))
        if city:
            q = q.where(Clinic.city.ilike(f"%{city}%"))
        result = await self.session.execute(q.order_by(Clinic.name))
        return list(result.scalars().all())
