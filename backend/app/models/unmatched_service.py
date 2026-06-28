"""UnmatchedService — queue for service names that failed normalization."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import DateTime, Enum, ForeignKey, Index, String, Text
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .clinic import Clinic
    from .service import NormalizedService


class UnmatchedService(UUIDMixin, TimestampMixin, Base):
    """Raw service name that could not be matched against the catalog.

    Workflow:
        pending  → confirmed  (operator maps it to a NormalizedService)
        pending  → new_service (operator decides it needs a new catalog entry)
        pending  → rejected   (operator decides it's noise / duplicate)
    """

    __tablename__ = "unmatched_services"

    raw_name: Mapped[str] = mapped_column(String(512), nullable=False)
    clinic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clinics.id", ondelete="CASCADE"), nullable=False
    )

    # Best guess from fuzzy / embedding matcher
    suggested_match_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("normalized_services.id", ondelete="SET NULL"),
    )
    suggested_confidence: Mapped[Optional[float]]

    status: Mapped[str] = mapped_column(
        Enum("pending", "confirmed", "rejected", "new_service", name="unmatched_status"),
        nullable=False,
        default="pending",
        server_default="pending",
    )

    # Who reviewed it and when
    reviewed_by: Mapped[Optional[str]] = mapped_column(String(256))
    reviewed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))

    # Extra context saved from the parser (price, category hint, etc.)
    context: Mapped[Optional[dict]] = mapped_column(JSONB)

    clinic: Mapped["Clinic"] = relationship(foreign_keys=[clinic_id])
    suggested_match: Mapped[Optional["NormalizedService"]] = relationship(
        foreign_keys=[suggested_match_id]
    )

    __table_args__ = (
        Index("ix_unmatched_status", "status"),
        Index("ix_unmatched_clinic_id", "clinic_id"),
        Index("ix_unmatched_raw_name", "raw_name"),
    )

    def __repr__(self) -> str:
        return f"<UnmatchedService {self.raw_name!r} status={self.status}>"
