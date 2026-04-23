from typing import Optional, List
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import String
from app.database import Base


class Document(Base):
    __tablename__ = "documents"

    document_id: Mapped[int] = mapped_column(primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    file_path: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    version: Mapped[int] = mapped_column(default=1)

    employee_documents: Mapped[List["EmployeeDocument"]] = relationship(back_populates="document")