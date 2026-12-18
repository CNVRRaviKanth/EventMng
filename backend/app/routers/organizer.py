from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.models import Booking, Event, User

router = APIRouter(prefix="/api/organizer", tags=["Organizer Hub"])


@router.get("/analytics")
def get_organizer_analytics(
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    my_events = db.query(Event).filter(Event.organizer_id == current_user.id).all()
    my_ids = [e.id for e in my_events]
    confirmed = (
        db.query(Booking)
        .filter(Booking.event_id.in_(my_ids), Booking.status == "confirmed")
        .all()
        if my_ids
        else []
    )

    total_revenue = round(sum(float(b.total_paid) for b in confirmed), 2)
    tickets_sold = sum(b.quantity for b in confirmed)

    revenue_by_event = [
        {
            "event_id": ev.id,
            "title": ev.title,
            "revenue": round(
                sum(float(b.total_paid) for b in confirmed if b.event_id == ev.id), 2
            ),
        }
        for ev in my_events
    ]

    tier_counts = {"Regular": 0, "Premium": 0, "VIP": 0}
    for b in confirmed:
        tier_counts[b.tier_name] = tier_counts.get(b.tier_name, 0) + b.quantity

    return {
        "total_revenue": total_revenue,
        "tickets_sold": tickets_sold,
        "events_count": len(my_events),
        "revenue_by_event": revenue_by_event,
        "tickets_by_tier": tier_counts,
    }


@router.get("/attendees")
def get_organizer_attendees(
    event_id: Optional[str] = Query(default=None),
    search: str = "",
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    my_events = {
        e.id: e for e in db.query(Event).filter(Event.organizer_id == current_user.id).all()
    }
    if not my_events:
        return []

    query = db.query(Booking).filter(Booking.event_id.in_(list(my_events.keys())))
    if event_id and event_id != "all":
        query = query.filter(Booking.event_id == event_id)
    bookings = query.order_by(Booking.created_at.desc()).all()

    users_map = {u.id: u for u in db.query(User).all()}
    rows = []
    for b in bookings:
        attendee = users_map.get(b.user_id)
        ev = my_events.get(b.event_id)
        if not ev:
            continue
        row = {
            "booking_id": b.id,
            "booking_ref": b.booking_ref,
            "event_id": ev.id,
            "event_title": ev.title,
            "attendee_name": attendee.name if attendee else "Guest",
            "attendee_email": attendee.email if attendee else "",
            "tier_name": b.tier_name,
            "quantity": b.quantity,
            "total_paid": b.total_paid,
            "status": b.status,
            "created_at": b.created_at,
        }
        if search.strip():
            q = search.strip().lower()
            if (
                q not in row["booking_ref"].lower()
                and q not in row["attendee_name"].lower()
                and q not in row["attendee_email"].lower()
            ):
                continue
        rows.append(row)
    return rows
