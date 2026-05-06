from typing import Optional
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String
from app.database import Base


class Department(Base):
    __tablename__ = "departments"

    department_id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    employees: Mapped[list["Position"]] = relationship("Employee", back_populates="department")
