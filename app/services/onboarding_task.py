from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.onboarding_task import OnboardingTask
from app.schemas.onboarding_task import OnboardingTaskCreate, OnboardingTaskUpdate


async def get_all_onboarding_tasks(db: AsyncSession) -> Sequence[OnboardingTask]:
    result = await db.execute(select(OnboardingTask))
    return result.scalars().all()


async def get_onboarding_task_by_id(
    db: AsyncSession, task_id: int
) -> Optional[OnboardingTask]:
    result = await db.execute(
        select(OnboardingTask).where(OnboardingTask.task_id == task_id)
    )
    return result.scalar_one_or_none()


async def create_onboarding_task(
    db: AsyncSession, data: OnboardingTaskCreate
) -> OnboardingTask:
    task = OnboardingTask(**data.model_dump())
    db.add(task)
    await db.flush()
    await db.refresh(task)
    return task


async def update_onboarding_task(
    db: AsyncSession, task_id: int, data: OnboardingTaskUpdate
) -> Optional[OnboardingTask]:
    task = await get_onboarding_task_by_id(db, task_id)
    if not task:
        return None
    for key, value in data.model_dump().items():
        setattr(task, key, value)
    await db.flush()
    await db.refresh(task)
    return task


async def delete_onboarding_task(
    db: AsyncSession, task_id: int
) -> bool:
    task = await get_onboarding_task_by_id(db, task_id)
    if not task:
        return False
    await db.delete(task)
    return True