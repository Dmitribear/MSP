"""PriceSubscription and PriceNotification models."""
from __future__ import annotations

import uuid
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, Numeric, String, UniqueConstraint, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .clinic import Clinic
    from .service import NormalizedService


class PriceSubscription(UUIDMixin, TimestampMixin, Base):
    """A user's request to be notified when a price changes.

    If clinic_id is NULL the subscription tracks all clinics offering the service.
    If target_price is set, only notify when new_price <= target_price.
    """

    __tablename__ = "price_subscriptions"

    user_email: Mapped[str] = mapped_column(String(256), nullable=False, index=True)
    normalized_service_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("normalized_services.id", ondelete="CASCADE"),
        nullable=False,
    )
    clinic_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("clinics.id", ondelete="CASCADE"),
    )
    target_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(12, 2))
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    normalized_service: Mapped["NormalizedService"] = relationship(
        foreign_keys=[normalized_service_id]
    )
    clinic: Mapped[Optional["Clinic"]] = relationship(foreign_keys=[clinic_id])
    notifications: Mapped[list["PriceNotification"]] = relationship(
        back_populates="subscription", cascade="all, delete-orphan"
    )

    __table_args__ = (
        UniqueConstraint(
            "user_email", "normalized_service_id", "clinic_id",
            name="uq_subscription_user_svc_clinic",
        ),
        Index("ix_sub_normalized_service_id", "normalized_service_id"),
        Index("ix_sub_clinic_id", "clinic_id"),
    )

    def __repr__(self) -> str:
        return (
            f"<PriceSubscription user={self.user_email!r} "
            f"svc={self.normalized_service_id} active={self.is_active}>"
        )


class PriceNotification(UUIDMixin, Base):
    """Record of a price-change event delivered (or queued) for a subscription."""

    __tablename__ = "price_notifications"

    subscription_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("price_subscriptions.id", ondelete="CASCADE"),
        nullable=False,
    )
    clinic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("clinics.id", ondelete="CASCADE"),
        nullable=False,
    )
    old_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    new_price: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    change_pct: Mapped[float] = mapped_column(nullable=False)
    is_read: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    sent_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    subscription: Mapped["PriceSubscription"] = relationship(back_populates="notifications")
    clinic: Mapped["Clinic"] = relationship(foreign_keys=[clinic_id])

    __table_args__ = (
        Index("ix_notif_subscription_id", "subscription_id"),
        Index("ix_notif_is_read", "is_read"),
        Index("ix_notif_created_at", "created_at"),
    )
