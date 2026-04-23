from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.employee import (
    EmployeeCreate,
    EmployeeUpdate,
    EmployeeResponse,
)

router = APIRouter()


@router.get("/", response_model=List[EmployeeResponse])
async def get_employees(db: AsyncSession = Depends(get_db)):
    return await services.get_all_employees(db)


@router.get("/{employee_id}", response_model=EmployeeResponse)
async def get_employee(
    employee_id: int, db: AsyncSession = Depends(get_db)
):
    employee = await services.get_employee_by_id(db, employee_id)
    if not employee:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")
    return employee


@router.post("/", response_model=EmployeeResponse, status_code=201)
async def create_employee(
    data: EmployeeCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_employee(db, data)


@router.put("/{employee_id}", response_model=EmployeeResponse)
async def update_employee(
    employee_id: int,
    data: EmployeeUpdate,
    db: AsyncSession = Depends(get_db),
):
    employee = await services.update_employee(db, employee_id, data)
    if not employee:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")
    return employee


@router.delete("/{employee_id}", status_code=204)
async def delete_employee(
    employee_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_employee(db, employee_id)
    if not result:
        raise HTTPException(status_code=404, detail="Сотрудник не найден")