"""SQLAlchemy ORM models for THADAM."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(64), default="analyst", nullable=False)
    organization = Column(String(255), default="Team Elevate – CIT Chennai")
    password_hash = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Glacier(Base):
    __tablename__ = "glaciers"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(32), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    region = Column(String(128), index=True, nullable=False)
    basin = Column(String(128), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Integer, nullable=False)
    area_km2 = Column(Float, nullable=False)
    retreat_rate_m_yr = Column(Float, nullable=False)
    mass_balance_mwe = Column(Float, nullable=False)
    status = Column(String(64), default="Monitored")
    data_source = Column(String(128), default="Demonstration Dataset (Prototype)")
    last_observed_at = Column(DateTime, default=datetime.utcnow)
    boundary_geojson = Column(Text, nullable=False)  # GeoJSON Polygon string
    description = Column(Text, default="")

    observations = relationship("GlacierObservation", back_populates="glacier", cascade="all, delete-orphan")


class GlacierObservation(Base):
    __tablename__ = "glacier_observations"

    id = Column(Integer, primary_key=True, index=True)
    glacier_id = Column(Integer, ForeignKey("glaciers.id"), nullable=False, index=True)
    observed_date = Column(String(32), nullable=False, index=True)  # YYYY-MM-DD
    area_km2 = Column(Float, nullable=False)
    snow_line_m = Column(Integer, nullable=False)
    surface_temp_c = Column(Float, nullable=False)
    precipitation_mm = Column(Float, nullable=False)
    ice_velocity_m_yr = Column(Float, nullable=False)
    sensor = Column(String(128), default="Sentinel-2 (Demo Simulation)")
    cloud_cover_pct = Column(Float, default=12.0)
    data_quality = Column(String(32), default="High")
    notes = Column(Text, default="")

    glacier = relationship("Glacier", back_populates="observations")


class GlacialLake(Base):
    __tablename__ = "glacial_lakes"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(32), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    region = Column(String(128), index=True, nullable=False)
    basin = Column(String(128), nullable=False)
    lake_type = Column(String(64), default="Moraine-dammed")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Integer, nullable=False)
    area_ha = Column(Float, nullable=False)
    area_change_pct_5yr = Column(Float, nullable=False)
    estimated_volume_mcm = Column(Float, nullable=False)
    water_level_index = Column(Float, nullable=False)  # 0-100 demo indicator
    temp_trend_c_decade = Column(Float, nullable=False)
    glacier_change_index = Column(Float, nullable=False)  # 0-100 demo indicator
    drainage_slope_deg = Column(Float, nullable=False)
    dam_freeboard_m = Column(Float, nullable=False)
    downstream_exposure_score = Column(Float, nullable=False)  # 0-100
    risk_category = Column(String(32), default="Moderate", index=True)
    risk_score = Column(Float, default=50.0)
    data_source = Column(String(128), default="Demonstration Dataset (Prototype)")
    last_observed_at = Column(DateTime, default=datetime.utcnow)
    polygon_geojson = Column(Text, nullable=False)
    drainage_geojson = Column(Text, nullable=False)
    historical_series_json = Column(Text, nullable=False)  # JSON list of {year, area_ha, temp_c, water_level_idx}

    assessments = relationship("RiskAssessment", back_populates="lake", cascade="all, delete-orphan")


class RiskAssessment(Base):
    __tablename__ = "risk_assessments"

    id = Column(Integer, primary_key=True, index=True)
    lake_id = Column(Integer, ForeignKey("glacial_lakes.id"), nullable=False, index=True)
    lake_name = Column(String(255), nullable=False)
    region = Column(String(128), nullable=False)
    lake_area_ha = Column(Float, nullable=False)
    water_level_indicator = Column(Float, nullable=False)
    temperature_trend = Column(Float, nullable=False)
    glacier_change_indicator = Column(Float, nullable=False)
    terrain_drainage_factor = Column(Float, nullable=False)
    historical_event_count = Column(Integer, default=0)
    score = Column(Float, nullable=False)
    category = Column(String(32), nullable=False)
    confidence_label = Column(String(64), default="Prototype / Demo Rule-Based")
    explanation = Column(Text, nullable=False)
    contributing_factors_json = Column(Text, nullable=False)
    downstream_exposure_summary = Column(Text, nullable=False)
    recommended_actions_json = Column(Text, nullable=False)
    assessed_at = Column(DateTime, default=datetime.utcnow)

    lake = relationship("GlacialLake", back_populates="assessments")


class Settlement(Base):
    __tablename__ = "settlements"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    region = Column(String(128), index=True, nullable=False)
    basin = Column(String(128), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Integer, nullable=False)
    population = Column(Integer, nullable=False)
    distance_from_lake_km = Column(Float, nullable=False)
    estimated_flood_arrival_min = Column(Integer, nullable=False)
    vulnerability_category = Column(String(32), nullable=False)  # Low, Moderate, High, Very High
    vulnerability_index = Column(Float, nullable=False)
    nearest_shelter = Column(String(255), nullable=False)
    roads_exposed = Column(Integer, default=1)
    bridges_exposed = Column(Integer, default=1)
    schools_exposed = Column(Integer, default=1)
    hospitals_exposed = Column(Integer, default=0)
    data_source = Column(String(128), default="Demonstration Dataset (Prototype)")


class Infrastructure(Base):
    __tablename__ = "infrastructure"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    infra_type = Column(String(64), index=True, nullable=False)  # bridge, road, school, hospital, shelter, hydro
    region = Column(String(128), index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    elevation_m = Column(Integer, nullable=False)
    exposure_level = Column(String(32), nullable=False)
    capacity = Column(Integer, default=0)
    status = Column(String(64), default="Operational (Demo)")
    notes = Column(Text, default="")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    severity = Column(String(32), index=True, nullable=False)  # Info, Advisory, Warning, Critical
    category = Column(String(64), nullable=False)  # Lake Level, Thermal Anomaly, Evacuation Drill, Weather, Comms
    region = Column(String(128), index=True, nullable=False)
    message = Column(Text, nullable=False)
    channel = Column(String(128), default="Simulated SMS / Radio / Portal")
    sender = Column(String(128), default="THADAM Demo Operations")
    acknowledged = Column(Boolean, default=False)
    acknowledged_by = Column(String(128), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class RescueTeam(Base):
    __tablename__ = "rescue_teams"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    unit_type = Column(String(64), nullable=False)  # NDRF, SDRF, Medical, Drone Recon, Logistics
    region = Column(String(128), index=True, nullable=False)
    base_location = Column(String(255), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    personnel_count = Column(Integer, nullable=False)
    availability = Column(String(32), default="Available")  # Available, Deployed, Standby
    equipment_summary = Column(Text, default="")
    contact_channel = Column(String(128), default="Simulated VHF Ch-4")


class RescueTask(Base):
    __tablename__ = "rescue_tasks"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    region = Column(String(128), index=True, nullable=False)
    location_name = Column(String(255), nullable=False)
    priority = Column(String(32), default="High")  # Low, Medium, High, Critical
    status = Column(String(32), default="Pending", index=True)  # Pending, In Progress, Completed
    assigned_team_id = Column(Integer, ForeignKey("rescue_teams.id"), nullable=True)
    assigned_team_name = Column(String(255), default="Unassigned")
    resources_needed = Column(Text, default="")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class MonitoringActivity(Base):
    __tablename__ = "monitoring_activities"

    id = Column(Integer, primary_key=True, index=True)
    region = Column(String(128), index=True, nullable=False)
    activity_type = Column(String(64), nullable=False)
    description = Column(Text, nullable=False)
    actor = Column(String(128), default="THADAM Prototype System")
    created_at = Column(DateTime, default=datetime.utcnow)
