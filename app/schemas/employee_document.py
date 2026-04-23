from datetime import datetime
from typing import Optional

from pydantic import BaseModel

from app.models.employee_document import DocumentStatus


class EmployeeDocumentBase(BaseModel):
    status: DocumentStatus = DocumentStatus.pending
    signed_at: Optional[datetime] = None
    comment: Optional[str] = None


class EmployeeDocumentCreate(EmployeeDocumentBase):
    employee_id: int
    document_id: int


class EmployeeDocumentUpdate(EmployeeDocumentBase):
    pass


class EmployeeDocumentResponse(EmployeeDocumentBase):
    employee_id: int
    document_id: int

    model_config = {"from_attributes": True}