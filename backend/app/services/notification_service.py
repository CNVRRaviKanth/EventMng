import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session

from app.models.models import Notification


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_user_notifications(db: Session, user_id: str) -> list[Notification]:
    return (
        db.query(Notification)
        .filter(Notification.user_id == user_id)
        .order_by(Notification.created_at.desc())
        .all()
    )


def add_notification(
    db: Session,
    user_id: str,
    title: str,
    message: str,
    notif_type: str = "info",
    commit: bool = True,
) -> Notification:
    item = Notification(
        id=f"not-{uuid.uuid4().hex[:8]}",
        user_id=user_id,
        title=title,
        message=message,
        type=notif_type,
        read=False,
        created_at=_now_iso(),
    )
    db.add(item)
    if commit:
        db.commit()
        db.refresh(item)
    return item


def mark_notification_read(db: Session, notification_id: str, user_id: str) -> bool:
    item = (
        db.query(Notification)
        .filter(Notification.id == notification_id, Notification.user_id == user_id)
        .first()
    )
    if not item:
        return False
    item.read = True
    db.commit()
    return True


def mark_all_read(db: Session, user_id: str) -> int:
    items = (
        db.query(Notification)
        .filter(Notification.user_id == user_id, Notification.read.is_(False))
        .all()
    )
    for item in items:
        item.read = True
    db.commit()
    return len(items)


def clear_user_notifications(db: Session, user_id: str) -> None:
    db.query(Notification).filter(Notification.user_id == user_id).delete()
    db.commit()
