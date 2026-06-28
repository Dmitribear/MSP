"""Unit tests for SearchService."""
from __future__ import annotations

import uuid
from decimal import Decimal
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from tests.conftest import make_nsvc


@pytest.fixture
def session():
    s = AsyncMock()
    s.execute = AsyncMock()
    return s


def _scalars_result(objs):
    res = MagicMock()
    res.scalars.return_value.all.return_value = objs
    return res


def _scalar_one(value):
    res = MagicMock()
    res.scalar_one.return_value = value
    return res


class TestSearchService:

    @pytest.mark.asyncio
    async def test_search_services_returns_results(self, session):
        from app.services.search_service import SearchService

        nsvc1 = make_nsvc("Общий анализ крови", "Лаборатория")
        nsvc2 = make_nsvc("УЗИ органов брюшной полости", "Диагностика")

        call_count = 0

        async def mock_execute(stmt):
            nonlocal call_count
            call_count += 1
            if call_count == 1:
                # count query
                r = MagicMock()
                r.scalar_one.return_value = 2
                return r
            elif call_count == 2:
                # main query
                return _scalars_result([nsvc1, nsvc2])
            else:
                # price stats queries
                r = MagicMock()
                r.one.return_value = MagicMock(min=Decimal("1000"), max=Decimal("3000"), count=5)
                return r

        session.execute = mock_execute

        with patch("app.services.search_service.get_cache") as mock_cache_fn:
            mock_cache = AsyncMock()
            mock_cache.get.return_value = None
            mock_cache.set = AsyncMock()
            mock_cache_fn.return_value = mock_cache

            svc = SearchService(session)
            results, total = await svc.search_services("анализ крови")

        assert total == 2

    @pytest.mark.asyncio
    async def test_search_returns_cached_result(self, session):
        from app.services.search_service import SearchService

        cached_data = {"items": [], "total": 42}

        with patch("app.services.search_service.get_cache") as mock_cache_fn:
            mock_cache = AsyncMock()
            mock_cache.get.return_value = cached_data
            mock_cache_fn.return_value = mock_cache

            svc = SearchService(session)
            results, total = await svc.search_services("тест")

        assert total == 42
        session.execute.assert_not_called()  # DB not hit


class TestFTSHelpers:
    def test_sanitize_removes_special_chars(self):
        from app.search.fts import _sanitize
        result = _sanitize("анализ & крови | (тест)")
        assert "&" not in result
        assert "|" not in result
        assert "(" not in result

    def test_to_prefix_query_format(self):
        from app.search.fts import _to_prefix_query
        result = _to_prefix_query("общий анализ")
        assert "общий:*" in result
        assert "анализ:*" in result
        assert "&" in result

    def test_sanitize_empty_string(self):
        from app.search.fts import _sanitize
        result = _sanitize("")
        assert result == ""

    def test_build_fts_condition_none_on_empty(self):
        from app.search.fts import build_fts_condition
        result = build_fts_condition("")
        assert result is None

    def test_build_fts_condition_returns_clause(self):
        from app.search.fts import build_fts_condition
        result = build_fts_condition("анализ крови")
        assert result is not None
