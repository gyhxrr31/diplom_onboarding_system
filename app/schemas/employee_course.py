from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

from app.models.employee_course import CourseStatus


class EmployeeCourseCreate(BaseModel):
    employee_id: int
    course_id: int


class EmployeeCourseResponse(BaseModel):
    employee_id: int
    course_id: int
    status: CourseStatus
    assigned_at: datetime
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class TopicProgressCreate(BaseModel):
    topic_id: int


class TopicProgressResponse(BaseModel):
    employee_id: int
    topic_id: int
    completed_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class CourseWithProgressResponse(BaseModel):
    course_id: int
    title: str
    description: Optional[str] = None
    status: CourseStatus
    total_topics: int
    completed_topics: int
    progress_percent: float

    model_config = {"from_attributes": True}


class TopicVideoDetail(BaseModel):
    video_id: int
    title: str
    video_url: str

    model_config = {"from_attributes": True}


class TopicWithProgress(BaseModel):
    topic_id: int
    course_id: int
    title: str
    markdown_content: Optional[str] = None
    order_index: int
    videos: List[TopicVideoDetail]
    completed: bool

    model_config = {"from_attributes": True}


class CourseDetailResponse(BaseModel):
    course_id: int
    title: str
    description: Optional[str] = None
    status: CourseStatus
    total_topics: int
    completed_topics: int
    progress_percent: float
    topics: List[TopicWithProgress]

    model_config = {"from_attributes": True}
