from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.document import Document
from app.schemas.document import DocumentCreate, DocumentUpdate


async def get_all_documents(db: AsyncSession) -> Sequence[Document]:
    result = await db.execute(select(Document))
    return result.scalars().all()


async def get_document_by_id(
    db: AsyncSession, document_id: int
) -> Optional[Document]:
    result = await db.execute(
        select(Document).where(Document.document_id == document_id)
    )
    return result.scalar_one_or_none()


async def create_document(
    db: AsyncSession, data: DocumentCreate
) -> Document:
    document = Document(**data.model_dump())
    db.add(document)
    await db.flush()
    await db.refresh(document)
    return document


async def update_document(
    db: AsyncSession, document_id: int, data: DocumentUpdate
) -> Optional[Document]:
    document = await get_document_by_id(db, document_id)
    if not document:
        return None
    for key, value in data.model_dump().items():
        setattr(document, key, value)
    await db.flush()
    await db.refresh(document)
    return document


async def delete_document(
    db: AsyncSession, document_id: int
) -> bool:
    document = await get_document_by_id(db, document_id)
    if not document:
        return False
    await db.delete(document)
    return True