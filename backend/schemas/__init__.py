"""Pydantic v2 schemas for all public and admin endpoints."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field


class LoginRequest(BaseModel):
    username: str = Field(..., min_length=2, max_length=64)
    password: str = Field(..., min_length=4, max_length=128)


class ChangePasswordRequest(BaseModel):
    current_password: str = Field(..., min_length=4, max_length=128)
    new_password: str = Field(..., min_length=8, max_length=128)


class AdminUserOut(BaseModel):
    id: int
    username: str
    email: str
    role: str
    is_active: bool
    last_login_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ProfileSchema(BaseModel):
    full_name: str = Field(..., min_length=1, max_length=120)
    brand_name: str = Field(default="Mijanur.", max_length=60)
    greeting: str = Field(default="Assalamu Alaikum!", max_length=120)
    hero_roles: List[str] = Field(default_factory=list)
    availability_text: str = Field(default="Open to Opportunities • Dhaka, BD", max_length=160)
    hero_image_1_url: Optional[str] = None
    hero_image_2_url: Optional[str] = None
    about_image_url: Optional[str] = None
    motto: Optional[str] = None
    bio: Optional[str] = None
    birthday: Optional[str] = None
    university: Optional[str] = None
    cv_url: Optional[str] = None


class EducationSchema(BaseModel):
    degree: str = Field(..., min_length=1, max_length=200)
    institution: str = Field(..., min_length=1, max_length=200)
    period: str = Field(..., min_length=1, max_length=80)
    description: Optional[str] = None
    display_order: int = 0


class SkillSchema(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    category: str = Field(default="core", max_length=60)
    is_pill: bool = False
    display_order: int = 0


class ProjectSchema(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = None
    tags: List[str] = Field(default_factory=list)
    image_url: Optional[str] = None
    project_url: Optional[str] = None
    link_label: str = Field(default="View Project", max_length=80)
    display_order: int = 0


class AchievementSchema(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    tag: Optional[str] = Field(default=None, max_length=80)
    category: str = Field(default="certificate", max_length=60)
    image_url: Optional[str] = None
    display_order: int = 0


class ServiceSchema(BaseModel):
    title: str = Field(..., min_length=1, max_length=120)
    description: Optional[str] = None
    icon_class: str = Field(default="flaticon-ideas", max_length=80)
    link_url: Optional[str] = None
    display_order: int = 0


class CounterSchema(BaseModel):
    label: str = Field(..., min_length=1, max_length=100)
    target_value: int = Field(default=0, ge=0)
    display_order: int = 0


class ContactMessageCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=5000)


class SocialLinkSchema(BaseModel):
    platform: str = Field(..., min_length=1, max_length=60)
    handle: Optional[str] = Field(default=None, max_length=120)
    url: str = Field(..., min_length=1, max_length=500)
    icon_class: str = Field(default="icon-globe", max_length=80)
    display_order: int = 0


class WebsiteSettingsSchema(BaseModel):
    site_title: str = Field(default="Mijanur Rahman — Portfolio", max_length=200)
    meta_description: Optional[str] = None
    seo_keywords: Optional[str] = None
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None
    address: Optional[str] = None
    map_url: Optional[str] = None
    footer_text: Optional[str] = None
    chatbot_enabled: bool = True


class MediaCreateSchema(BaseModel):
    public_id: str = Field(..., min_length=1, max_length=255)
    url: str = Field(..., min_length=1)
    resource_type: str = Field(default="image", max_length=40)
    file_name: str = Field(..., min_length=1, max_length=255)
    bytes_size: Optional[int] = Field(default=None, ge=0)
