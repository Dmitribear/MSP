"""Scheduler control endpoints."""
from __future__ import annotations

import uuid
from typing import List

from fastapi import APIRouter, HTTPException

from app.api.deps import ParserRunnerDep
from app.schemas.parser import ParserLogRead, ParserSourceRead, TriggerRequest, TriggerResponse

router = APIRouter(prefix="/scheduler", tags=["Scheduler"])


@router.post("/trigger", response_model=TriggerResponse, summary="Manually trigger a parser source")
async def trigger_source(body: TriggerRequest, runner: ParserRunnerDep):
    try:
        return await runner.trigger(body.source_id, triggered_by="manual")
    except ValueError as exc:
        raise HTTPException(404, detail=str(exc))


@router.post("/run-all", response_model=List[TriggerResponse], summary="Run all active sources")
async def run_all(runner: ParserRunnerDep):
    return await runner.run_all_active()


@router.get(
    "/logs/{source_id}",
    response_model=List[ParserLogRead],
    summary="Get recent parser logs for a source",
)
async def get_logs(source_id: uuid.UUID, runner: ParserRunnerDep, limit: int = 20):
    return await runner.get_logs(source_id, limit=limit)
