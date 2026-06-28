"""Structured logging setup."""
from __future__ import annotations

import logging
import sys
from typing import Any

from app.config import settings


def setup_logging() -> None:
    log_level = getattr(logging, settings.log_level.upper(), logging.INFO)
    handler = logging.StreamHandler(sys.stdout)
    fmt = (
        "%(asctime)s %(levelname)-8s %(name)s %(message)s"
        if not settings.log_json
        else '{"time":"%(asctime)s","level":"%(levelname)s","logger":"%(name)s","msg":"%(message)s"}'
    )
    handler.setFormatter(logging.Formatter(fmt))
    root = logging.getLogger()
    root.setLevel(log_level)
    root.handlers.clear()
    root.addHandler(handler)
    # Silence noisy third-party loggers
    for noisy in ("httpx", "httpcore", "playwright"):
        logging.getLogger(noisy).setLevel(logging.WARNING)


def get_logger(name: str) -> logging.Logger:
    return logging.getLogger(name)
