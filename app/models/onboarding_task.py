from typing import Optional, List
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String, Boolean, ForeignKey
from app.database import Base


class OnboardingTask(Base):
    __tablename__ = "onboarding_tasks"

    task_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    mandatory: Mapped[bool] = mapped_column(Boolean, default=False)
    category_id: Mapped[Optional[int]] = mapped_column(ForeignKey("task_categories.category_id"), nullable=True)

    category: Mapped[Optional["TaskCategory"]] = relationship(back_populates="tasks")
    employee_tasks: Mapped[List["EmployeeTask"]] = relationship(back_populates="task")
    reminders:Mapped[List["Reminder"]] = relationship(back_populates="task")
