from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User
from app.services import event_service

router = APIRouter(prefix="/api/wishlist", tags=["Wishlist"])


@router.get("")
def get_wishlist(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return {"wishlist_ids": event_service.get_wishlist(db, current_user.id)}


@router.post("/{event_id}")
def toggle_wishlist(
    event_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return event_service.toggle_wishlist(db, current_user.id, event_id)
