"""FastAPI dependency injection providers."""
from __future__ import annotations

from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.session import get_async_session
from app.services.clinic_service import ClinicService
from app.services.parser_service import ParserRunnerService
from app.services.price_service import PriceIngestService

DBSession = Annotated[AsyncSession, Depends(get_async_session)]


def get_clinic_service(session: DBSession) -> ClinicService:
    return ClinicService(session)


def get_ingest_service(session: DBSession) -> PriceIngestService:
    return PriceIngestService(session)


def get_parser_runner(session: DBSession) -> ParserRunnerService:
    return ParserRunnerService(session)


ClinicServiceDep = Annotated[ClinicService, Depends(get_clinic_service)]
IngestServiceDep = Annotated[PriceIngestService, Depends(get_ingest_service)]
ParserRunnerDep = Annotated[ParserRunnerService, Depends(get_parser_runner)]
