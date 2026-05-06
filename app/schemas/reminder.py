from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ReminderBase(BaseModel):
    task_id: int
    employee_id: Optional[int] = None
    reminder_date: datetime
    message: Optional[str] = None


class ReminderCreate(ReminderBase):
    pass


class ReminderUpdate(ReminderBase):
    pass


class ReminderResponse(ReminderBase):
    reminder_id: int

    model_config = {"from_attributes": True}