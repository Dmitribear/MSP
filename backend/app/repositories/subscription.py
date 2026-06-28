"""Repository for PriceSubscription and PriceNotification."""
from __future__ import annotations

from typing import Optional
from uuid import UUID

from sqlalchemy import and_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.price_subscription import PriceNotification, PriceSubscription
from app.repositories.base import BaseRepository


class PriceSubscriptionRepository(BaseRepository[PriceSubscription]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, PriceSubscription)

    async def find_for_service(
        self,
        normalized_service_id: UUID,
        clinic_id: Optional[UUID] = None,
    ) -> list[PriceSubscription]:
        stmt = select(PriceSubscription).where(
            and_(
                PriceSubscription.normalized_service_id == normalized_service_id,
                PriceSubscription.is_active.is_(True),
            )
        )
        if clinic_id:
            stmt = stmt.where(
                PriceSubscription.clinic_id.is_(None)
                | (PriceSubscription.clinic_id == clinic_id)
            )
        return list((await self.session.execute(stmt)).scalars().all())


class PriceNotificationRepository(BaseRepository[PriceNotification]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, PriceNotification)

    async def get_unread_count(self, user_email: str) -> int:
        from sqlalchemy import func
        stmt = (
            select(func.count(PriceNotification.id))
            .join(PriceSubscription)
            .where(
                PriceSubscription.user_email == user_email,
                PriceNotification.is_read.is_(False),
            )
        )
        return (await self.session.execute(stmt)).scalar_one()
