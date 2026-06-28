"""Unit tests for PriceIngestService internals."""
from __future__ import annotations

import uuid
from decimal import Decimal

import pytest

from app.services.price_service import _classify, _summarize
from app.schemas.parser import ExtractedRow


class TestClassify:
    def test_new_when_no_old_price(self):
        status, suspicious = _classify(None, 1000.0)
        assert status == "new"
        assert suspicious is False

    def test_increase_not_suspicious(self):
        status, suspicious = _classify(1000.0, 1100.0)
        assert status == "increase"
        assert suspicious is False  # 10% < 15%

    def test_increase_suspicious(self):
        status, suspicious = _classify(1000.0, 1200.0)
        assert status == "increase"
        assert suspicious is True  # 20% >= 15%

    def test_decrease(self):
        status, suspicious = _classify(2000.0, 1500.0)
        assert status == "decrease"
        assert suspicious is False

    def test_same_price(self):
        status, suspicious = _classify(1500.0, 1500.0)
        assert status == "same"
        assert suspicious is False

    def test_exact_threshold_suspicious(self):
        # Exactly 15% increase should be suspicious
        status, suspicious = _classify(1000.0, 1150.0)
        assert status == "increase"
        assert suspicious is True

    def test_just_below_threshold(self):
        # 14.9% — not suspicious
        status, suspicious = _classify(1000.0, 1149.0)
        assert status == "increase"
        assert suspicious is False


class TestSummarize:
    def _row(self, status="new", confidence=0.9, suspicious=False, old_price=None):
        return ExtractedRow(
            raw_name="test",
            standard_name="test",
            category="test",
            price=1000.0,
            currency="KZT",
            confidence=confidence,
            status=status,
            old_price=old_price,
            suspicious=suspicious,
        )

    def test_counts_new(self):
        rows = [self._row("new"), self._row("new"), self._row("increase")]
        summary = _summarize(rows)
        assert summary.new_services == 2

    def test_counts_increases(self):
        rows = [self._row("increase"), self._row("increase")]
        summary = _summarize(rows)
        assert summary.increases == 2

    def test_counts_decreases(self):
        rows = [self._row("decrease")]
        summary = _summarize(rows)
        assert summary.decreases == 1

    def test_counts_suspicious(self):
        rows = [self._row("increase", suspicious=True), self._row("increase", suspicious=False)]
        summary = _summarize(rows)
        assert summary.suspicious == 1

    def test_total_rows(self):
        rows = [self._row() for _ in range(5)]
        summary = _summarize(rows)
        assert summary.total_rows == 5

    def test_unmatched_not_counted_as_matched(self):
        rows = [self._row("new", confidence=0.3)]  # below 0.6
        summary = _summarize(rows)
        assert summary.matched == 0

    def test_empty_rows(self):
        summary = _summarize([])
        assert summary.total_rows == 0
        assert summary.matched == 0
