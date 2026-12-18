import uuid
from datetime import datetime, timezone
from typing import Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.models import Category, Event, Report, Review, TicketTier, User, Wishlist
from app.schemas.event import EventCreate, EventUpdate, ReportCreate, ReviewCreate
from app.services.notification_service import add_notification


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _lowest_price(tiers: list[TicketTier]) -> float:
    if not tiers:
        return 0.0
    return min(float(t.price) for t in tiers)


def get_rating_summary(db: Session, event_id: str) -> dict:
    reviews = db.query(Review).filter(Review.event_id == event_id).all()
    if not reviews:
        return {"average": 0.0, "count": 0}
    avg = sum(r.rating for r in reviews) / len(reviews)
    return {"average": round(avg, 1), "count": len(reviews)}


def enrich_event(db: Session, ev: Event) -> dict:
    org = db.query(User).filter(User.id == ev.organizer_id).first()
    org_name = (org.organization or org.name) if org else "EventMng Host"
    return {
        "id": ev.id,
        "title": ev.title,
        "description": ev.description,
        "category_id": ev.category_id,
        "organizer_id": ev.organizer_id,
        "organizer_name": org_name,
        "date": ev.date,
        "time": ev.time,
        "end_time": ev.end_time,
        "location": ev.location,
        "venue": ev.venue,
        "banner_url": ev.banner_url,
        "status": ev.status,
        "rejection_reason": ev.rejection_reason,
        "tiers": [
            {
                "name": t.name,
                "price": t.price,
                "total_seats": t.total_seats,
                "booked_seats": t.booked_seats,
            }
            for t in ev.tiers
        ],
        "rating_summary": get_rating_summary(db, ev.id),
        "created_at": ev.created_at,
    }


def list_events(
    db: Session,
    keyword: str = "",
    category_id: str = "all",
    location: str = "all",
    date_from: str = "",
    date_to: str = "",
    price_filter: str = "all",
    sort_by: str = "date_asc",
    organizer_id: Optional[str] = None,
    include_unapproved: bool = False,
) -> list[dict]:
    query = db.query(Event).options(joinedload(Event.tiers))

    if organizer_id:
        query = query.filter(Event.organizer_id == organizer_id)
    elif not include_unapproved:
        query = query.filter(Event.status == "approved")

    if category_id and category_id != "all":
        query = query.filter(Event.category_id == category_id)

    if date_from:
        query = query.filter(Event.date >= date_from)
    if date_to:
        query = query.filter(Event.date <= date_to)

    events = query.all()

    if keyword.strip():
        q = keyword.strip().lower()
        events = [
            e
            for e in events
            if q in e.title.lower()
            or q in e.description.lower()
            or q in e.location.lower()
            or q in e.venue.lower()
        ]

    if location and location != "all":
        events = [e for e in events if e.location.lower() == location.lower()]

    if price_filter != "all":
        if price_filter == "free":
            events = [e for e in events if _lowest_price(e.tiers) == 0]
        elif price_filter == "under500":
            events = [e for e in events if 0 < _lowest_price(e.tiers) < 500]
        elif price_filter == "500plus":
            events = [e for e in events if _lowest_price(e.tiers) >= 500]

    if sort_by == "date_asc":
        events.sort(key=lambda e: e.date)
    elif sort_by == "date_desc":
        events.sort(key=lambda e: e.date, reverse=True)
    elif sort_by == "price_asc":
        events.sort(key=lambda e: _lowest_price(e.tiers))
    elif sort_by == "price_desc":
        events.sort(key=lambda e: _lowest_price(e.tiers), reverse=True)
    elif sort_by == "rating_desc":
        events.sort(key=lambda e: get_rating_summary(db, e.id)["average"], reverse=True)

    return [enrich_event(db, e) for e in events]


def get_event_model_or_404(db: Session, event_id: str) -> Event:
    ev = (
        db.query(Event)
        .options(joinedload(Event.tiers))
        .filter(Event.id == event_id)
        .first()
    )
    if not ev:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found.")
    return ev


def get_event_or_404(db: Session, event_id: str) -> dict:
    ev = get_event_model_or_404(db, event_id)
    return enrich_event(db, ev)


