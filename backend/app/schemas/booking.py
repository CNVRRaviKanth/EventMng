from typing import Optional
from pydantic import BaseModel, Field


class CouponValidateRequest(BaseModel):
    code: str
    subtotal: float = Field(..., ge=0)


class CouponValidateResponse(BaseModel):
    valid: bool
    discount: float = 0
    message: str
    code: Optional[str] = None
    label: Optional[str] = None


class BookingCreate(BaseModel):
    event_id: str
    tier_name: str
    quantity: int = Field(..., ge=1, le=20)
    coupon_code: str = ""
    payment_method: str = "Card"


class BookingOut(BaseModel):
    id: str
    booking_ref: str
    user_id: str
    event_id: str
    tier_name: str
    quantity: int
    unit_price: float
    discount_amount: float
    total_paid: float
    coupon_code: str = ""
    payment_method: str
    status: str
    created_at: str
