"""FastAPI application entrypoint."""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.core.config import get_settings
from backend.core.middleware import SecurityHeadersMiddleware
from backend.routes import (
    achievements,
    auth,
    contact,
    education,
    health,
    media,
    profile,
    projects,
    settings as settings_router,
    skills,
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)


@asynccontextmanager
async def lifespan(_: FastAPI):
    cfg = get_settings()
    cfg.validate_production()
    yield


def create_app() -> FastAPI:
    cfg = get_settings()
    app = FastAPI(
        title="Mijanur Rahman Portfolio API",
        version="1.0.0",
        docs_url="/api/docs" if cfg.ENV != "production" else None,
        redoc_url=None,
        lifespan=lifespan,
    )

    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cfg.cors_origins,
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "X-CSRF-Token", "Accept"],
    )

    for r in (
        health.router,
        auth.router,
        profile.router,
        education.router,
        skills.router,
        projects.router,
        achievements.router,
        contact.router,
        media.router,
        settings_router.router,
    ):
        app.include_router(r)

    return app


app = create_app()
