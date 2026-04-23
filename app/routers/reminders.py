from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.reminder import (
    ReminderCreate,
    ReminderUpdate,
    ReminderResponse,
)

router = APIRouter()


@router.get("/", response_model=List[ReminderResponse])
async def get_reminders(db: AsyncSession = Depends(get_db)):
    return await services.get_all_reminders(db)


@router.get("/{reminder_id}", response_model=ReminderResponse)
async def get_reminder(
    reminder_id: int, db: AsyncSession = Depends(get_db)
):
    reminder = await services.get_reminder_by_id(db, reminder_id)
    if not reminder:
        raise HTTPException(status_code=404, detail="Напоминание не найдено")
    return reminder


@router.post("/", response_model=ReminderResponse, status_code=201)
async def create_reminder(
    data: ReminderCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_reminder(db, data)


@router.put("/{reminder_id}", response_model=ReminderResponse)
async def update_reminder(
    reminder_id: int,
    data: ReminderUpdate,
    db: AsyncSession = Depends(get_db),
):
    reminder = await services.update_reminder(db, reminder_id, data)
    if not reminder:
        raise HTTPException(status_code=404, detail="Напоминание не найдено")
    return reminder


@router.delete("/{reminder_id}", status_code=204)
async def delete_reminder(
    reminder_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_reminder(db, reminder_id)
    if not result:
        raise HTTPException(status_code=404, detail="Напоминание не найдено")