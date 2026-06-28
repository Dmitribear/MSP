"""Re-run the normalization classifier over existing normalized_services and
update their category. Fixes the legacy state where ~99% of services were
dumped into "Прочее" before the keyword-category step existed.

Usage (from backend/):
    python -m scripts.recategorize
"""
from __future__ import annotations

import asyncio
import logging
import sys

from sqlalchemy import select, update

sys.path.insert(0, ".")

from app.database.session import AsyncSessionLocal
from app.models.service import NormalizedService
from app.normalization.normalizer import normalize

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
logger = logging.getLogger("recategorize")


async def run() -> None:
    async with AsyncSessionLocal() as session:
        rows = (await session.execute(
            select(NormalizedService.id, NormalizedService.standard_name, NormalizedService.category)
        )).all()
        logger.info("normalized_services: %d", len(rows))

        updates: list[dict] = []
        for nid, name, cur in rows:
            new_cat = normalize(name).category
            if new_cat != cur:
                updates.append({"id": nid, "category": new_cat})

        logger.info("to update: %d", len(updates))
        # bulk update by PK in chunks
        for i in range(0, len(updates), 500):
            chunk = updates[i:i + 500]
            await session.execute(update(NormalizedService), chunk)
            logger.info("  updated %d/%d", min(i + 500, len(updates)), len(updates))
        await session.commit()

        # report distribution
        from collections import Counter
        dist = Counter()
        for _, name, _ in rows:
            dist[normalize(name).category] += 1
        logger.info("=== new category distribution ===")
        for cat, n in dist.most_common():
            logger.info("  %-24s %d", cat, n)


if __name__ == "__main__":
    asyncio.run(run())
