from fastapi import APIRouter
from .clinics import router as clinics_router
from .services import router as services_router
from .prices import router as prices_router
from .uploads import router as uploads_router
from .scheduler import router as scheduler_router
from .search import router as search_router
from .unmatched import router as unmatched_router
from .subscriptions import router as subscriptions_router

v1_router = APIRouter(prefix="/v1")
v1_router.include_router(clinics_router)
v1_router.include_router(services_router)
v1_router.include_router(prices_router)
v1_router.include_router(uploads_router)
v1_router.include_router(scheduler_router)
v1_router.include_router(search_router)
v1_router.include_router(unmatched_router)
v1_router.include_router(subscriptions_router)

__all__ = ["v1_router"]
