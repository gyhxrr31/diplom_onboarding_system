from typing import List, Optional

from pydantic import BaseModel


class PlanTaskCreate(BaseModel):
    task_id: int
    order_index: int = 0
    days_offset: int = 0
    mandatory: bool = True


class OnboardingPlanCreate(BaseModel):
    name: str
    description: Optional[str] = None
    duration_days: int = 90
    position_id: Optional[int] = None
    department_id: Optional[int] = None
    tasks: List[PlanTaskCreate] = []


class OnboardingPlanUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    duration_days: Optional[int] = None
    position_id: Optional[int] = None
    department_id: Optional[int] = None


class PlanTaskResponse(PlanTaskCreate):
    plan_task_id: int
    plan_id: int

    model_config = {"from_attributes": True}


class OnboardingPlanResponse(BaseModel):
    plan_id: int
    name: str
    description: Optional[str] = None
    duration_days: int
    position_id: Optional[int] = None
    department_id: Optional[int] = None
    plan_tasks: List[PlanTaskResponse] = []

    model_config = {"from_attributes": True}
