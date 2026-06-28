"""ORM model registry — import everything here so Alembic sees it."""
from .clinic import Clinic
from .service import NormalizedService, Service
from .price_record import PriceRecord, PriceHistory
from .parser_source import ParserSource
from .parser_log import ParserLog
from .raw_data import RawData
from .unmatched_service import UnmatchedService
from .price_subscription import PriceSubscription, PriceNotification

__all__ = [
    "Clinic",
    "NormalizedService",
    "Service",
    "PriceRecord",
    "PriceHistory",
    "ParserSource",
    "ParserLog",
    "RawData",
    "UnmatchedService",
    "PriceSubscription",
    "PriceNotification",
]
