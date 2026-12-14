"""Contact public submission and admin message management routes."""

import html
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.contact import ContactMessage
from backend.schemas import ContactMessageCreate

router = APIRouter(tags=["contact"])


@router.post("/api/public/contact", status_code=status.HTTP_201_CREATED)
def submit_contact_message(payload: ContactMessageCreate, db: Session = Depends(get_db)):
    msg = ContactMessage(
        name=html.escape(payload.name.strip()),
        email=payload.email.strip(),
        subject=html.escape(payload.subject.strip()),
        message=html.escape(payload.message.strip()),
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return {"message": "Message received.", "id": msg.id}


@router.get("/api/admin/messages")
def list_messages(_: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()


@router.get("/api/admin/messages/{msg_id}")
def get_message(msg_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    msg = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    return msg


@router.patch("/api/admin/messages/{msg_id}/read")
def mark_message_read(msg_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    msg = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    msg.is_read = True
    db.commit()
    db.refresh(msg)
    return msg


@router.delete("/api/admin/messages/{msg_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(msg_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    msg = db.query(ContactMessage).filter(ContactMessage.id == msg_id).first()
    if not msg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Message not found.")
    db.delete(msg)
    db.commit()
