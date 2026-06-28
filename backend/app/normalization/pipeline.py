"""Multi-step normalization pipeline.

Each step implements the NormStep protocol. The pipeline tries steps in order
and returns on the first successful match, satisfying the Open/Closed principle
— new matching strategies can be added without touching existing code.
"""
from __future__ import annotations

import re
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Optional

from rapidfuzz import fuzz

from app.normalization.abbreviations import expand
from app.normalization.catalog import CATALOG, StandardService


@dataclass
class NormResult:
    standard: str
    category: str
    confidence: float
    matched: bool
    strategy: str = "none"


@dataclass
class PipelineContext:
    """Mutable state passed through the pipeline for a single raw name."""
    raw: str
    cleaned: str
    expanded: str
    candidates: list[StandardService] = field(default_factory=list)


# ── Text preprocessing ─────────────────────────────────────────────────────────

_PUNCT = re.compile(r"[^\w\s]", re.UNICODE)
_SPACES = re.compile(r"\s+")

# Cyrillic lookalike Latin → Cyrillic
_LATIN_TO_CYR = str.maketrans("aeopcxyBHKMTXCAPEOCX", "аеорсхуВНКМТХСАРЕОСХ")


def preprocess(raw: str) -> tuple[str, str]:
    """Return (cleaned, expanded) versions of *raw*.

    cleaned  — lowercase, punctuation stripped, normalised whitespace
    expanded — cleaned with abbreviations replaced

    Abbreviation expansion is tried on the original lowercase (before Cyrillic
    transliteration) so that English abbreviations like 'CBC' are found before
    Latin characters get mapped to Cyrillic lookalikes.
    """
    lower = raw.lower().strip()

    # Try expansion BEFORE Cyrillic replacement (catches CBC, MRI, ECG, etc.)
    pre_expanded = expand(lower)

    # Now apply Cyrillic lookalike replacement + punctuation removal
    cleaned = lower.translate(_LATIN_TO_CYR)
    cleaned = _PUNCT.sub(" ", cleaned)
    cleaned = _SPACES.sub(" ", cleaned).strip()

    # If pre-expansion succeeded, use that; otherwise try on cleaned form
    if pre_expanded != lower:
        expanded = _PUNCT.sub(" ", pre_expanded.translate(_LATIN_TO_CYR))
        expanded = _SPACES.sub(" ", expanded).strip()
    else:
        expanded = expand(cleaned)
        if expanded == cleaned:
            expanded = pre_expanded  # fall back to before-Cyrillic form

    return cleaned, expanded


# ── Pipeline steps ────────────────────────────────────────────────────────────


class NormStep(ABC):
    """Abstract base for a single normalization strategy."""

    @abstractmethod
    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        """Return a NormResult if this step matched, else None."""


class ExactCatalogStep(NormStep):
    """Match cleaned/expanded text against catalog entries exactly."""

    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        for entry in CATALOG:
            haystack = {
                entry.standard.lower(),
                *[s.lower() for s in entry.synonyms],
            }
            if ctx.cleaned in haystack or ctx.expanded in haystack:
                return NormResult(
                    standard=entry.standard,
                    category=entry.category,
                    confidence=1.0,
                    matched=True,
                    strategy="exact",
                )
        return None


class FuzzyStep(NormStep):
    """Rapidfuzz token_set_ratio against the in-memory static catalog."""

    def __init__(self, threshold: float = 0.65) -> None:
        self.threshold = threshold

    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        best_score = 0.0
        best_entry: Optional[StandardService] = None

        for entry in CATALOG:
            targets = [entry.standard, *entry.synonyms]
            for target in targets:
                score = fuzz.token_set_ratio(ctx.expanded, target.lower()) / 100.0
                if score > best_score:
                    best_score = score
                    best_entry = entry

        if best_entry and best_score >= self.threshold:
            return NormResult(
                standard=best_entry.standard,
                category=best_entry.category,
                confidence=round(best_score, 4),
                matched=True,
                strategy="fuzzy",
            )
        return None


class PartialRatioStep(NormStep):
    """Partial ratio — useful for long names that contain the service name as substring."""

    def __init__(self, threshold: float = 0.72) -> None:
        self.threshold = threshold

    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        best_score = 0.0
        best_entry: Optional[StandardService] = None

        for entry in CATALOG:
            targets = [entry.standard, *entry.synonyms]
            for target in targets:
                score = fuzz.partial_ratio(ctx.expanded, target.lower()) / 100.0
                if score > best_score:
                    best_score = score
                    best_entry = entry

        if best_entry and best_score >= self.threshold:
            return NormResult(
                standard=best_entry.standard,
                category=best_entry.category,
                confidence=round(best_score * 0.9, 4),  # slight penalty vs token_set
                matched=True,
                strategy="partial_ratio",
            )
        return None


