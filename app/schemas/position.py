from typing import Optional

from pydantic import BaseModel


class PositionBase(BaseModel):
    name: str
    description: Optional[str] = None


class PositionCreate(PositionBase):
    pass


class PositionUpdate(PositionBase):
    pass


class PositionResponse(PositionBase):
    position_id: int

    model_config = {"from_attributes": True}