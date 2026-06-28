"""Full-text search service for medical services and clinics."""
from __future__ import annotations

import logging
from dataclasses import dataclass
from decimal import Decimal
from typing import Optional
from uuid import UUID

from sqlalchemy import asc, desc, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.cache import get_cache
from app.models.clinic import Clinic
from app.models.price_record import PriceRecord
from app.models.service import NormalizedService
from app.search.fts import build_fts_condition, build_rank_expression

logger = logging.getLogger(__name__)

_CACHE_TTL = 120  # seconds


@dataclass
class ServiceSearchResult:
    service_id: UUID
    standard_name: str
    category: str
    subcategory: Optional[str]
    min_price: Optional[Decimal]
    max_price: Optional[Decimal]
    clinic_count: int
    score: float


@dataclass
class SearchFilters:
    city: Optional[str] = None
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    clinic_id: Optional[UUID] = None
    online_booking: Optional[bool] = None
    rating_min: Optional[float] = None
    updated_after: Optional[str] = None  # ISO date string


class SearchService:
    def __init__(self, session: AsyncSession) -> None:
        self.session = session
        self._cache = get_cache()

    async def search_services(
        self,
        query: str,
        filters: SearchFilters | None = None,
        sort_by: str = "relevance",
        limit: int = 20,
        offset: int = 0,
    ) -> tuple[list[ServiceSearchResult], int]:
        """Search normalized services with FTS + filters.

        Returns (results, total_count).
        """
        cache_key = f"search:{query}:{sort_by}:{limit}:{offset}:{filters}"
        cached = await self._cache.get(cache_key)
        if cached is not None:
            return cached["items"], cached["total"]

        # Window count gives the total in the SAME query as the page — saves a
        # whole round-trip over the high-latency pooler link.
        stmt = select(NormalizedService, func.count().over().label("_total"))

        # Full-text search condition
        if query and query.strip():
            fts_cond = build_fts_condition(query)
            if fts_cond is not None:
                stmt = stmt.where(fts_cond)

        # Category filter
        if filters and filters.category:
            stmt = stmt.where(NormalizedService.category == filters.category)

        # Sorting
        if sort_by == "relevance" and query.strip():
            rank_expr = build_rank_expression(query)
            stmt = stmt.order_by(desc(rank_expr))
        else:
            stmt = stmt.order_by(asc(NormalizedService.standard_name))

        stmt = stmt.offset(offset).limit(limit)
        result_rows = (await self.session.execute(stmt)).all()
        rows = [r[0] for r in result_rows]
        total = result_rows[0]._total if result_rows else 0

        # Enrich with price statistics — ONE grouped query for the whole page
        # (was an N+1 loop: 20 services = 20 aggregation queries = ~20s).
        svc_ids = [svc.id for svc in rows]
        stats_by_id: dict = {}
        if svc_ids:
            stats_stmt = (
                select(
                    PriceRecord.normalized_service_id.label("sid"),
                    func.min(PriceRecord.price).label("min"),
                    func.max(PriceRecord.price).label("max"),
                    func.count(PriceRecord.id).label("count"),
                )
                .join(Clinic, Clinic.id == PriceRecord.clinic_id)
                .where(
                    PriceRecord.normalized_service_id.in_(svc_ids),
                    PriceRecord.valid_to.is_(None),
                )
                .group_by(PriceRecord.normalized_service_id)
            )
            if filters and filters.city:
                stats_stmt = stats_stmt.where(Clinic.city.ilike(f"%{filters.city}%"))
            if filters and filters.rating_min is not None:
                stats_stmt = stats_stmt.where(Clinic.rating.isnot(None), Clinic.rating >= filters.rating_min)
            for r in (await self.session.execute(stats_stmt)).all():
                stats_by_id[r.sid] = (r.min, r.max, r.count or 0)

        results = []
        for svc in rows:
            mn, mx, cnt = stats_by_id.get(svc.id, (None, None, 0))
            results.append(ServiceSearchResult(
                service_id=svc.id,
                standard_name=svc.standard_name,
                category=svc.category,
                subcategory=svc.subcategory,
                min_price=mn,
                max_price=mx,
                clinic_count=cnt,
                score=0.0,
            ))

        await self._cache.set(cache_key, {"items": results, "total": total}, ttl=_CACHE_TTL)
        return results, total

    async def search_by_price(
        self,
        service_id: UUID,
        filters: SearchFilters | None = None,
        sort_by: str = "price_asc",
        limit: int = 50,
        offset: int = 0,
    ) -> tuple[list[dict], int]:
        """Return clinic+price rows for a given service, with filters and sorting."""
        stmt = (
            select(
                Clinic.id.label("clinic_id"),
                Clinic.name.label("clinic_name"),
                Clinic.city,
                Clinic.address,
                Clinic.slug,
                Clinic.phone,
                Clinic.website,
                Clinic.working_hours,
                Clinic.photo_url,
                Clinic.rating,
                Clinic.review_count,
                Clinic.two_gis_url,
                PriceRecord.price,
                PriceRecord.valid_from,
                PriceRecord.source_url,
            )
            .join(PriceRecord, PriceRecord.clinic_id == Clinic.id)
            .where(
                PriceRecord.normalized_service_id == service_id,
                PriceRecord.valid_to.is_(None),
            )
        )

        if filters:
            if filters.city:
                stmt = stmt.where(Clinic.city.ilike(f"%{filters.city}%"))
            if filters.min_price:
                stmt = stmt.where(PriceRecord.price >= filters.min_price)
            if filters.max_price:
                stmt = stmt.where(PriceRecord.price <= filters.max_price)
            if filters.online_booking is not None:
                # Assumes Clinic has online_booking bool column
                if hasattr(Clinic, "online_booking"):
                    stmt = stmt.where(Clinic.online_booking == filters.online_booking)
            if filters.rating_min is not None:
                stmt = stmt.where(Clinic.rating.isnot(None), Clinic.rating >= filters.rating_min)

        count_stmt = select(func.count()).select_from(stmt.subquery())
        total = (await self.session.execute(count_stmt)).scalar_one()

        if sort_by == "price_asc":
            stmt = stmt.order_by(asc(PriceRecord.price))
        elif sort_by == "price_desc":
            stmt = stmt.order_by(desc(PriceRecord.price))
        elif sort_by == "updated":
            stmt = stmt.order_by(desc(PriceRecord.valid_from))
        elif sort_by == "rating":
            stmt = stmt.order_by(desc(Clinic.rating.isnot(None)), desc(Clinic.rating), asc(PriceRecord.price))
        else:
            stmt = stmt.order_by(asc(PriceRecord.price))

        stmt = stmt.offset(offset).limit(limit)
        rows = (await self.session.execute(stmt)).mappings().all()
        return [dict(r) for r in rows], total

    async def _price_stats(
        self,
        service_id: UUID,
        filters: SearchFilters | None,
    ) -> dict:
        stmt = (
            select(
                func.min(PriceRecord.price).label("min"),
                func.max(PriceRecord.price).label("max"),
                func.count(PriceRecord.id).label("count"),
            )
            .join(Clinic, Clinic.id == PriceRecord.clinic_id)
            .where(
                PriceRecord.normalized_service_id == service_id,
                PriceRecord.valid_to.is_(None),
            )
        )
        if filters and filters.city:
            stmt = stmt.where(Clinic.city.ilike(f"%{filters.city}%"))
        if filters and filters.rating_min is not None:
            stmt = stmt.where(Clinic.rating.isnot(None), Clinic.rating >= filters.rating_min)

        row = (await self.session.execute(stmt)).one()
        return {"min": row.min, "max": row.max, "count": row.count or 0}
