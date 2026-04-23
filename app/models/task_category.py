from typing import Optional, List
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String
from app.database import Base


class TaskCategory(Base):
    __tablename__ = "task_categories"

    category_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    tasks: Mapped[List["OnboardingTask"]] = relationship(back_populates="category")
