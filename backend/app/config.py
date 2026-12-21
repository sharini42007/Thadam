"""THADAM Backend Configuration.

All secrets and environment-specific settings are read from environment variables.
Never hardcode credentials or private tokens in source code.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field
from typing import List

from dotenv import load_dotenv

load_dotenv()


def _parse_origins(raw: str) -> List[str]:
    items = [o.strip() for o in raw.split(",") if o.strip()]
    return items or ["http://localhost:5173", "http://127.0.0.1:5173"]


def _default_db_url() -> str:
    if os.getenv("DATABASE_URL"):
        return os.getenv("DATABASE_URL", "sqlite:///./thadam_demo.db")
    if os.getenv("VERCEL"):
        return "sqlite:////tmp/thadam_demo.db"
    return "sqlite:///./thadam_demo.db"


@dataclass
class Settings:
    app_name: str = os.getenv("APP_NAME", "THADAM Glacier Intelligence API")
    app_version: str = os.getenv("APP_VERSION", "1.0.0")
    environment: str = os.getenv("ENVIRONMENT", "development")
    database_url: str = field(default_factory=_default_db_url)
    cors_origins: List[str] = field(
        default_factory=lambda: _parse_origins(
            os.getenv(
                "CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
            )
        )
    )
    auth_secret: str = os.getenv(
        "THADAM_AUTH_SECRET", "dev-only-change-in-production-thadam"
    )
    enable_live_weather: bool = (
        os.getenv("ENABLE_LIVE_WEATHER", "true").lower() == "true"
    )


settings = Settings()

# Normalize postgres:// to postgresql:// for SQLAlchemy 2.x compatibility
if settings.database_url.startswith("postgres://"):
    settings.database_url = settings.database_url.replace(
        "postgres://", "postgresql://", 1
    )
