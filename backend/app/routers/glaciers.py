"""Glaciers and observations API (THADAM Watch)."""

from __future__ import annotations

import json
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Glacier, GlacierObservation

router = APIRouter(prefix="/api/glaciers", tags=["Glaciers"])


def _serialize_glacier(g: Glacier) -> dict:
    return {
        "id": g.id,
        "code": g.code,
        "name": g.name,
        "region": g.region,
        "basin": g.basin,
        "latitude": g.latitude,
        "longitude": g.longitude,
        "elevation_m": g.elevation_m,
        "area_km2": g.area_km2,
        "retreat_rate_m_yr": g.retreat_rate_m_yr,
        "mass_balance_mwe": g.mass_balance_mwe,
        "status": g.status,
        "data_source": g.data_source,
        "last_observed_at": g.last_observed_at.isoformat() if g.last_observed_at else None,
        "boundary": json.loads(g.boundary_geojson),
        "description": g.description,
    }


@router.get("")
def list_glaciers(
    region: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Glacier)
    if region and region != "All Regions":
        q = q.filter(Glacier.region == region)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter((Glacier.name.ilike(term)) | (Glacier.basin.ilike(term)) | (Glacier.code.ilike(term)))
    items = q.order_by(Glacier.name.asc()).all()
    return {
        "items": [_serialize_glacier(g) for g in items],
        "count": len(items),
        "data_mode": "Demonstration Dataset (Prototype)",
    }


@router.get("/{glacier_id}")
def get_glacier(glacier_id: int, db: Session = Depends(get_db)):
    g = db.query(Glacier).filter(Glacier.id == glacier_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Glacier not found.")
    data = _serialize_glacier(g)
    data["observations"] = [
        {
            "id": obs.id,
            "observed_date": obs.observed_date,
            "area_km2": obs.area_km2,
            "snow_line_m": obs.snow_line_m,
            "surface_temp_c": obs.surface_temp_c,
            "precipitation_mm": obs.precipitation_mm,
            "ice_velocity_m_yr": obs.ice_velocity_m_yr,
            "sensor": obs.sensor,
            "cloud_cover_pct": obs.cloud_cover_pct,
            "data_quality": obs.data_quality,
            "notes": obs.notes,
        }
        for obs in sorted(g.observations, key=lambda x: x.observed_date)
    ]
    return data


@router.get("/{glacier_id}/observations")
def list_glacier_observations(
    glacier_id: int,
    year_from: Optional[int] = Query(default=None),
    year_to: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    g = db.query(Glacier).filter(Glacier.id == glacier_id).first()
    if not g:
        raise HTTPException(status_code=404, detail="Glacier not found.")
    obs_list = db.query(GlacierObservation).filter(GlacierObservation.glacier_id == glacier_id).order_by(GlacierObservation.observed_date.asc()).all()
    if year_from:
        obs_list = [o for o in obs_list if int(o.observed_date[:4]) >= year_from]
    if year_to:
        obs_list = [o for o in obs_list if int(o.observed_date[:4]) <= year_to]
    return {
        "glacier_id": glacier_id,
        "glacier_name": g.name,
        "items": [
            {
                "id": o.id,
                "observed_date": o.observed_date,
                "area_km2": o.area_km2,
                "snow_line_m": o.snow_line_m,
                "surface_temp_c": o.surface_temp_c,
                "precipitation_mm": o.precipitation_mm,
                "ice_velocity_m_yr": o.ice_velocity_m_yr,
                "sensor": o.sensor,
                "cloud_cover_pct": o.cloud_cover_pct,
                "data_quality": o.data_quality,
                "notes": o.notes,
            }
            for o in obs_list
        ],
    }
