from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.employee_task import (
    EmployeeTaskCreate,
    EmployeeTaskUpdate,
    EmployeeTaskResponse,
)

router = APIRouter()


@router.get("/{employee_id}/tasks", response_model=List[EmployeeTaskResponse])
async def get_employee_tasks(
    employee_id: int, db: AsyncSession = Depends(get_db)
):
    return await services.get_employee_tasks(db, employee_id)


@router.post(
    "/{employee_id}/tasks",
    response_model=EmployeeTaskResponse,
    status_code=201,
)
async def assign_task(
    data: EmployeeTaskCreate, db: AsyncSession = Depends(get_db)
):
    return await services.assign_task_to_employee(db, data)


@router.patch(
    "/{employee_id}/tasks/{task_id}",
    response_model=EmployeeTaskResponse,
)
async def update_employee_task(
    employee_id: int,
    task_id: int,
    data: EmployeeTaskUpdate,
    db: AsyncSession = Depends(get_db),
):
    task = await services.update_employee_task(db, employee_id, task_id, data)
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return task


@router.delete("/{employee_id}/tasks/{task_id}", status_code=204)
async def remove_employee_task(
    employee_id: int,
    task_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await services.delete_employee_task(db, employee_id, task_id)
    if not result:
        raise HTTPException(status_code=404, detail="Задача не найдена")
