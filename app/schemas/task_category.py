from typing import Optional

from pydantic import BaseModel


class TaskCategoryBase(BaseModel):
    name: str
    description: Optional[str] = None


class TaskCategoryCreate(TaskCategoryBase):
    pass


class TaskCategoryUpdate(TaskCategoryBase):
    pass


class TaskCategoryResponse(TaskCategoryBase):
    category_id: int

    model_config = {"from_attributes": True}