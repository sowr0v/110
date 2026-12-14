"""Application configuration and environment validation."""

from functools import lru_cache
from typing import List
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    ENV: str = "development"
    DATABASE_URL: str = "sqlite:///./portfolio_dev.db"
    SECRET_KEY: str = "dev-only-insecure-secret-change-in-production"
    FRONTEND_ORIGIN: str = "https://sowr0v.github.io"
    SESSION_EXPIRE_MINUTES: int = 60
    ALLOWED_HOSTS: str = "localhost,127.0.0.1"
    COOKIE_SECURE: bool = False
    COOKIE_SAMESITE: str = "lax"
    LOGIN_RATE_LIMIT_MAX: int = 5
    LOGIN_RATE_LIMIT_WINDOW_SECONDS: int = 300

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("ENV")
    @classmethod
    def validate_env(cls, v: str) -> str:
        allowed = {"development", "test", "production"}
        val = v.lower().strip()
        if val not in allowed:
            raise ValueError(f"ENV must be one of {allowed}")
        return val

    @property
    def cors_origins(self) -> List[str]:
        origins = [self.FRONTEND_ORIGIN.rstrip("/")]
        if self.ENV != "production":
            origins.extend([
                "http://localhost:8000",
                "http://127.0.0.1:8000",
                "http://localhost:3000",
            ])
        return list(dict.fromkeys(origins))

    def validate_production(self) -> None:
        if self.ENV == "production":
            if not self.SECRET_KEY or "change-this" in self.SECRET_KEY or "dev-only" in self.SECRET_KEY or len(self.SECRET_KEY) < 32:
                raise RuntimeError("SECRET_KEY must be set to a strong >=32 char secret in production.")
            if not self.DATABASE_URL or self.DATABASE_URL.startswith("sqlite"):
                raise RuntimeError("DATABASE_URL must point to PostgreSQL in production.")


@lru_cache
def get_settings() -> Settings:
    return Settings()
