"""Clinic request / response schemas."""
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import HttpUrl

from .common import OrmBase


class ClinicBase(OrmBase):
    name: str
    slug: str
    city: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    working_hours: Optional[str] = None
    photo_url: Optional[str] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    two_gis_id: Optional[str] = None
    two_gis_url: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    online_booking: bool = False
    is_active: bool = True


class ClinicCreate(ClinicBase):
    pass


class ClinicUpdate(OrmBase):
    name: Optional[str] = None
    city: Optional[str] = None
    address: Optional[str] = None
    phone: Optional[str] = None
    website: Optional[str] = None
    working_hours: Optional[str] = None
    photo_url: Optional[str] = None
    rating: Optional[float] = None
    review_count: Optional[int] = None
    two_gis_id: Optional[str] = None
    two_gis_url: Optional[str] = None
    lat: Optional[float] = None
    lon: Optional[float] = None
    is_active: Optional[bool] = None


class ClinicRead(ClinicBase):
    id: uuid.UUID
    created_at: datetime
    updated_at: datetime
    min_price: Optional[Decimal] = None
