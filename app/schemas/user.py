from typing import Optional

from pydantic import BaseModel

from app.models.user import UserRole


class UserCreate(BaseModel):
    username: str
    password: str
    role: UserRole = UserRole.employee
    employee_id: Optional[int] = None


class UserUpdate(BaseModel):
    username: Optional[str] = None
    password: Optional[str] = None
    role: Optional[UserRole] = None
    employee_id: Optional[int] = None
    is_active: Optional[bool] = None


class UserEmployeeInfo(BaseModel):
    employee_id: int
    first_name: str
    last_name: str
    email: str

    model_config = {"from_attributes": True}


class UserResponse(BaseModel):
    user_id: int
    username: str
    role: UserRole
    employee_id: Optional[int] = None
    is_active: bool
    employee: Optional[UserEmployeeInfo] = None

    model_config = {"from_attributes": True}
