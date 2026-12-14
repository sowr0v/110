"""Education public and admin CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.education import Education
from backend.schemas import EducationSchema

router = APIRouter(tags=["education"])


@router.get("/api/public/education")
def list_public_education(db: Session = Depends(get_db)):
    return db.query(Education).order_by(Education.display_order.asc(), Education.id.asc()).all()


@router.post("/api/admin/education", status_code=status.HTTP_201_CREATED)
def create_education(
    payload: EducationSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = Education(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/education/{item_id}")
def update_education(
    item_id: int,
    payload: EducationSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Education).filter(Education.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education entry not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/education/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_education(
    item_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Education).filter(Education.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Education entry not found.")
    db.delete(item)
    db.commit()
