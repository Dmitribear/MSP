"""Async and sync SQLAlchemy session factories."""
from __future__ import annotations

import uuid

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from app.config import settings

# ── Async engine (used by FastAPI handlers) ───────────────────────────────────
# Only the TRANSACTION pooler (port 6543) breaks on prepared statements. The
# SESSION pooler (port 5432) keeps one server connection per client session, so
# prepared statements / plan caching work normally — which is ~6x faster per
# query (no prepare+execute double round-trip over the high-latency link).
_is_transaction_pooler = ":6543" in settings.database_url
_async_connect_args = (
    {
        "statement_cache_size": 0,
        "prepared_statement_cache_size": 0,
        "prepared_statement_name_func": lambda: f"__asyncpg_{uuid.uuid4().hex}__",
    }
    if _is_transaction_pooler
    else {}
)

async_engine = create_async_engine(
    settings.database_url,
    # Keep the pool small — the Supabase transaction pooler has a limited
    # connection budget (default pool size 15 shared across clients).
    pool_size=5,
    max_overflow=5,
    pool_recycle=1800,
    # pre_ping adds a round-trip per checkout (~0.6s over the high-latency link);
    # pool_recycle handles stale connections instead.
    pool_pre_ping=False,
    echo=settings.debug,
    connect_args=_async_connect_args,
)

AsyncSessionLocal = async_sessionmaker(
    bind=async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)

# ── Sync engine (used by Alembic migrations and scheduler) ───────────────────
sync_engine = create_engine(
    settings.database_url_sync,
    pool_size=5,
    max_overflow=10,
    pool_pre_ping=True,
    echo=settings.debug,
)

SyncSessionLocal = sessionmaker(
    bind=sync_engine,
    class_=Session,
    expire_on_commit=False,
    autoflush=False,
    autocommit=False,
)


async def get_async_session() -> AsyncSession:  # type: ignore[return]
    """FastAPI dependency that yields an async DB session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
