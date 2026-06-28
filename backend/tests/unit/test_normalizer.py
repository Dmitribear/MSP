"""Unit tests for the normalization pipeline."""
from __future__ import annotations

import pytest

from app.normalization.abbreviations import expand
from app.normalization.normalizer import normalize
from app.normalization.pipeline import normalize_pipeline, preprocess


# ── preprocess ────────────────────────────────────────────────────────────────

class TestPreprocess:
    def test_lowercases_input(self):
        cleaned, _ = preprocess("Общий Анализ Крови")
        assert cleaned == "общий анализ крови"

    def test_removes_punctuation(self):
        cleaned, _ = preprocess("анализ крови (ОАК)")
        assert "(" not in cleaned
        assert ")" not in cleaned

    def test_normalises_whitespace(self):
        cleaned, _ = preprocess("  анализ   крови  ")
        assert cleaned == "анализ крови"

    def test_expands_abbreviation(self):
        _, expanded = preprocess("ОАК")
        assert "анализ крови" in expanded

    def test_expands_english_abbreviation(self):
        _, expanded = preprocess("CBC")
        assert "анализ крови" in expanded


# ── abbreviation expansion ────────────────────────────────────────────────────

class TestExpand:
    def test_known_abbreviation(self):
        result = expand("оак")
        assert result == "общий анализ крови"

    def test_ecg_abbreviation(self):
        result = expand("экг")
        assert "электрокардиограмма" in result

    def test_unknown_returns_original(self):
        result = expand("неизвестная услуга")
        assert result == "неизвестная услуга"

    def test_mri_english(self):
        result = expand("мрт")
        assert "магнитно" in result


# ── normalize_pipeline ────────────────────────────────────────────────────────

class TestNormalizePipeline:
    def test_exact_match_oak(self):
        result = normalize_pipeline("ОАК")
        assert result.matched is True
        assert "анализ крови" in result.standard.lower()
        assert result.confidence == 1.0
        assert result.strategy == "exact"

    def test_fuzzy_match_with_typo(self):
        # 'анализ крофи' is close to 'общий анализ крови'
        result = normalize_pipeline("обший анализ крофи")
        assert result.matched is True
        assert result.confidence > 0.6

    def test_unmatched_returns_original(self):
        result = normalize_pipeline("xyza12345nonsense")
        assert result.matched is False
        assert result.standard == "xyza12345nonsense"
        assert result.strategy == "unmatched"

    def test_ecg_abbreviation(self):
        result = normalize_pipeline("экг")
        assert result.matched is True
        assert result.confidence >= 0.65

    def test_mri_english(self):
        result = normalize_pipeline("MRI")
        assert result.matched is True

    def test_uzi_abbreviation(self):
        result = normalize_pipeline("узи брюшной полости")
        assert result.matched is True
        assert result.confidence >= 0.65

    def test_partial_ratio_long_name(self):
        # Very long name that contains the service as substring
        result = normalize_pipeline(
            "Клинический (общий) анализ крови с дифференциальным подсчётом лейкоцитов"
        )
        assert result.matched is True

    def test_english_cbc(self):
        result = normalize_pipeline("Complete blood count (CBC)")
        assert result.matched is True

    def test_russian_biochemistry(self):
        result = normalize_pipeline("Биохимический анализ крови")
        assert result.matched is True


# ── normalize (legacy API) ────────────────────────────────────────────────────

class TestNormalizeLegacy:
    def test_returns_norm_match_dataclass(self):
        from app.normalization.normalizer import NormMatch
        result = normalize("ОАК")
        assert isinstance(result, NormMatch)
        assert result.matched is True

    def test_confidence_between_0_and_1(self):
        result = normalize("нечто непонятное xyzzy")
        assert 0.0 <= result.confidence <= 1.0

    def test_category_set_on_match(self):
        result = normalize("общий анализ крови")
        assert result.category != ""
        assert result.category is not None

    def test_unmatched_category_is_prochee(self):
        result = normalize("xyza12345nonsense")
        assert result.category == "Прочее"


# ── Synonym coverage ──────────────────────────────────────────────────────────

@pytest.mark.parametrize("raw,expected_substring", [
    ("клинический анализ крови",    "анализ крови"),
    ("общий анализ мочи",           "анализ мочи"),
    ("уровень глюкозы в крови",     "глюкоза"),
    ("ТТГ",                         "тиреотропный"),
    ("ультразвук брюшной полости",  "брюш"),
    ("приём терапевта",             "терапевт"),
    ("кардиолог",                   "кардио"),
])
def test_synonym_coverage(raw, expected_substring):
    result = normalize_pipeline(raw)
    assert result.matched, f"Expected match for {raw!r}, got unmatched"
    combined = (result.standard + " " + result.category).lower()
    assert expected_substring.lower() in combined, (
        f"Expected {expected_substring!r} in result for {raw!r}, got {result.standard!r}"
    )
