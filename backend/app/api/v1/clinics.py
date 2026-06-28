"""Clinic endpoints."""
from __future__ import annotations

import uuid
from typing import Optional

from fastapi import APIRouter, HTTPException, Query

from app.api.deps import ClinicServiceDep
from app.schemas.clinic import ClinicCreate, ClinicRead, ClinicUpdate
from app.schemas.common import Page

router = APIRouter(prefix="/clinics", tags=["Clinics"])


@router.get("", response_model=Page[ClinicRead], summary="List clinics")
async def list_clinics(
    svc: ClinicServiceDep,
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    city: Optional[str] = Query(None, description="Filter by city"),
    search: Optional[str] = Query(None, description="Search by name"),
    active_only: bool = Query(True),
):
    return await svc.list(page=page, size=size, city=city, search=search, active_only=active_only)


@router.get("/{clinic_id}", response_model=ClinicRead, summary="Get clinic by ID")
async def get_clinic(clinic_id: uuid.UUID, svc: ClinicServiceDep):
    clinic = await svc.get(clinic_id)
    if not clinic:
        raise HTTPException(404, detail="Клиника не найдена")
    return clinic


@router.get("/slug/{slug}", response_model=ClinicRead, summary="Get clinic by slug")
async def get_clinic_by_slug(slug: str, svc: ClinicServiceDep):
    clinic = await svc.get_by_slug(slug)
    if not clinic:
        raise HTTPException(404, detail="Клиника не найдена")
    return clinic


@router.post("", response_model=ClinicRead, status_code=201, summary="Create clinic")
async def create_clinic(body: ClinicCreate, svc: ClinicServiceDep):
    return await svc.create(body)


@router.patch("/{clinic_id}", response_model=ClinicRead, summary="Update clinic")
async def update_clinic(clinic_id: uuid.UUID, body: ClinicUpdate, svc: ClinicServiceDep):
    updated = await svc.update(clinic_id, body)
    if not updated:
        raise HTTPException(404, detail="Клиника не найдена")
    return updated
