from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.position import (
    PositionCreate,
    PositionUpdate,
    PositionResponse,
)

router = APIRouter()


@router.get("/", response_model=List[PositionResponse])
async def get_positions(db: AsyncSession = Depends(get_db)):
    return await services.get_all_positions(db)


@router.get("/{position_id}", response_model=PositionResponse)
async def get_position(
    position_id: int, db: AsyncSession = Depends(get_db)
):
    position = await services.get_position_by_id(db, position_id)
    if not position:
        raise HTTPException(status_code=404, detail="Должность не найдена")
    return position


@router.post("/", response_model=PositionResponse, status_code=201)
async def create_position(
    data: PositionCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_position(db, data)


@router.put("/{position_id}", response_model=PositionResponse)
async def update_position(
    position_id: int,
    data: PositionUpdate,
    db: AsyncSession = Depends(get_db),
):
    position = await services.update_position(db, position_id, data)
    if not position:
        raise HTTPException(status_code=404, detail="Должность не найдена")
    return position


@router.delete("/{position_id}", status_code=204)
async def delete_position(
    position_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_position(db, position_id)
    if not result:
        raise HTTPException(status_code=404, detail="Должность не найдена")