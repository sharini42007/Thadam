"""Glacial lakes API (THADAM Watch & optional live Open-Meteo weather check)."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Optional

import requests
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..config import settings
from ..database import get_db
from ..models import GlacialLake

router = APIRouter(prefix="/api/lakes", tags=["Glacial Lakes"])


def _serialize_lake(lake: GlacialLake) -> dict:
    return {
        "id": lake.id,
        "code": lake.code,
        "name": lake.name,
        "region": lake.region,
        "basin": lake.basin,
        "lake_type": lake.lake_type,
        "latitude": lake.latitude,
        "longitude": lake.longitude,
        "elevation_m": lake.elevation_m,
        "area_ha": lake.area_ha,
        "area_change_pct_5yr": lake.area_change_pct_5yr,
        "estimated_volume_mcm": lake.estimated_volume_mcm,
        "water_level_index": lake.water_level_index,
        "temp_trend_c_decade": lake.temp_trend_c_decade,
        "glacier_change_index": lake.glacier_change_index,
        "drainage_slope_deg": lake.drainage_slope_deg,
        "dam_freeboard_m": lake.dam_freeboard_m,
        "downstream_exposure_score": lake.downstream_exposure_score,
        "risk_category": lake.risk_category,
        "risk_score": lake.risk_score,
        "data_source": lake.data_source,
        "last_observed_at": lake.last_observed_at.isoformat() if lake.last_observed_at else None,
        "polygon": json.loads(lake.polygon_geojson),
        "drainage": json.loads(lake.drainage_geojson),
        "historical_series": json.loads(lake.historical_series_json),
    }


@router.get("")
def list_lakes(
    region: Optional[str] = Query(default=None),
    risk_category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(GlacialLake)
    if region and region != "All Regions":
        q = q.filter(GlacialLake.region == region)
    if risk_category and risk_category != "All":
        q = q.filter(GlacialLake.risk_category == risk_category)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter((GlacialLake.name.ilike(term)) | (GlacialLake.basin.ilike(term)) | (GlacialLake.code.ilike(term)))
    items = q.order_by(GlacialLake.risk_score.desc()).all()
    return {
        "items": [_serialize_lake(l) for l in items],
        "count": len(items),
        "data_mode": "Demonstration Dataset (Prototype)",
    }


@router.get("/{lake_id}")
def get_lake(lake_id: int, db: Session = Depends(get_db)):
    lake = db.query(GlacialLake).filter(GlacialLake.id == lake_id).first()
    if not lake:
        raise HTTPException(status_code=404, detail="Glacial lake not found.")
    return _serialize_lake(lake)


@router.get("/{lake_id}/weather")
def get_lake_live_weather(lake_id: int, db: Session = Depends(get_db)):
    """Fetch real current mountain weather from Open-Meteo (free, no key required).

    Falls back gracefully with is_live=False if external network is unavailable.
    """
    lake = db.query(GlacialLake).filter(GlacialLake.id == lake_id).first()
    if not lake:
        raise HTTPException(status_code=404, detail="Glacial lake not found.")

    if settings.enable_live_weather:
        try:
            resp = requests.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lake.latitude,
                    "longitude": lake.longitude,
                    "current": "temperature_2m,precipitation,wind_speed_10m,cloud_cover",
                    "timezone": "Asia/Kolkata",
                },
                timeout=4,
            )
            resp.raise_for_status()
            payload = resp.json()
            current = payload.get("current", {})
            return {
                "lake_id": lake.id,
                "lake_name": lake.name,
                "is_live": True,
                "source": "Open-Meteo Public API (verified live fetch)",
                "fetched_at": datetime.utcnow().isoformat() + "Z",
                "elevation_m": payload.get("elevation", lake.elevation_m),
                "temperature_c": current.get("temperature_2m"),
                "precipitation_mm": current.get("precipitation"),
                "wind_speed_kmh": current.get("wind_speed_10m"),
                "cloud_cover_pct": current.get("cloud_cover"),
            }
        except Exception:
            pass

    return {
        "lake_id": lake.id,
        "lake_name": lake.name,
        "is_live": False,
        "source": "Offline Demonstration Fallback (Open-Meteo unreachable)",
        "fetched_at": datetime.utcnow().isoformat() + "Z",
        "elevation_m": lake.elevation_m,
        "temperature_c": lake.historical_series_json and json.loads(lake.historical_series_json)[-1]["temp_c"],
        "precipitation_mm": 0.4,
        "wind_speed_kmh": 14.2,
        "cloud_cover_pct": 28,
    }
