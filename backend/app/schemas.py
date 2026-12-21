"""Pydantic schemas for request/response validation."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    app: str
    version: str
    environment: str
    database_dialect: str
    postgis_enabled: bool
    is_sqlite_fallback: bool
    data_mode: str = "prototype-demonstration"
    timestamp: str


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    password: str = Field(..., min_length=4, max_length=128)


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=255)
    full_name: str = Field(..., min_length=2, max_length=255)
    password: str = Field(..., min_length=6, max_length=128)
    organization: str = Field(default="Team Elevate – CIT Chennai", max_length=255)


class RiskAssessmentRequest(BaseModel):
    lake_id: int
    lake_area_ha: float = Field(..., gt=0, le=5000)
    water_level_indicator: float = Field(..., ge=0, le=100)
    temperature_trend: float = Field(..., ge=-2.0, le=5.0)
    glacier_change_indicator: float = Field(..., ge=0, le=100)
    terrain_drainage_factor: float = Field(..., ge=0, le=100)
    historical_event_count: int = Field(default=0, ge=0, le=20)
    # Optional custom weights (transparent configurable rule-based model)
    weights: Optional[Dict[str, float]] = None


class RoutePlanRequest(BaseModel):
    region: str
    start_name: str
    end_name: str
    avoid_hazards: bool = True


class AlertCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    severity: str = Field(..., pattern="^(Info|Advisory|Warning|Critical)$")
    category: str = Field(..., min_length=2, max_length=64)
    region: str = Field(..., min_length=2, max_length=128)
    message: str = Field(..., min_length=5, max_length=2000)
    channel: str = Field(default="Simulated SMS / Radio / Portal", max_length=128)


class AlertAckRequest(BaseModel):
    acknowledged_by: str = Field(default="Team Elevate Duty Officer", min_length=2, max_length=128)


class RescueTaskCreateRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=255)
    region: str = Field(..., min_length=2, max_length=128)
    location_name: str = Field(..., min_length=2, max_length=255)
    priority: str = Field(default="High", pattern="^(Low|Medium|High|Critical)$")
    assigned_team_id: Optional[int] = None
    resources_needed: str = Field(default="", max_length=500)
    notes: str = Field(default="", max_length=1000)


class RescueTaskUpdateRequest(BaseModel):
    status: Optional[str] = Field(default=None, pattern="^(Pending|In Progress|Completed)$")
    priority: Optional[str] = Field(default=None, pattern="^(Low|Medium|High|Critical)$")
    assigned_team_id: Optional[int] = None
    notes: Optional[str] = Field(default=None, max_length=1000)


class RescueTeamUpdateRequest(BaseModel):
    availability: str = Field(..., pattern="^(Available|Deployed|Standby)$")


class GenericDictResponse(BaseModel):
    data: Any
    meta: Dict[str, Any] = {}
