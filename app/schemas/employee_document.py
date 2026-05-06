from datetime import datetime
from typing import Optional

from pydantic import BaseModel, field_validator

from app.models.employee_document import DocumentStatus


class DocumentInfo(BaseModel):
    document_id: int
    name: str
    type: Optional[str] = None
    file_path: Optional[str] = None
    version: int

    model_config = {"from_attributes": True}


class EmployeeDocumentBase(BaseModel):
    status: DocumentStatus = DocumentStatus.pending
    signed_at: Optional[datetime] = None
    comment: Optional[str] = None

    @field_validator('signed_at', mode='after')
    @classmethod
    def strip_tz(cls, v):
        if v is not None and v.tzinfo is not None:
            return v.replace(tzinfo=None)
        return v


class EmployeeDocumentCreate(EmployeeDocumentBase):
    employee_id: int
    document_id: int


class EmployeeDocumentUpdate(EmployeeDocumentBase):
    pass


class EmployeeDocumentResponse(EmployeeDocumentBase):
    employee_id: int
    document_id: int
    document: Optional[DocumentInfo] = None

    model_config = {"from_attributes": True}
