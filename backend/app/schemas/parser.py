"""Parser-related request / response schemas."""
from __future__ import annotations

import uuid
from datetime import datetime
from typing import Literal, Optional

from .common import OrmBase

FileFormat = Literal["xlsx", "xls", "csv", "pdf", "docx", "html", "json"]
ParserStatus = Literal["running", "success", "error", "partial"]
PriceChangeStatus = Literal["new", "increase", "decrease", "same", "removed"]


class ExtractedRow(OrmBase):
    raw_name: str
    standard_name: str
    category: str
    price: Optional[float]
    currency: str
    confidence: float
    status: PriceChangeStatus
    old_price: Optional[float] = None
    suspicious: bool = False


class UploadSummary(OrmBase):
    total_rows: int
    matched: int
    new_services: int
    increases: int
    decreases: int
    removed: int
    suspicious: int


class UploadResult(OrmBase):
    file_name: str
    file_format: FileFormat
    clinic_slug: str
    summary: UploadSummary
    rows: list[ExtractedRow]


class ParserSourceRead(OrmBase):
    id: uuid.UUID
    clinic_id: uuid.UUID
    name: str
    parser_class: str
    url: Optional[str] = None
    schedule: Optional[str] = None
    is_active: bool
    last_run_at: Optional[datetime] = None
    last_success_at: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


class ParserLogRead(OrmBase):
    id: uuid.UUID
    source_id: uuid.UUID
    started_at: datetime
    finished_at: Optional[datetime] = None
    status: ParserStatus
    rows_fetched: int
    rows_inserted: int
    rows_updated: int
    error_message: Optional[str] = None
    triggered_by: str


class TriggerRequest(OrmBase):
    source_id: uuid.UUID


class TriggerResponse(OrmBase):
    log_id: uuid.UUID
    status: str = "queued"
