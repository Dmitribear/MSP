"""
Sync local PostgreSQL data → Supabase via REST API.

Reads from local PG (localhost:5432/medprice) and pushes to Supabase.
Run after parsers complete.
"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import psycopg2
from app.database.supabase_client import get_supabase
from uuid import uuid4
import logging

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(message)s")
log = logging.getLogger(__name__)

LOCAL_DSN = "postgresql://postgres:postgres@localhost:5432/medprice"


def sync():
    sb = get_supabase()
    conn = psycopg2.connect(LOCAL_DSN)
    cur = conn.cursor()

    # ── Clinics ──────────────────────────────────────────────────────────────
    log.info("Syncing clinics...")
    cur.execute("SELECT id, name, slug, city, address, phone, website FROM clinics")
    clinics = cur.fetchall()
    clinic_rows = [{"id": str(r[0]), "name": r[1], "slug": r[2], "city": r[3],
                    "address": r[4], "phone": r[5], "website": r[6]} for r in clinics]
    if clinic_rows:
        sb.table("clinics").upsert(clinic_rows, on_conflict="slug").execute()
    log.info(f"  {len(clinic_rows)} clinics")

    # ── Parser sources ────────────────────────────────────────────────────────
    log.info("Syncing parser_sources...")
    cur.execute("SELECT id, clinic_id, name, parser_class, url, is_active FROM parser_sources")
    sources = cur.fetchall()
    src_rows = [{"id": str(r[0]), "clinic_id": str(r[1]), "name": r[2],
                 "parser_class": r[3], "url": r[4], "is_active": r[5]} for r in sources]
    if src_rows:
        sb.table("parser_sources").upsert(src_rows).execute()
    log.info(f"  {len(src_rows)} sources")

    # ── Normalized services ────────────────────────────────────────────────────
    log.info("Syncing normalized_services...")
    cur.execute("SELECT id, standard_name, category, subcategory, synonyms FROM normalized_services")
    rows = cur.fetchall()
    chunk, total = 500, 0
    for i in range(0, len(rows), chunk):
        batch = [{"id": str(r[0]), "standard_name": r[1], "category": r[2],
                  "subcategory": r[3], "synonyms": r[4]} for r in rows[i:i+chunk]]
        sb.table("normalized_services").upsert(batch, on_conflict="standard_name").execute()
        total += len(batch)
    log.info(f"  {total} normalized_services")

    # ── Services ──────────────────────────────────────────────────────────────
    log.info("Syncing services...")
    cur.execute("SELECT id, raw_name, normalized_service_id FROM services")
    rows = cur.fetchall()
    total = 0
    for i in range(0, len(rows), chunk):
        batch = [{"id": str(r[0]), "raw_name": r[1],
                  "normalized_service_id": str(r[2]) if r[2] else None} for r in rows[i:i+chunk]]
        sb.table("services").upsert(batch, on_conflict="raw_name").execute()
        total += len(batch)
    log.info(f"  {total} services")

    # ── Price records ─────────────────────────────────────────────────────────
    log.info("Syncing price_records...")
    cur.execute("""
        SELECT id, clinic_id, service_id, normalized_service_id,
               price, currency, valid_from, source_url
        FROM price_records
    """)
    rows = cur.fetchall()
    total = 0
    for i in range(0, len(rows), chunk):
        batch = [{
            "id": str(r[0]),
            "clinic_id": str(r[1]),
            "service_id": str(r[2]),
            "normalized_service_id": str(r[3]) if r[3] else None,
            "price": float(r[4]),
            "currency": r[5],
            "valid_from": r[6].isoformat() if r[6] else None,
            "source_url": r[7],
        } for r in rows[i:i+chunk]]
        sb.table("price_records").upsert(batch).execute()
        total += len(batch)
    log.info(f"  {total} price_records")

    cur.close()
    conn.close()
    log.info("✅ Sync complete!")


if __name__ == "__main__":
    sync()