def create_event(db: Session, payload: EventCreate, organizer: User) -> dict:
    if not db.query(Category).filter(Category.id == payload.category_id).first():
        raise HTTPException(status_code=400, detail="Invalid category_id.")

    new_event = Event(
        id=f"evt-{uuid.uuid4().hex[:8]}",
        title=payload.title.strip(),
        description=payload.description.strip(),
        category_id=payload.category_id,
        organizer_id=organizer.id,
        date=payload.date,
        time=payload.time,
        end_time=payload.end_time,
        location=payload.location.strip(),
        venue=payload.venue.strip(),
        banner_url=payload.banner_url.strip(),
        status="pending",
        rejection_reason="",
        created_at=_now_iso(),
    )
    for t in payload.tiers:
        new_event.tiers.append(
            TicketTier(
                name=t.name.strip(),
                price=float(t.price),
                total_seats=int(t.total_seats),
                booked_seats=0,
            )
        )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    admins = db.query(User).filter(User.role == "admin", User.status == "active").all()
    for admin in admins:
        add_notification(
            db=db,
            user_id=admin.id,
            title="New Event Submission",
            message=f'"{new_event.title}" was submitted by {organizer.name} for approval.',
            notif_type="warning",
        )
    return enrich_event(db, new_event)


def update_event(db: Session, event_id: str, payload: EventUpdate, user: User) -> dict:
    ev = get_event_model_or_404(db, event_id)
    if user.role != "admin" and ev.organizer_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to edit this event.")

    prev_booked = {t.name: t.booked_seats for t in ev.tiers}
    ev.title = payload.title.strip()
    ev.description = payload.description.strip()
    ev.category_id = payload.category_id
    ev.date = payload.date
    ev.time = payload.time
    ev.end_time = payload.end_time
    ev.location = payload.location.strip()
    ev.venue = payload.venue.strip()
    if payload.banner_url.strip():
        ev.banner_url = payload.banner_url.strip()

    ev.tiers.clear()
    db.flush()
    for t in payload.tiers:
        booked = prev_booked.get(t.name.strip(), 0)
        ev.tiers.append(
            TicketTier(
                name=t.name.strip(),
                price=float(t.price),
                total_seats=max(booked, int(t.total_seats)),
                booked_seats=booked,
            )
        )

    db.commit()
    db.refresh(ev)
    return enrich_event(db, ev)


def delete_event(db: Session, event_id: str, user: User) -> None:
    ev = get_event_model_or_404(db, event_id)
    if user.role != "admin" and ev.organizer_id != user.id:
        raise HTTPException(status_code=403, detail="Not authorized to delete this event.")
    db.delete(ev)
    db.commit()


def list_reviews(db: Session, event_id: str) -> list[Review]:
    return (
        db.query(Review)
        .filter(Review.event_id == event_id)
        .order_by(Review.created_at.desc())
        .all()
    )


def add_review(db: Session, event_id: str, payload: ReviewCreate, user: User) -> Review:
    get_event_model_or_404(db, event_id)
    existing = (
        db.query(Review)
        .filter(Review.event_id == event_id, Review.user_id == user.id)
        .first()
    )
    if existing:
        existing.rating = payload.rating
        existing.comment = payload.comment.strip()
        existing.created_at = _now_iso()
        db.commit()
        db.refresh(existing)
        return existing

    review = Review(
        id=f"rev-{uuid.uuid4().hex[:8]}",
        event_id=event_id,
        user_id=user.id,
        user_name=user.name,
        rating=payload.rating,
        comment=payload.comment.strip(),
        created_at=_now_iso(),
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


def get_wishlist(db: Session, user_id: str) -> list[str]:
    rows = db.query(Wishlist).filter(Wishlist.user_id == user_id).all()
    return [r.event_id for r in rows]


def toggle_wishlist(db: Session, user_id: str, event_id: str) -> dict:
    get_event_model_or_404(db, event_id)
    existing = (
        db.query(Wishlist)
        .filter(Wishlist.user_id == user_id, Wishlist.event_id == event_id)
        .first()
    )
    if existing:
        db.delete(existing)
        saved = False
    else:
        db.add(Wishlist(user_id=user_id, event_id=event_id))
        saved = True
    db.commit()
    return {"saved": saved, "wishlist_ids": get_wishlist(db, user_id)}


def submit_report(db: Session, event_id: str, payload: ReportCreate, user: User) -> Report:
    ev = get_event_model_or_404(db, event_id)
    report = Report(
        id=f"rep-{uuid.uuid4().hex[:8]}",
        event_id=event_id,
        reporter_id=user.id,
        reason=payload.reason.strip(),
        status="open",
        created_at=_now_iso(),
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    admins = db.query(User).filter(User.role == "admin", User.status == "active").all()
    for admin in admins:
        add_notification(
            db=db,
            user_id=admin.id,
            title="Event Reported",
            message=f'"{ev.title}" was reported: {report.reason}',
            notif_type="warning",
        )
    return report
