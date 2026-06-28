"""Price record and history endpoints."""
from __future__ import annotations

import uuid
from typing import List, Optional

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select, and_

from app.api.deps import DBSession
from app.models.clinic import Clinic
from app.models.price_record import PriceHistory, PriceRecord
from app.repositories.price import PriceHistoryRepository, PriceRecordRepository
from app.schemas.price import PriceComparisonItem, PriceHistoryRead, PriceRecordRead

router = APIRouter(prefix="/prices", tags=["Prices"])


@router.get(
    "/clinic/{clinic_id}",
    response_model=List[PriceRecordRead],
    summary="Current price list for a clinic",
)
async def clinic_prices(
    clinic_id: uuid.UUID,
    session: DBSession,
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
):
    repo = PriceRecordRepository(session)
    records = await repo.get_by_clinic(clinic_id, offset=(page - 1) * size, limit=size)
    return [PriceRecordRead.model_validate(r) for r in records]


@router.get(
    "/history/{clinic_id}/{service_id}",
    response_model=List[PriceHistoryRead],
    summary="Price history for a clinic + normalized service",
)
async def price_history(
    clinic_id: uuid.UUID,
    service_id: uuid.UUID,
    session: DBSession,
    limit: int = Query(100, ge=1, le=500),
):
    repo = PriceHistoryRepository(session)
    records = await repo.get_history(clinic_id, service_id, limit=limit)
    return [PriceHistoryRead.model_validate(r) for r in records]


@router.get(
    "/compare/{service_id}",
    response_model=List[PriceComparisonItem],
    summary="Compare latest price for a service across all clinics",
)
async def compare_prices(service_id: uuid.UUID, session: DBSession):
    repo = PriceHistoryRepository(session)
    histories = await repo.get_comparison(service_id)
    if not histories:
        return []

    # Fetch clinic names in one query
    clinic_ids = [h.clinic_id for h in histories]
    result = await session.execute(
        select(Clinic).where(Clinic.id.in_(clinic_ids))
    )
    clinic_map = {c.id: c for c in result.scalars().all()}

    items = []
    for h in histories:
        clinic = clinic_map.get(h.clinic_id)
        if not clinic:
            continue
        items.append(PriceComparisonItem(
            clinic_id=h.clinic_id,
            clinic_name=clinic.name,
            clinic_slug=clinic.slug,
            price=h.price,
            currency=h.currency,
            valid_from=h.observed_at,
        ))
    return sorted(items, key=lambda x: x.price)
