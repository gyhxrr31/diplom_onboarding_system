from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db, require_admin
from app.schemas.user import UserCreate, UserUpdate, UserResponse
from app.services.user import (
    get_all_users,
    get_user_by_username,
    create_user,
    update_user,
    delete_user,
)

router = APIRouter()


@router.get("/", response_model=List[UserResponse])
async def list_users(
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    return await get_all_users(db)


@router.post("/", response_model=UserResponse, status_code=201)
async def create_new_user(
    data: UserCreate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    existing = await get_user_by_username(db, data.username)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Пользователь с таким логином уже существует",
        )
    return await create_user(db, data)


@router.put("/{user_id}", response_model=UserResponse)
async def update_existing_user(
    user_id: int,
    data: UserUpdate,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    user = await update_user(db, user_id, data)
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    return user


@router.delete("/{user_id}", status_code=204)
async def remove_user(
    user_id: int,
    _=Depends(require_admin),
    db: AsyncSession = Depends(get_db),
):
    result = await delete_user(db, user_id)
    if not result:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
