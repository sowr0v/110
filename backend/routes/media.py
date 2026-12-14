"""Uploaded media admin routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.media import UploadedMedia
from backend.schemas import MediaCreateSchema

router = APIRouter(prefix="/api/admin/media", tags=["media"])


@router.get("")
def list_media(_: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(UploadedMedia).order_by(UploadedMedia.created_at.desc()).all()


@router.post("", status_code=status.HTTP_201_CREATED)
def register_media(
    payload: MediaCreateSchema,
    current_admin: AdminUser = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    item = UploadedMedia(**payload.model_dump(), uploaded_by=current_admin.id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{media_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_media(media_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(UploadedMedia).filter(UploadedMedia.id == media_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found.")
    db.delete(item)
    db.commit()
