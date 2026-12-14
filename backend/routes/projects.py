"""Projects public and admin CRUD routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.project import Project
from backend.schemas import ProjectSchema

router = APIRouter(tags=["projects"])


@router.get("/api/public/projects")
def list_public_projects(db: Session = Depends(get_db)):
    return db.query(Project).order_by(Project.display_order.asc(), Project.id.asc()).all()


@router.post("/api/admin/projects", status_code=status.HTTP_201_CREATED)
def create_project(
    payload: ProjectSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = Project(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/projects/{item_id}")
def update_project(
    item_id: int,
    payload: ProjectSchema,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Project).filter(Project.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/projects/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    item_id: int,
    _: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(Project).filter(Project.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Project not found.")
    db.delete(item)
    db.commit()
