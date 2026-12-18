from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User
from app.schemas.booking import (
    BookingCreate,
    BookingOut,
    CouponValidateRequest,
    CouponValidateResponse,
)
from app.services import booking_service

router = APIRouter(tags=["Bookings & Coupons"])


@router.post("/api/coupons/validate", response_model=CouponValidateResponse)
def validate_coupon(payload: CouponValidateRequest, db: Session = Depends(get_db)):
    return booking_service.validate_coupon(db, payload.code, payload.subtotal)


@router.get("/api/bookings/my", response_model=list[BookingOut])
def get_my_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return booking_service.get_user_bookings(db, current_user.id)


@router.post("/api/bookings", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def create_booking(
    payload: BookingCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return booking_service.create_booking(db, payload, current_user)


@router.post("/api/bookings/{booking_id}/cancel", response_model=BookingOut)
def cancel_booking(
    booking_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return booking_service.cancel_booking(db, booking_id, current_user)
