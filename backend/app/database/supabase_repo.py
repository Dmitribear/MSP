"""Supabase repository — insert/upsert helpers for parsers and seed."""
from __future__ import annotations

import logging
from typing import Optional
from uuid import uuid4

from .supabase_client import get_supabase

logger = logging.getLogger(__name__)


def upsert_clinic(name: str, slug: str, city: str | None = None,
                  address: str | None = None, website: str | None = None) -> str:
    """Insert or update clinic, return its UUID."""
    sb = get_supabase()
    row = {"id": str(uuid4()), "name": name, "slug": slug,
           "city": city, "address": address, "website": website}
    result = sb.table("clinics").upsert(row, on_conflict="slug").execute()
    # Return existing id if already present
    existing = sb.table("clinics").select("id").eq("slug", slug).single().execute()
    return existing.data["id"]


def upsert_parser_source(clinic_id: str, name: str, parser_class: str,
                          url: str | None = None) -> str:
    """Insert or update parser_source, return its UUID."""
    sb = get_supabase()
    # Check if exists
    existing = (sb.table("parser_sources")
                .select("id")
                .eq("parser_class", parser_class)
                .eq("clinic_id", clinic_id)
                .execute())
    if existing.data:
        return existing.data[0]["id"]
    source_id = str(uuid4())
    sb.table("parser_sources").insert({
        "id": source_id, "clinic_id": clinic_id,
        "name": name, "parser_class": parser_class, "url": url,
    }).execute()
    return source_id


def get_or_create_service(raw_name: str) -> str:
    """Get or create a service by raw_name, return UUID."""
    sb = get_supabase()
    existing = (sb.table("services")
                .select("id")
                .eq("raw_name", raw_name[:512])
                .execute())
    if existing.data:
        return existing.data[0]["id"]
    service_id = str(uuid4())
    sb.table("services").insert({"id": service_id, "raw_name": raw_name[:512]}).execute()
    return service_id


def bulk_upsert_price_records(records: list[dict]) -> int:
    """Upsert a batch of price_records. Returns count inserted."""
    if not records:
        return 0
    sb = get_supabase()
    # Insert in chunks of 500
    chunk_size = 500
    total = 0
    for i in range(0, len(records), chunk_size):
        chunk = records[i:i + chunk_size]
        sb.table("price_records").upsert(chunk).execute()
        total += len(chunk)
    return total


def create_parser_log(source_id: str) -> str:
    """Create a parser_log entry, return its UUID."""
    sb = get_supabase()
    log_id = str(uuid4())
    sb.table("parser_logs").insert({
        "id": log_id, "source_id": source_id, "status": "running",
    }).execute()
    return log_id


def finish_parser_log(log_id: str, status: str, rows_fetched: int,
                       rows_inserted: int, error: str | None = None) -> None:
    """Update a parser_log entry with results."""
    sb = get_supabase()
    sb.table("parser_logs").update({
        "status": status,
        "rows_fetched": rows_fetched,
        "rows_inserted": rows_inserted,
        "error_message": error,
        "finished_at": "now()",
    }).eq("id", log_id).execute()
