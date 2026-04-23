from typing import List, Optional

from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class CourseTopic(Base):
    __tablename__ = "course_topics"

    topic_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    course_id: Mapped[int] = mapped_column(ForeignKey("courses.course_id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    markdown_content: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    order_index: Mapped[int] = mapped_column(Integer, default=0)

    course: Mapped["Course"] = relationship(back_populates="topics")
    videos: Mapped[List["TopicVideo"]] = relationship(
        back_populates="topic", cascade="all, delete-orphan"
    )
