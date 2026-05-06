from datetime import datetime
from typing import List, Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.employee_course import EmployeeCourse, CourseStatus
from app.models.topic_progress import TopicProgress
from app.models.course import Course
from app.models.course_topic import CourseTopic
from app.schemas.employee_course import (
    CourseWithProgressResponse,
    CourseDetailResponse,
    TopicWithProgress,
    TopicVideoDetail,
)


async def assign_course(
    db: AsyncSession, employee_id: int, course_id: int
) -> EmployeeCourse:
    ec = EmployeeCourse(employee_id=employee_id, course_id=course_id)
    db.add(ec)
    await db.flush()
    await db.refresh(ec)
    return ec


async def get_employee_courses(
    db: AsyncSession, employee_id: int
) -> List[CourseWithProgressResponse]:
    ec_result = await db.execute(
        select(EmployeeCourse)
        .options(selectinload(EmployeeCourse.course).selectinload(Course.topics))
        .where(EmployeeCourse.employee_id == employee_id)
    )
    assignments = ec_result.scalars().all()

    tp_result = await db.execute(
        select(TopicProgress).where(TopicProgress.employee_id == employee_id)
    )
    completed_topic_ids = {tp.topic_id for tp in tp_result.scalars().all()}

    out = []
    for ec in assignments:
        total = len(ec.course.topics)
        done = sum(1 for t in ec.course.topics if t.topic_id in completed_topic_ids)
        pct = (done / total * 100) if total > 0 else 0.0
        out.append(CourseWithProgressResponse(
            course_id=ec.course_id,
            title=ec.course.title,
            description=ec.course.description,
            status=ec.status,
            total_topics=total,
            completed_topics=done,
            progress_percent=round(pct, 1),
        ))
    return out


async def complete_topic(
    db: AsyncSession, employee_id: int, topic_id: int
) -> Optional[TopicProgress]:
    existing = await db.execute(
        select(TopicProgress).where(
            TopicProgress.employee_id == employee_id,
            TopicProgress.topic_id == topic_id,
        )
    )
    if existing.scalar_one_or_none():
        return None

    tp = TopicProgress(employee_id=employee_id, topic_id=topic_id)
    db.add(tp)
    await db.flush()

    topic_result = await db.execute(
        select(CourseTopic).where(CourseTopic.topic_id == topic_id)
    )
    topic = topic_result.scalar_one_or_none()
    if topic:
        ec_result = await db.execute(
            select(EmployeeCourse).where(
                EmployeeCourse.employee_id == employee_id,
                EmployeeCourse.course_id == topic.course_id,
            )
        )
        ec = ec_result.scalar_one_or_none()
        if ec and ec.status == CourseStatus.assigned:
            ec.status = CourseStatus.in_progress
            await db.flush()
        if ec:
            await check_course_completion(db, employee_id, topic.course_id)

    await db.refresh(tp)
    return tp


async def check_course_completion(
    db: AsyncSession, employee_id: int, course_id: int
) -> None:
    topics_result = await db.execute(
        select(CourseTopic).where(CourseTopic.course_id == course_id)
    )
    all_topic_ids = {t.topic_id for t in topics_result.scalars().all()}

    done_result = await db.execute(
        select(TopicProgress).where(
            TopicProgress.employee_id == employee_id,
            TopicProgress.topic_id.in_(all_topic_ids),
        )
    )
    done_ids = {tp.topic_id for tp in done_result.scalars().all()}

    if all_topic_ids and all_topic_ids == done_ids:
        ec_result = await db.execute(
            select(EmployeeCourse).where(
                EmployeeCourse.employee_id == employee_id,
                EmployeeCourse.course_id == course_id,
            )
        )
        ec = ec_result.scalar_one_or_none()
        if ec and ec.status != CourseStatus.completed:
            ec.status = CourseStatus.completed
            ec.completed_at = datetime.utcnow()
            await db.flush()


async def get_employee_course_detail(
    db: AsyncSession, employee_id: int, course_id: int
) -> Optional[CourseDetailResponse]:
    ec_result = await db.execute(
        select(EmployeeCourse)
        .options(
            selectinload(EmployeeCourse.course)
            .selectinload(Course.topics)
            .selectinload(CourseTopic.videos)
        )
        .where(
            EmployeeCourse.employee_id == employee_id,
            EmployeeCourse.course_id == course_id,
        )
    )
    ec = ec_result.scalar_one_or_none()
    if not ec:
        return None

    topic_ids = [t.topic_id for t in ec.course.topics]
    tp_result = await db.execute(
        select(TopicProgress).where(
            TopicProgress.employee_id == employee_id,
            TopicProgress.topic_id.in_(topic_ids),
        )
    )
    completed_ids = {tp.topic_id for tp in tp_result.scalars().all()}

    topics = sorted(ec.course.topics, key=lambda t: t.order_index)
    total = len(topics)
    done = len(completed_ids)
    pct = (done / total * 100) if total > 0 else 0.0

    return CourseDetailResponse(
        course_id=ec.course_id,
        title=ec.course.title,
        description=ec.course.description,
        status=ec.status,
        total_topics=total,
        completed_topics=done,
        progress_percent=round(pct, 1),
        topics=[
            TopicWithProgress(
                topic_id=t.topic_id,
                course_id=t.course_id,
                title=t.title,
                markdown_content=t.markdown_content,
                order_index=t.order_index,
                videos=[
                    TopicVideoDetail(
                        video_id=v.video_id,
                        title=v.title,
                        video_url=v.video_url,
                    )
                    for v in t.videos
                ],
                completed=t.topic_id in completed_ids,
            )
            for t in topics
        ],
    )


async def unassign_course(db: AsyncSession, employee_id: int, course_id: int) -> bool:
    result = await db.execute(
        select(EmployeeCourse).where(
            EmployeeCourse.employee_id == employee_id,
            EmployeeCourse.course_id == course_id,
        )
    )
    ec = result.scalar_one_or_none()
    if not ec:
        return False
    await db.delete(ec)
    return True
