from typing import Optional
from datetime import datetime
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import DateTime, ForeignKey, String
from app.database import Base


class Reminder(Base):
    __tablename__ = "reminders"

    reminder_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    task_id: Mapped[int] = mapped_column(ForeignKey("onboarding_tasks.task_id"))
    employee_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("employees.employee_id", ondelete="CASCADE"), nullable=True
    )
    reminder_date: Mapped[datetime] = mapped_column(DateTime, nullable=False)
    message: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    task: Mapped["OnboardingTask"] = relationship(back_populates="reminders")
    employee: Mapped[Optional["Employee"]] = relationship()