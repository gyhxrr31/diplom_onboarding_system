from typing import Optional
from datetime import datetime
from sqlalchemy.orm import relationship, mapped_column, Mapped
from sqlalchemy import DateTime, ForeignKey, Enum
from app.database import Base
import enum


class DocumentStatus(enum.Enum):
    pending = "pending"
    signed = "signed"


class EmployeeDocument(Base):
    __tablename__ = "employee_documents"

    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.employee_id"), primary_key=True)
    document_id: Mapped[int] = mapped_column(ForeignKey("documents.document_id"), primary_key=True)
    signed_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)
    status: Mapped[DocumentStatus] = mapped_column(Enum(DocumentStatus), default=DocumentStatus.pending)
    comment: Mapped[Optional[str]] = mapped_column(nullable=True)

    employee: Mapped["Employee"] = relationship(back_populates="employee_documents")
    document: Mapped["Document"] = relationship(back_populates="employee_documents")
