from sqlalchemy import ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class TopicVideo(Base):
    __tablename__ = "topic_videos"

    video_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    topic_id: Mapped[int] = mapped_column(ForeignKey("course_topics.topic_id"), nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    video_url: Mapped[str] = mapped_column(String(500), nullable=False)

    topic: Mapped["CourseTopic"] = relationship(back_populates="videos")
