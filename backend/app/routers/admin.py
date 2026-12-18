from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_roles
from app.models.models import User
from app.schemas.admin import (
    CategoryCreate,
    CategoryOut,
    CategoryUpdate,
    RejectEventRequest,
    ResolveReportRequest,
)
from app.schemas.auth import UserOut
from app.schemas.booking import BookingOut
from app.schemas.event import EventOut, ReportOut
from app.services import admin_service, event_service

router = APIRouter(prefix="/api/admin", tags=["Admin Console"])


@router.get("/stats")
def get_stats(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.get_platform_stats(db)


@router.get("/users", response_model=list[UserOut])
def get_users(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.list_users(db)


@router.patch("/users/{user_id}/status", response_model=UserOut)
def toggle_user_status(
    user_id: str,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.toggle_user_status(db, user_id, current_user.id)


@router.post("/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(
    payload: CategoryCreate,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.add_category(db, payload)


@router.put("/categories/{category_id}", response_model=CategoryOut)
def update_category(
    category_id: str,
    payload: CategoryUpdate,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.update_category(db, category_id, payload)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: str,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    admin_service.delete_category(db, category_id)


@router.post("/events/{event_id}/approve", response_model=EventOut)
def approve_event(
    event_id: str,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    ev = admin_service.approve_event(db, event_id)
    return event_service.enrich_event(db, ev)


@router.post("/events/{event_id}/reject", response_model=EventOut)
def reject_event(
    event_id: str,
    payload: RejectEventRequest,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    ev = admin_service.reject_event(db, event_id, payload.reason)
    return event_service.enrich_event(db, ev)


@router.get("/bookings", response_model=list[BookingOut])
def get_all_bookings(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.list_all_bookings(db)


@router.get("/reports", response_model=list[ReportOut])
def get_all_reports(
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.list_all_reports(db)


@router.post("/reports/{report_id}/resolve", response_model=ReportOut)
def resolve_report(
    report_id: str,
    payload: ResolveReportRequest,
    current_user: User = Depends(require_roles("admin")),
    db: Session = Depends(get_db),
):
    return admin_service.resolve_report(db, report_id, payload.action)
