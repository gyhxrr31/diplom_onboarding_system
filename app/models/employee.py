from typing import Optional, List
from datetime import date
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String, Date, ForeignKey
from app.database import Base


class Employee(Base):
    __tablename__ = "employees"

    employee_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    first_name: Mapped[str] = mapped_column(String(50), nullable=False)
    last_name: Mapped[str] = mapped_column(String(50), nullable=False)
    middle_name: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    email: Mapped[str] = mapped_column(String(100), nullable=False, unique=True)
    phone: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    hire_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    department_id: Mapped[Optional[int]] = mapped_column(ForeignKey("departments.department_id"), nullable=True)
    position_id: Mapped[Optional[int]] = mapped_column(ForeignKey("positions.position_id", ondelete="SET NULL"), nullable=True)
    mentor_id: Mapped[Optional[int]] = mapped_column(ForeignKey("employees.employee_id"), nullable=True)

    department: Mapped[Optional["Department"]] = relationship(back_populates="employees")
    position: Mapped[Optional["Position"]] = relationship(back_populates="employees")
    mentor: Mapped[Optional["Employee"]] = relationship(remote_side="Employee.employee_id")

    employee_tasks: Mapped[List["EmployeeTask"]] = relationship(back_populates="employee")
    employee_documents: Mapped[List["EmployeeDocument"]] = relationship(back_populates="employee")
    employee_hrs: Mapped[List["EmployeeHR"]] = relationship(back_populates="employee")
    employee_courses: Mapped[List["EmployeeCourse"]] = relationship(back_populates="employee")
    topic_progress: Mapped[List["TopicProgress"]] = relationship(back_populates="employee")