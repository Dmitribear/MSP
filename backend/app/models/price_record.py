"""PriceRecord and PriceHistory ORM models."""
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .clinic import Clinic
    from .service import NormalizedService, Service


class PriceRecord(UUIDMixin, TimestampMixin, Base):
    """Latest known price for a (clinic, service) pair."""

    __tablename__ = "price_records"

    clinic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clinics.id", ondelete="CASCADE"), nullable=False
    )
    service_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("services.id", ondelete="CASCADE"), nullable=False
    )
    normalized_service_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("normalized_services.id", ondelete="SET NULL")
    )
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="KZT", nullable=False)
    valid_from: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    valid_to: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    source_url: Mapped[Optional[str]] = mapped_column(String(1024))

    clinic: Mapped["Clinic"] = relationship(back_populates="price_records")
    service: Mapped["Service"] = relationship(back_populates="price_records")
    normalized_service: Mapped[Optional["NormalizedService"]] = relationship(
        back_populates="price_records"
    )

    __table_args__ = (
        Index("ix_pr_clinic_id", "clinic_id"),
        Index("ix_pr_service_id", "service_id"),
        Index("ix_pr_normalized_service_id", "normalized_service_id"),
        Index("ix_pr_valid_from", "valid_from"),
        Index("ix_pr_clinic_norm_svc", "clinic_id", "normalized_service_id"),
    )


class PriceHistory(UUIDMixin, Base):
    """Append-only log of every price observed for a (clinic, service) pair."""

    __tablename__ = "price_history"

    clinic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clinics.id", ondelete="CASCADE"), nullable=False
    )
    normalized_service_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("normalized_services.id", ondelete="CASCADE"), nullable=False
    )
    price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(8), default="KZT", nullable=False)
    observed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    source_url: Mapped[Optional[str]] = mapped_column(String(1024))

    __table_args__ = (
        Index("ix_ph_clinic_id", "clinic_id"),
        Index("ix_ph_normalized_service_id", "normalized_service_id"),
        Index("ix_ph_observed_at", "observed_at"),
        Index("ix_ph_clinic_svc_time", "clinic_id", "normalized_service_id", "observed_at"),
    )
