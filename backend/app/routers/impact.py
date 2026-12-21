"""Community and infrastructure vulnerability API (THADAM Impact)."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Infrastructure, Settlement

router = APIRouter(prefix="/api/impact", tags=["Impact & Vulnerability"])


@router.get("/settlements")
def list_settlements(
    region: Optional[str] = Query(default=None),
    vulnerability: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Settlement)
    if region and region != "All Regions":
        q = q.filter(Settlement.region == region)
    if vulnerability and vulnerability != "All":
        q = q.filter(Settlement.vulnerability_category == vulnerability)
    rows = q.order_by(Settlement.vulnerability_index.desc()).all()
    return {
        "items": [
            {
                "id": s.id,
                "name": s.name,
                "region": s.region,
                "basin": s.basin,
                "latitude": s.latitude,
                "longitude": s.longitude,
                "elevation_m": s.elevation_m,
                "population": s.population,
                "distance_from_lake_km": s.distance_from_lake_km,
                "estimated_flood_arrival_min": s.estimated_flood_arrival_min,
                "vulnerability_category": s.vulnerability_category,
                "vulnerability_index": s.vulnerability_index,
                "nearest_shelter": s.nearest_shelter,
                "roads_exposed": s.roads_exposed,
                "bridges_exposed": s.bridges_exposed,
                "schools_exposed": s.schools_exposed,
                "hospitals_exposed": s.hospitals_exposed,
                "data_source": s.data_source,
            }
            for s in rows
        ],
        "count": len(rows),
        "total_population": sum(s.population for s in rows),
    }


@router.get("/infrastructure")
def list_infrastructure(
    region: Optional[str] = Query(default=None),
    infra_type: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Infrastructure)
    if region and region != "All Regions":
        q = q.filter(Infrastructure.region == region)
    if infra_type and infra_type != "All":
        q = q.filter(Infrastructure.infra_type == infra_type)
    rows = q.order_by(Infrastructure.name.asc()).all()
    return {
        "items": [
            {
                "id": i.id,
                "name": i.name,
                "infra_type": i.infra_type,
                "region": i.region,
                "latitude": i.latitude,
                "longitude": i.longitude,
                "elevation_m": i.elevation_m,
                "exposure_level": i.exposure_level,
                "capacity": i.capacity,
                "status": i.status,
                "notes": i.notes,
            }
            for i in rows
        ],
        "count": len(rows),
    }


@router.get("/summary")
def impact_summary(region: Optional[str] = Query(default=None), db: Session = Depends(get_db)):
    sq = db.query(Settlement)
    iq = db.query(Infrastructure)
    if region and region != "All Regions":
        sq = sq.filter(Settlement.region == region)
        iq = iq.filter(Infrastructure.region == region)
    settlements = sq.all()
    infra = iq.all()

    by_type = {}
    for item in infra:
        by_type[item.infra_type] = by_type.get(item.infra_type, 0) + 1

    return {
        "settlements_count": len(settlements),
        "total_population_exposed": sum(s.population for s in settlements),
        "high_or_very_high_settlements": sum(
            1 for s in settlements if s.vulnerability_category in ("High", "Very High")
        ),
        "bridges_exposed": sum(s.bridges_exposed for s in settlements),
        "roads_exposed": sum(s.roads_exposed for s in settlements),
        "schools_exposed": sum(s.schools_exposed for s in settlements),
        "hospitals_exposed": sum(s.hospitals_exposed for s in settlements),
        "infrastructure_by_type": by_type,
        "data_mode": "Demonstration Dataset (Prototype)",
    }
