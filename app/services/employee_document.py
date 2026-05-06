from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.employee_document import EmployeeDocument
from app.schemas.employee_document import EmployeeDocumentCreate, EmployeeDocumentUpdate


async def get_employee_documents(
    db: AsyncSession, employee_id: int
) -> Sequence[EmployeeDocument]:
    result = await db.execute(
        select(EmployeeDocument)
        .options(selectinload(EmployeeDocument.document))
        .where(EmployeeDocument.employee_id == employee_id)
    )
    return result.scalars().all()


async def assign_document_to_employee(
    db: AsyncSession, data: EmployeeDocumentCreate
) -> EmployeeDocument:
    employee_document = EmployeeDocument(**data.model_dump())
    db.add(employee_document)
    await db.flush()
    result = await db.execute(
        select(EmployeeDocument)
        .options(selectinload(EmployeeDocument.document))
        .where(
            EmployeeDocument.employee_id == employee_document.employee_id,
            EmployeeDocument.document_id == employee_document.document_id,
        )
    )
    return result.scalar_one()


async def update_employee_document(
    db: AsyncSession,
    employee_id: int,
    document_id: int,
    data: EmployeeDocumentUpdate,
) -> Optional[EmployeeDocument]:
    result = await db.execute(
        select(EmployeeDocument).where(
            EmployeeDocument.employee_id == employee_id,
            EmployeeDocument.document_id == document_id,
        )
    )
    employee_document = result.scalar_one_or_none()
    if not employee_document:
        return None
    for key, value in data.model_dump().items():
        setattr(employee_document, key, value)
    await db.flush()
    result = await db.execute(
        select(EmployeeDocument)
        .options(selectinload(EmployeeDocument.document))
        .where(
            EmployeeDocument.employee_id == employee_id,
            EmployeeDocument.document_id == document_id,
        )
    )
    return result.scalar_one()


async def delete_employee_document(
    db: AsyncSession, employee_id: int, document_id: int
) -> bool:
    result = await db.execute(
        select(EmployeeDocument).where(
            EmployeeDocument.employee_id == employee_id,
            EmployeeDocument.document_id == document_id,
        )
    )
    employee_document = result.scalar_one_or_none()
    if not employee_document:
        return False
    await db.delete(employee_document)
    return True
