from typing import Optional
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String
from app.database import Base


class Position(Base):
    __tablename__ = "positions"

    position_id: Mapped[int] = mapped_column(primary_key=True, index=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(String, nullable=True)

    employees: Mapped[list["Employee"]] = relationship(
        "Employee",
        back_populates="position",
        passive_deletes=True,
    )

