from datetime import date
from typing import Optional

from pydantic import BaseModel, EmailStr


class EmployeeBase(BaseModel):
    first_name: str
    last_name: str
    middle_name: Optional[str] = None
    email: EmailStr
    phone: Optional[str] = None
    hire_date: Optional[date] = None
    department_id: Optional[int] = None
    position_id: Optional[int] = None
    mentor_id: Optional[int] = None


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeUpdate(EmployeeBase):
    pass


class EmployeeResponse(EmployeeBase):
    employee_id: int

    model_config = {"from_attributes": True}