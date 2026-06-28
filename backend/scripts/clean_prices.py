"""Expire anomalous price records (parsing artifacts) so they stop skewing the
min/max price shown to users.

Removes active prices that are implausibly low (< 50 ₸ — e.g. coefficients) or
implausibly high (> 10 000 000 ₸ — e.g. a 1-billion-tenge artifact, phone-number
parses). Genuinely expensive procedures (genomic panels, surgery ~3-5 M ₸) are
kept. Records are soft-expired (valid_to = now) to preserve the audit trail.

Usage (from backend/):
    python -m scripts.clean_prices
"""
from __future__ import annotations

import asyncio
import logging
import sys

from sqlalchemy import update

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.price_record import PriceRecord

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("clean_prices")

LOW = 50
HIGH = 10_000_000


async def run() -> None:
    async with AsyncSessionLocal() as session:
        result = await session.execute(
            update(PriceRecord)
            .where(
                PriceRecord.valid_to.is_(None),
                (PriceRecord.price < LOW) | (PriceRecord.price > HIGH),
            )
            .values(valid_to=__import__("datetime").datetime.now(__import__("datetime").timezone.utc))
        )
        await session.commit()
        logger.info("Expired %d anomalous price records (<%d or >%d ₸)", result.rowcount, LOW, HIGH)


if __name__ == "__main__":
    asyncio.run(run())
