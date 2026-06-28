"""Clinic CRUD service."""
from __future__ import annotations

import uuid
from typing import List, Optional

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.clinic import Clinic
from app.repositories.clinic import ClinicRepository
from app.schemas.clinic import ClinicCreate, ClinicRead, ClinicUpdate
from app.schemas.common import Page, paginate


class ClinicService:
    def __init__(self, session: AsyncSession) -> None:
        self.repo = ClinicRepository(session)

    async def list(
        self,
        page: int = 1,
        size: int = 20,
        city: Optional[str] = None,
        search: Optional[str] = None,
        active_only: bool = True,
    ) -> Page[ClinicRead]:
        filters = []
        if active_only:
            filters.append(Clinic.is_active == True)  # noqa: E712
        if city:
            filters.append(Clinic.city.ilike(f"%{city}%"))
        if search:
            filters.append(Clinic.name.ilike(f"%{search}%"))
        items, total = await self.repo.get_multi(
            offset=(page - 1) * size,
            limit=size,
            filters=filters or None,
            order_by=Clinic.name,
        )

        # Cheapest active price per clinic — one grouped query, for map markers.
        reads = [ClinicRead.model_validate(c) for c in items]
        if reads:
            from sqlalchemy import func, select
            from app.models.price_record import PriceRecord

            ids = [c.id for c in items]
            rows = (await self.repo.session.execute(
                select(PriceRecord.clinic_id, func.min(PriceRecord.price))
                .where(PriceRecord.clinic_id.in_(ids), PriceRecord.valid_to.is_(None))
                .group_by(PriceRecord.clinic_id)
            )).all()
            min_by_clinic = {cid: mn for cid, mn in rows}
            for r in reads:
                r.min_price = min_by_clinic.get(r.id)
        return paginate(reads, total, page, size)

    async def get(self, clinic_id: uuid.UUID) -> Optional[ClinicRead]:
        obj = await self.repo.get(clinic_id)
        return ClinicRead.model_validate(obj) if obj else None

    async def get_by_slug(self, slug: str) -> Optional[ClinicRead]:
        obj = await self.repo.get_by_slug(slug)
        return ClinicRead.model_validate(obj) if obj else None

    async def create(self, data: ClinicCreate) -> ClinicRead:
        obj = await self.repo.create(data.model_dump())
        return ClinicRead.model_validate(obj)

    async def update(self, clinic_id: uuid.UUID, data: ClinicUpdate) -> Optional[ClinicRead]:
        obj = await self.repo.get(clinic_id)
        if obj is None:
            return None
        updated = await self.repo.update(obj, data.model_dump(exclude_none=True))
        return ClinicRead.model_validate(updated)
