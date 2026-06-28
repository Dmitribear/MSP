"""Shared pytest fixtures."""
from __future__ import annotations

# Set test env vars BEFORE any app module is imported so pydantic-settings
# doesn't try to parse the project .env file (which has comma-separated CORS).
import os
os.environ.setdefault("DATABASE_URL", "postgresql+asyncpg://test:test@localhost/test")
os.environ.setdefault("DATABASE_URL_SYNC", "postgresql+psycopg2://test:test@localhost/test")
os.environ.setdefault("CORS_ORIGINS", '["http://localhost:5173"]')
os.environ.setdefault("SECRET_KEY", "test-secret-key")

import uuid
from datetime import datetime, timezone
from decimal import Decimal
from typing import AsyncGenerator
from unittest.mock import AsyncMock, MagicMock

import pytest
import pytest_asyncio


# ── Async helpers ─────────────────────────────────────────────────────────────

@pytest.fixture
def anyio_backend():
    return "asyncio"


# ── Mock DB session ───────────────────────────────────────────────────────────

@pytest.fixture
def mock_session():
    """AsyncSession mock that records add/flush calls."""
    session = AsyncMock()
    session.added = []

    original_add = lambda obj: session.added.append(obj)
    session.add = MagicMock(side_effect=original_add)
    session.flush = AsyncMock()
    session.execute = AsyncMock()
    session.commit = AsyncMock()
    return session


# ── Sample UUIDs ──────────────────────────────────────────────────────────────

@pytest.fixture
def clinic_id() -> uuid.UUID:
    return uuid.UUID("11111111-1111-1111-1111-111111111111")


@pytest.fixture
def service_id() -> uuid.UUID:
    return uuid.UUID("22222222-2222-2222-2222-222222222222")


@pytest.fixture
def nsvc_id() -> uuid.UUID:
    return uuid.UUID("33333333-3333-3333-3333-333333333333")


# ── Model factories ────────────────────────────────────────────────────────────

def make_price_record(
    clinic_id: uuid.UUID,
    nsvc_id: uuid.UUID,
    price: float,
    valid_to=None,
) -> MagicMock:
    pr = MagicMock()
    pr.id = uuid.uuid4()
    pr.clinic_id = clinic_id
    pr.normalized_service_id = nsvc_id
    pr.price = Decimal(str(price))
    pr.currency = "KZT"
    pr.valid_to = valid_to
    pr.valid_from = datetime.now(timezone.utc)
    return pr


def make_nsvc(standard_name: str, category: str = "Лаборатория") -> MagicMock:
    nsvc = MagicMock()
    nsvc.id = uuid.uuid4()
    nsvc.standard_name = standard_name
    nsvc.category = category
    nsvc.synonyms = None
    nsvc.subcategory = None
    return nsvc


def make_subscription(
    user_email: str,
    nsvc_id: uuid.UUID,
    clinic_id: uuid.UUID | None = None,
    target_price: float | None = None,
    is_active: bool = True,
) -> MagicMock:
    sub = MagicMock()
    sub.id = uuid.uuid4()
    sub.user_email = user_email
    sub.normalized_service_id = nsvc_id
    sub.clinic_id = clinic_id
    sub.target_price = Decimal(str(target_price)) if target_price else None
    sub.is_active = is_active
    return sub
