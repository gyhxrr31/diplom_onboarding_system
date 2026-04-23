from typing import Optional
from datetime import date, datetime
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import Date, DateTime, ForeignKey, Enum
from app.database import Base
import enum


class TaskStatus(enum.Enum):
    pending = "pending"
    in_progress = "in_progress"
    completed = "completed"


class EmployeeTask(Base):
    __tablename__ = "employee_tasks"

    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.employee_id"), primary_key=True)
    task_id: Mapped[int] = mapped_column(ForeignKey("onboarding_tasks.task_id"), primary_key=True)
    status: Mapped[TaskStatus] = mapped_column(Enum(TaskStatus), default=TaskStatus.pending)
    due_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    comment: Mapped[Optional[str]] = mapped_column(nullable=True)

    employee: Mapped["Employee"] = relationship(back_populates="employee_tasks")
    task: Mapped["OnboardingTask"] = relationship(back_populates="employee_tasks")
