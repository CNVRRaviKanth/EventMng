import shutil
import uuid
from pathlib import Path
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.core.config import UPLOADS_DIR
from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import User
from app.schemas.admin import CategoryOut
from app.schemas.event import (
    EventCreate,
    EventOut,
    EventUpdate,
    ReportCreate,
    ReportOut,
    ReviewCreate,
    ReviewOut,
)
from app.services import admin_service, event_service

router = APIRouter(tags=["Events & Discovery"])


@router.get("/api/categories", response_model=list[CategoryOut])
def get_categories(db: Session = Depends(get_db)):
    return admin_service.list_categories(db)


@router.get("/api/events", response_model=list[EventOut])
def get_events(
    keyword: str = "",
    category_id: str = "all",
    location: str = "all",
    date_from: str = "",
    date_to: str = "",
    price_filter: str = "all",
    sort_by: str = "date_asc",
    organizer_id: Optional[str] = Query(default=None),
    include_unapproved: bool = False,
    db: Session = Depends(get_db),
):
    return event_service.list_events(
        db=db,
        keyword=keyword,
        category_id=category_id,
        location=location,
        date_from=date_from,
        date_to=date_to,
        price_filter=price_filter,
        sort_by=sort_by,
        organizer_id=organizer_id,
        include_unapproved=include_unapproved,
    )


@router.get("/api/events/{event_id}", response_model=EventOut)
def get_event(event_id: str, db: Session = Depends(get_db)):
    return event_service.get_event_or_404(db, event_id)


@router.post("/api/events", response_model=EventOut, status_code=status.HTTP_201_CREATED)
def create_event(
    payload: EventCreate,
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    return event_service.create_event(db, payload, current_user)


@router.put("/api/events/{event_id}", response_model=EventOut)
def update_event(
    event_id: str,
    payload: EventUpdate,
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    return event_service.update_event(db, event_id, payload, current_user)


@router.delete("/api/events/{event_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_event(
    event_id: str,
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    event_service.delete_event(db, event_id, current_user)


@router.post("/api/events/{event_id}/banner")
def upload_event_banner(
    event_id: str,
    file: UploadFile = File(...),
    current_user: User = Depends(require_roles("organizer", "admin")),
    db: Session = Depends(get_db),
):
    ev = event_service.get_event_model_or_404(db, event_id)
    if current_user.role != "admin" and ev.organizer_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to update banner.")

    ext = Path(file.filename or "banner.png").suffix or ".png"
    filename = f"{event_id}-{uuid.uuid4().hex[:6]}{ext}"
    dest = UPLOADS_DIR / filename
    with dest.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    banner_url = f"/uploads/{filename}"
    ev.banner_url = banner_url
    db.commit()
    return {"banner_url": banner_url}


@router.get("/api/events/{event_id}/reviews", response_model=list[ReviewOut])
def get_reviews(event_id: str, db: Session = Depends(get_db)):
    return event_service.list_reviews(db, event_id)


@router.post("/api/events/{event_id}/reviews", response_model=ReviewOut, status_code=status.HTTP_201_CREATED)
def post_review(
    event_id: str,
    payload: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return event_service.add_review(db, event_id, payload, current_user)


@router.post("/api/events/{event_id}/report", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def report_event(
    event_id: str,
    payload: ReportCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return event_service.submit_report(db, event_id, payload, current_user)
