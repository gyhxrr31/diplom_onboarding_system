from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies import get_db
from app.schemas.employee_course import (
    EmployeeCourseCreate,
    EmployeeCourseResponse,
    TopicProgressResponse,
    CourseWithProgressResponse,
    CourseDetailResponse,
)
from app.services.employee_course import (
    assign_course,
    get_employee_courses,
    get_employee_course_detail,
    complete_topic,
    unassign_course,
)

router = APIRouter()


@router.post("/{employee_id}/courses", response_model=EmployeeCourseResponse, status_code=201)
async def assign(employee_id: int, data: EmployeeCourseCreate, db: AsyncSession = Depends(get_db)):
    return await assign_course(db, employee_id, data.course_id)


@router.get("/{employee_id}/courses", response_model=List[CourseWithProgressResponse])
async def list_courses(employee_id: int, db: AsyncSession = Depends(get_db)):
    return await get_employee_courses(db, employee_id)


@router.get("/{employee_id}/courses/{course_id}", response_model=CourseDetailResponse)
async def get_course_detail(
    employee_id: int, course_id: int, db: AsyncSession = Depends(get_db)
):
    detail = await get_employee_course_detail(db, employee_id, course_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Курс не назначен сотруднику")
    return detail


@router.post(
    "/{employee_id}/courses/{course_id}/topics/{topic_id}/complete",
    response_model=TopicProgressResponse,
)
async def mark_topic_done(
    employee_id: int,
    course_id: int,
    topic_id: int,
    db: AsyncSession = Depends(get_db),
):
    tp = await complete_topic(db, employee_id, topic_id)
    if tp is None:
        raise HTTPException(status_code=409, detail="Тема уже отмечена как пройденная")
    return tp


@router.delete("/{employee_id}/courses/{course_id}", status_code=204)
async def unassign(employee_id: int, course_id: int, db: AsyncSession = Depends(get_db)):
    if not await unassign_course(db, employee_id, course_id):
        raise HTTPException(status_code=404, detail="Назначение не найдено")
