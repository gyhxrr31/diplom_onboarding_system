from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app import services
from app.dependencies import get_db
from app.schemas.course import (
    CourseCreate,
    CourseResponse,
    CourseTopicCreate,
    CourseTopicResponse,
    CourseTopicUpdate,
    CourseUpdate,
    TopicVideoCreate,
    TopicVideoResponse,
)

router = APIRouter()


@router.get("/", response_model=List[CourseResponse])
async def get_courses(db: AsyncSession = Depends(get_db)):
    return await services.get_all_courses(db)


@router.get("/{course_id}", response_model=CourseResponse)
async def get_course(course_id: int, db: AsyncSession = Depends(get_db)):
    course = await services.get_course_by_id(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Курс не найден")
    return course


@router.post("/", response_model=CourseResponse, status_code=201)
async def create_course(data: CourseCreate, db: AsyncSession = Depends(get_db)):
    return await services.create_course(db, data)


@router.put("/{course_id}", response_model=CourseResponse)
async def update_course(
    course_id: int, data: CourseUpdate, db: AsyncSession = Depends(get_db)
):
    course = await services.update_course(db, course_id, data)
    if not course:
        raise HTTPException(status_code=404, detail="Курс не найден")
    return course


@router.delete("/{course_id}", status_code=204)
async def delete_course(course_id: int, db: AsyncSession = Depends(get_db)):
    result = await services.delete_course(db, course_id)
    if not result:
        raise HTTPException(status_code=404, detail="Курс не найден")


@router.post("/{course_id}/topics", response_model=CourseTopicResponse, status_code=201)
async def create_course_topic(
    course_id: int, data: CourseTopicCreate, db: AsyncSession = Depends(get_db)
):
    topic = await services.create_topic(db, course_id, data)
    if not topic:
        raise HTTPException(status_code=404, detail="Курс не найден")
    return topic


@router.put("/topics/{topic_id}", response_model=CourseTopicResponse)
async def update_course_topic(
    topic_id: int, data: CourseTopicUpdate, db: AsyncSession = Depends(get_db)
):
    topic = await services.update_topic(db, topic_id, data)
    if not topic:
        raise HTTPException(status_code=404, detail="Тема не найдена")
    return topic


@router.delete("/topics/{topic_id}", status_code=204)
async def delete_course_topic(topic_id: int, db: AsyncSession = Depends(get_db)):
    result = await services.delete_topic(db, topic_id)
    if not result:
        raise HTTPException(status_code=404, detail="Тема не найдена")


@router.post(
    "/topics/{topic_id}/videos", response_model=TopicVideoResponse, status_code=201
)
async def add_topic_video(
    topic_id: int, data: TopicVideoCreate, db: AsyncSession = Depends(get_db)
):
    video = await services.add_video_to_topic(db, topic_id, data)
    if not video:
        raise HTTPException(status_code=404, detail="Тема не найдена")
    return video


@router.delete("/topics/{topic_id}/videos/{video_id}", status_code=204)
async def delete_topic_video(
    topic_id: int, video_id: int, db: AsyncSession = Depends(get_db)
):
    result = await services.delete_topic_video(db, topic_id, video_id)
    if not result:
        raise HTTPException(status_code=404, detail="Видео не найдено")
