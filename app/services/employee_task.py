from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.employee_task import EmployeeTask
from app.schemas.employee_task import EmployeeTaskCreate, EmployeeTaskUpdate


async def get_employee_tasks(
    db: AsyncSession, employee_id: int
) -> Sequence[EmployeeTask]:
    result = await db.execute(
        select(EmployeeTask)
        .options(selectinload(EmployeeTask.task))
        .where(EmployeeTask.employee_id == employee_id)
    )
    return result.scalars().all()


async def assign_task_to_employee(
    db: AsyncSession, data: EmployeeTaskCreate
) -> EmployeeTask:
    employee_task = EmployeeTask(**data.model_dump())
    db.add(employee_task)
    await db.flush()
    result = await db.execute(
        select(EmployeeTask)
        .options(selectinload(EmployeeTask.task))
        .where(
            EmployeeTask.employee_id == employee_task.employee_id,
            EmployeeTask.task_id == employee_task.task_id,
        )
    )
    return result.scalar_one()


async def update_employee_task(
    db: AsyncSession,
    employee_id: int,
    task_id: int,
    data: EmployeeTaskUpdate,
) -> Optional[EmployeeTask]:
    result = await db.execute(
        select(EmployeeTask).where(
            EmployeeTask.employee_id == employee_id,
            EmployeeTask.task_id == task_id,
        )
    )
    employee_task = result.scalar_one_or_none()
    if not employee_task:
        return None
    for key, value in data.model_dump().items():
        setattr(employee_task, key, value)
    await db.flush()
    result = await db.execute(
        select(EmployeeTask)
        .options(selectinload(EmployeeTask.task))
        .where(
            EmployeeTask.employee_id == employee_id,
            EmployeeTask.task_id == task_id,
        )
    )
    return result.scalar_one()


async def delete_employee_task(
    db: AsyncSession, employee_id: int, task_id: int
) -> bool:
    result = await db.execute(
        select(EmployeeTask).where(
            EmployeeTask.employee_id == employee_id,
            EmployeeTask.task_id == task_id,
        )
    )
    employee_task = result.scalar_one_or_none()
    if not employee_task:
        return False
    await db.delete(employee_task)
    return True
