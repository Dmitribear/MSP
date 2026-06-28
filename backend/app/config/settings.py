"""Application settings loaded from environment variables."""
from __future__ import annotations

from functools import lru_cache
from typing import Any, List

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # ── App ──────────────────────────────────────────────────────────────────
    app_name: str = "MedServicePrice.kz API"
    app_version: str = "1.0.0"
    debug: bool = False

    # ── Database ─────────────────────────────────────────────────────────────
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/medprice"
    database_url_sync: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/medprice"

    # ── CORS ─────────────────────────────────────────────────────────────────
    cors_origins: List[str] = [
        "http://localhost:5173",
        "http://localhost:4173",
        "http://localhost:8080",
    ]

    # ── Security ─────────────────────────────────────────────────────────────
    secret_key: str = "change-me-in-production"

    # ── Scheduler ────────────────────────────────────────────────────────────
    scheduler_enabled: bool = True
    scheduler_timezone: str = "Asia/Almaty"
    # Cron expression for full re-parse of all sources (default: daily at 3am)
    scheduler_cron_sources: str = "0 3 * * *"

    # ── Parser settings ───────────────────────────────────────────────────────
    parser_request_timeout: int = 30        # seconds
    parser_max_retries: int = 3
    parser_retry_delay: float = 2.0         # seconds between retries
    parser_concurrency: int = 5             # max simultaneous HTTP requests

    # ── Playwright ───────────────────────────────────────────────────────────
    playwright_headless: bool = True
    playwright_timeout: int = 30000         # ms

    # ── Cache ────────────────────────────────────────────────────────────────
    redis_url: str | None = None          # e.g. redis://localhost:6379/0
    cache_ttl_seconds: int = 120

    # ── Normalization ─────────────────────────────────────────────────────────
    normalization_use_embeddings: bool = False   # enable sentence-transformers
    normalization_fuzzy_threshold: float = 0.65

    # ── Logging ──────────────────────────────────────────────────────────────
    log_level: str = "INFO"
    log_json: bool = False

    @field_validator("debug", mode="before")
    @classmethod
    def parse_debug_mode(cls, value: Any) -> Any:
        if isinstance(value, str):
            normalized = value.strip().lower()
            if normalized in {"release", "prod", "production"}:
                return False
            if normalized in {"debug", "dev", "development"}:
                return True
        return value


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
