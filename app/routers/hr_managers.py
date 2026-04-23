from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.hr_manager import (
    HRManagerCreate,
    HRManagerUpdate,
    HRManagerResponse,
)

router = APIRouter()


@router.get("/", response_model=List[HRManagerResponse])
async def get_hr_managers(db: AsyncSession = Depends(get_db)):
    return await services.get_all_hr_managers(db)


@router.get("/{hr_id}", response_model=HRManagerResponse)
async def get_hr_manager(hr_id: int, db: AsyncSession = Depends(get_db)):
    hr_manager = await services.get_hr_manager_by_id(db, hr_id)
    if not hr_manager:
        raise HTTPException(status_code=404, detail="HR-менеджер не найден")
    return hr_manager


@router.post("/", response_model=HRManagerResponse, status_code=201)
async def create_hr_manager(
    data: HRManagerCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_hr_manager(db, data)


@router.put("/{hr_id}", response_model=HRManagerResponse)
async def update_hr_manager(
    hr_id: int,
    data: HRManagerUpdate,
    db: AsyncSession = Depends(get_db),
):
    hr_manager = await services.update_hr_manager(db, hr_id, data)
    if not hr_manager:
        raise HTTPException(status_code=404, detail="HR-менеджер не найден")
    return hr_manager


@router.delete("/{hr_id}", status_code=204)
async def delete_hr_manager(
    hr_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_hr_manager(db, hr_id)
    if not result:
        raise HTTPException(status_code=404, detail="HR-менеджер не найден")