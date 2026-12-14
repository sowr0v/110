"""Authentication, CSRF, and RBAC dependencies."""

from datetime import datetime, timezone
from typing import Optional
from fastapi import Cookie, Depends, Header, HTTPException, Request, status
from sqlalchemy.orm import Session

from backend.core.security import constant_time_compare, hash_token
from backend.database.connection import get_db
from backend.models.admin import AdminSession, AdminUser

SESSION_COOKIE_NAME = "portfolio_session"


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


def get_current_session(
    request: Request,
    db: Session = Depends(get_db),
    session_token: Optional[str] = Cookie(default=None, alias=SESSION_COOKIE_NAME),
    x_csrf_token: Optional[str] = Header(default=None, alias="X-CSRF-Token"),
) -> AdminSession:
    if not session_token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required.")

    token_hash = hash_token(session_token)
    session = (
        db.query(AdminSession)
        .filter(AdminSession.session_token_hash == token_hash)
        .first()
    )
    if not session or session.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or revoked session.")

    expires_at = session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= _utcnow():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired.")

    if request.method in ("POST", "PUT", "PATCH", "DELETE"):
        if not x_csrf_token or not constant_time_compare(x_csrf_token, session.csrf_token):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF validation failed.")

    return session


def get_current_admin(
    session: AdminSession = Depends(get_current_session),
    db: Session = Depends(get_db),
) -> AdminUser:
    user = db.query(AdminUser).filter(AdminUser.id == session.admin_user_id).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Inactive or missing user.")
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions.")
    return user
