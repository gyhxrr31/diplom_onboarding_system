from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.employee_document import EmployeeDocument
from app.schemas.employee_document import (
    EmployeeDocumentCreate,
    EmployeeDocumentUpdate,
)


async def get_employee_documents(
    db: AsyncSession, employee_id: int
) -> Sequence[EmployeeDocument]:
    result = await db.execute(
        select(EmployeeDocument).where(
            EmployeeDocument.employee_id == employee_id
        )
    )
    return result.scalars().all()


async def assign_document_to_employee(
    db: AsyncSession, data: EmployeeDocumentCreate
) -> EmployeeDocument:
    employee_document = EmployeeDocument(**data.model_dump())
    db.add(employee_document)
    await db.flush()
    await db.refresh(employee_document)
    return employee_document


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
    await db.refresh(employee_document)
    return employee_document