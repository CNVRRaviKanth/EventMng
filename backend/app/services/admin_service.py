import uuid
from fastapi import HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from app.models.models import Booking, Category, Event, Report, User
from app.schemas.admin import CategoryCreate, CategoryUpdate
from app.services.auth_service import sanitize_user
from app.services.notification_service import add_notification


def list_users(db: Session) -> list[dict]:
    users = db.query(User).all()
    return [sanitize_user(u) for u in users]


def toggle_user_status(db: Session, user_id: str, admin_id: str) -> dict:
    if user_id == admin_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot suspend your own admin account.",
        )
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    user.status = "suspended" if user.status == "active" else "active"
    db.commit()
    db.refresh(user)
    return sanitize_user(user)


def list_categories(db: Session) -> list[Category]:
    return db.query(Category).all()


def add_category(db: Session, payload: CategoryCreate) -> Category:
    if (
        db.query(Category)
        .filter(func.lower(Category.name) == payload.name.strip().lower())
        .first()
    ):
        raise HTTPException(status_code=400, detail="Category already exists.")
    created = Category(
        id=f"cat-{uuid.uuid4().hex[:8]}",
        name=payload.name.strip(),
        color=payload.color,
    )
    db.add(created)
    db.commit()
    db.refresh(created)
    return created


def update_category(db: Session, category_id: str, payload: CategoryUpdate) -> Category:
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found.")
    cat.name = payload.name.strip()
    cat.color = payload.color
    db.commit()
    db.refresh(cat)
    return cat


def delete_category(db: Session, category_id: str) -> None:
    if db.query(Event).filter(Event.category_id == category_id).first():
        raise HTTPException(
            status_code=400,
            detail="Cannot delete a category currently used by events.",
        )
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="Category not found.")
    db.delete(cat)
    db.commit()


def approve_event(db: Session, event_id: str) -> Event:
    ev = (
        db.query(Event)
        .options(joinedload(Event.tiers))
        .filter(Event.id == event_id)
        .first()
    )
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found.")
    ev.status = "approved"
    ev.rejection_reason = ""
    db.commit()
    db.refresh(ev)

    add_notification(
        db=db,
        user_id=ev.organizer_id,
        title="Event Approved",
        message=f'Great news! Your event "{ev.title}" has been approved and is now live.',
        notif_type="success",
    )
    return ev


def reject_event(db: Session, event_id: str, reason: str) -> Event:
    ev = (
        db.query(Event)
        .options(joinedload(Event.tiers))
        .filter(Event.id == event_id)
        .first()
    )
    if not ev:
        raise HTTPException(status_code=404, detail="Event not found.")
    ev.status = "rejected"
    ev.rejection_reason = reason.strip()
    db.commit()
    db.refresh(ev)

    add_notification(
        db=db,
        user_id=ev.organizer_id,
        title="Event Rejected",
        message=f'Your event "{ev.title}" was rejected: {ev.rejection_reason}',
        notif_type="warning",
    )
    return ev


def list_all_bookings(db: Session) -> list[Booking]:
    return db.query(Booking).order_by(Booking.created_at.desc()).all()


def list_all_reports(db: Session) -> list[Report]:
    return db.query(Report).order_by(Report.created_at.desc()).all()


def resolve_report(db: Session, report_id: str, action: str) -> Report:
    rep = db.query(Report).filter(Report.id == report_id).first()
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found.")
    rep.status = "resolved" if action == "unpublish" else "dismissed"
    db.commit()
    db.refresh(rep)

    if action == "unpublish":
        reject_event(db, rep.event_id, f"Unpublished due to user report: {rep.reason}")
    return rep


def get_platform_stats(db: Session) -> dict:
    users = db.query(User).all()
    events = db.query(Event).all()
    confirmed = db.query(Booking).filter(Booking.status == "confirmed").all()
    open_reports = db.query(Report).filter(Report.status == "open").count()

    return {
        "total_users": len(users),
        "organizers_count": sum(1 for u in users if u.role == "organizer"),
        "total_events": len(events),
        "approved_events": sum(1 for e in events if e.status == "approved"),
        "pending_events": sum(1 for e in events if e.status == "pending"),
        "rejected_events": sum(1 for e in events if e.status == "rejected"),
        "total_bookings": len(confirmed),
        "tickets_sold": sum(b.quantity for b in confirmed),
        "total_revenue": round(sum(float(b.total_paid) for b in confirmed), 2),
        "open_reports": open_reports,
    }
