"""File upload endpoint — manual price list ingestion."""
from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, Query, UploadFile

from app.api.deps import IngestServiceDep
from app.parsers.dispatcher import dispatch
from app.schemas.parser import UploadResult

router = APIRouter(prefix="/uploads", tags=["Uploads"])


@router.post("", response_model=UploadResult, summary="Upload a clinic price list")
async def upload_price_list(
    ingest: IngestServiceDep,
    file: UploadFile = File(..., description="Price list file (xlsx, csv, pdf, docx, html, json)"),
    clinic_slug: str = Query(..., description="Clinic slug identifier"),
):
    content = await file.read()
    filename = file.filename or "upload"

    try:
        fmt, rows = dispatch(filename, content)
    except ValueError as exc:
        raise HTTPException(422, detail=f"Неподдерживаемый формат файла: {exc}")
    except Exception as exc:
        raise HTTPException(422, detail=f"Не удалось разобрать файл: {exc}")

    if not rows:
        raise HTTPException(
            422,
            detail="В файле не найдено услуг с ценами. Проверьте формат прайс-листа.",
        )

    try:
        result = await ingest.ingest(
            clinic_slug=clinic_slug,
            rows=rows,
            file_name=filename,
            file_format=fmt,
        )
    except ValueError as exc:
        raise HTTPException(404, detail=str(exc))

    return result
