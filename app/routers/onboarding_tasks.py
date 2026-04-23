from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.onboarding_task import (
    OnboardingTaskCreate,
    OnboardingTaskUpdate,
    OnboardingTaskResponse,
)

router = APIRouter()


@router.get("/", response_model=List[OnboardingTaskResponse])
async def get_onboarding_tasks(db: AsyncSession = Depends(get_db)):
    return await services.get_all_onboarding_tasks(db)


@router.get("/{task_id}", response_model=OnboardingTaskResponse)
async def get_onboarding_task(
    task_id: int, db: AsyncSession = Depends(get_db)
):
    task = await services.get_onboarding_task_by_id(db, task_id)
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return task


@router.post("/", response_model=OnboardingTaskResponse, status_code=201)
async def create_onboarding_task(
    data: OnboardingTaskCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_onboarding_task(db, data)


@router.put("/{task_id}", response_model=OnboardingTaskResponse)
async def update_onboarding_task(
    task_id: int,
    data: OnboardingTaskUpdate,
    db: AsyncSession = Depends(get_db),
):
    task = await services.update_onboarding_task(db, task_id, data)
    if not task:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return task


@router.delete("/{task_id}", status_code=204)
async def delete_onboarding_task(
    task_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_onboarding_task(db, task_id)
    if not result:
        raise HTTPException(status_code=404, detail="Задача не найдена")