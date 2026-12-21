"""THADAM FastAPI Main Application Entrypoint."""

from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import datetime

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import SessionLocal, init_db
from .routers import (
    alerts,
    analytics,
    auth,
    glaciers,
    impact,
    lakes,
    rescue,
    risk,
    routes,
)
from .schemas import HealthResponse
from .seed import seed_database

_db_meta = {"dialect": "sqlite", "postgis_enabled": False, "is_sqlite_fallback": True}


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _db_meta
    _db_meta = init_db()
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description=(
        "Backend REST API for THADAM — Advanced Strategic Tracking & Resilient "
        "Glacier Disaster Intelligence and Emergency Response Platform. "
        "Note: Seeded records are prototype demonstration data."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(glaciers.router)
app.include_router(lakes.router)
app.include_router(risk.router)
app.include_router(impact.router)
app.include_router(routes.router)
app.include_router(alerts.router)
app.include_router(rescue.router)
app.include_router(analytics.router)


@app.get("/", tags=["System"])
def root():
    return {
        "name": settings.app_name,
        "tagline": "Monitor Glaciers. Predict Risks. Protect Communities.",
        "team": "Team Elevate — Chennai Institute of Technology",
        "docs_url": "/docs",
        "health_url": "/api/health",
    }


@app.get("/api/health", response_model=HealthResponse, tags=["System"])
def health_check():
    return HealthResponse(
        status="ok",
        app=settings.app_name,
        version=settings.app_version,
        environment=settings.environment,
        database_dialect=_db_meta["dialect"],
        postgis_enabled=_db_meta["postgis_enabled"],
        is_sqlite_fallback=_db_meta["is_sqlite_fallback"],
        timestamp=datetime.utcnow().isoformat() + "Z",
    )
