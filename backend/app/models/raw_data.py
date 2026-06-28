"""RawData ORM model — stores the unprocessed payload from each crawl."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey, Index, String, Text, func
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from app.database.base import Base
from .mixins import UUIDMixin


class RawData(UUIDMixin, Base):
    __tablename__ = "raw_data"

    source_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("parser_sources.id", ondelete="CASCADE"), nullable=False
    )
    log_id: Mapped[Optional[uuid.UUID]] = mapped_column(
        UUID(as_uuid=True), ForeignKey("parser_logs.id", ondelete="SET NULL")
    )
    # MIME type or extension tag: "text/html", "application/pdf", "xlsx", etc.
    content_type: Mapped[str] = mapped_column(String(128), nullable=False)
    # Raw text or base64-encoded binary, depending on content_type
    payload: Mapped[str] = mapped_column(Text, nullable=False)
    fetched_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    url: Mapped[Optional[str]] = mapped_column(String(1024))

    __table_args__ = (
        Index("ix_rd_source_id", "source_id"),
        Index("ix_rd_log_id", "log_id"),
        Index("ix_rd_fetched_at", "fetched_at"),
    )
