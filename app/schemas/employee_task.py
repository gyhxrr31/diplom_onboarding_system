from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, field_validator

from app.models.employee_task import TaskStatus


class OnboardingTaskInfo(BaseModel):
    task_id: int
    title: str
    description: Optional[str] = None
    mandatory: bool
    category_id: Optional[int] = None

    model_config = {"from_attributes": True}


class EmployeeTaskBase(BaseModel):
    status: TaskStatus = TaskStatus.pending
    due_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    comment: Optional[str] = None

    @field_validator('completed_at', mode='after')
    @classmethod
    def strip_tz(cls, v):
        if v is not None and v.tzinfo is not None:
            return v.replace(tzinfo=None)
        return v


class EmployeeTaskCreate(EmployeeTaskBase):
    employee_id: int
    task_id: int


class EmployeeTaskUpdate(EmployeeTaskBase):
    pass


class EmployeeTaskResponse(EmployeeTaskBase):
    employee_id: int
    task_id: int
    task: Optional[OnboardingTaskInfo] = None

    model_config = {"from_attributes": True}
