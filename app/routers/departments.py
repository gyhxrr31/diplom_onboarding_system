from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.department import (
    DepartmentCreate,
    DepartmentUpdate,
    DepartmentResponse,
)

router = APIRouter()


@router.get("/", response_model=List[DepartmentResponse])
async def get_departments(db: AsyncSession = Depends(get_db)):
    return await services.get_all_departments(db)


@router.get("/{department_id}", response_model=DepartmentResponse)
async def get_department(
    department_id: int, db: AsyncSession = Depends(get_db)
):
    department = await services.get_department_by_id(db, department_id)
    if not department:
        raise HTTPException(status_code=404, detail="Подразделение не найдено")
    return department


@router.post("/", response_model=DepartmentResponse, status_code=201)
async def create_department(
    data: DepartmentCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_department(db, data)


@router.put("/{department_id}", response_model=DepartmentResponse)
async def update_department(
    department_id: int,
    data: DepartmentUpdate,
    db: AsyncSession = Depends(get_db),
):
    department = await services.update_department(db, department_id, data)
    if not department:
        raise HTTPException(status_code=404, detail="Подразделение не найдено")
    return department


@router.delete("/{department_id}", status_code=204)
async def delete_department(
    department_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_department(db, department_id)
    if not result:
        raise HTTPException(status_code=404, detail="Подразделение не найдено")