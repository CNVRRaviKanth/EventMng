import uuid
from datetime import datetime, timezone
from fastapi import HTTPException, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password, verify_password
from app.models.models import User
from app.schemas.auth import LoginRequest, RegisterRequest


def sanitize_user(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "status": user.status,
        "organization": user.organization,
        "created_at": user.created_at,
    }


def login_user(db: Session, payload: LoginRequest) -> dict:
    ident = payload.identifier.strip().lower()
    user = (
        db.query(User)
        .filter(
            or_(
                func.lower(User.email) == ident,
                (User.role == "admin") & (func.lower(User.name) == ident),
            )
        )
        .first()
    )

    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials.",
        )

    if payload.expected_role and user.role != payload.expected_role:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"This account is registered as {user.role}, not {payload.expected_role}.",
        )

    if user.status == "suspended":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been suspended. Please contact support.",
        )

    token = create_access_token(user_id=user.id, role=user.role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": sanitize_user(user),
    }


def register_user(db: Session, payload: RegisterRequest) -> dict:
    normalized_email = payload.email.strip().lower()
    if db.query(User).filter(func.lower(User.email) == normalized_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    new_user = User(
        id=f"u-{uuid.uuid4().hex[:8]}",
        name=payload.name.strip(),
        email=normalized_email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        status="active",
        organization=payload.organization.strip() if payload.role == "organizer" else "",
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(user_id=new_user.id, role=new_user.role)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": sanitize_user(new_user),
    }
