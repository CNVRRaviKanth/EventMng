import random
import uuid
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.models.models import Booking, Coupon, Event, TicketTier, User
from app.schemas.booking import BookingCreate
from app.services.notification_service import add_notification


def validate_coupon(db: Session, code: str, subtotal: float) -> dict:
    clean = code.strip().upper()
    if not clean:
        return {"valid": False, "discount": 0, "message": "Enter a coupon code."}

    coupon = (
        db.query(Coupon)
        .filter(func.upper(Coupon.code) == clean, Coupon.active.is_(True))
        .first()
    )
    if not coupon:
        return {"valid": False, "discount": 0, "message": "Invalid or expired coupon code."}

    if coupon.discount_type == "percent":
        discount = round((subtotal * coupon.value) / 100, 2)
    else:
        discount = min(subtotal, float(coupon.value))

    return {
        "valid": True,
        "discount": discount,
        "message": f"Applied {coupon.code} ({coupon.label})",
        "code": coupon.code,
        "label": coupon.label,
    }


def get_user_bookings(db: Session, user_id: str) -> list[Booking]:
    return (
        db.query(Booking)
        .filter(Booking.user_id == user_id)
        .order_by(Booking.created_at.desc())
        .all()
    )


def create_booking(db: Session, payload: BookingCreate, user: User) -> Booking:
    event = db.query(Event).filter(Event.id == payload.event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    if event.status != "approved":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This event is not open for booking.",
        )

    tier = (
        db.query(TicketTier)
        .filter(TicketTier.event_id == event.id, TicketTier.name == payload.tier_name)
        .with_for_update()
        .first()
    )
    if not tier:
        raise HTTPException(status_code=400, detail="Selected ticket tier not found.")

    remaining = tier.total_seats - tier.booked_seats
    if payload.quantity > remaining:
        raise HTTPException(
            status_code=400,
            detail=f"Only {remaining} {payload.tier_name} seat(s) remaining.",
        )

    subtotal = round(float(tier.price) * payload.quantity, 2)
    discount_amount = 0.0
    applied_code = ""
    if payload.coupon_code.strip():
        check = validate_coupon(db, payload.coupon_code, subtotal)
        if check["valid"]:
            discount_amount = check["discount"]
            applied_code = check["code"]

    total_paid = max(0.0, round(subtotal - discount_amount, 2))
    tier.booked_seats += payload.quantity

    booking = Booking(
        id=f"bkg-{uuid.uuid4().hex[:8]}",
        booking_ref=f"EVT-2026-{random.randint(1000, 9999)}",
        user_id=user.id,
        event_id=event.id,
        tier_name=tier.name,
        quantity=payload.quantity,
        unit_price=float(tier.price),
        discount_amount=discount_amount,
        total_paid=total_paid,
        coupon_code=applied_code,
        payment_method=payload.payment_method,
        status="confirmed",
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)

    add_notification(
        db=db,
        user_id=user.id,
        title="Booking Confirmed",
        message=f'{payload.quantity}x {tier.name} ticket(s) for "{event.title}" ({booking.booking_ref}) confirmed.',
        notif_type="success",
    )
    add_notification(
        db=db,
        user_id=event.organizer_id,
        title="New Ticket Booking",
        message=f'{user.name} booked {payload.quantity}x {tier.name} ticket(s) for "{event.title}".',
        notif_type="success",
    )
    return booking


def cancel_booking(db: Session, booking_id: str, user: User) -> Booking:
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found.")
    if user.role != "admin" and booking.user_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to cancel this booking.")
    if booking.status == "cancelled":
        raise HTTPException(status_code=400, detail="Booking is already cancelled.")

    tier = (
        db.query(TicketTier)
        .filter(TicketTier.event_id == booking.event_id, TicketTier.name == booking.tier_name)
        .with_for_update()
        .first()
    )
    if tier:
        tier.booked_seats = max(0, tier.booked_seats - booking.quantity)

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)

    event = db.query(Event).filter(Event.id == booking.event_id).first()
    if event:
        add_notification(
            db=db,
            user_id=booking.user_id,
            title="Booking Cancelled",
            message=f'Your booking {booking.booking_ref} for "{event.title}" has been cancelled.',
            notif_type="info",
        )
    return booking
