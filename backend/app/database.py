"""SQLAlchemy database setup with PostgreSQL/PostGIS support and SQLite fallback."""

from __future__ import annotations

from sqlalchemy import create_engine, text
from sqlalchemy.orm import declarative_base, sessionmaker

from .config import settings

is_sqlite = settings.database_url.startswith("sqlite")

engine_kwargs = {"pool_pre_ping": True}
if is_sqlite:
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(settings.database_url, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> dict:
    """Initialize database tables and enable PostGIS extension when on PostgreSQL."""
    postgis_enabled = False
    if not is_sqlite:
        try:
            with engine.connect() as conn:
                conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
                conn.commit()
                postgis_enabled = True
        except Exception:
            postgis_enabled = False

    Base.metadata.create_all(bind=engine)
    return {
        "dialect": engine.dialect.name,
        "postgis_enabled": postgis_enabled,
        "is_sqlite_fallback": is_sqlite,
    }
