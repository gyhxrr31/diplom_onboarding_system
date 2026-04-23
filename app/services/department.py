from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.department import Department
from app.schemas.department import DepartmentCreate, DepartmentUpdate


async def get_all_departments(db: AsyncSession) -> Sequence[Department]:
    result = await db.execute(select(Department))
    return result.scalars().all()


async def get_department_by_id(
    db: AsyncSession, department_id: int
) -> Optional[Department]:
    result = await db.execute(
        select(Department).where(Department.department_id == department_id)
    )
    return result.scalar_one_or_none()


async def create_department(
    db: AsyncSession, data: DepartmentCreate
) -> Department:
    department = Department(**data.model_dump())
    db.add(department)
    await db.flush()
    await db.refresh(department)
    return department


async def update_department(
    db: AsyncSession, department_id: int, data: DepartmentUpdate
) -> Optional[Department]:
    department = await get_department_by_id(db, department_id)
    if not department:
        return None
    for key, value in data.model_dump().items():
        setattr(department, key, value)
    await db.flush()
    await db.refresh(department)
    return department


async def delete_department(
    db: AsyncSession, department_id: int
) -> bool:
    department = await get_department_by_id(db, department_id)
    if not department:
        return False
    await db.delete(department)
    return True