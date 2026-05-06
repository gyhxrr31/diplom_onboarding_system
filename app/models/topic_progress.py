from datetime import datetime
from typing import Optional

from sqlalchemy import DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class TopicProgress(Base):
    __tablename__ = "topic_progress"

    employee_id: Mapped[int] = mapped_column(
        ForeignKey("employees.employee_id", ondelete="CASCADE"), primary_key=True
    )
    topic_id: Mapped[int] = mapped_column(
        ForeignKey("course_topics.topic_id", ondelete="CASCADE"), primary_key=True
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime, default=datetime.utcnow
    )

    employee: Mapped["Employee"] = relationship(back_populates="topic_progress")
    topic: Mapped["CourseTopic"] = relationship()
