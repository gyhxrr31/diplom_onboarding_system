from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.hr_manager import HRManager
from app.schemas.hr_manager import HRManagerCreate, HRManagerUpdate


async def get_all_hr_managers(db: AsyncSession) -> Sequence[HRManager]:
    result = await db.execute(select(HRManager))
    return result.scalars().all()


async def get_hr_manager_by_id(
    db: AsyncSession, hr_id: int
) -> Optional[HRManager]:
    result = await db.execute(
        select(HRManager).where(HRManager.hr_id == hr_id)
    )
    return result.scalar_one_or_none()


async def create_hr_manager(
    db: AsyncSession, data: HRManagerCreate
) -> HRManager:
    hr_manager = HRManager(**data.model_dump())
    db.add(hr_manager)
    await db.flush()
    await db.refresh(hr_manager)
    return hr_manager


async def update_hr_manager(
    db: AsyncSession, hr_id: int, data: HRManagerUpdate
) -> Optional[HRManager]:
    hr_manager = await get_hr_manager_by_id(db, hr_id)
    if not hr_manager:
        return None
    for key, value in data.model_dump().items():
        setattr(hr_manager, key, value)
    await db.flush()
    await db.refresh(hr_manager)
    return hr_manager


async def delete_hr_manager(
    db: AsyncSession, hr_id: int
) -> bool:
    hr_manager = await get_hr_manager_by_id(db, hr_id)
    if not hr_manager:
        return False
    await db.delete(hr_manager)
    return True