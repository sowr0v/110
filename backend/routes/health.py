"""Health check endpoint."""

from fastapi import APIRouter
from backend.database.connection import check_db_connection

router = APIRouter(prefix="/api", tags=["health"])


@router.get("/health")
def health_check():
    db_ok = check_db_connection()
    return {
        "status": "ok" if db_ok else "degraded",
        "database": "connected" if db_ok else "disconnected",
    }
