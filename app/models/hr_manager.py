from typing import List
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String
from app.database import Base


class HRManager(Base):
    __tablename__ = "hr_managers"

    hr_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name:  Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)

    employee_hrs: Mapped[List["EmployeeHR"]] = relationship(back_populates="hr_manager")