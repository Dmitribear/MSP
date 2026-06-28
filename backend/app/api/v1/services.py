"""Service catalog endpoints."""
from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import DBSession
from app.models.service import NormalizedService
from app.repositories.service import NormalizedServiceRepository
from app.schemas.common import Page, paginate
from app.schemas.service import NormalizedServiceRead

router = APIRouter(prefix="/services", tags=["Services"])


@router.get("", response_model=Page[NormalizedServiceRead], summary="List normalized services")
async def list_services(
    session: DBSession,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
):
    repo = NormalizedServiceRepository(session)
    filters = []
    if search:
        filters.append(NormalizedService.standard_name.ilike(f"%{search}%"))
    if category:
        filters.append(NormalizedService.category.ilike(f"%{category}%"))
    items, total = await repo.get_multi(
        offset=(page - 1) * size,
        limit=size,
        filters=filters or None,
        order_by=NormalizedService.standard_name,
    )
    return paginate([NormalizedServiceRead.model_validate(s) for s in items], total, page, size)


@router.get("/categories", response_model=list[str], summary="List distinct categories")
async def list_categories(session: DBSession):
    from sqlalchemy import distinct
    result = await session.execute(
        select(distinct(NormalizedService.category)).order_by(NormalizedService.category)
    )
    return list(result.scalars().all())


@router.get("/{service_id}", response_model=NormalizedServiceRead, summary="Get service by ID")
async def get_service(service_id: uuid.UUID, session: DBSession):
    repo = NormalizedServiceRepository(session)
    obj = await repo.get(service_id)
    if not obj:
        raise HTTPException(404, detail="Услуга не найдена")
    return NormalizedServiceRead.model_validate(obj)
