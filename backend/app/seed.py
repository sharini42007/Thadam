"""Seed realistic demonstration data for THADAM Himalayan monitoring regions.

All values are clearly labelled as prototype / demonstration data inspired by
publicly documented Himalayan basins (Sikkim, Uttarakhand, Himachal Pradesh, Ladakh).
"""

from __future__ import annotations

import json
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from .auth import hash_password
from .models import (
    Alert,
    GlacialLake,
    Glacier,
    GlacierObservation,
    Infrastructure,
    MonitoringActivity,
    RescueTask,
    RescueTeam,
    RiskAssessment,
    Settlement,
    User,
)
from .risk_engine import assess_glof_risk


def _poly(lat: float, lon: float, dlat: float, dlon: float) -> str:
    """Create a slightly irregular polygon around (lat, lon) as GeoJSON string."""
    coords = [
        [round(lon - dlon, 5), round(lat - dlat * 0.6, 5)],
        [round(lon - dlon * 0.4, 5), round(lat + dlat * 0.9, 5)],
        [round(lon + dlon * 0.7, 5), round(lat + dlat * 0.8, 5)],
        [round(lon + dlon, 5), round(lat - dlat * 0.2, 5)],
        [round(lon + dlon * 0.2, 5), round(lat - dlat, 5)],
        [round(lon - dlon, 5), round(lat - dlat * 0.6, 5)],
    ]
    return json.dumps({"type": "Polygon", "coordinates": [coords]})


def _line(points: list[tuple[float, float]]) -> str:
    return json.dumps(
        {
            "type": "LineString",
            "coordinates": [[round(lon, 5), round(lat, 5)] for lat, lon in points],
        }
    )


