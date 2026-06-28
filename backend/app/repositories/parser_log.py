"""ParserLog and ParserSource repositories."""
from __future__ import annotations

import uuid
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.parser_log import ParserLog
from app.models.parser_source import ParserSource
from .base import BaseRepository


class ParserSourceRepository(BaseRepository[ParserSource]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ParserSource, session)

    async def get_active(self) -> List[ParserSource]:
        result = await self.session.execute(
            select(ParserSource).where(ParserSource.is_active == True)  # noqa: E712
        )
        return list(result.scalars().all())

    async def get_by_parser_class(self, parser_class: str) -> Optional[ParserSource]:
        result = await self.session.execute(
            select(ParserSource).where(ParserSource.parser_class == parser_class)
        )
        return result.scalar_one_or_none()


class ParserLogRepository(BaseRepository[ParserLog]):
    def __init__(self, session: AsyncSession) -> None:
        super().__init__(ParserLog, session)

    async def get_by_source(
        self, source_id: uuid.UUID, limit: int = 20
    ) -> List[ParserLog]:
        result = await self.session.execute(
            select(ParserLog)
            .where(ParserLog.source_id == source_id)
            .order_by(ParserLog.started_at.desc())
            .limit(limit)
        )
        return list(result.scalars().all())
