"""Evacuation route simulation API (THADAM Route)."""

from __future__ import annotations

import math
from typing import List, Tuple

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Infrastructure, Settlement
from ..schemas import RoutePlanRequest

router = APIRouter(prefix="/api/routes", tags=["Evacuation Routes"])


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _interpolate_route(
    start: Tuple[float, float],
    end: Tuple[float, float],
    curve_offset: float,
    steps: int = 8,
) -> List[List[float]]:
    coords = []
    lat1, lon1 = start
    lat2, lon2 = end
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    length = math.hypot(dlat, dlon) or 1e-6
    perp_lat = -dlon / length
    perp_lon = dlat / length
    for i in range(steps + 1):
        t = i / steps
        arc = math.sin(t * math.pi) * curve_offset
        coords.append([round(lon1 + dlon * t + perp_lon * arc, 5), round(lat1 + dlat * t + perp_lat * arc, 5)])
    return coords


@router.get("/locations")
def list_route_locations(db: Session = Depends(get_db)):
    settlements = db.query(Settlement).all()
    shelters = db.query(Infrastructure).filter(
        Infrastructure.infra_type.in_(["shelter", "hospital", "school"])
    ).all()
    return {
        "starts": [
            {
                "name": s.name,
                "region": s.region,
                "type": "settlement",
                "latitude": s.latitude,
                "longitude": s.longitude,
                "elevation_m": s.elevation_m,
            }
            for s in settlements
        ],
        "destinations": [
            {
                "name": i.name,
                "region": i.region,
                "type": i.infra_type,
                "latitude": i.latitude,
                "longitude": i.longitude,
                "elevation_m": i.elevation_m,
                "capacity": i.capacity,
            }
            for i in shelters
        ],
    }


@router.post("/plan")
def plan_evacuation_route(payload: RoutePlanRequest, db: Session = Depends(get_db)):
    start = db.query(Settlement).filter(Settlement.name == payload.start_name).first()
    end = db.query(Infrastructure).filter(Infrastructure.name == payload.end_name).first()
    if not start or not end:
        raise HTTPException(status_code=404, detail="Selected start or destination location not found.")

    straight_km = _haversine_km(start.latitude, start.longitude, end.latitude, end.longitude)
    # Mountain road winding factor (simulated)
    primary_km = round(max(1.2, straight_km * 1.48), 2)
    alt_km = round(max(1.8, straight_km * 1.82), 2)
    elev_gain = max(0, end.elevation_m - start.elevation_m)

    # Simulated walking / vehicle times in mountain terrain
    primary_walk_min = int(round((primary_km / 3.4) * 60 + elev_gain / 12.0))
    primary_drive_min = max(4, int(round((primary_km / 24.0) * 60)))
    alt_walk_min = int(round((alt_km / 3.6) * 60 + elev_gain / 14.0))
    alt_drive_min = max(6, int(round((alt_km / 22.0) * 60)))

    primary_coords = _interpolate_route(
        (start.latitude, start.longitude),
        (end.latitude, end.longitude),
        curve_offset=0.008 if payload.avoid_hazards else 0.001,
    )
    alt_coords = _interpolate_route(
        (start.latitude, start.longitude),
        (end.latitude, end.longitude),
        curve_offset=-0.015,
    )

    hazards_crossed = 0 if payload.avoid_hazards else 1
    return {
        "simulated": True,
        "disclaimer": (
            "Simulated demonstration routes only. Never rely on these routes for real "
            "evacuation without verified field surveys, road status, and official authority guidance."
        ),
        "region": start.region,
        "start": {"name": start.name, "latitude": start.latitude, "longitude": start.longitude, "elevation_m": start.elevation_m},
        "end": {"name": end.name, "latitude": end.latitude, "longitude": end.longitude, "elevation_m": end.elevation_m, "capacity": end.capacity},
        "routes": [
            {
                "id": "primary",
                "label": "Primary Ridge Corridor (Simulated)",
                "recommended": payload.avoid_hazards,
                "distance_km": primary_km,
                "elevation_gain_m": elev_gain,
                "est_walk_min": primary_walk_min,
                "est_vehicle_min": primary_drive_min,
                "hazard_zone_crossings": hazards_crossed,
                "terrain_note": "Mixed paved hill road and terraced footpath ascending toward higher elevation.",
                "geometry": {"type": "LineString", "coordinates": primary_coords},
            },
            {
                "id": "alternate",
                "label": "Alternate Valley-Bypass Track (Simulated)",
                "recommended": not payload.avoid_hazards,
                "distance_km": alt_km,
                "elevation_gain_m": elev_gain + 65,
                "est_walk_min": alt_walk_min,
                "est_vehicle_min": alt_drive_min,
                "hazard_zone_crossings": 0,
                "terrain_note": "Longer high-contour bypass avoiding lowest simulated river-bank segment.",
                "geometry": {"type": "LineString", "coordinates": alt_coords},
            },
        ],
    }