def seed_database(db: Session) -> None:
    if db.query(Glacier).count() > 0:
        return

    now = datetime.utcnow()

    # Demo user (documented in README for competition demo login)
    if db.query(User).count() == 0:
        db.add(
            User(
                email="demo@thadam.org",
                full_name="Team Elevate Analyst",
                role="coordinator",
                organization="Chennai Institute of Technology",
                password_hash=hash_password("ThadamDemo2026"),
            )
        )

    glaciers_data = [
        {
            "code": "GL-SK-01",
            "name": "South Lhonak Glacier",
            "region": "Sikkim",
            "basin": "Teesta Basin",
            "latitude": 27.915,
            "longitude": 88.181,
            "elevation_m": 5420,
            "area_km2": 8.4,
            "retreat_rate_m_yr": 24.5,
            "mass_balance_mwe": -0.82,
            "status": "Elevated Watch",
            "description": "High-altitude Sikkim glacier feeding proglacial South Lhonak Lake (demonstration record).",
        },
        {
            "code": "GL-SK-02",
            "name": "Zemu Glacier",
            "region": "Sikkim",
            "basin": "Teesta Basin",
            "latitude": 27.728,
            "longitude": 88.248,
            "elevation_m": 4980,
            "area_km2": 26.2,
            "retreat_rate_m_yr": 15.8,
            "mass_balance_mwe": -0.54,
            "status": "Monitored",
            "description": "Largest glacier in the Eastern Himalaya near Kangchenjunga (demonstration record).",
        },
        {
            "code": "GL-UK-01",
            "name": "Chorabari Glacier",
            "region": "Uttarakhand",
            "basin": "Alaknanda–Mandakini",
            "latitude": 30.768,
            "longitude": 79.055,
            "elevation_m": 4450,
            "area_km2": 5.6,
            "retreat_rate_m_yr": 18.2,
            "mass_balance_mwe": -0.71,
            "status": "Elevated Watch",
            "description": "Monitored valley glacier north of Kedarnath corridor (demonstration record).",
        },
        {
            "code": "GL-UK-02",
            "name": "Satopanth Glacier",
            "region": "Uttarakhand",
            "basin": "Alaknanda–Chamoli",
            "latitude": 30.742,
            "longitude": 79.354,
            "elevation_m": 4680,
            "area_km2": 21.3,
            "retreat_rate_m_yr": 14.4,
            "mass_balance_mwe": -0.49,
            "status": "Monitored",
            "description": "Debris-covered glacier forming the Alaknanda headwaters (demonstration record).",
        },
        {
            "code": "GL-HP-01",
            "name": "Gepang Gath Glacier",
            "region": "Himachal Pradesh",
            "basin": "Chenab–Sutlej",
            "latitude": 32.521,
            "longitude": 77.211,
            "elevation_m": 4720,
            "area_km2": 10.9,
            "retreat_rate_m_yr": 21.6,
            "mass_balance_mwe": -0.77,
            "status": "Elevated Watch",
            "description": "Rapidly thinning glacier in Lahaul-Spiti region (demonstration record).",
        },
        {
            "code": "GL-LD-01",
            "name": "Siachen–Nubra Fringe",
            "region": "Ladakh",
            "basin": "Shyok–Nubra",
            "latitude": 34.812,
            "longitude": 77.456,
            "elevation_m": 5150,
            "area_km2": 32.5,
            "retreat_rate_m_yr": 9.8,
            "mass_balance_mwe": -0.31,
            "status": "Stable Watch",
            "description": "High-altitude Karakoram-adjacent demonstration glacier site.",
        },
    ]

    glacier_objs = []
    for g in glaciers_data:
        obj = Glacier(
            **g,
            last_observed_at=now - timedelta(days=2),
            boundary_geojson=_poly(g["latitude"], g["longitude"], 0.028, 0.036),
        )
        db.add(obj)
        glacier_objs.append(obj)
    db.flush()

    # Create 6 seasonal observation records per glacier (2021-2026)
    for g in glacier_objs:
        base_area = g.area_km2 + 0.65
        for idx, year in enumerate([2021, 2022, 2023, 2024, 2025, 2026]):
            db.add(
                GlacierObservation(
                    glacier_id=g.id,
                    observed_date=f"{year}-09-15",
                    area_km2=round(base_area - idx * (g.retreat_rate_m_yr / 180.0), 2),
                    snow_line_m=int(g.elevation_m - 120 + idx * 24),
                    surface_temp_c=round(-2.8 + idx * 0.28 + (0.6 if g.region == "Sikkim" else 0.0), 1),
                    precipitation_mm=round(110 - idx * 4 + (85 if g.region == "Sikkim" else 15), 1),
                    ice_velocity_m_yr=round(28.0 + idx * 1.9 + g.retreat_rate_m_yr * 0.3, 1),
                    sensor="Sentinel-2 / Landsat-9 (Demo Simulation)",
                    cloud_cover_pct=round(8.0 + (idx % 3) * 6.5, 1),
                    data_quality="High" if idx >= 3 else "Moderate",
                    notes=f"Illustrative post-monsoon observation entry for {year}.",
                )
            )

    lakes_data = [
        {
            "code": "LK-SK-01",
            "name": "South Lhonak Lake",
            "region": "Sikkim",
            "basin": "Teesta Basin",
            "lake_type": "Moraine-dammed",
            "latitude": 27.911,
            "longitude": 88.198,
            "elevation_m": 5200,
            "area_ha": 162.4,
            "area_change_pct_5yr": 22.8,
            "estimated_volume_mcm": 58.2,
            "water_level_index": 84.0,
            "temp_trend_c_decade": 1.42,
            "glacier_change_index": 86.0,
            "drainage_slope_deg": 21.5,
            "dam_freeboard_m": 2.4,
            "downstream_exposure_score": 88.0,
            "drainage_pts": [(27.911, 88.198), (27.86, 88.31), (27.79, 88.45), (27.72, 88.55), (27.62, 88.56)],
            "series": [
                {"year": 2020, "area_ha": 132.2, "temp_c": -1.4, "water_level_idx": 66},
                {"year": 2021, "area_ha": 138.6, "temp_c": -1.2, "water_level_idx": 70},
                {"year": 2022, "area_ha": 144.9, "temp_c": -0.9, "water_level_idx": 74},
                {"year": 2023, "area_ha": 150.1, "temp_c": -0.7, "water_level_idx": 79},
                {"year": 2024, "area_ha": 155.4, "temp_c": -0.6, "water_level_idx": 80},
                {"year": 2025, "area_ha": 159.2, "temp_c": -0.4, "water_level_idx": 82},
                {"year": 2026, "area_ha": 162.4, "temp_c": -0.3, "water_level_idx": 84},
            ],
        },
        {
            "code": "LK-SK-02",
            "name": "Shako Cho Lake",
            "region": "Sikkim",
            "basin": "Teesta Basin",
            "lake_type": "Moraine-dammed",
            "latitude": 27.988,
            "longitude": 88.622,
            "elevation_m": 4950,
            "area_ha": 98.5,
            "area_change_pct_5yr": 15.1,
            "estimated_volume_mcm": 29.4,
            "water_level_index": 69.0,
            "temp_trend_c_decade": 1.15,
            "glacier_change_index": 68.0,
            "drainage_slope_deg": 18.2,
            "dam_freeboard_m": 4.1,
            "downstream_exposure_score": 74.0,
            "drainage_pts": [(27.988, 88.622), (27.90, 88.63), (27.80, 88.61), (27.68, 88.58)],
            "series": [
                {"year": 2020, "area_ha": 85.6, "temp_c": -1.9, "water_level_idx": 58},
                {"year": 2021, "area_ha": 87.9, "temp_c": -1.8, "water_level_idx": 60},
                {"year": 2022, "area_ha": 90.4, "temp_c": -1.6, "water_level_idx": 62},
                {"year": 2023, "area_ha": 92.8, "temp_c": -1.4, "water_level_idx": 64},
                {"year": 2024, "area_ha": 94.7, "temp_c": -1.2, "water_level_idx": 66},
                {"year": 2025, "area_ha": 96.8, "temp_c": -1.1, "water_level_idx": 68},
                {"year": 2026, "area_ha": 98.5, "temp_c": -1.0, "water_level_idx": 69},
            ],
        },
        {
            "code": "LK-UK-01",
            "name": "Vasudhara Tal",
            "region": "Uttarakhand",
            "basin": "Alaknanda–Chamoli",
            "lake_type": "Moraine-dammed",
            "latitude": 30.892,
            "longitude": 79.772,
            "elevation_m": 4695,
            "area_ha": 74.2,
            "area_change_pct_5yr": 13.4,
            "estimated_volume_mcm": 19.6,
            "water_level_index": 64.0,
            "temp_trend_c_decade": 1.08,
            "glacier_change_index": 62.0,
            "drainage_slope_deg": 19.8,
            "dam_freeboard_m": 4.9,
            "downstream_exposure_score": 68.0,
            "drainage_pts": [(30.892, 79.772), (30.81, 79.68), (30.72, 79.58), (30.56, 79.56)],
            "series": [
                {"year": 2020, "area_ha": 65.4, "temp_c": -0.8, "water_level_idx": 53},
                {"year": 2021, "area_ha": 66.8, "temp_c": -0.7, "water_level_idx": 55},
                {"year": 2022, "area_ha": 68.9, "temp_c": -0.5, "water_level_idx": 57},
                {"year": 2023, "area_ha": 70.1, "temp_c": -0.4, "water_level_idx": 59},
                {"year": 2024, "area_ha": 71.8, "temp_c": -0.3, "water_level_idx": 61},
                {"year": 2025, "area_ha": 73.1, "temp_c": -0.1, "water_level_idx": 63},
                {"year": 2026, "area_ha": 74.2, "temp_c": 0.0, "water_level_idx": 64},
            ],
        },
        {
            "code": "LK-UK-02",
            "name": "Chorabari Basin Pond",
            "region": "Uttarakhand",
            "basin": "Alaknanda–Mandakini",
            "lake_type": "Proglacial",
            "latitude": 30.753,
            "longitude": 79.063,
            "elevation_m": 3960,
            "area_ha": 28.6,
            "area_change_pct_5yr": 8.4,
            "estimated_volume_mcm": 4.8,
            "water_level_index": 46.0,
            "temp_trend_c_decade": 0.85,
            "glacier_change_index": 52.0,
            "drainage_slope_deg": 14.5,
            "dam_freeboard_m": 7.2,
            "downstream_exposure_score": 61.0,
            "drainage_pts": [(30.753, 79.063), (30.735, 79.067), (30.69, 79.058), (30.62, 79.04)],
            "series": [
                {"year": 2020, "area_ha": 26.4, "temp_c": 1.1, "water_level_idx": 40},
                {"year": 2021, "area_ha": 26.8, "temp_c": 1.2, "water_level_idx": 41},
                {"year": 2022, "area_ha": 27.1, "temp_c": 1.2, "water_level_idx": 42},
                {"year": 2023, "area_ha": 27.5, "temp_c": 1.3, "water_level_idx": 43},
                {"year": 2024, "area_ha": 27.9, "temp_c": 1.4, "water_level_idx": 44},
                {"year": 2025, "area_ha": 28.2, "temp_c": 1.5, "water_level_idx": 45},
                {"year": 2026, "area_ha": 28.6, "temp_c": 1.6, "water_level_idx": 46},
            ],
        },
        {
            "code": "LK-HP-01",
            "name": "Gepang Gath Lake",
            "region": "Himachal Pradesh",
            "basin": "Chenab–Sutlej",
            "lake_type": "Moraine-dammed",
            "latitude": 32.529,
            "longitude": 77.218,
            "elevation_m": 4068,
            "area_ha": 106.8,
            "area_change_pct_5yr": 19.3,
            "estimated_volume_mcm": 33.1,
            "water_level_index": 76.0,
            "temp_trend_c_decade": 1.28,
            "glacier_change_index": 78.0,
            "drainage_slope_deg": 20.4,
            "dam_freeboard_m": 3.1,
            "downstream_exposure_score": 76.0,
            "drainage_pts": [(32.529, 77.218), (32.55, 77.14), (32.57, 77.05), (32.56, 76.96)],
            "series": [
                {"year": 2020, "area_ha": 89.5, "temp_c": 0.2, "water_level_idx": 62},
                {"year": 2021, "area_ha": 92.4, "temp_c": 0.3, "water_level_idx": 64},
                {"year": 2022, "area_ha": 95.3, "temp_c": 0.5, "water_level_idx": 67},
                {"year": 2023, "area_ha": 98.7, "temp_c": 0.6, "water_level_idx": 70},
                {"year": 2024, "area_ha": 101.6, "temp_c": 0.8, "water_level_idx": 72},
                {"year": 2025, "area_ha": 104.2, "temp_c": 0.9, "water_level_idx": 74},
                {"year": 2026, "area_ha": 106.8, "temp_c": 1.0, "water_level_idx": 76},
            ],
        },
        {
            "code": "LK-LD-01",
            "name": "Nubra Moraine Tarn",
            "region": "Ladakh",
            "basin": "Shyok–Nubra",
            "lake_type": "Bedrock / Moraine",
            "latitude": 34.791,
            "longitude": 77.482,
            "elevation_m": 4810,
            "area_ha": 42.1,
            "area_change_pct_5yr": 5.2,
            "estimated_volume_mcm": 8.4,
            "water_level_index": 34.0,
            "temp_trend_c_decade": 0.58,
            "glacier_change_index": 31.0,
            "drainage_slope_deg": 10.6,
            "dam_freeboard_m": 9.8,
            "downstream_exposure_score": 28.0,
            "drainage_pts": [(34.791, 77.482), (34.72, 77.52), (34.63, 77.56), (34.56, 77.59)],
            "series": [
                {"year": 2020, "area_ha": 40.0, "temp_c": -3.1, "water_level_idx": 30},
                {"year": 2021, "area_ha": 40.4, "temp_c": -3.0, "water_level_idx": 31},
                {"year": 2022, "area_ha": 40.8, "temp_c": -2.9, "water_level_idx": 31},
                {"year": 2023, "area_ha": 41.1, "temp_c": -2.8, "water_level_idx": 32},
                {"year": 2024, "area_ha": 41.5, "temp_c": -2.7, "water_level_idx": 33},
                {"year": 2025, "area_ha": 41.8, "temp_c": -2.6, "water_level_idx": 33},
                {"year": 2026, "area_ha": 42.1, "temp_c": -2.5, "water_level_idx": 34},
            ],
        },
    ]

    lake_objs = []
    for l in lakes_data:
        hist_events = 2 if l["code"] == "LK-SK-01" else (1 if l["code"] in ("LK-UK-01", "LK-HP-01") else 0)
        res = assess_glof_risk(
            lake_name=l["name"],
            region=l["region"],
            lake_area_ha=l["area_ha"],
            water_level_indicator=l["water_level_index"],
            temperature_trend=l["temp_trend_c_decade"],
            glacier_change_indicator=l["glacier_change_index"],
            terrain_drainage_factor=min(100.0, l["drainage_slope_deg"] * 3.8 + max(0, (10 - l["dam_freeboard_m"]) * 3)),
            historical_event_count=hist_events,
        )
        obj = GlacialLake(
            code=l["code"],
            name=l["name"],
            region=l["region"],
            basin=l["basin"],
            lake_type=l["lake_type"],
            latitude=l["latitude"],
            longitude=l["longitude"],
            elevation_m=l["elevation_m"],
            area_ha=l["area_ha"],
            area_change_pct_5yr=l["area_change_pct_5yr"],
            estimated_volume_mcm=l["estimated_volume_mcm"],
            water_level_index=l["water_level_index"],
            temp_trend_c_decade=l["temp_trend_c_decade"],
            glacier_change_index=l["glacier_change_index"],
            drainage_slope_deg=l["drainage_slope_deg"],
            dam_freeboard_m=l["dam_freeboard_m"],
            downstream_exposure_score=l["downstream_exposure_score"],
            risk_category=res["category"],
            risk_score=res["score"],
            last_observed_at=now - timedelta(hours=14),
            polygon_geojson=_poly(l["latitude"], l["longitude"], 0.011, 0.015),
            drainage_geojson=_line(l["drainage_pts"]),
            historical_series_json=json.dumps(l["series"]),
        )
        db.add(obj)
        lake_objs.append((obj, res, hist_events))
    db.flush()

    for obj, res, hist_events in lake_objs:
        db.add(
            RiskAssessment(
                lake_id=obj.id,
                lake_name=obj.name,
                region=obj.region,
                lake_area_ha=obj.area_ha,
                water_level_indicator=obj.water_level_index,
                temperature_trend=obj.temp_trend_c_decade,
                glacier_change_indicator=obj.glacier_change_index,
                terrain_drainage_factor=round(obj.drainage_slope_deg * 3.8, 1),
                historical_event_count=hist_events,
                score=res["score"],
                category=res["category"],
                confidence_label=res["confidence_label"],
                explanation=res["explanation"],
                contributing_factors_json=json.dumps(res["contributing_factors"]),
                downstream_exposure_summary=res["downstream_exposure_summary"],
                recommended_actions_json=json.dumps(res["recommended_actions"]),
                assessed_at=now - timedelta(hours=6),
            )
        )

    settlements_data = [
        {"name": "Chungthang", "region": "Sikkim", "basin": "Teesta Basin", "latitude": 27.604, "longitude": 88.645, "elevation_m": 1620, "population": 4850, "distance_from_lake_km": 58.2, "estimated_flood_arrival_min": 62, "vulnerability_category": "Very High", "vulnerability_index": 89.0, "nearest_shelter": "Chungthang Ridge Community Hall", "roads_exposed": 3, "bridges_exposed": 2, "schools_exposed": 2, "hospitals_exposed": 1},
        {"name": "Mangan Valley Sector", "region": "Sikkim", "basin": "Teesta Basin", "latitude": 27.510, "longitude": 88.532, "elevation_m": 1200, "population": 6200, "distance_from_lake_km": 74.0, "estimated_flood_arrival_min": 84, "vulnerability_category": "High", "vulnerability_index": 72.0, "nearest_shelter": "Mangan Upper School Ground", "roads_exposed": 2, "bridges_exposed": 2, "schools_exposed": 3, "hospitals_exposed": 1},
        {"name": "Lachen", "region": "Sikkim", "basin": "Teesta Basin", "latitude": 27.716, "longitude": 88.556, "elevation_m": 2750, "population": 2150, "distance_from_lake_km": 41.8, "estimated_flood_arrival_min": 44, "vulnerability_category": "Very High", "vulnerability_index": 85.0, "nearest_shelter": "Lachen High Terrace Safe Zone", "roads_exposed": 2, "bridges_exposed": 1, "schools_exposed": 1, "hospitals_exposed": 1},
        {"name": "Joshimath Corridor", "region": "Uttarakhand", "basin": "Alaknanda–Chamoli", "latitude": 30.555, "longitude": 79.566, "elevation_m": 1875, "population": 16700, "distance_from_lake_km": 43.5, "estimated_flood_arrival_min": 58, "vulnerability_category": "High", "vulnerability_index": 76.0, "nearest_shelter": "Joshimath Parade Terrace", "roads_exposed": 3, "bridges_exposed": 2, "schools_exposed": 4, "hospitals_exposed": 2},
        {"name": "Gaurikund", "region": "Uttarakhand", "basin": "Alaknanda–Mandakini", "latitude": 30.652, "longitude": 79.026, "elevation_m": 1982, "population": 1420, "distance_from_lake_km": 14.2, "estimated_flood_arrival_min": 28, "vulnerability_category": "Moderate", "vulnerability_index": 56.0, "nearest_shelter": "Sonprayag Upper Camp", "roads_exposed": 2, "bridges_exposed": 1, "schools_exposed": 1, "hospitals_exposed": 1},
        {"name": "Sissu", "region": "Himachal Pradesh", "basin": "Chenab–Sutlej", "latitude": 32.481, "longitude": 77.122, "elevation_m": 3120, "population": 1840, "distance_from_lake_km": 11.4, "estimated_flood_arrival_min": 24, "vulnerability_category": "High", "vulnerability_index": 74.0, "nearest_shelter": "Sissu Helipad High Terrace", "roads_exposed": 2, "bridges_exposed": 1, "schools_exposed": 1, "hospitals_exposed": 0},
        {"name": "Keylong", "region": "Himachal Pradesh", "basin": "Chenab–Sutlej", "latitude": 32.571, "longitude": 77.032, "elevation_m": 3080, "population": 4120, "distance_from_lake_km": 22.8, "estimated_flood_arrival_min": 42, "vulnerability_category": "Moderate", "vulnerability_index": 54.0, "nearest_shelter": "Keylong District Complex", "roads_exposed": 2, "bridges_exposed": 1, "schools_exposed": 2, "hospitals_exposed": 1},
        {"name": "Diskit Valley", "region": "Ladakh", "basin": "Shyok–Nubra", "latitude": 34.544, "longitude": 77.562, "elevation_m": 3140, "population": 2950, "distance_from_lake_km": 32.5, "estimated_flood_arrival_min": 75, "vulnerability_category": "Low", "vulnerability_index": 29.0, "nearest_shelter": "Diskit Monastery Hilltop", "roads_exposed": 1, "bridges_exposed": 1, "schools_exposed": 1, "hospitals_exposed": 1},
    ]
    for s in settlements_data:
        db.add(Settlement(**s))

    infra_data = [
        {"name": "Teesta Suspension Bridge (Demo)", "infra_type": "bridge", "region": "Sikkim", "latitude": 27.612, "longitude": 88.641, "elevation_m": 1590, "exposure_level": "Very High", "capacity": 0, "notes": "Primary valley crossing near Chungthang."},
        {"name": "Chungthang Ridge Shelter", "infra_type": "shelter", "region": "Sikkim", "latitude": 27.615, "longitude": 88.658, "elevation_m": 1785, "exposure_level": "Low", "capacity": 1200, "notes": "Elevated assembly point (demo)."},
        {"name": "Lachen Primary Health Centre", "infra_type": "hospital", "region": "Sikkim", "latitude": 27.721, "longitude": 88.559, "elevation_m": 2790, "exposure_level": "High", "capacity": 45, "notes": "Emergency medical triage facility."},
        {"name": "North Sikkim High School", "infra_type": "school", "region": "Sikkim", "latitude": 27.516, "longitude": 88.539, "elevation_m": 1295, "exposure_level": "Moderate", "capacity": 650, "notes": "Secondary evacuation muster site."},
        {"name": "NH-10 Corridor Segment", "infra_type": "road", "region": "Sikkim", "latitude": 27.560, "longitude": 88.590, "elevation_m": 1410, "exposure_level": "High", "capacity": 0, "notes": "Key mountain supply arterial road."},
        {"name": "Vishnuprayag Hydro Intake (Demo)", "infra_type": "hydro", "region": "Uttarakhand", "latitude": 30.562, "longitude": 79.575, "elevation_m": 1720, "exposure_level": "High", "capacity": 0, "notes": "Downstream run-of-river intake."},
        {"name": "Joshimath Parade Terrace", "infra_type": "shelter", "region": "Uttarakhand", "latitude": 30.558, "longitude": 79.570, "elevation_m": 1960, "exposure_level": "Low", "capacity": 2400, "notes": "Primary upper-elevation shelter."},
        {"name": "Chamoli District Hospital", "infra_type": "hospital", "region": "Uttarakhand", "latitude": 30.408, "longitude": 79.321, "elevation_m": 1260, "exposure_level": "Moderate", "capacity": 180, "notes": "Regional referral hospital."},
        {"name": "Sissu Helipad Safe Zone", "infra_type": "shelter", "region": "Himachal Pradesh", "latitude": 32.486, "longitude": 77.129, "elevation_m": 3210, "exposure_level": "Low", "capacity": 800, "notes": "Air-lift and assembly zone (demo)."},
        {"name": "Chandra Valley Steel Bridge", "infra_type": "bridge", "region": "Himachal Pradesh", "latitude": 32.488, "longitude": 77.115, "elevation_m": 3090, "exposure_level": "High", "capacity": 0, "notes": "Critical connector south of Keylong."},
        {"name": "Diskit Community Clinic", "infra_type": "hospital", "region": "Ladakh", "latitude": 34.547, "longitude": 77.566, "elevation_m": 3180, "exposure_level": "Low", "capacity": 40, "notes": "Routine & emergency medical outpost."},
    ]
    for inf in infra_data:
        db.add(Infrastructure(**inf))

    alerts_data = [
        {"title": "Elevated Lake Expansion Watch – South Lhonak (Demo)", "severity": "Critical", "category": "Lake Level", "region": "Sikkim", "message": "Demonstration trigger: Synthetic water-level index reached 84/100 following warm seasonal trend. Review mock downstream evacuation plan for Lachen and Chungthang.", "acknowledged": False, "hours_ago": 2},
        {"title": "Thermal Anomaly Advisory – Lahaul-Spiti (Demo)", "severity": "Warning", "category": "Thermal Anomaly", "region": "Himachal Pradesh", "message": "Simulated +1.28 °C/decade temperature trend driving elevated meltwater inflow into Gepang Gath Lake prototype record.", "acknowledged": False, "hours_ago": 9},
        {"title": "Drainage Inspection Drill Scheduled", "severity": "Advisory", "category": "Evacuation Drill", "region": "Uttarakhand", "message": "Mock readiness drill queued for Joshimath Corridor emergency muster points. All communications simulated.", "acknowledged": True, "hours_ago": 26},
        {"title": "Quarterly Baseline Observation Logged", "severity": "Info", "category": "Observation", "region": "Ladakh", "message": "Nubra Moraine Tarn remains in Low prototype risk category with stable freeboard estimate (9.8 m demo).", "acknowledged": True, "hours_ago": 52},
    ]
    for a in alerts_data:
        hrs = a.pop("hours_ago")
        db.add(
            Alert(
                **a,
                acknowledged_by="Duty Officer (Demo)" if a["acknowledged"] else None,
                created_at=now - timedelta(hours=hrs),
            )
        )

    teams_data = [
        {"name": "Alpha Mountain Response", "unit_type": "NDRF", "region": "Sikkim", "base_location": "Mangan Staging Base", "latitude": 27.512, "longitude": 88.535, "personnel_count": 28, "availability": "Deployed", "equipment_summary": "Inflatable rafts, satellite phones, rope-rescue kits (demo)"},
        {"name": "Teesta Medical Triage", "unit_type": "Medical", "region": "Sikkim", "base_location": "Gangtok Forward Unit", "latitude": 27.338, "longitude": 88.606, "personnel_count": 14, "availability": "Available", "equipment_summary": "Trauma packs, portable oxygen, field tent (demo)"},
        {"name": "Garhwal Drone Recon", "unit_type": "Drone Recon", "region": "Uttarakhand", "base_location": "Joshimath Hub", "latitude": 30.556, "longitude": 79.568, "personnel_count": 8, "availability": "Available", "equipment_summary": "Mapping UAVs, thermal payloads, LiDAR kits (demo)"},
        {"name": "Spiti Rapid Evacuation", "unit_type": "SDRF", "region": "Himachal Pradesh", "base_location": "Keylong Station", "latitude": 32.572, "longitude": 77.033, "personnel_count": 22, "availability": "Standby", "equipment_summary": "All-terrain vehicles, VHF repeaters, rescue gear (demo)"},
        {"name": "Nubra Logistics Unit", "unit_type": "Logistics", "region": "Ladakh", "base_location": "Diskit Depot", "latitude": 34.545, "longitude": 77.560, "personnel_count": 12, "availability": "Available", "equipment_summary": "Solar power kits, emergency rations, blankets (demo)"},
    ]
    team_objs = []
    for t in teams_data:
        obj = RescueTeam(**t)
        db.add(obj)
        team_objs.append(obj)
    db.flush()

    tasks_data = [
        {"title": "Verify Chungthang Ridge Shelter Capacity", "region": "Sikkim", "location_name": "Chungthang Ridge Community Hall", "priority": "Critical", "status": "In Progress", "assigned_team_id": team_objs[0].id, "assigned_team_name": team_objs[0].name, "resources_needed": "2 VHF radios, water drums, lighting kits", "notes": "Simulated pre-monsoon readiness check."},
        {"title": "Stage Aerial Recon Flight Path", "region": "Uttarakhand", "location_name": "Vasudhara Tal Corridor", "priority": "High", "status": "Pending", "assigned_team_id": team_objs[2].id, "assigned_team_name": team_objs[2].name, "resources_needed": "2 mapping UAVs, spare LiPo packs", "notes": "Mock boundary verification flight plan."},
        {"title": "Inspect Chandra Valley Bridge Signage", "region": "Himachal Pradesh", "location_name": "Chandra Valley Steel Bridge", "priority": "Medium", "status": "Pending", "assigned_team_id": team_objs[3].id, "assigned_team_name": team_objs[3].name, "resources_needed": "Reflective markers, PA system", "notes": "Demonstrate evacuation route signage update."},
        {"title": "Test Emergency Comms Relay", "region": "Sikkim", "location_name": "Lachen High Terrace Safe Zone", "priority": "High", "status": "Completed", "assigned_team_id": team_objs[1].id, "assigned_team_name": team_objs[1].name, "resources_needed": "Satellite terminal, solar battery", "notes": "Demo connectivity check marked complete."},
    ]
    for task in tasks_data:
        db.add(RescueTask(**task))

    activities = [
        ("Sikkim", "Risk Assessment", "Prototype rule-based score updated for South Lhonak Lake (Very High demo tier).", 2),
        ("Sikkim", "Alert", "Critical demonstration alert issued for South Lhonak watch corridor.", 2),
        ("Himachal Pradesh", "Observation", "Simulated area trend logged for Gepang Gath Lake (+19.3% / 5yr demo).", 8),
        ("Uttarakhand", "Evacuation Drill", "Mock route simulation verified between Joshimath lower road and Parade Terrace.", 19),
        ("Ladakh", "Baseline Check", "Nubra Moraine Tarn quarterly archive entry completed.", 48),
    ]
    for region, atype, desc, hrs in activities:
        db.add(
            MonitoringActivity(
                region=region,
                activity_type=atype,
                description=desc,
                created_at=now - timedelta(hours=hrs),
            )
        )

    db.commit()
