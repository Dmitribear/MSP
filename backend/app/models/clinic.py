"""Clinic ORM model."""
from __future__ import annotations

from typing import TYPE_CHECKING, List, Optional

from sqlalchemy import Boolean, Float, Index, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .parser_source import ParserSource
    from .price_record import PriceRecord


class Clinic(UUIDMixin, TimestampMixin, Base):
    __tablename__ = "clinics"

    name: Mapped[str] = mapped_column(String(256), nullable=False)
    slug: Mapped[str] = mapped_column(String(128), nullable=False, unique=True)
    city: Mapped[Optional[str]] = mapped_column(String(128))
    address: Mapped[Optional[str]] = mapped_column(Text)
    phone: Mapped[Optional[str]] = mapped_column(String(64))
    website: Mapped[Optional[str]] = mapped_column(String(512))
    working_hours: Mapped[Optional[str]] = mapped_column(String(512))
    photo_url: Mapped[Optional[str]] = mapped_column(String(1024))
    rating: Mapped[Optional[float]] = mapped_column(Float)
    review_count: Mapped[Optional[int]] = mapped_column(Integer)
    two_gis_id: Mapped[Optional[str]] = mapped_column(String(128))
    two_gis_url: Mapped[Optional[str]] = mapped_column(String(1024))
    lat: Mapped[Optional[float]] = mapped_column(Float)
    lon: Mapped[Optional[float]] = mapped_column(Float)
    online_booking: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # ── Relationships ────────────────────────────────────────────────────────
    sources: Mapped[List["ParserSource"]] = relationship(back_populates="clinic", cascade="all, delete-orphan")
    price_records: Mapped[List["PriceRecord"]] = relationship(back_populates="clinic")

    __table_args__ = (
        Index("ix_clinics_city", "city"),
        Index("ix_clinics_slug", "slug"),
        Index("ix_clinics_is_active", "is_active"),
    )

    def __repr__(self) -> str:
        return f"<Clinic {self.slug!r}>"