# Keyword → category rules, checked top-to-bottom (most specific first).
# Catches the long tail of services that aren't in the static CATALOG so they
# still land in the right category instead of all collapsing into "Прочее".
_CATEGORY_KEYWORDS: list[tuple[str, tuple[str, ...]]] = [
    ("Стоматология", (
        "зуб", "стоматолог", "пломб", "коронк", "имплант", "брекет", "кариес",
        "пульпит", "депульп", "винир", "ортодонт", "прикус", "гигиена полости",
    )),
    ("Диагностика", (
        "узи", "ультразвук", "мрт", " кт ", "кт ", "компьютерн", "рентген", "ренген",
        "флюорогр", "маммогр", "денситометр", "эндоскоп", "гастроскоп", "фгдс",
        "колоноскоп", "ректоскоп", "бронхоскоп", "цистоскоп", "допплер", "доплер",
        "эхокардиограф", "эхо-кг", "экг", "ээг", "рэг", "энмг", "эмг", "холтер",
        "спирограф", "спирометр", "томограф", "сцинтиграф", "ангиограф", "цдк",
        "дуплексн", "триплексн", "пэт", "осциллограф",
    )),
    ("Физиотерапия", (
        "массаж", "физиотерап", "магнитотерап", "электрофорез", "ингаляц",
        "лфк", "увч", "дарсонвал", "лазеротерап", "прогревани", "парафин",
        "озокерит", "грязелеч", "иглореф", "вытяжен", "кинезио", "плазмолифт",
    )),
    ("Вакцинация", ("вакцин", "прививк", "иммунизац", "анатоксин", "акдс")),
    ("Консультации", (
        "прием", "приём", "консультаци", "осмотр", "врача", "врач-", "терапевт",
        "кардиолог", "невролог", "невропатолог", "гинеколог", "уролог", "хирург",
        "офтальмолог", "окулист", "лор", "отоларинголог", "дерматолог", "эндокринолог",
        "гастроэнтеролог", "пульмонолог", "ревматолог", "нефролог", "онколог",
        "психиатр", "психотерапевт", "психолог", "педиатр", "травматолог", "ортопед",
        "проктолог", "маммолог", "аллерголог", "инфекционист", "флеболог", "нарколог",
        "приёма", "приема", "повторный прием", "первичный прием",
    )),
    ("Лабораторные анализы", (
        "анализ", "кровь", "крови", "моч", "кал", "мазок", "соскоб", "посев",
        "биохими", "гормон", "антител", "антиген", "иммуноглобулин", " ig",
        "igg", "igm", "iga", "пцр", "маркер", "белок", "глюкоз", "холестерин",
        "соэ", "оак", "оам", "гемоглобин", "ферритин", "витамин", "цитолог",
        "гистолог", "коагулограм", "липидн", "печеночн", "почечн", "тиреоид",
        "ттг", "т3", "т4", "пса", "са-125", "рф", "срб", "алт", "аст", "креатинин",
        "мочевин", "билирубин", "амилаз", "электролит", "группа крови", "резус",
        "аллерген", "панель", "определение", "исследование сыворотк",
    )),
]


class KeywordCategoryStep(NormStep):
    """Classify the *category* of long-tail services by keyword, even when the
    exact service isn't in the catalog. Keeps the raw name as the standard but
    assigns a real category so the category filter and analytics work."""

    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        hay = f" {ctx.expanded} "
        for category, keywords in _CATEGORY_KEYWORDS:
            if any(kw in hay for kw in keywords):
                return NormResult(
                    standard=ctx.raw.strip(),
                    category=category,
                    confidence=0.3,
                    matched=False,
                    strategy="keyword_category",
                )
        return None


class UnmatchedStep(NormStep):
    """Always returns an unmatched result — must be the final step."""

    def run(self, ctx: PipelineContext) -> Optional[NormResult]:
        return NormResult(
            standard=ctx.raw,
            category="Прочее",
            confidence=0.0,
            matched=False,
            strategy="unmatched",
        )


# ── Public pipeline factory ────────────────────────────────────────────────────

_STEPS: list[NormStep] = [
    ExactCatalogStep(),
    FuzzyStep(threshold=0.65),
    PartialRatioStep(threshold=0.72),
    KeywordCategoryStep(),
    UnmatchedStep(),
]


def normalize_pipeline(raw_name: str) -> NormResult:
    """Run the static-catalog pipeline (sync, no DB).

    Returns a NormResult with matched=False if nothing was found.
    """
    cleaned, expanded = preprocess(raw_name)
    ctx = PipelineContext(raw=raw_name, cleaned=cleaned, expanded=expanded)
    for step in _STEPS:
        result = step.run(ctx)
        if result is not None:
            return result
    # Should never reach here because UnmatchedStep always returns
    return NormResult(standard=raw_name, category="Прочее", confidence=0.0, matched=False)
