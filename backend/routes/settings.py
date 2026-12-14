"""Services, Counters, Social Links, and Website Settings routes."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from backend.core.dependencies import get_current_admin
from backend.database.connection import get_db
from backend.models.admin import AdminUser
from backend.models.settings import PortfolioCounter, Service, SocialLink, WebsiteSettings
from backend.schemas import CounterSchema, ServiceSchema, SocialLinkSchema, WebsiteSettingsSchema

router = APIRouter(tags=["settings"])


# --- Public ---
@router.get("/api/public/services")
def list_public_services(db: Session = Depends(get_db)):
    return db.query(Service).order_by(Service.display_order.asc(), Service.id.asc()).all()


@router.get("/api/public/counters")
def list_public_counters(db: Session = Depends(get_db)):
    return db.query(PortfolioCounter).order_by(PortfolioCounter.display_order.asc(), PortfolioCounter.id.asc()).all()


# --- Admin Services ---
@router.post("/api/admin/services", status_code=status.HTTP_201_CREATED)
def create_service(payload: ServiceSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = Service(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/services/{item_id}")
def update_service(item_id: int, payload: ServiceSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(Service).filter(Service.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/services/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_service(item_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(Service).filter(Service.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service not found.")
    db.delete(item)
    db.commit()


# --- Admin Counters ---
@router.post("/api/admin/counters", status_code=status.HTTP_201_CREATED)
def create_counter(payload: CounterSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = PortfolioCounter(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/api/admin/counters/{item_id}")
def update_counter(item_id: int, payload: CounterSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(PortfolioCounter).filter(PortfolioCounter.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counter not found.")
    for k, v in payload.model_dump().items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/counters/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_counter(item_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(PortfolioCounter).filter(PortfolioCounter.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Counter not found.")
    db.delete(item)
    db.commit()


# --- Admin Social Links ---
@router.get("/api/admin/social-links")
def list_social_links(_: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    return db.query(SocialLink).order_by(SocialLink.display_order.asc(), SocialLink.id.asc()).all()


@router.post("/api/admin/social-links", status_code=status.HTTP_201_CREATED)
def create_social_link(payload: SocialLinkSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = SocialLink(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/api/admin/social-links/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_social_link(item_id: int, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    item = db.query(SocialLink).filter(SocialLink.id == item_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Social link not found.")
    db.delete(item)
    db.commit()


# --- Admin Website Settings ---
@router.get("/api/admin/settings")
def get_website_settings(_: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    settings = db.query(WebsiteSettings).first()
    return settings or {}


@router.put("/api/admin/settings")
def upsert_website_settings(payload: WebsiteSettingsSchema, _: AdminUser = Depends(get_current_admin), db: Session = Depends(get_db)):
    settings = db.query(WebsiteSettings).first()
    if not settings:
        settings = WebsiteSettings(**payload.model_dump())
        db.add(settings)
    else:
        for k, v in payload.model_dump().items():
            setattr(settings, k, v)
    db.commit()
    db.refresh(settings)
    return settings
