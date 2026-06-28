"""APScheduler-based scheduler for periodic parser runs."""
from __future__ import annotations

import asyncio
import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger

from app.config import settings
from app.database.session import AsyncSessionLocal

logger = logging.getLogger(__name__)

_scheduler: AsyncIOScheduler | None = None


def get_scheduler() -> AsyncIOScheduler:
    global _scheduler
    if _scheduler is None:
        _scheduler = AsyncIOScheduler(timezone=settings.scheduler_timezone)
    return _scheduler


async def _run_all_parsers() -> None:
    from app.services.parser_service import ParserRunnerService

    async with AsyncSessionLocal() as session:
        runner = ParserRunnerService(session)
        results = await runner.run_all_active()
        logger.info("Scheduled run completed: %d sources triggered", len(results))


def start_scheduler() -> None:
    if not settings.scheduler_enabled:
        logger.info("Scheduler disabled via config")
        return

    scheduler = get_scheduler()
    if scheduler.running:
        return

    # Global cron job — runs all active sources
    scheduler.add_job(
        _run_all_parsers,
        trigger=CronTrigger.from_crontab(
            settings.scheduler_cron_sources,
            timezone=settings.scheduler_timezone,
        ),
        id="run_all_parsers",
        replace_existing=True,  # prevents duplicates on restart
        max_instances=1,        # no overlap
        misfire_grace_time=300, # 5-minute grace if app was down
    )

    scheduler.start()
    logger.info(
        "Scheduler started (cron: %s, tz: %s)",
        settings.scheduler_cron_sources,
        settings.scheduler_timezone,
    )


def stop_scheduler() -> None:
    scheduler = get_scheduler()
    if scheduler.running:
        scheduler.shutdown(wait=False)
        logger.info("Scheduler stopped")
