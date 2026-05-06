from sqlalchemy import Boolean, ForeignKey, Integer
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class PlanTask(Base):
    __tablename__ = "plan_tasks"

    plan_task_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    plan_id: Mapped[int] = mapped_column(
        ForeignKey("onboarding_plans.plan_id", ondelete="CASCADE")
    )
    task_id: Mapped[int] = mapped_column(
        ForeignKey("onboarding_tasks.task_id", ondelete="CASCADE")
    )
    order_index: Mapped[int] = mapped_column(Integer, default=0)
    days_offset: Mapped[int] = mapped_column(Integer, default=0)
    mandatory: Mapped[bool] = mapped_column(Boolean, default=True)

    plan: Mapped["OnboardingPlan"] = relationship(back_populates="plan_tasks")
    task: Mapped["OnboardingTask"] = relationship()
