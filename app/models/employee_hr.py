from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import ForeignKey
from app.database import Base


class EmployeeHR(Base):
    __tablename__ = "employee_hr"

    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.employee_id"), primary_key=True)
    hr_id: Mapped[int] = mapped_column(ForeignKey("hr_managers.hr_id"), primary_key=True)

    employee: Mapped["Employee"] = relationship(back_populates="employee_hrs")
    hr_manager: Mapped["HRManager"] = relationship(back_populates="employee_hrs")