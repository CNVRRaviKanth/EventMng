from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.models.models import (
    Booking,
    Category,
    Coupon,
    Event,
    Notification,
    Report,
    Review,
    TicketTier,
    User,
    Wishlist,
)
from app.store.seed_data import (
    SEED_BOOKINGS,
    SEED_CATEGORIES,
    SEED_COUPONS,
    SEED_EVENTS,
    SEED_NOTIFICATIONS,
    SEED_REPORTS,
    SEED_REVIEWS,
    SEED_USERS,
    SEED_WISHLISTS,
)

_pwd_ctx = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")


def seed_database(db: Session) -> None:
    """Idempotently seed initial data if the users table is empty."""
    if db.query(User).first() is not None:
        return

    for u in SEED_USERS:
        db.add(
            User(
                id=u["id"],
                name=u["name"],
                email=u["email"],
                password_hash=_pwd_ctx.hash(u["password"]),
                role=u["role"],
                status=u["status"],
                organization=u.get("organization", ""),
                created_at=u["created_at"],
            )
        )

    for c in SEED_CATEGORIES:
        db.add(Category(id=c["id"], name=c["name"], color=c["color"]))

    db.flush()

    for ev in SEED_EVENTS:
        db_event = Event(
            id=ev["id"],
            title=ev["title"],
            description=ev["description"],
            category_id=ev["category_id"],
            organizer_id=ev["organizer_id"],
            date=ev["date"],
            time=ev["time"],
            end_time=ev["end_time"],
            location=ev["location"],
            venue=ev["venue"],
            banner_url=ev["banner_url"],
            status=ev["status"],
            rejection_reason=ev.get("rejection_reason", ""),
            created_at=ev["created_at"],
        )
        for t in ev["tiers"]:
            db_event.tiers.append(
                TicketTier(
                    name=t["name"],
                    price=t["price"],
                    total_seats=t["total_seats"],
                    booked_seats=t["booked_seats"],
                )
            )
        db.add(db_event)

    for cp in SEED_COUPONS:
        db.add(
            Coupon(
                code=cp["code"],
                discount_type=cp["discount_type"],
                value=cp["value"],
                active=cp["active"],
                label=cp["label"],
            )
        )

    db.flush()

    for b in SEED_BOOKINGS:
        db.add(Booking(**b))

    for uid, event_ids in SEED_WISHLISTS.items():
        for eid in event_ids:
            db.add(Wishlist(user_id=uid, event_id=eid))

    for r in SEED_REVIEWS:
        db.add(Review(**r))

    for n in SEED_NOTIFICATIONS:
        db.add(Notification(**n))

    for rep in SEED_REPORTS:
        db.add(Report(**rep))

    db.commit()
