"""Full-text search endpoint."""
from __future__ import annotations

from typing import Annotated, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.api.deps import DBSession
from app.schemas.common import Page
from app.schemas.search import PriceRowOut, SearchFiltersIn, ServiceSearchResultOut
from app.services.search_service import SearchFilters, SearchService

router = APIRouter(prefix="/search", tags=["Search"])


def _get_search_service(session: DBSession) -> SearchService:
    return SearchService(session)


SearchServiceDep = Annotated[SearchService, Depends(_get_search_service)]


@router.get("/services", response_model=Page[ServiceSearchResultOut], summary="Поиск услуг")
async def search_services(
    svc: SearchServiceDep,
    q: str = Query("", description="Поисковый запрос (поддерживает опечатки, аббревиатуры)"),
    city: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    rating_min: Optional[float] = Query(None, ge=0, le=5),
    sort_by: str = Query("relevance", pattern="^(relevance|name|price_asc)$"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
):
    """Полнотекстовый поиск медицинских услуг.

    - Понимает опечатки (trigram similarity)
    - Поддерживает аббревиатуры: ОАК, УЗИ, МРТ, ЭКГ
    - Частичные совпадения и разный порядок слов
    - Русский, казахский, английский
    """
    filters = SearchFilters(
        city=city,
        category=category,
        min_price=min_price,
        max_price=max_price,
        rating_min=rating_min,
    )
    items, total = await svc.search_services(
        query=q,
        filters=filters,
        sort_by=sort_by,
        limit=size,
        offset=(page - 1) * size,
    )
    return Page(
        items=items,
        total=total,
        page=page,
        size=size,
        pages=(total + size - 1) // size if size else 0,
    )


@router.get(
    "/prices/{service_id}",
    response_model=Page[PriceRowOut],
    summary="Цены клиник по услуге",
)
async def search_prices(
    service_id: UUID,
    svc: SearchServiceDep,
    city: Optional[str] = Query(None),
    min_price: Optional[float] = Query(None, ge=0),
    max_price: Optional[float] = Query(None, ge=0),
    rating_min: Optional[float] = Query(None, ge=0, le=5),
    online_booking: Optional[bool] = Query(None),
    sort_by: str = Query("price_asc", pattern="^(price_asc|price_desc|rating|updated)$"),
    page: int = Query(1, ge=1),
    size: int = Query(50, ge=1, le=200),
):
    """Список клиник с ценами для конкретной услуги, с фильтрацией и сортировкой."""
    filters = SearchFilters(
        city=city,
        min_price=min_price,
        max_price=max_price,
        online_booking=online_booking,
        rating_min=rating_min,
    )
    items, total = await svc.search_by_price(
        service_id=service_id,
        filters=filters,
        sort_by=sort_by,
        limit=size,
        offset=(page - 1) * size,
    )
    return Page(
        items=items,
        total=total,
        page=page,
        size=size,
        pages=(total + size - 1) // size if size else 0,
    )
