"""Rescue and response coordination API (THADAM Rescue — demonstration only)."""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import MonitoringActivity, RescueTask, RescueTeam
from ..schemas import (
    RescueTaskCreateRequest,
    RescueTaskUpdateRequest,
    RescueTeamUpdateRequest,
)

router = APIRouter(prefix="/api/rescue", tags=["Rescue Coordination"])


@router.get("/teams")
def list_teams(
    region: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(RescueTeam)
    if region and region != "All Regions":
        q = q.filter(RescueTeam.region == region)
    teams = q.order_by(RescueTeam.name.asc()).all()
    return {
        "items": [
            {
                "id": t.id,
                "name": t.name,
                "unit_type": t.unit_type,
                "region": t.region,
                "base_location": t.base_location,
                "latitude": t.latitude,
                "longitude": t.longitude,
                "personnel_count": t.personnel_count,
                "availability": t.availability,
                "equipment_summary": t.equipment_summary,
                "contact_channel": t.contact_channel,
            }
            for t in teams
        ],
        "count": len(teams),
    }


@router.patch("/teams/{team_id}")
def update_team_status(
    team_id: int,
    payload: RescueTeamUpdateRequest,
    db: Session = Depends(get_db),
):
    team = db.query(RescueTeam).filter(RescueTeam.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Rescue team not found.")
    team.availability = payload.availability
    db.commit()
    db.refresh(team)
    return {"id": team.id, "name": team.name, "availability": team.availability}


@router.get("/tasks")
def list_tasks(
    region: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(RescueTask)
    if region and region != "All Regions":
        q = q.filter(RescueTask.region == region)
    if status and status != "All":
        q = q.filter(RescueTask.status == status)
    tasks = q.order_by(RescueTask.updated_at.desc()).all()
    return {
        "items": [
            {
                "id": t.id,
                "title": t.title,
                "region": t.region,
                "location_name": t.location_name,
                "priority": t.priority,
                "status": t.status,
                "assigned_team_id": t.assigned_team_id,
                "assigned_team_name": t.assigned_team_name,
                "resources_needed": t.resources_needed,
                "notes": t.notes,
                "created_at": t.created_at.isoformat() if t.created_at else None,
                "updated_at": t.updated_at.isoformat() if t.updated_at else None,
            }
            for t in tasks
        ],
        "count": len(tasks),
        "notice": "Simulated coordination tasks only; not connected to live dispatch.",
    }


@router.post("/tasks", status_code=201)
def create_task(payload: RescueTaskCreateRequest, db: Session = Depends(get_db)):
    team_name = "Unassigned"
    if payload.assigned_team_id:
        team = db.query(RescueTeam).filter(RescueTeam.id == payload.assigned_team_id).first()
        if team:
            team_name = team.name

    task = RescueTask(
        title=payload.title.strip(),
        region=payload.region.strip(),
        location_name=payload.location_name.strip(),
        priority=payload.priority,
        status="Pending",
        assigned_team_id=payload.assigned_team_id,
        assigned_team_name=team_name,
        resources_needed=payload.resources_needed.strip(),
        notes=payload.notes.strip(),
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(task)
    db.add(
        MonitoringActivity(
            region=task.region,
            activity_type="Rescue Task",
            description=f"Created demo task '{task.title}' assigned to {team_name}.",
            actor="THADAM Rescue Demo",
        )
    )
    db.commit()
    db.refresh(task)
    return {
        "id": task.id,
        "title": task.title,
        "region": task.region,
        "location_name": task.location_name,
        "priority": task.priority,
        "status": task.status,
        "assigned_team_id": task.assigned_team_id,
        "assigned_team_name": task.assigned_team_name,
        "resources_needed": task.resources_needed,
        "notes": task.notes,
        "created_at": task.created_at.isoformat(),
        "updated_at": task.updated_at.isoformat(),
    }


@router.patch("/tasks/{task_id}")
def update_task(
    task_id: int,
    payload: RescueTaskUpdateRequest,
    db: Session = Depends(get_db),
):
    task = db.query(RescueTask).filter(RescueTask.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Rescue task not found.")

    if payload.status is not None:
        task.status = payload.status
    if payload.priority is not None:
        task.priority = payload.priority
    if payload.notes is not None:
        task.notes = payload.notes.strip()
    if payload.assigned_team_id is not None:
        team = db.query(RescueTeam).filter(RescueTeam.id == payload.assigned_team_id).first()
        task.assigned_team_id = payload.assigned_team_id if team else None
        task.assigned_team_name = team.name if team else "Unassigned"

    task.updated_at = datetime.utcnow()
    db.add(
        MonitoringActivity(
            region=task.region,
            activity_type="Rescue Update",
            description=f"Task '{task.title}' updated to status {task.status}.",
            actor="THADAM Rescue Demo",
        )
    )
    db.commit()
    db.refresh(task)
    return {
        "id": task.id,
        "title": task.title,
        "region": task.region,
        "location_name": task.location_name,
        "priority": task.priority,
        "status": task.status,
        "assigned_team_id": task.assigned_team_id,
        "assigned_team_name": task.assigned_team_name,
        "resources_needed": task.resources_needed,
        "notes": task.notes,
        "updated_at": task.updated_at.isoformat(),
    }
