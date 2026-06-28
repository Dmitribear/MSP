"""Unmatched-service review API."""
from __future__ import annotations

from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException

from app.api.deps import DBSession
from app.repositories.unmatched import UnmatchedServiceRepository
from app.schemas.common import Page
from app.schemas.unmatched import (
    ConfirmIn,
    RejectIn,
    StatusCountOut,
    UnmatchedServiceOut,
)

router = APIRouter(prefix="/unmatched", tags=["Unmatched Services"])


def _get_repo(session: DBSession) -> UnmatchedServiceRepository:
    return UnmatchedServiceRepository(session)


RepoDep = Annotated[UnmatchedServiceRepository, Depends(_get_repo)]


@router.get("", response_model=Page[UnmatchedServiceOut], summary="Очередь необработанных услуг")
async def list_pending(
    repo: RepoDep,
    page: int = 1,
    size: int = 50,
):
    """Вернуть услуги, ожидающие проверки оператора."""
    return await repo.list_pending(page=page, size=size)


@router.get("/stats", response_model=StatusCountOut, summary="Статистика очереди")
async def get_stats(repo: RepoDep):
    counts = await repo.count_by_status()
    return StatusCountOut(**counts)


@router.post(
    "/{unmatched_id}/confirm",
    response_model=UnmatchedServiceOut,
    summary="Подтвердить соответствие",
)
async def confirm(unmatched_id: UUID, body: ConfirmIn, repo: RepoDep):
    """Привязать необработанную услугу к существующей нормализованной."""
    obj = await repo.confirm(unmatched_id, body.normalized_service_id, body.reviewed_by)
    if obj is None:
        raise HTTPException(404, "Not found")
    return obj


@router.post(
    "/{unmatched_id}/reject",
    response_model=UnmatchedServiceOut,
    summary="Отклонить",
)
async def reject(unmatched_id: UUID, body: RejectIn, repo: RepoDep):
    """Отметить услугу как нерелевантную (дубликат / шум)."""
    obj = await repo.reject(unmatched_id, body.reviewed_by)
    if obj is None:
        raise HTTPException(404, "Not found")
    return obj


@router.post(
    "/{unmatched_id}/new-service",
    response_model=UnmatchedServiceOut,
    summary="Создать новую услугу в справочнике",
)
async def mark_new_service(unmatched_id: UUID, body: RejectIn, repo: RepoDep):
    """Пометить как кандидата для добавления новой услуги в каталог."""
    obj = await repo.mark_new_service(unmatched_id, body.reviewed_by)
    if obj is None:
        raise HTTPException(404, "Not found")
    return obj
