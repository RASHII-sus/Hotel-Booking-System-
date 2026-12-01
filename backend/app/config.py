import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent


class Config:
    """Application configuration loaded from environment variables with safe defaults."""

    HOST: str = os.getenv("HOTEL_HOST", "127.0.0.1")
    PORT: int = int(os.getenv("HOTEL_PORT", "5000"))
    DEBUG: bool = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    DATA_DIR: Path = Path(os.getenv("HOTEL_DATA_DIR", str(BACKEND_DIR / "data")))
    DB_PATH: Path = Path(os.getenv("HOTEL_DB_PATH", str(DATA_DIR / "hotel_booking.db")))
    FRONTEND_DIST: Path = PROJECT_ROOT / "frontend" / "dist"
