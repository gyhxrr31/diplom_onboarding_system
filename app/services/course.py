from typing import Optional, Sequence

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.course import Course
from app.models.course_topic import CourseTopic
from app.models.topic_video import TopicVideo
from app.schemas.course import (
    CourseCreate,
    CourseTopicCreate,
    CourseTopicUpdate,
    CourseUpdate,
    TopicVideoCreate,
)


async def get_all_courses(db: AsyncSession) -> Sequence[Course]:
    result = await db.execute(
        select(Course)
        .options(selectinload(Course.topics).selectinload(CourseTopic.videos))
        .order_by(Course.course_id)
    )
    return result.scalars().unique().all()


async def get_course_by_id(db: AsyncSession, course_id: int) -> Optional[Course]:
    result = await db.execute(
        select(Course)
        .options(selectinload(Course.topics).selectinload(CourseTopic.videos))
        .where(Course.course_id == course_id)
    )
    return result.scalars().unique().one_or_none()


async def create_course(db: AsyncSession, data: CourseCreate) -> Course:
    course = Course(**data.model_dump())
    db.add(course)
    await db.flush()
    return await get_course_by_id(db, course.course_id)


async def update_course(
    db: AsyncSession, course_id: int, data: CourseUpdate
) -> Optional[Course]:
    course = await get_course_by_id(db, course_id)
    if not course:
        return None
    for key, value in data.model_dump().items():
        setattr(course, key, value)
    await db.flush()
    return await get_course_by_id(db, course_id)


async def delete_course(db: AsyncSession, course_id: int) -> bool:
    course = await get_course_by_id(db, course_id)
    if not course:
        return False
    await db.delete(course)
    return True


async def get_topic_by_id(db: AsyncSession, topic_id: int) -> Optional[CourseTopic]:
    result = await db.execute(
        select(CourseTopic)
        .options(selectinload(CourseTopic.videos))
        .where(CourseTopic.topic_id == topic_id)
    )
    return result.scalars().unique().one_or_none()


async def create_topic(
    db: AsyncSession, course_id: int, data: CourseTopicCreate
) -> Optional[CourseTopic]:
    course = await get_course_by_id(db, course_id)
    if not course:
        return None
    topic = CourseTopic(course_id=course_id, **data.model_dump())
    db.add(topic)
    await db.flush()
    return await get_topic_by_id(db, topic.topic_id)


async def update_topic(
    db: AsyncSession, topic_id: int, data: CourseTopicUpdate
) -> Optional[CourseTopic]:
    topic = await get_topic_by_id(db, topic_id)
    if not topic:
        return None
    for key, value in data.model_dump().items():
        setattr(topic, key, value)
    await db.flush()
    return await get_topic_by_id(db, topic_id)


async def delete_topic(db: AsyncSession, topic_id: int) -> bool:
    topic = await get_topic_by_id(db, topic_id)
    if not topic:
        return False
    await db.delete(topic)
    return True


async def add_video_to_topic(
    db: AsyncSession, topic_id: int, data: TopicVideoCreate
) -> Optional[TopicVideo]:
    topic = await get_topic_by_id(db, topic_id)
    if not topic:
        return None
    video = TopicVideo(topic_id=topic_id, **data.model_dump())
    db.add(video)
    await db.flush()
    await db.refresh(video)
    return video


async def delete_topic_video(db: AsyncSession, topic_id: int, video_id: int) -> bool:
    result = await db.execute(
        select(TopicVideo).where(
            TopicVideo.video_id == video_id, TopicVideo.topic_id == topic_id
        )
    )
    video = result.scalar_one_or_none()
    if not video:
        return False
    await db.delete(video)
    return True
