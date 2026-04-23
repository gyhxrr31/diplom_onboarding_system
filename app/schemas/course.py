from typing import List, Optional

from pydantic import BaseModel, HttpUrl


class TopicVideoBase(BaseModel):
    title: str
    video_url: HttpUrl


class TopicVideoCreate(TopicVideoBase):
    pass


class TopicVideoResponse(TopicVideoBase):
    video_id: int
    topic_id: int

    model_config = {"from_attributes": True}


class CourseTopicBase(BaseModel):
    title: str
    markdown_content: Optional[str] = None
    order_index: int = 0


class CourseTopicCreate(CourseTopicBase):
    pass


class CourseTopicUpdate(CourseTopicBase):
    pass


class CourseTopicResponse(CourseTopicBase):
    topic_id: int
    course_id: int
    videos: List[TopicVideoResponse] = []

    model_config = {"from_attributes": True}


class CourseBase(BaseModel):
    title: str
    description: Optional[str] = None


class CourseCreate(CourseBase):
    pass


class CourseUpdate(CourseBase):
    pass


class CourseResponse(CourseBase):
    course_id: int
    topics: List[CourseTopicResponse] = []

    model_config = {"from_attributes": True}
