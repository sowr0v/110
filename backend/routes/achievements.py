"""Achievements public and admin CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.achievement import Achievement
from backend.models.admin import AdminUser
from backend.schemas import AchievementSchema

router = APIRouter(tags=["achievements"])


@router.get("/api/public/achievements")
def list_public_achievements(db: Session = Depends(get_db)):
    return db.query(Achievement).order_by(Achievement.display_order.asc(), Achievement.id.asc()).all()


@router.post("/api/admin/achievements", status_code=status.HTTP_201_CREATED)
def create_achievement(
    payload: AchievementSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = Achievement(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/achievements/{item_id}")
def update_achievement(
    item_id: int,
    payload: AchievementSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Achievement).filter(Achievement.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/achievements/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_achievement(
    item_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Achievement).filter(Achievement.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Achievement not found.")
    db.delete(item)
    db.commit()
