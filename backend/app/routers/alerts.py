"""Emergency alerts and communication API (THADAM Connect — simulated)."""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Alert, MonitoringActivity
from ..schemas import AlertAckRequest, AlertCreateRequest

router = APIRouter(prefix="/api/alerts", tags=["Emergency Alerts"])


def _serialize_alert(a: Alert) -> dict:
    return {
        "id": a.id,
        "title": a.title,
        "severity": a.severity,
        "category": a.category,
        "region": a.region,
        "message": a.message,
        "channel": a.channel,
        "sender": a.sender,
        "acknowledged": a.acknowledged,
        "acknowledged_by": a.acknowledged_by,
        "created_at": a.created_at.isoformat() if a.created_at else None,
        "simulated": True,
    }


@router.get("")
def list_alerts(
    region: Optional[str] = Query(default=None),
    severity: Optional[str] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Alert)
    if region and region != "All Regions":
        q = q.filter(Alert.region == region)
    if severity and severity != "All":
        q = q.filter(Alert.severity == severity)
    items = q.order_by(Alert.created_at.desc()).all()
    return {
        "items": [_serialize_alert(a) for a in items],
        "count": len(items),
        "unacknowledged_count": sum(1 for a in items if not a.acknowledged),
        "notice": "All alerts and notifications are simulated for demonstration.",
    }


@router.post("", status_code=201)
def create_alert(payload: AlertCreateRequest, db: Session = Depends(get_db)):
    alert = Alert(
        title=payload.title.strip(),
        severity=payload.severity,
        category=payload.category.strip(),
        region=payload.region.strip(),
        message=payload.message.strip(),
        channel=payload.channel.strip(),
        sender="THADAM Connect (Demo)",
        acknowledged=False,
        created_at=datetime.utcnow(),
    )
    db.add(alert)
    db.add(
        MonitoringActivity(
            region=alert.region,
            activity_type="Alert",
            description=f"[{alert.severity}] Simulated alert created: {alert.title}",
            actor="THADAM Connect Demo",
        )
    )
    db.commit()
    db.refresh(alert)
    return _serialize_alert(alert)


@router.patch("/{alert_id}/acknowledge")
def acknowledge_alert(
    alert_id: int,
    payload: AlertAckRequest,
    db: Session = Depends(get_db),
):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    alert.acknowledged = True
    alert.acknowledged_by = payload.acknowledged_by.strip()
    db.commit()
    db.refresh(alert)
    return _serialize_alert(alert)


@router.delete("/{alert_id}", status_code=204)
def delete_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found.")
    db.delete(alert)
    db.commit()
    return None
