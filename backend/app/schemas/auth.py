from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=1, description="Email address or Admin username")
    password: str = Field(..., min_length=1)
    expected_role: Optional[Literal["attendee", "organizer", "admin"]] = None


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    role: Literal["attendee", "organizer"] = "attendee"
    organization: str = ""


class UserOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    status: str
    organization: str = ""
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut
