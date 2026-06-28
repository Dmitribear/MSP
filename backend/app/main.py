"""FastAPI application factory and lifecycle management."""
from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.api.v1 import v1_router
from app.config import settings
from app.scheduler import start_scheduler, stop_scheduler
from app.utils.logging import setup_logging


@asynccontextmanager
async def lifespan(application: FastAPI):
    setup_logging()
    start_scheduler()
    yield
    stop_scheduler()


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description=(
            "REST API агрегатора цен на медицинские услуги Казахстана.\n\n"
            "Позволяет получать актуальные прайс-листы клиник, "
            "сравнивать цены и отслеживать их динамику."
        ),
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    application.add_middleware(GZipMiddleware, minimum_size=1000)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    application.include_router(v1_router, prefix="/api")

    @application.get("/api/health", tags=["System"])
    async def health():
        return {"status": "ok", "version": settings.app_version}

    return application


app = create_app()
