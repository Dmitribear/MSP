"""PostgreSQL full-text search helpers.

Supports:
  • Exact & prefix matching via to_tsquery / plainto_tsquery
  • Trigram similarity via pg_trgm (handles typos & partial words)
  • Multi-language: Russian + English configs
  • Synonym expansion via the normalized_services.synonyms column
"""
from __future__ import annotations

from typing import Any

from sqlalchemy import Float, Integer, cast, func, or_, text
from sqlalchemy.orm import Query
from sqlalchemy.sql import Select

from app.models.service import NormalizedService


# ── Query builders ─────────────────────────────────────────────────────────────

def build_fts_condition(query_str: str):
    """Return a SQLAlchemy WHERE clause fragment for FTS on NormalizedService.

    Matches against the materialized `search_vector` (GIN-indexed) instead of
    computing to_tsvector() per row, so the query is index-backed and fast.
    """
    safe = _sanitize(query_str)
    if not safe:
        return None

    name_col = NormalizedService.standard_name
    sv = NormalizedService.search_vector

    # prefix + plain queries, russian + simple configs
    tsq_ru = func.to_tsquery("russian", _to_prefix_query(safe))
    tsq_simple = func.to_tsquery("simple", _to_prefix_query(safe))
    plain_ru = func.plainto_tsquery("russian", safe)
    plain_simple = func.plainto_tsquery("simple", safe)

    fts_cond = or_(
        sv.op("@@")(tsq_ru),
        sv.op("@@")(plain_ru),
        sv.op("@@")(tsq_simple),
        sv.op("@@")(plain_simple),
    )

    # Trigram fallback for typos / partial words (uses ix_nsvc_name_trgm GIN)
    trgm_cond = or_(
        func.similarity(name_col, query_str) > 0.3,
        name_col.ilike(f"%{query_str}%"),
    )

    return or_(fts_cond, trgm_cond)


def build_rank_expression(query_str: str):
    """Return a ranking expression (higher = better match)."""
    safe = _sanitize(query_str)
    if not safe:
        return cast(1, Float)

    tsq = func.plainto_tsquery("russian", safe)
    ts_rank = func.ts_rank(NormalizedService.search_vector, tsq)
    trgm_sim = func.similarity(NormalizedService.standard_name, query_str)

    # Weighted sum: FTS rank + trigram similarity
    return ts_rank + trgm_sim * cast(0.3, Float)


# ── Helpers ────────────────────────────────────────────────────────────────────

def _sanitize(q: str) -> str:
    """Strip characters that would break tsquery."""
    import re
    q = q.strip()
    q = re.sub(r"[&|!:*'\"<>()\[\]{}]", " ", q)
    q = re.sub(r"\s+", " ", q).strip()
    return q


def _to_prefix_query(cleaned: str) -> str:
    """Convert 'общий анализ' → 'общий:* & анализ:*' for prefix matching."""
    tokens = cleaned.split()
    return " & ".join(f"{t}:*" for t in tokens if t)
