from datetime import timedelta
from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.onboarding_plan import OnboardingPlan
from app.models.plan_task import PlanTask
from app.models.employee_task import EmployeeTask
from app.schemas.onboarding_plan import OnboardingPlanCreate, OnboardingPlanUpdate


async def _load_plan(db: AsyncSession, plan_id: int) -> Optional[OnboardingPlan]:
    result = await db.execute(
        select(OnboardingPlan)
        .options(selectinload(OnboardingPlan.plan_tasks))
        .where(OnboardingPlan.plan_id == plan_id)
    )
    return result.scalar_one_or_none()


async def get_all_plans(db: AsyncSession) -> Sequence[OnboardingPlan]:
    result = await db.execute(
        select(OnboardingPlan).options(selectinload(OnboardingPlan.plan_tasks))
    )
    return result.scalars().all()


async def get_plan_by_id(db: AsyncSession, plan_id: int) -> Optional[OnboardingPlan]:
    return await _load_plan(db, plan_id)


async def create_plan(db: AsyncSession, data: OnboardingPlanCreate) -> OnboardingPlan:
    plan = OnboardingPlan(
        name=data.name,
        description=data.description,
        duration_days=data.duration_days,
        position_id=data.position_id,
        department_id=data.department_id,
    )
    db.add(plan)
    await db.flush()

    for t in data.tasks:
        db.add(PlanTask(
            plan_id=plan.plan_id,
            task_id=t.task_id,
            order_index=t.order_index,
            days_offset=t.days_offset,
            mandatory=t.mandatory,
        ))
    await db.flush()
    return await _load_plan(db, plan.plan_id)


async def update_plan(
    db: AsyncSession, plan_id: int, data: OnboardingPlanUpdate
) -> Optional[OnboardingPlan]:
    plan = await _load_plan(db, plan_id)
    if not plan:
        return None
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(plan, field, value)
    await db.flush()
    return await _load_plan(db, plan_id)


async def delete_plan(db: AsyncSession, plan_id: int) -> bool:
    plan = await _load_plan(db, plan_id)
    if not plan:
        return False
    await db.delete(plan)
    return True


async def apply_plan_to_employee(
    db: AsyncSession, employee_id: int, plan_id: int
) -> int:
    from app.models.employee import Employee

    emp_result = await db.execute(
        select(Employee).where(Employee.employee_id == employee_id)
    )
    employee = emp_result.scalar_one_or_none()
    if not employee:
        return 0

    plan = await _load_plan(db, plan_id)
    if not plan:
        return 0

    base_date = employee.hire_date
    created = 0
    for pt in plan.plan_tasks:
        existing = await db.execute(
            select(EmployeeTask).where(
                EmployeeTask.employee_id == employee_id,
                EmployeeTask.task_id == pt.task_id,
            )
        )
        if existing.scalar_one_or_none():
            continue

        due = (base_date + timedelta(days=pt.days_offset)) if base_date else None
        db.add(EmployeeTask(
            employee_id=employee_id,
            task_id=pt.task_id,
            due_date=due,
        ))
        created += 1

    await db.flush()
    return created
