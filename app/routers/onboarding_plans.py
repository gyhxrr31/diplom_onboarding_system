from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.onboarding_plan import (
    OnboardingPlanCreate,
    OnboardingPlanUpdate,
    OnboardingPlanResponse,
)
from app.services.onboarding_plan import (
    get_all_plans,
    get_plan_by_id,
    create_plan,
    update_plan,
    delete_plan,
    apply_plan_to_employee,
)

router = APIRouter()


@router.get("/", response_model=List[OnboardingPlanResponse])
async def list_plans(db: AsyncSession = Depends(get_db)):
    return await get_all_plans(db)


@router.post("/", response_model=OnboardingPlanResponse, status_code=201)
async def create_new_plan(data: OnboardingPlanCreate, db: AsyncSession = Depends(get_db)):
    return await create_plan(db, data)


@router.get("/{plan_id}", response_model=OnboardingPlanResponse)
async def get_plan(plan_id: int, db: AsyncSession = Depends(get_db)):
    plan = await get_plan_by_id(db, plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="План не найден")
    return plan


@router.put("/{plan_id}", response_model=OnboardingPlanResponse)
async def update_existing_plan(
    plan_id: int, data: OnboardingPlanUpdate, db: AsyncSession = Depends(get_db)
):
    plan = await update_plan(db, plan_id, data)
    if not plan:
        raise HTTPException(status_code=404, detail="План не найден")
    return plan


@router.delete("/{plan_id}", status_code=204)
async def remove_plan(plan_id: int, db: AsyncSession = Depends(get_db)):
    if not await delete_plan(db, plan_id):
        raise HTTPException(status_code=404, detail="План не найден")


@router.post("/{plan_id}/apply/{employee_id}")
async def apply_plan(plan_id: int, employee_id: int, db: AsyncSession = Depends(get_db)):
    count = await apply_plan_to_employee(db, employee_id, plan_id)
    return {"assigned_tasks": count}
