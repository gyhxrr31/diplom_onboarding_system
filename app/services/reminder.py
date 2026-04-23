from typing import Optional

from sqlalchemy import select, Sequence
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.reminder import Reminder
from app.schemas.reminder import ReminderCreate, ReminderUpdate


async def get_all_reminders(db: AsyncSession) -> Sequence[Reminder]:
    result = await db.execute(select(Reminder))
    return result.scalars().all()


async def get_reminder_by_id(
    db: AsyncSession, reminder_id: int
) -> Optional[Reminder]:
    result = await db.execute(
        select(Reminder).where(Reminder.reminder_id == reminder_id)
    )
    return result.scalar_one_or_none()


async def create_reminder(
    db: AsyncSession, data: ReminderCreate
) -> Reminder:
    reminder = Reminder(**data.model_dump())
    db.add(reminder)
    await db.flush()
    await db.refresh(reminder)
    return reminder


async def update_reminder(
    db: AsyncSession, reminder_id: int, data: ReminderUpdate
) -> Optional[Reminder]:
    reminder = await get_reminder_by_id(db, reminder_id)
    if not reminder:
        return None
    for key, value in data.model_dump().items():
        setattr(reminder, key, value)
    await db.flush()
    await db.refresh(reminder)
    return reminder


async def delete_reminder(
    db: AsyncSession, reminder_id: int
) -> bool:
    reminder = await get_reminder_by_id(db, reminder_id)
    if not reminder:
        return False
    await db.delete(reminder)
    return True
