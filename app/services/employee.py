from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.employee import Employee
from app.schemas.employee import EmployeeCreate, EmployeeUpdate


async def get_all_employees(db: AsyncSession) -> Sequence[Employee]:
    result = await db.execute(select(Employee))
    return result.scalars().all()


async def get_employee_by_id(
    db: AsyncSession, employee_id: int
) -> Optional[Employee]:
    result = await db.execute(
        select(Employee).where(Employee.employee_id == employee_id)
    )
    return result.scalar_one_or_none()


async def create_employee(
    db: AsyncSession, data: EmployeeCreate
) -> Employee:
    employee = Employee(**data.model_dump())
    db.add(employee)
    await db.flush()
    await db.refresh(employee)
    return employee


async def update_employee(
    db: AsyncSession, employee_id: int, data: EmployeeUpdate
) -> Optional[Employee]:
    employee = await get_employee_by_id(db, employee_id)
    if not employee:
        return None
    for key, value in data.model_dump().items():
        setattr(employee, key, value)
    await db.flush()
    await db.refresh(employee)
    return employee


async def delete_employee(
    db: AsyncSession, employee_id: int
) -> bool:
    employee = await get_employee_by_id(db, employee_id)
    if not employee:
        return False
    await db.delete(employee)
    return True