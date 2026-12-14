"""Admin authentication routes."""

import logging
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from backend.core.config import get_settings
from backend.core.dependencies import SESSION_COOKIE_NAME, get_current_admin, get_current_session
from backend.core.security import (
    generate_token,
    hash_password,
    hash_token,
    login_rate_limiter,
    verify_password,
)
from backend.database.connection import get_db
from backend.models.admin import AdminSession, AdminUser
from backend.schemas import AdminUserOut, ChangePasswordRequest, LoginRequest

logger = logging.getLogger("portfolio.security")
router = APIRouter(prefix="/api/admin/auth", tags=["admin-auth"])


@router.post("/login")
def admin_login(payload: LoginRequest, request: Request, response: Response, db: Session = Depends(get_db)):
    settings = get_settings()
    client_ip = request.client.host if request.client else "unknown"
    rate_key = f"{client_ip}:{payload.username}"

    if not login_rate_limiter.is_allowed(rate_key):
        logger.warning("Rate limit exceeded for login attempt from %s", client_ip)
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many login attempts. Please try again later.",
        )

    user = db.query(AdminUser).filter(AdminUser.username == payload.username).first()
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        logger.warning("Failed login attempt for username=%s from ip=%s", payload.username, client_ip)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials.")

    login_rate_limiter.reset(rate_key)
    raw_token = generate_token(32)
    csrf_token = generate_token(24)
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(minutes=settings.SESSION_EXPIRE_MINUTES)

    session = AdminSession(
        admin_user_id=user.id,
        session_token_hash=hash_token(raw_token),
        csrf_token=csrf_token,
        ip_address=client_ip,
        user_agent=(request.headers.get("user-agent") or "")[:255],
        expires_at=expires_at,
    )
    user.last_login_at = now
    db.add(session)
    db.commit()

    response.set_cookie(
        key=SESSION_COOKIE_NAME,
        value=raw_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite=settings.COOKIE_SAMESITE,
        max_age=settings.SESSION_EXPIRE_MINUTES * 60,
        path="/",
    )
    logger.info("Admin login succeeded for username=%s", user.username)
    return {
        "message": "Login successful.",
        "csrf_token": csrf_token,
        "user": AdminUserOut.model_validate(user),
    }


@router.post("/logout")
def admin_logout(
    response: Response,
    session: AdminSession = Depends(get_current_session),
    db: Session = Depends(get_db),
):
    session.revoked_at = datetime.now(timezone.utc)
    db.commit()
    response.delete_cookie(key=SESSION_COOKIE_NAME, path="/")
    return {"message": "Logged out successfully."}


@router.get("/me")
def admin_me(
    session: AdminSession = Depends(get_current_session),
    current_admin: AdminUser = Depends(get_current_admin),
):
    return {
        "user": AdminUserOut.model_validate(current_admin),
        "csrf_token": session.csrf_token,
    }


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_admin.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect.")
    current_admin.password_hash = hash_password(payload.new_password)
    db.commit()
    logger.info("Password changed for username=%s", current_admin.username)
    return {"message": "Password updated successfully."}
