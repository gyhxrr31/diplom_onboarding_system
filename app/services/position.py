from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.position import Position
from app.schemas.position import PositionCreate, PositionUpdate


async def get_all_positions(db: AsyncSession) -> Sequence[Position]:
    result = await db.execute(select(Position))
    return result.scalars().all()


async def get_position_by_id(
    db: AsyncSession, position_id: int
) -> Optional[Position]:
    result = await db.execute(
        select(Position).where(Position.position_id == position_id)
    )
    return result.scalar_one_or_none()


async def create_position(
    db: AsyncSession, data: PositionCreate
) -> Position:
    position = Position(**data.model_dump())
    db.add(position)
    await db.flush()
    await db.refresh(position)
    return position


async def update_position(
    db: AsyncSession, position_id: int, data: PositionUpdate
) -> Optional[Position]:
    position = await get_position_by_id(db, position_id)
    if not position:
        return None
    for key, value in data.model_dump().items():
        setattr(position, key, value)
    await db.flush()
    await db.refresh(position)
    return position


async def delete_position(
    db: AsyncSession, position_id: int
) -> bool:
    position = await get_position_by_id(db, position_id)
    if not position:
        return False
    await db.delete(position)
    return True
