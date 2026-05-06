from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.employee_document import (
    EmployeeDocumentCreate,
    EmployeeDocumentUpdate,
    EmployeeDocumentResponse,
)

router = APIRouter()


@router.get(
    "/{employee_id}/documents",
    response_model=List[EmployeeDocumentResponse],
)
async def get_employee_documents(
    employee_id: int, db: AsyncSession = Depends(get_db)
):
    return await services.get_employee_documents(db, employee_id)


@router.post(
    "/{employee_id}/documents",
    response_model=EmployeeDocumentResponse,
    status_code=201,
)
async def assign_document(
    data: EmployeeDocumentCreate, db: AsyncSession = Depends(get_db)
):
    return await services.assign_document_to_employee(db, data)


@router.patch(
    "/{employee_id}/documents/{document_id}",
    response_model=EmployeeDocumentResponse,
)
async def update_employee_document(
    employee_id: int,
    document_id: int,
    data: EmployeeDocumentUpdate,
    db: AsyncSession = Depends(get_db),
):
    doc = await services.update_employee_document(
        db, employee_id, document_id, data
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return doc


@router.delete("/{employee_id}/documents/{document_id}", status_code=204)
async def remove_employee_document(
    employee_id: int,
    document_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await services.delete_employee_document(db, employee_id, document_id)
    if not result:
        raise HTTPException(status_code=404, detail="Документ не найден")
