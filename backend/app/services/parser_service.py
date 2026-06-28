"""Service that coordinates parser execution and DB logging."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import List

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.parser_log import ParserLog
from app.parsers.dispatcher import dispatch
from app.parsers.sites import get_parser
from app.repositories.parser_log import ParserLogRepository, ParserSourceRepository
from app.schemas.parser import ParserLogRead, TriggerResponse
from app.services.price_service import PriceIngestService
from app.utils.logging import get_logger

logger = get_logger(__name__)


class ParserRunnerService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self.source_repo = ParserSourceRepository(session)
        self.log_repo = ParserLogRepository(session)

    async def trigger(
        self, source_id: uuid.UUID, triggered_by: str = "manual"
    ) -> TriggerResponse:
        source = await self.source_repo.get(source_id)
        if source is None:
            raise ValueError(f"ParserSource {source_id} not found")

        log: ParserLog = await self.log_repo.create({
            "source_id": source_id,
            "status": "running",
            "triggered_by": triggered_by,
        })
        await self.session.commit()

        try:
            await self._run(source, log)
            await self.source_repo.update(source, {
                "last_run_at": datetime.now(timezone.utc),
                "last_success_at": datetime.now(timezone.utc),
            })
        except Exception as exc:
            logger.error("Parser %s failed: %s", source.parser_class, exc)
            await self.log_repo.update(log, {
                "status": "error",
                "finished_at": datetime.now(timezone.utc),
                "error_message": str(exc)[:2000],
            })
            await self.source_repo.update(source, {"last_run_at": datetime.now(timezone.utc)})

        return TriggerResponse(log_id=log.id)

    async def _run(self, source, log: ParserLog) -> None:
        site_parser = get_parser(source.parser_class)
        rows = await site_parser.fetch_rows()

        ingestor = PriceIngestService(self.session)
        result = await ingestor.ingest(
            clinic_slug=source.clinic.slug if hasattr(source, "clinic") else str(source.clinic_id),
            rows=rows,
            source_url=source.url,
            file_name=source.name,
            file_format="html",
        )

        await self.log_repo.update(log, {
            "status": "success",
            "finished_at": datetime.now(timezone.utc),
            "rows_fetched": len(rows),
            "rows_inserted": result.summary.new_services,
            "rows_updated": result.summary.increases + result.summary.decreases,
        })

    async def run_all_active(self) -> List[TriggerResponse]:
        sources = await self.source_repo.get_active()
        results = []
        for source in sources:
            try:
                resp = await self.trigger(source.id, triggered_by="scheduler")
                results.append(resp)
            except Exception as exc:
                logger.error("Failed to trigger %s: %s", source.id, exc)
        return results

    async def get_logs(
        self, source_id: uuid.UUID, limit: int = 20
    ) -> List[ParserLogRead]:
        logs = await self.log_repo.get_by_source(source_id, limit=limit)
        return [ParserLogRead.model_validate(l) for l in logs]
