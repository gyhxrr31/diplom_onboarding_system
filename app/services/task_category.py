from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.task_category import TaskCategory
from app.schemas.task_category import TaskCategoryCreate, TaskCategoryUpdate


async def get_all_task_categories(db: AsyncSession) -> Sequence[TaskCategory]:
    result = await db.execute(select(TaskCategory))
    return result.scalars().all()


async def get_task_category_by_id(
    db: AsyncSession, category_id: int
) -> Optional[TaskCategory]:
    result = await db.execute(
        select(TaskCategory).where(TaskCategory.category_id == category_id)
    )
    return result.scalar_one_or_none()


async def create_task_category(
    db: AsyncSession, data: TaskCategoryCreate
) -> TaskCategory:
    category = TaskCategory(**data.model_dump())
    db.add(category)
    await db.flush()
    await db.refresh(category)
    return category


async def update_task_category(
    db: AsyncSession, category_id: int, data: TaskCategoryUpdate
) -> Optional[TaskCategory]:
    category = await get_task_category_by_id(db, category_id)
    if not category:
        return None
    for key, value in data.model_dump().items():
        setattr(category, key, value)
    await db.flush()
    await db.refresh(category)
    return category


async def delete_task_category(
    db: AsyncSession, category_id: int
) -> bool:
    category = await get_task_category_by_id(db, category_id)
    if not category:
        return False
    await db.delete(category)
    return True