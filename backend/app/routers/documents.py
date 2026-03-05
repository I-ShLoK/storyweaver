from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.models import DocumentUploadResponse
from app.pipeline.orchestrator import run_full_pipeline

router = APIRouter()


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile = File(...)) -> DocumentUploadResponse:
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded")

    raw_bytes = await file.read()
    try:
        text = raw_bytes.decode("utf-8", errors="ignore")
    except Exception as exc:  # pragma: no cover - defensive
        raise HTTPException(status_code=400, detail="Failed to read file") from exc

    document_id, scenes = run_full_pipeline(text)
    return DocumentUploadResponse(document_id=document_id, scenes=scenes)

