from typing import Optional

from pydantic import BaseModel


class OnboardingTaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    mandatory: bool = False
    category_id: Optional[int] = None


class OnboardingTaskCreate(OnboardingTaskBase):
    pass


class OnboardingTaskUpdate(OnboardingTaskBase):
    pass


class OnboardingTaskResponse(OnboardingTaskBase):
    task_id: int

    model_config = {"from_attributes": True}