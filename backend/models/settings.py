"""Services, Counters, Social Links, and Website Settings models."""

from typing import Optional
from sqlalchemy import Boolean, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column
from backend.database.base import Base, TimestampMixin


class Service(Base, TimestampMixin):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    title: Mapped[str] = mapped_column(String(120), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    icon_class: Mapped[str] = mapped_column(String(80), default="flaticon-ideas", nullable=False)
    link_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)


class PortfolioCounter(Base, TimestampMixin):
    __tablename__ = "portfolio_counters"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    label: Mapped[str] = mapped_column(String(100), nullable=False)
    target_value: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)


class SocialLink(Base, TimestampMixin):
    __tablename__ = "social_links"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    platform: Mapped[str] = mapped_column(String(60), nullable=False)
    handle: Mapped[Optional[str]] = mapped_column(String(120), nullable=True)
    url: Mapped[str] = mapped_column(String(500), nullable=False)
    icon_class: Mapped[str] = mapped_column(String(80), default="icon-globe", nullable=False)
    display_order: Mapped[int] = mapped_column(Integer, default=0, nullable=False, index=True)


class WebsiteSettings(Base, TimestampMixin):
    __tablename__ = "website_settings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    site_title: Mapped[str] = mapped_column(String(200), default="Mijanur Rahman — Portfolio", nullable=False)
    meta_description: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    seo_keywords: Mapped[Optional[str]] = mapped_column(String(300), nullable=True)
    contact_email: Mapped[Optional[str]] = mapped_column(String(160), nullable=True)
    contact_phone: Mapped[Optional[str]] = mapped_column(String(60), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    map_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    footer_text: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    chatbot_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
