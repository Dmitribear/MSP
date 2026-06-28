# MedServicePrice.kz Backend

Backend service for the MedServicePrice.kz product. It stores clinics, services,
prices, parser sources, subscriptions, user activity and enrichment data from
2GIS. The frontend consumes it through the public API and can fall back to local
fixtures only for UI states that are not backed by the current database.

## What It Does

- Collects clinic prices from configured parser sources.
- Normalizes raw service names into one shared medical service catalog.
- Stores current prices and price history for comparisons and alerts.
- Tracks unmatched raw services for manual review.
- Enriches clinic cards with 2GIS data: address, rating, reviews, website,
  coordinates and available photos.
- Runs scheduled source refreshes once per day.

## Project Layout

```text
backend/
  app/
    api/                 FastAPI routes and request/response schemas
    core/                settings, database, logging and shared config
    models/              SQLAlchemy models
    parsers/             parser adapters and source-specific extractors
    repositories/        database access helpers
    scheduler/           daily parser refresh job
    services/            ingestion, normalization, search and alerts
  migrations/            Alembic migrations
  scripts/               seed, parser and 2GIS enrichment utilities
  tests/                 backend tests
```

## Data Flow

```text
ParserSource
  -> parser adapter
  -> raw service rows
  -> normalization
  -> PriceRecord / PriceHistory
  -> API search, comparison, alerts and dashboard
```

Raw data is kept separately from normalized records so parser errors can be
audited without losing the original source values.

## Environment

Create `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://medprice:medprice@localhost:5432/medprice
SECRET_KEY=change-me
DGIS_API_KEY=your_2gis_catalog_key
SCHEDULER_ENABLED=true
SCHEDULER_CRON_SOURCES=0 3 * * *
```

`DGIS_API_KEY` is required only for discovery/enrichment scripts.

## Local Run

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API docs: `http://localhost:8000/docs`

## Useful Commands

```bash
# Seed base catalog and known parser sources
python -m scripts.seed_real_data

# Discover more clinics through 2GIS
python -m scripts.discover_2gis_clinics --target 100

# Enrich existing clinics with 2GIS photos, ratings and source links
python -m scripts.enrich_2gis

# Run parser refresh manually through the API
curl -X POST http://localhost:8000/api/scheduler/run-all

# Tests
python -m pytest
```

## Scheduler

The application starts a daily parser scheduler when `SCHEDULER_ENABLED=true`.
By default it runs at `03:00` server time:

```env
SCHEDULER_CRON_SOURCES=0 3 * * *
```

The scheduler uses the same parser pipeline as manual runs, so deduplication,
normalization and price-history tracking stay consistent.

## Data Quality Rules

- No duplicate normalized price records for the same clinic, service and source.
- Raw parser rows stay available for audit and debugging.
- Stale prices must show their real parsing date.
- Unmatched services go to the manual review queue instead of being guessed
  silently.
- Missing 2GIS fields are allowed, but the UI must not pretend they are real.
