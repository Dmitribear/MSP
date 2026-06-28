"""PriceRecord and PriceHistory repositories."""
from __future__ import annotations

import uuid
from decimal import Decimal
from typing import List, Optional

from sqlalchemy import select, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.price_record import PriceHistory, PriceRecord
from .base import BaseRepository


class PriceRecordRepository(BaseRepository[PriceRecord]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(PriceRecord, session)

    async def get_latest(
        self, clinic_id: uuid.UUID, normalized_service_id: uuid.UUID
    ) -> Optional[PriceRecord]:
        result = await self.session.execute(
            select(PriceRecord)
            .where(
                and_(
                    PriceRecord.clinic_id == clinic_id,
                    PriceRecord.normalized_service_id == normalized_service_id,
                    PriceRecord.valid_to == None,  # noqa: E711 — IS NULL
                )
            )
            .order_by(PriceRecord.valid_from.desc())
            .limit(1)
        )
        return result.scalar_one_or_none()

    async def get_by_clinic(
        self, clinic_id: uuid.UUID, offset: int = 0, limit: int = 100
    ) -> List[PriceRecord]:
        result = await self.session.execute(
            select(PriceRecord)
            .where(
                and_(PriceRecord.clinic_id == clinic_id, PriceRecord.valid_to == None)  # noqa
            )
            .offset(offset)
            .limit(limit)
        )
        return list(result.scalars().all())


class PriceHistoryRepository(BaseRepository[PriceHistory]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(PriceHistory, session)

    async def get_history(
        self,
        clinic_id: uuid.UUID,
        normalized_service_id: uuid.UUID,
        limit: int = 100,
    ) -> List[PriceHistory]:
        result = await self.session.execute(
            select(PriceHistory)
            .where(
                and_(
                    PriceHistory.clinic_id == clinic_id,
                    PriceHistory.normalized_service_id == normalized_service_id,
                )
            )
            .order_by(PriceHistory.observed_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())

    async def get_comparison(
        self, normalized_service_id: uuid.UUID
    ) -> List[PriceHistory]:
        """Latest price per clinic for a given normalized service."""
        from sqlalchemy import func

        subq = (
            select(
                PriceHistory.clinic_id,
                func.max(PriceHistory.observed_at).label("max_at"),
            )
            .where(PriceHistory.normalized_service_id == normalized_service_id)
            .group_by(PriceHistory.clinic_id)
            .subquery()
        )
        result = await self.session.execute(
            select(PriceHistory).join(
                subq,
                and_(
                    PriceHistory.clinic_id == subq.c.clinic_id,
                    PriceHistory.observed_at == subq.c.max_at,
                    PriceHistory.normalized_service_id == normalized_service_id,
                ),
            )
        )
        return list(result.scalars().all())
