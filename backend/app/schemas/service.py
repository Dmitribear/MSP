"""Service and NormalizedService schemas."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import List, Optional

from .common import OrmBase


class NormalizedServiceRead(OrmBase):
    id: uuid.UUID
    standard_name: str
    category: str
    subcategory: Optional[str] = None
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class ServiceRead(OrmBase):
    id: uuid.UUID
    raw_name: str
    normalized_service_id: Optional[uuid.UUID] = None
    match_confidence: Optional[float] = None
    created_at: datetime
    updated_at: datetime
