from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel

from app.models.employee_task import TaskStatus


class EmployeeTaskBase(BaseModel):
    status: TaskStatus = TaskStatus.pending
    due_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    comment: Optional[str] = None


class EmployeeTaskCreate(EmployeeTaskBase):
    employee_id: int
    task_id: int


class EmployeeTaskUpdate(EmployeeTaskBase):
    pass


class EmployeeTaskResponse(EmployeeTaskBase):
    employee_id: int
    task_id: int

    model_config = {"from_attributes": True}