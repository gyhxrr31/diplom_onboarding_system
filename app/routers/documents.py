from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.document import (
    DocumentCreate,
    DocumentUpdate,
    DocumentResponse,
)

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