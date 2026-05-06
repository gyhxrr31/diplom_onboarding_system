from typing import Optional, List

from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class OnboardingPlan(Base):
    __tablename__ = "onboarding_plans"

    plan_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    duration_days: Mapped[int] = mapped_column(Integer, default=90)
    position_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("positions.position_id", ondelete="SET NULL"), nullable=True
    )
    department_id: Mapped[Optional[int]] = mapped_column(
        ForeignKey("departments.department_id", ondelete="SET NULL"), nullable=True
    )

    position: Mapped[Optional["Position"]] = relationship()
    department: Mapped[Optional["Department"]] = relationship()
    plan_tasks: Mapped[List["PlanTask"]] = relationship(
        back_populates="plan", cascade="all, delete-orphan"
    )
