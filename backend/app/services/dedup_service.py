"""Deduplication service.

Prevents storing identical price records within a configurable time window.
Also deduplicates UnmatchedService entries — the same raw_name from the same
clinic should only appear once in the pending queue.
"""
from __future__ import annotations

import logging
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from typing import Optional
from uuid import UUID

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.price_record import PriceRecord
from app.models.unmatched_service import UnmatchedService

logger = logging.getLogger(__name__)

# Consider a price record a duplicate if an identical one was inserted within
# this window. Set to 0 to disable time-based deduplication.
DEDUP_WINDOW_HOURS = 1


class DeduplicationService:
    """Checks for duplicates before DB inserts.

    All methods return True if the record *is a duplicate* (should be skipped).
    """

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def is_price_duplicate(
        self,
        clinic_id: UUID,
        normalized_service_id: UUID,
        price: Decimal,
        currency: str = "KZT",
    ) -> bool:
        """Return True if an identical active price record already exists.

        Two records are considered duplicates when:
          - Same clinic, normalized service, price, and currency
          - The existing record is still active (valid_to IS NULL)
          - It was created within DEDUP_WINDOW_HOURS
        """
        window_start = datetime.now(timezone.utc) - timedelta(hours=DEDUP_WINDOW_HOURS)

        stmt = select(func.count(PriceRecord.id)).where(
            and_(
                PriceRecord.clinic_id == clinic_id,
                PriceRecord.normalized_service_id == normalized_service_id,
                PriceRecord.price == price,
                PriceRecord.currency == currency,
                PriceRecord.valid_to.is_(None),
                PriceRecord.valid_from >= window_start,
            )
        )
        count = (await self.session.execute(stmt)).scalar_one()
        if count > 0:
            logger.debug(
                "Duplicate price record: clinic=%s svc=%s price=%s",
                clinic_id, normalized_service_id, price,
            )
            return True
        return False

    async def is_unmatched_duplicate(
        self,
        raw_name: str,
        clinic_id: UUID,
    ) -> bool:
        """Return True if this raw_name is already pending review for this clinic."""
        stmt = select(func.count(UnmatchedService.id)).where(
            and_(
                UnmatchedService.raw_name == raw_name,
                UnmatchedService.clinic_id == clinic_id,
                UnmatchedService.status == "pending",
            )
        )
        count = (await self.session.execute(stmt)).scalar_one()
        return count > 0

    async def deduplicate_history(
        self,
        clinic_id: UUID,
        normalized_service_id: UUID,
        price: Decimal,
        window_hours: int = DEDUP_WINDOW_HOURS,
    ) -> bool:
        """True if the same price was already recorded in history recently."""
        from app.models.price_record import PriceHistory

        window_start = datetime.now(timezone.utc) - timedelta(hours=window_hours)
        stmt = select(func.count(PriceHistory.id)).where(
            and_(
                PriceHistory.clinic_id == clinic_id,
                PriceHistory.normalized_service_id == normalized_service_id,
                PriceHistory.price == price,
                PriceHistory.observed_at >= window_start,
            )
        )
        count = (await self.session.execute(stmt)).scalar_one()
        return count > 0

    async def get_active_price(
        self,
        clinic_id: UUID,
        normalized_service_id: UUID,
    ) -> Optional[PriceRecord]:
        """Fetch the currently-active price record (valid_to IS NULL)."""
        stmt = select(PriceRecord).where(
            and_(
                PriceRecord.clinic_id == clinic_id,
                PriceRecord.normalized_service_id == normalized_service_id,
                PriceRecord.valid_to.is_(None),
            )
        )
        return (await self.session.execute(stmt)).scalar_one_or_none()
