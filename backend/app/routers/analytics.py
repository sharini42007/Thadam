"""Analytics, overview summary, and CSV export API."""

from __future__ import annotations

import csv
import io
import json
from typing import Optional

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import (
    Alert,
    GlacialLake,
    Glacier,
    GlacierObservation,
    MonitoringActivity,
    RescueTask,
    RescueTeam,
    Settlement,
)

router = APIRouter(prefix="/api/analytics", tags=["Analytics & Overview"])


@router.get("/overview")
def get_overview(
    region: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    gq = db.query(Glacier)
    lq = db.query(GlacialLake)
    sq = db.query(Settlement)
    aq = db.query(Alert)
    tq = db.query(RescueTeam)
    actq = db.query(MonitoringActivity)

    if region and region != "All Regions":
        gq = gq.filter(Glacier.region == region)
        lq = lq.filter(GlacialLake.region == region)
        sq = sq.filter(Settlement.region == region)
        aq = aq.filter(Alert.region == region)
        tq = tq.filter(RescueTeam.region == region)
        actq = actq.filter(MonitoringActivity.region == region)

    glaciers = gq.all()
    lakes = lq.all()
    settlements = sq.all()
    alerts = aq.order_by(Alert.created_at.desc()).all()
    teams = tq.all()
    activities = actq.order_by(MonitoringActivity.created_at.desc()).limit(10).all()

    risk_dist = {"Low": 0, "Moderate": 0, "High": 0, "Very High": 0}
    for l in lakes:
        risk_dist[l.risk_category] = risk_dist.get(l.risk_category, 0) + 1

    # Aggregate yearly lake area trend
    years_map: dict[int, list[float]] = {}
    temp_map: dict[int, list[float]] = {}
    for l in lakes:
        for pt in json.loads(l.historical_series_json):
            yr = pt["year"]
            years_map.setdefault(yr, []).append(pt["area_ha"])
            temp_map.setdefault(yr, []).append(pt["temp_c"])

    yearly_trends = [
        {
            "year": yr,
            "total_lake_area_ha": round(sum(years_map[yr]), 1),
            "avg_temp_c": round(sum(temp_map[yr]) / len(temp_map[yr]), 2),
        }
        for yr in sorted(years_map.keys())
    ]

    return {
        "kpis": {
            "glaciers_monitored": len(glaciers),
            "glacial_lakes_observed": len(lakes),
            "high_risk_lakes": risk_dist["High"] + risk_dist["Very High"],
            "vulnerable_settlements": len(settlements),
            "population_exposed": sum(s.population for s in settlements),
            "active_alerts": sum(1 for a in alerts if not a.acknowledged),
            "response_teams": len(teams),
            "available_teams": sum(1 for t in teams if t.availability == "Available"),
        },
        "risk_distribution": [
            {"category": k, "count": v} for k, v in risk_dist.items()
        ],
        "yearly_trends": yearly_trends,
        "recent_activities": [
            {
                "id": act.id,
                "region": act.region,
                "activity_type": act.activity_type,
                "description": act.description,
                "actor": act.actor,
                "created_at": act.created_at.isoformat() if act.created_at else None,
            }
            for act in activities
        ],
        "data_mode": "Demonstration Dataset (Prototype)",
    }


@router.get("/timeseries")
def get_analytics_timeseries(
    region: Optional[str] = Query(default=None),
    year_from: int = Query(default=2020),
    year_to: int = Query(default=2026),
    db: Session = Depends(get_db),
):
    lq = db.query(GlacialLake)
    gq = db.query(Glacier)
    sq = db.query(Settlement)
    aq = db.query(Alert)
    taskq = db.query(RescueTask)

    if region and region != "All Regions":
        lq = lq.filter(GlacialLake.region == region)
        gq = gq.filter(Glacier.region == region)
        sq = sq.filter(Settlement.region == region)
        aq = aq.filter(Alert.region == region)
        taskq = taskq.filter(RescueTask.region == region)

    lakes = lq.all()
    glaciers = gq.all()
    settlements = sq.all()
    alerts = aq.all()
    tasks = taskq.all()

    lake_trend = {}
    for lake in lakes:
        for pt in json.loads(lake.historical_series_json):
            yr = pt["year"]
            if year_from <= yr <= year_to:
                row = lake_trend.setdefault(yr, {"year": yr, "total_area_ha": 0.0, "avg_water_level": [], "avg_temp_c": []})
                row["total_area_ha"] += pt["area_ha"]
                row["avg_water_level"].append(pt["water_level_idx"])
                row["avg_temp_c"].append(pt["temp_c"])

    lake_series = [
        {
            "year": yr,
            "total_area_ha": round(v["total_area_ha"], 1),
            "avg_water_level": round(sum(v["avg_water_level"]) / len(v["avg_water_level"]), 1),
            "avg_temp_c": round(sum(v["avg_temp_c"]) / len(v["avg_temp_c"]), 2),
        }
        for yr, v in sorted(lake_trend.items())
    ]

    # Glacier retreat comparison
    glacier_summary = [
        {
            "name": g.name,
            "region": g.region,
            "area_km2": g.area_km2,
            "retreat_rate_m_yr": g.retreat_rate_m_yr,
            "mass_balance_mwe": g.mass_balance_mwe,
        }
        for g in glaciers
    ]

    # Observations count per year
    obs_rows = db.query(GlacierObservation).all()
    if region and region != "All Regions":
        glacier_ids = {g.id for g in glaciers}
        obs_rows = [o for o in obs_rows if o.glacier_id in glacier_ids]
    obs_by_year: dict[int, int] = {}
    for o in obs_rows:
        yr = int(o.observed_date[:4])
        if year_from <= yr <= year_to:
            obs_by_year[yr] = obs_by_year.get(yr, 0) + 1

    alert_by_severity = {}
    for a in alerts:
        alert_by_severity[a.severity] = alert_by_severity.get(a.severity, 0) + 1

    return {
        "lake_series": lake_series,
        "glacier_summary": glacier_summary,
        "observation_counts": [{"year": k, "observations": v} for k, v in sorted(obs_by_year.items())],
        "exposure_by_settlement": [
            {
                "name": s.name,
                "region": s.region,
                "population": s.population,
                "vulnerability_index": s.vulnerability_index,
                "category": s.vulnerability_category,
            }
            for s in settlements
        ],
        "alerts_by_severity": [{"severity": k, "count": v} for k, v in alert_by_severity.items()],
        "tasks_summary": {
            "pending": sum(1 for t in tasks if t.status == "Pending"),
            "in_progress": sum(1 for t in tasks if t.status == "In Progress"),
            "completed": sum(1 for t in tasks if t.status == "Completed"),
        },
        "data_sources": [
            {"name": "THADAM Demonstration Seed", "type": "Sample / Prototype", "status": "Active"},
            {"name": "Open-Meteo Public API", "type": "Real Weather Feed", "status": "Optional Live Fetch"},
            {"name": "Copernicus Sentinel-1/2", "type": "Planned Integration", "status": "Adapter Ready"},
            {"name": "ECMWF ERA5 / NASA Earthdata", "type": "Planned Integration", "status": "Reference Metadata"},
            {"name": "ICIMOD HKH Lake Inventory", "type": "Reference Context", "status": "Citation Only"},
        ],
    }


@router.get("/export/csv")
def export_csv(
    dataset: str = Query(default="lakes", pattern="^(lakes|glaciers|settlements|alerts)$"),
    region: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    buf = io.StringIO()
    writer = csv.writer(buf)

    if dataset == "lakes":
        q = db.query(GlacialLake)
        if region and region != "All Regions":
            q = q.filter(GlacialLake.region == region)
        writer.writerow(["code", "name", "region", "basin", "area_ha", "change_5yr_pct", "water_level_idx", "temp_trend_c_decade", "risk_score", "risk_category", "data_source"])
        for l in q.all():
            writer.writerow([l.code, l.name, l.region, l.basin, l.area_ha, l.area_change_pct_5yr, l.water_level_index, l.temp_trend_c_decade, l.risk_score, l.risk_category, l.data_source])
    elif dataset == "glaciers":
        q = db.query(Glacier)
        if region and region != "All Regions":
            q = q.filter(Glacier.region == region)
        writer.writerow(["code", "name", "region", "basin", "area_km2", "elevation_m", "retreat_rate_m_yr", "mass_balance_mwe", "status", "data_source"])
        for g in q.all():
            writer.writerow([g.code, g.name, g.region, g.basin, g.area_km2, g.elevation_m, g.retreat_rate_m_yr, g.mass_balance_mwe, g.status, g.data_source])
    elif dataset == "settlements":
        q = db.query(Settlement)
        if region and region != "All Regions":
            q = q.filter(Settlement.region == region)
        writer.writerow(["name", "region", "population", "elevation_m", "dist_from_lake_km", "flood_arrival_min", "vulnerability_category", "vulnerability_index", "nearest_shelter", "data_source"])
        for s in q.all():
            writer.writerow([s.name, s.region, s.population, s.elevation_m, s.distance_from_lake_km, s.estimated_flood_arrival_min, s.vulnerability_category, s.vulnerability_index, s.nearest_shelter, s.data_source])
    else:
        q = db.query(Alert)
        if region and region != "All Regions":
            q = q.filter(Alert.region == region)
        writer.writerow(["id", "title", "severity", "category", "region", "acknowledged", "created_at", "note"])
        for a in q.all():
            writer.writerow([a.id, a.title, a.severity, a.category, a.region, a.acknowledged, a.created_at.isoformat() if a.created_at else "", "Simulated Demo Alert"])

    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f'attachment; filename="thadam_{dataset}_demo.csv"'},
    )
