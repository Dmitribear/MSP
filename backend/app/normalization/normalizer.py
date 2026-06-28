"""Public normalization API — thin wrapper around the multi-step pipeline.

Backward-compatible: existing callers use `normalize(raw_name) -> NormMatch`.
New code should use `normalize_pipeline` or the DB-backed `NormalizationService`.
"""
from __future__ import annotations

from dataclasses import dataclass

from app.normalization.pipeline import NormResult, normalize_pipeline


@dataclass
class NormMatch:
    """Returned by the public `normalize()` helper."""
    standard: str
    category: str
    confidence: float
    matched: bool


def normalize(raw_name: str) -> NormMatch:
    """Normalize *raw_name* against the static catalog (sync, no DB).

    Kept for backward-compatibility with PriceIngestService and tests.
    """
    result: NormResult = normalize_pipeline(raw_name)
    return NormMatch(
        standard=result.standard,
        category=result.category,
        confidence=result.confidence,
        matched=result.matched,
    )
