from datetime import date
from typing import Optional

from pydantic import BaseModel


class LoginRequest(BaseModel):
    username: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: int


class EmployeeForMe(BaseModel):
    employee_id: int
    first_name: str
    last_name: str
    email: str
    phone: Optional[str] = None
    hire_date: Optional[date] = None
    department_id: Optional[int] = None
    position_id: Optional[int] = None

    model_config = {"from_attributes": True}


class UserMeResponse(BaseModel):
    user_id: int
    username: str
    role: str
    employee_id: Optional[int] = None
    employee: Optional[EmployeeForMe] = None

    model_config = {"from_attributes": True}
