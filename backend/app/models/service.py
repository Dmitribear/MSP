"""Service and NormalizedService ORM models."""
from __future__ import annotations

import uuid
from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Index, String, Text, UniqueConstraint
from sqlalchemy.dialects.postgresql import TSVECTOR, UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .price_record import PriceRecord


class NormalizedService(UUIDMixin, TimestampMixin, Base):
    """Canonical service catalog — one row per unique medical service."""

    __tablename__ = "normalized_services"

    standard_name: Mapped[str] = mapped_column(String(512), nullable=False, unique=True)
    category: Mapped[str] = mapped_column(String(256), nullable=False, default="Прочее")
    subcategory: Mapped[Optional[str]] = mapped_column(String(256))
    description: Mapped[Optional[str]] = mapped_column(Text)
    # Stored as semicolon-separated synonyms for lightweight lookup
    synonyms: Mapped[Optional[str]] = mapped_column(Text)
    # Materialized FTS vector (DB-generated STORED column; see migration 005).
    search_vector: Mapped[Optional[str]] = mapped_column(TSVECTOR)

    price_records: Mapped[List["PriceRecord"]] = relationship(back_populates="normalized_service")

    __table_args__ = (
        Index("ix_nsvc_standard_name", "standard_name"),
        Index("ix_nsvc_category", "category"),
    )

    def __repr__(self) -> str:
        return f"<NormalizedService {self.standard_name!r}>"


class Service(UUIDMixin, TimestampMixin, Base):
    """Raw service name as found in a clinic's price list."""

    __tablename__ = "services"

    raw_name: Mapped[str] = mapped_column(String(512), nullable=False)
    normalized_service_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True),
    )
    match_confidence: Mapped[Optional[float]]

    price_records: Mapped[List["PriceRecord"]] = relationship(back_populates="service")

    __table_args__ = (
        Index("ix_services_raw_name", "raw_name"),
        UniqueConstraint("raw_name", name="uq_services_raw_name"),
    )

    def __repr__(self) -> str:
        return f"<Service {self.raw_name!r}>"
