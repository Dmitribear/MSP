"""Optional sentence-transformer embedding matcher.

Loaded lazily only when NORMALIZATION_USE_EMBEDDINGS=true.
Falls back gracefully if sentence-transformers is not installed.
"""
from __future__ import annotations

import asyncio
import logging
from functools import lru_cache
from typing import Optional

logger = logging.getLogger(__name__)

_MODEL_NAME = "paraphrase-multilingual-MiniLM-L12-v2"


class EmbeddingMatcher:
    """Cosine-similarity matcher backed by a sentence-transformer model.

    Usage
    -----
    matcher = EmbeddingMatcher()
    await matcher.warm_up(candidates)          # pre-compute candidate vectors
    name, score = await matcher.find_best(query, candidates)
    """

    def __init__(self, model_name: str = _MODEL_NAME) -> None:
        self._model_name = model_name
        self._model = None
        self._candidate_embeddings: list | None = None
        self._candidates: list[str] = []

    def _load_model(self):
        if self._model is not None:
            return
        try:
            from sentence_transformers import SentenceTransformer  # type: ignore
            self._model = SentenceTransformer(self._model_name)
            logger.info("Sentence-transformer model loaded: %s", self._model_name)
        except ImportError:
            logger.warning(
                "sentence-transformers not installed; embedding matching disabled. "
                "Run: pip install sentence-transformers"
            )

    async def warm_up(self, candidates: list[str]) -> None:
        """Pre-compute and cache embeddings for *candidates* list."""
        self._load_model()
        if self._model is None:
            return
        loop = asyncio.get_event_loop()
        self._candidates = candidates
        self._candidate_embeddings = await loop.run_in_executor(
            None,
            lambda: self._model.encode(candidates, convert_to_tensor=True, show_progress_bar=False),
        )
        logger.debug("Warmed up %d candidate embeddings", len(candidates))

    async def find_best(
        self,
        query: str,
        candidates: list[str] | None = None,
    ) -> tuple[Optional[str], float]:
        """Return (best_candidate, cosine_score) or (None, 0.0) if unavailable."""
        self._load_model()
        if self._model is None:
            return None, 0.0

        use_candidates = candidates or self._candidates
        if not use_candidates:
            return None, 0.0

        import torch  # type: ignore
        from sentence_transformers import util  # type: ignore

        loop = asyncio.get_event_loop()

        def _compute():
            q_emb = self._model.encode([query], convert_to_tensor=True)
            if candidates:
                c_emb = self._model.encode(candidates, convert_to_tensor=True)
            else:
                c_emb = self._candidate_embeddings

            scores = util.cos_sim(q_emb, c_emb)[0]
            best_idx = int(torch.argmax(scores).item())
            best_score = float(scores[best_idx].item())
            return use_candidates[best_idx], best_score

        return await loop.run_in_executor(None, _compute)


@lru_cache(maxsize=1)
def get_embedding_matcher() -> EmbeddingMatcher:
    return EmbeddingMatcher()
