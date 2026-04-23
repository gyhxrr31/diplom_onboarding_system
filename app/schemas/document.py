from typing import Optional

from pydantic import BaseModel


class DocumentBase(BaseModel):
    name: str
    type: Optional[str] = None
    file_path: Optional[str] = None
    version: int = 1


class DocumentCreate(DocumentBase):
    pass


class DocumentUpdate(DocumentBase):
    pass


class DocumentResponse(DocumentBase):
    document_id: int

    model_config = {"from_attributes": True}