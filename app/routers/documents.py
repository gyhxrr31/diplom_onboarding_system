import os
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.document import (
    DocumentCreate,
    DocumentUpdate,
    DocumentResponse,
)

UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter()


@router.get("/", response_model=List[DocumentResponse])
async def get_documents(db: AsyncSession = Depends(get_db)):
    return await services.get_all_documents(db)


@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(
    document_id: int, db: AsyncSession = Depends(get_db)
):
    document = await services.get_document_by_id(db, document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return document


@router.post("/", response_model=DocumentResponse, status_code=201)
async def create_document(
    data: DocumentCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_document(db, data)


@router.put("/{document_id}", response_model=DocumentResponse)
async def update_document(
    document_id: int,
    data: DocumentUpdate,
    db: AsyncSession = Depends(get_db),
):
    document = await services.update_document(db, document_id, data)
    if not document:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return document


@router.delete("/{document_id}", status_code=204)
async def delete_document(
    document_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_document(db, document_id)
    if not result:
        raise HTTPException(status_code=404, detail="Документ не найден")


@router.post("/upload", response_model=DocumentResponse, status_code=201)
async def upload_document(
    name: str = Form(...),
    type: Optional[str] = Form(None),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    ext = os.path.splitext(file.filename or "")[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    url_path = f"/uploads/{filename}"
    data = DocumentCreate(name=name, type=type or None, file_path=url_path)
    return await services.create_document(db, data)


@router.post("/upload-only")
async def upload_file_only(file: UploadFile = File(...)):
    """Saves a file and returns its URL without creating a document record."""
    ext = os.path.splitext(file.filename or "")[1]
    filename = f"{uuid.uuid4().hex}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    return {"file_path": f"/uploads/{filename}"}


@router.get("/file/{filename}")
async def serve_file(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Файл не найден")
    return FileResponse(file_path)