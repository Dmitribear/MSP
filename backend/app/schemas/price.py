"""Price record and history schemas."""
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import Optional

from .common import OrmBase


class PriceRecordRead(OrmBase):
    id: uuid.UUID
    clinic_id: uuid.UUID
    service_id: uuid.UUID
    normalized_service_id: Optional[uuid.UUID] = None
    price: Decimal
    currency: str
    valid_from: datetime
    valid_to: Optional[datetime] = None
    source_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class PriceHistoryRead(OrmBase):
    id: uuid.UUID
    clinic_id: uuid.UUID
    normalized_service_id: uuid.UUID
    price: Decimal
    currency: str
    observed_at: datetime
    source_url: Optional[str] = None


class PriceComparisonItem(OrmBase):
    """Used in the compare-across-clinics endpoint."""
    clinic_id: uuid.UUID
    clinic_name: str
    clinic_slug: str
    price: Decimal
    currency: str
    valid_from: datetime
