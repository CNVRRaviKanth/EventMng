from typing import List, Optional
from pydantic import BaseModel, Field


class TicketTierIn(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    price: float = Field(..., ge=0)
    total_seats: int = Field(..., ge=1)


class TicketTierOut(TicketTierIn):
    booked_seats: int = 0


class EventCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=5)
    category_id: str
    date: str
    time: str
    end_time: str = "22:00"
    location: str = Field(..., min_length=2)
    venue: str = Field(..., min_length=2)
    banner_url: str = ""
    tiers: List[TicketTierIn] = Field(..., min_length=1)


class EventUpdate(EventCreate):
    pass


class RatingSummary(BaseModel):
    average: float = 0.0
    count: int = 0


class EventOut(BaseModel):
    id: str
    title: str
    description: str
    category_id: str
    organizer_id: str
    organizer_name: Optional[str] = None
    date: str
    time: str
    end_time: str
    location: str
    venue: str
    banner_url: str
    status: str
    rejection_reason: str = ""
    tiers: List[TicketTierOut]
    rating_summary: Optional[RatingSummary] = None
    created_at: str


class ReviewCreate(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=2, max_length=1000)


class ReviewOut(BaseModel):
    id: str
    event_id: str
    user_id: str
    user_name: str
    rating: int
    comment: str
    created_at: str


class ReportCreate(BaseModel):
    reason: str = Field(..., min_length=3, max_length=500)


class ReportOut(BaseModel):
    id: str
    event_id: str
    reporter_id: str
    reason: str
    status: str
    created_at: str
