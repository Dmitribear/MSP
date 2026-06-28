"""Schemas for unmatched-service review endpoints."""
from __future__ import annotations

from datetime import datetime
from typing import Optional
from uuid import UUID

from app.schemas.common import OrmBase


class UnmatchedServiceOut(OrmBase):
    id: UUID
    raw_name: str
    clinic_id: UUID
    suggested_match_id: Optional[UUID] = None
    suggested_confidence: Optional[float] = None
    status: str
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[datetime] = None
    created_at: datetime


class ConfirmIn(OrmBase):
    normalized_service_id: UUID
    reviewed_by: str = "system"


class RejectIn(OrmBase):
    reviewed_by: str = "system"


class StatusCountOut(OrmBase):
    pending: int = 0
    confirmed: int = 0
    rejected: int = 0
    new_service: int = 0
