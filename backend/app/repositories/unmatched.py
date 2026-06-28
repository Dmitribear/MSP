"""Repository for UnmatchedService queue."""
from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional
from uuid import UUID

from sqlalchemy import and_, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.unmatched_service import UnmatchedService
from app.repositories.base import BaseRepository
from app.schemas.common import Page, paginate


class UnmatchedServiceRepository(BaseRepository[UnmatchedService]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(session, UnmatchedService)

    async def list_pending(
        self, page: int = 1, size: int = 50
    ) -> Page[UnmatchedService]:
        stmt = (
            select(UnmatchedService)
            .where(UnmatchedService.status == "pending")
            .order_by(UnmatchedService.created_at.asc())
        )
        return await paginate(self.session, stmt, page, size)

    async def get_by_raw_name(
        self, raw_name: str, clinic_id: Optional[UUID] = None
    ) -> Optional[UnmatchedService]:
        stmt = select(UnmatchedService).where(UnmatchedService.raw_name == raw_name)
        if clinic_id:
            stmt = stmt.where(UnmatchedService.clinic_id == clinic_id)
        return (await self.session.execute(stmt)).scalar_one_or_none()

    async def confirm(
        self,
        unmatched_id: UUID,
        normalized_service_id: UUID,
        reviewed_by: str,
    ) -> Optional[UnmatchedService]:
        obj = await self.get(unmatched_id)
        if obj is None:
            return None
        obj.status = "confirmed"
        obj.suggested_match_id = normalized_service_id
        obj.reviewed_by = reviewed_by
        obj.reviewed_at = datetime.now(timezone.utc)
        await self.session.flush()
        return obj

    async def reject(
        self, unmatched_id: UUID, reviewed_by: str
    ) -> Optional[UnmatchedService]:
        obj = await self.get(unmatched_id)
        if obj is None:
            return None
        obj.status = "rejected"
        obj.reviewed_by = reviewed_by
        obj.reviewed_at = datetime.now(timezone.utc)
        await self.session.flush()
        return obj

    async def mark_new_service(
        self, unmatched_id: UUID, reviewed_by: str
    ) -> Optional[UnmatchedService]:
        obj = await self.get(unmatched_id)
        if obj is None:
            return None
        obj.status = "new_service"
        obj.reviewed_by = reviewed_by
        obj.reviewed_at = datetime.now(timezone.utc)
        await self.session.flush()
        return obj

    async def count_by_status(self) -> dict[str, int]:
        stmt = select(
            UnmatchedService.status, func.count(UnmatchedService.id)
        ).group_by(UnmatchedService.status)
        rows = (await self.session.execute(stmt)).all()
        return {row[0]: row[1] for row in rows}
