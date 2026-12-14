"""Profile public and admin routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.profile import Profile
from backend.schemas import ProfileSchema

router = APIRouter(tags=["profile"])


@router.get("/api/public/profile")
def get_public_profile(db: Session = Depends(get_db)):
    profile = db.query(Profile).first()
    if not profile:
        return {}
    return profile


@router.put("/api/admin/profile")
def upsert_profile(
    payload: ProfileSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    profile = db.query(Profile).first()
    if not profile:
        profile = Profile(**payload.model_dump())
        db.add(profile)
    else:
        for k, v in payload.model_dump().items():
            setattr(profile, k, v)
    db.commit()
    db.refresh(profile)
    return profile
