"""Profile model."""

from typing import Optional
from sqlalchemy import Integer, JSON, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from backend.database.base import Base, TimestampMixin


class Profile(Base, TimestampMixin):
    __tablename__ = "profile"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    full_name: Mapped[str] = mapped_column(String(120), nullable=False)
    brand_name: Mapped[str] = mapped_column(String(60), default="Mijanur.", nullable=False)
    greeting: Mapped[str] = mapped_column(String(120), default="Assalamu Alaikum!", nullable=False)
    hero_roles: Mapped[list] = mapped_column(JSON, default=list, nullable=False)
    availability_text: Mapped[str] = mapped_column(String(160), default="Open to Opportunities • Dhaka, BD", nullable=False)
    hero_image_1_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    hero_image_2_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    about_image_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    motto: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    bio: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    birthday: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)
    university: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    cv_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
