from typing import Literal
from pydantic import BaseModel, Field


class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=80)
    color: str = "#FF6B5B"


class CategoryUpdate(CategoryCreate):
    pass


class CategoryOut(BaseModel):
    id: str
    name: str
    color: str


class RejectEventRequest(BaseModel):
    reason: str = Field(default="Does not meet platform guidelines.", min_length=2)


class ResolveReportRequest(BaseModel):
    action: Literal["dismiss", "unpublish"]
