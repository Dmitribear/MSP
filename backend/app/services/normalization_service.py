"""DB-backed normalization service.

Extends the static pipeline with:
  1. Cache lookup — raw_name already in services table
  2. DB catalog matching — normalized_services table (not just static CATALOG)
  3. Embedding matching — optional sentence-transformer step
  4. Unmatched queue — saves failures for human review
"""
from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.service import NormalizedService, Service
from app.models.unmatched_service import UnmatchedService
from app.normalization.embeddings import get_embedding_matcher
from app.normalization.pipeline import NormResult, normalize_pipeline, preprocess
from rapidfuzz import fuzz

logger = logging.getLogger(__name__)

_FUZZY_THRESHOLD = 0.65
_EMBED_THRESHOLD = 0.75


@dataclass
class FullNormResult:
    standard_name: str
    category: str
    confidence: float
    matched: bool
    strategy: str
    normalized_service_id: Optional[str] = None
    queued_as_unmatched: bool = False


class NormalizationService:
    """Orchestrates all normalization steps with DB access."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def normalize(
        self,
        raw_name: str,
        clinic_id: str | None = None,
        context: dict | None = None,
    ) -> FullNormResult:
        """Normalize *raw_name* through the full pipeline.

        Order:
          1. Static pipeline (exact + fuzzy against CATALOG)
          2. DB catalog fuzzy match (live normalized_services rows)
          3. Embedding match (if enabled)
          4. Enqueue as unmatched
        """
        # Step 1 — static pipeline
        static = normalize_pipeline(raw_name)
        if static.matched:
            nsvc_id = await self._get_or_create_nsvc_id(static.standard, static.category)
            return FullNormResult(
                standard_name=static.standard,
                category=static.category,
                confidence=static.confidence,
                matched=True,
                strategy=static.strategy,
                normalized_service_id=nsvc_id,
            )

        # Step 2 — live DB catalog fuzzy
        db_result = await self._db_fuzzy(raw_name)
        if db_result:
            return db_result

        # Step 3 — embeddings (optional)
        if getattr(settings, "normalization_use_embeddings", False):
            emb_result = await self._embed_match(raw_name)
            if emb_result:
                return emb_result

        # Step 4 — enqueue unmatched
        await self._enqueue_unmatched(raw_name, clinic_id, context, best_guess=static)
        return FullNormResult(
            standard_name=raw_name,
            category="Прочее",
            confidence=static.confidence,
            matched=False,
            strategy="unmatched",
            queued_as_unmatched=True,
        )

    # ── Internal helpers ───────────────────────────────────────────────────

    async def _get_or_create_nsvc_id(self, standard_name: str, category: str) -> str:
        stmt = select(NormalizedService).where(
            NormalizedService.standard_name == standard_name
        )
        result = await self.session.execute(stmt)
        nsvc = result.scalar_one_or_none()
        if nsvc is None:
            nsvc = NormalizedService(standard_name=standard_name, category=category)
            self.session.add(nsvc)
            await self.session.flush()
        return str(nsvc.id)

    async def _db_fuzzy(self, raw_name: str) -> Optional[FullNormResult]:
        """Fuzzy match against all rows in normalized_services."""
        _, expanded = preprocess(raw_name)
        stmt = select(NormalizedService)
        result = await self.session.execute(stmt)
        rows = result.scalars().all()
        if not rows:
            return None

        best_score = 0.0
        best_row: Optional[NormalizedService] = None

        for row in rows:
            targets = [row.standard_name]
            if row.synonyms:
                targets += [s.strip() for s in row.synonyms.split(";") if s.strip()]
            for target in targets:
                score = fuzz.token_set_ratio(expanded, target.lower()) / 100.0
                if score > best_score:
                    best_score = score
                    best_row = row

        if best_row and best_score >= _FUZZY_THRESHOLD:
            return FullNormResult(
                standard_name=best_row.standard_name,
                category=best_row.category,
                confidence=round(best_score, 4),
                matched=True,
                strategy="db_fuzzy",
                normalized_service_id=str(best_row.id),
            )
        return None

    async def _embed_match(self, raw_name: str) -> Optional[FullNormResult]:
        """Embedding-based matching against DB catalog."""
        stmt = select(NormalizedService)
        result = await self.session.execute(stmt)
        rows = result.scalars().all()
        if not rows:
            return None

        matcher = get_embedding_matcher()
        candidates = [r.standard_name for r in rows]
        best_name, score = await matcher.find_best(raw_name, candidates)

        if best_name and score >= _EMBED_THRESHOLD:
            row = next(r for r in rows if r.standard_name == best_name)
            return FullNormResult(
                standard_name=row.standard_name,
                category=row.category,
                confidence=round(score, 4),
                matched=True,
                strategy="embedding",
                normalized_service_id=str(row.id),
            )
        return None

    async def _enqueue_unmatched(
        self,
        raw_name: str,
        clinic_id: str | None,
        context: dict | None,
        best_guess: NormResult,
    ) -> None:
        """Save to unmatched_services for human review."""
        if clinic_id is None:
            return  # can't enqueue without clinic context

        # Find suggested match if confidence is decent
        suggested_id = None
        if best_guess.confidence >= 0.4:
            stmt = select(NormalizedService).where(
                NormalizedService.standard_name == best_guess.standard
            )
            r = await self.session.execute(stmt)
            nsvc = r.scalar_one_or_none()
            if nsvc:
                suggested_id = nsvc.id

        import uuid as _uuid
        unmatched = UnmatchedService(
            raw_name=raw_name,
            clinic_id=_uuid.UUID(clinic_id),
            suggested_match_id=suggested_id,
            suggested_confidence=best_guess.confidence if best_guess.confidence >= 0.4 else None,
            context=context,
            status="pending",
        )
        self.session.add(unmatched)
        await self.session.flush()
        logger.info("Queued unmatched service: %r (confidence=%.2f)", raw_name, best_guess.confidence)
