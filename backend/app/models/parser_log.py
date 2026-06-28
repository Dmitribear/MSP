"""ParserLog ORM model — execution audit trail."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import DateTime, ForeignKey, Index, Integer, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from .mixins import UUIDMixin

if TYPE_CHECKING:
    from .parser_source import ParserSource


class ParserLog(UUIDMixin, Base):
    __tablename__ = "parser_logs"

    source_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("parser_sources.id", ondelete="CASCADE"), nullable=False
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    finished_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(
        String(32), nullable=False, default="running"
    )  # running | success | error | partial
    rows_fetched: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rows_inserted: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    rows_updated: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    error_message: Mapped[Optional[str]] = mapped_column(Text)
    triggered_by: Mapped[str] = mapped_column(String(64), default="scheduler", nullable=False)

    source: Mapped["ParserSource"] = relationship(back_populates="logs")

    __table_args__ = (
        Index("ix_pl_source_id", "source_id"),
        Index("ix_pl_started_at", "started_at"),
        Index("ix_pl_status", "status"),
    )
