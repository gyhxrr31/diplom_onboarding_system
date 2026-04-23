from pydantic import BaseModel, EmailStr


class HRManagerBase(BaseModel):
    name: str
    email: EmailStr


class HRManagerCreate(HRManagerBase):
    pass


class HRManagerUpdate(HRManagerBase):
    pass


class HRManagerResponse(HRManagerBase):
    hr_id: int

    model_config = {"from_attributes": True}