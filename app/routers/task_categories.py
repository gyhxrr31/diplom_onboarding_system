from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.task_category import (
    TaskCategoryCreate,
    TaskCategoryUpdate,
    TaskCategoryResponse,
)

router = APIRouter()


@router.get("/", response_model=List[TaskCategoryResponse])
async def get_task_categories(db: AsyncSession = Depends(get_db)):
    return await services.get_all_task_categories(db)


@router.get("/{category_id}", response_model=TaskCategoryResponse)
async def get_task_category(
    category_id: int, db: AsyncSession = Depends(get_db)
):
    category = await services.get_task_category_by_id(db, category_id)
    if not category:
        raise HTTPException(
            status_code=404, detail="Категория задач не найдена"
        )
    return category


@router.post("/", response_model=TaskCategoryResponse, status_code=201)
async def create_task_category(
    data: TaskCategoryCreate, db: AsyncSession = Depends(get_db)
):
    return await services.create_task_category(db, data)


@router.put("/{category_id}", response_model=TaskCategoryResponse)
async def update_task_category(
    category_id: int,
    data: TaskCategoryUpdate,
    db: AsyncSession = Depends(get_db),
):
    category = await services.update_task_category(db, category_id, data)
    if not category:
        raise HTTPException(
            status_code=404, detail="Категория задач не найдена"
        )
    return category


@router.delete("/{category_id}", status_code=204)
async def delete_task_category(
    category_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_task_category(db, category_id)
    if not result:
        raise HTTPException(
            status_code=404, detail="Категория задач не найдена"
        )