"""Schemas for subscription endpoints."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from typing import Optional
from uuid import UUID

from pydantic import EmailStr, Field

from app.schemas.common import OrmBase


class SubscribeIn(OrmBase):
    user_email: EmailStr
    normalized_service_id: UUID
    clinic_id: Optional[UUID] = None
    target_price: Optional[Decimal] = Field(None, ge=0)


class SubscriptionOut(OrmBase):
    id: UUID
    user_email: str
    normalized_service_id: UUID
    clinic_id: Optional[UUID] = None
    target_price: Optional[Decimal] = None
    is_active: bool
    created_at: datetime


class NotificationOut(OrmBase):
    id: UUID
    subscription_id: UUID
    clinic_id: UUID
    old_price: Decimal
    new_price: Decimal
    change_pct: float
    is_read: bool
    created_at: datetime
