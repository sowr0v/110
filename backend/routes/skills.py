"""Skills public and admin CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.skill import Skill
from backend.schemas import SkillSchema

router = APIRouter(tags=["skills"])


@router.get("/api/public/skills")
def list_public_skills(db: Session = Depends(get_db)):
    return db.query(Skill).order_by(Skill.display_order.asc(), Skill.id.asc()).all()


@router.post("/api/admin/skills", status_code=status.HTTP_201_CREATED)
def create_skill(
    payload: SkillSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = Skill(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/skills/{item_id}")
def update_skill(
    item_id: int,
    payload: SkillSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Skill).filter(Skill.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/skills/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    item_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Skill).filter(Skill.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    db.delete(item)
    db.commit()
