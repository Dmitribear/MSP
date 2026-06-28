"""Unit tests for DeduplicationService."""
from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from tests.conftest import make_price_record


@pytest.fixture
def session():
    s = AsyncMock()
    s.execute = AsyncMock()
    return s


def _scalar_result(value):
    mock = MagicMock()
    mock.scalar_one.return_value = value
    return mock


class TestDeduplicationService:

    @pytest.mark.asyncio
    async def test_is_price_duplicate_returns_true_when_found(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(1)
        svc = DeduplicationService(session)
        result = await svc.is_price_duplicate(
            clinic_id=uuid.uuid4(),
            normalized_service_id=uuid.uuid4(),
            price=Decimal("2000"),
        )
        assert result is True

    @pytest.mark.asyncio
    async def test_is_price_duplicate_returns_false_when_not_found(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(0)
        svc = DeduplicationService(session)
        result = await svc.is_price_duplicate(
            clinic_id=uuid.uuid4(),
            normalized_service_id=uuid.uuid4(),
            price=Decimal("2000"),
        )
        assert result is False

    @pytest.mark.asyncio
    async def test_is_unmatched_duplicate_true(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(1)
        svc = DeduplicationService(session)
        result = await svc.is_unmatched_duplicate("ОАК", uuid.uuid4())
        assert result is True

    @pytest.mark.asyncio
    async def test_is_unmatched_duplicate_false(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(0)
        svc = DeduplicationService(session)
        result = await svc.is_unmatched_duplicate("новая услуга", uuid.uuid4())
        assert result is False

    @pytest.mark.asyncio
    async def test_deduplicate_history_true(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(1)
        svc = DeduplicationService(session)
        result = await svc.deduplicate_history(
            uuid.uuid4(), uuid.uuid4(), Decimal("1500")
        )
        assert result is True

    @pytest.mark.asyncio
    async def test_deduplicate_history_false(self, session):
        from app.services.dedup_service import DeduplicationService

        session.execute.return_value = _scalar_result(0)
        svc = DeduplicationService(session)
        result = await svc.deduplicate_history(
            uuid.uuid4(), uuid.uuid4(), Decimal("1500")
        )
        assert result is False

    @pytest.mark.asyncio
    async def test_get_active_price_returns_record(self, session):
        from app.services.dedup_service import DeduplicationService

        pr = make_price_record(uuid.uuid4(), uuid.uuid4(), 1000.0)
        mock_result = MagicMock()
        mock_result.scalar_one_or_none.return_value = pr
        session.execute.return_value = mock_result

        svc = DeduplicationService(session)
        result = await svc.get_active_price(uuid.uuid4(), uuid.uuid4())
        assert result is pr

    @pytest.mark.asyncio
    async def test_get_active_price_returns_none_when_missing(self, session):
        from app.services.dedup_service import DeduplicationService

        mock_result = MagicMock()
        mock_result.scalar_one_or_none.return_value = None
        session.execute.return_value = mock_result

        svc = DeduplicationService(session)
        result = await svc.get_active_price(uuid.uuid4(), uuid.uuid4())
        assert result is None
