"""ParserSource ORM model — one row per crawl target."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import Boolean, DateTime, ForeignKey, Index, String, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from .clinic import Clinic
    from .parser_log import ParserLog


class ParserSource(UUIDMixin, TimestampMixin, Base):
    """Describes a single data source to be crawled."""

    __tablename__ = "parser_sources"

    clinic_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("clinics.id", ondelete="CASCADE"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(256), nullable=False)
    # Parser class name, e.g. "CentralHospitalParser"
    parser_class: Mapped[str] = mapped_column(String(128), nullable=False)
    url: Mapped[Optional[str]] = mapped_column(String(1024))
    # cron expression, e.g. "0 3 * * *"; null means manual-only
    schedule: Mapped[Optional[str]] = mapped_column(String(64))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    last_run_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    last_success_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    extra_config: Mapped[Optional[str]] = mapped_column(Text)  # JSON blob

    clinic: Mapped["Clinic"] = relationship(back_populates="sources")
    logs: Mapped[list["ParserLog"]] = relationship(back_populates="source", cascade="all, delete-orphan")

    __table_args__ = (
        Index("ix_ps_clinic_id", "clinic_id"),
        Index("ix_ps_is_active", "is_active"),
        Index("ix_ps_parser_class", "parser_class"),
    )

    def __repr__(self) -> str:
        return f"<ParserSource {self.parser_class!r} clinic={self.clinic_id}>"
