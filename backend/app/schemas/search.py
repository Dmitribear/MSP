"""Schemas for search endpoints."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID

from pydantic import BaseModel, Field

from app.schemas.common import OrmBase


class SearchFiltersIn(BaseModel):
    city: Optional[str] = None
    category: Optional[str] = None
    min_price: Optional[float] = Field(None, ge=0)
    max_price: Optional[float] = Field(None, ge=0)
    clinic_id: Optional[UUID] = None
    online_booking: Optional[bool] = None
    rating_min: Optional[float] = Field(None, ge=0, le=5)
    sort_by: str = "relevance"


class ServiceSearchResultOut(OrmBase):
    service_id: UUID
    standard_name: str
    category: str
    subcategory: Optional[str] = None
    min_price: Optional[Decimal] = None
    max_price: Optional[Decimal] = None
    clinic_count: int
    score: float


class PriceRowOut(OrmBase):
    clinic_id: UUID
    clinic_name: str
    city: Optional[str] = None
    address: Optional[str] = None
    slug: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    working_hours: Optional[str] = None
    photo_url: Optional[str] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    two_gis_url: Optional[str] = None
    price: Decimal
    valid_from: Optional[datetime] = None
    source_url: Optional[str] = None
