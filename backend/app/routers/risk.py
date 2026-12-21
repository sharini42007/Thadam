"""GLOF risk assessment API (THADAM Predict — transparent rule-based demo model)."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import GlacialLake, MonitoringActivity, RiskAssessment, Settlement
from ..risk_engine import DEFAULT_WEIGHTS, assess_glof_risk
from ..schemas import RiskAssessmentRequest

router = APIRouter(prefix="/api/risk", tags=["Risk Assessment"])


@router.get("/weights")
def get_default_weights():
    return {
        "weights": DEFAULT_WEIGHTS,
        "model_type": "Transparent Weighted Rule-Based Prototype",
        "disclaimer": (
            "Educational demonstration model only. Not scientifically validated "
            "for operational GLOF forecasting."
        ),
    }


@router.get("/assessments")
def list_assessments(
    region: Optional[str] = Query(default=None),
    lake_id: Optional[int] = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(RiskAssessment)
    if region and region != "All Regions":
        q = q.filter(RiskAssessment.region == region)
    if lake_id:
        q = q.filter(RiskAssessment.lake_id == lake_id)
    rows = q.order_by(RiskAssessment.assessed_at.desc()).all()
    return {
        "items": [
            {
                "id": r.id,
                "lake_id": r.lake_id,
                "lake_name": r.lake_name,
                "region": r.region,
                "lake_area_ha": r.lake_area_ha,
                "water_level_indicator": r.water_level_indicator,
                "temperature_trend": r.temperature_trend,
                "glacier_change_indicator": r.glacier_change_indicator,
                "terrain_drainage_factor": r.terrain_drainage_factor,
                "historical_event_count": r.historical_event_count,
                "score": r.score,
                "category": r.category,
                "confidence_label": r.confidence_label,
                "explanation": r.explanation,
                "contributing_factors": json.loads(r.contributing_factors_json),
                "downstream_exposure_summary": r.downstream_exposure_summary,
                "recommended_actions": json.loads(r.recommended_actions_json),
                "assessed_at": r.assessed_at.isoformat() if r.assessed_at else None,
            }
            for r in rows
        ],
        "count": len(rows),
    }


@router.post("/assess", status_code=201)
def run_risk_assessment(payload: RiskAssessmentRequest, db: Session = Depends(get_db)):
    lake = db.query(GlacialLake).filter(GlacialLake.id == payload.lake_id).first()
    if not lake:
        raise HTTPException(status_code=404, detail="Selected glacial lake not found.")

    downstream_pop = sum(
        s.population for s in db.query(Settlement).filter(Settlement.region == lake.region).all()
    )

    result = assess_glof_risk(
        lake_name=lake.name,
        region=lake.region,
        lake_area_ha=payload.lake_area_ha,
        water_level_indicator=payload.water_level_indicator,
        temperature_trend=payload.temperature_trend,
        glacier_change_indicator=payload.glacier_change_indicator,
        terrain_drainage_factor=payload.terrain_drainage_factor,
        historical_event_count=payload.historical_event_count,
        downstream_population=downstream_pop,
        custom_weights=payload.weights,
    )

    record = RiskAssessment(
        lake_id=lake.id,
        lake_name=lake.name,
        region=lake.region,
        lake_area_ha=payload.lake_area_ha,
        water_level_indicator=payload.water_level_indicator,
        temperature_trend=payload.temperature_trend,
        glacier_change_indicator=payload.glacier_change_indicator,
        terrain_drainage_factor=payload.terrain_drainage_factor,
        historical_event_count=payload.historical_event_count,
        score=result["score"],
        category=result["category"],
        confidence_label=result["confidence_label"],
        explanation=result["explanation"],
        contributing_factors_json=json.dumps(result["contributing_factors"]),
        downstream_exposure_summary=result["downstream_exposure_summary"],
        recommended_actions_json=json.dumps(result["recommended_actions"]),
        assessed_at=datetime.utcnow(),
    )
    db.add(record)
    db.add(
        MonitoringActivity(
            region=lake.region,
            activity_type="Risk Assessment",
            description=f"Prototype assessment run for {lake.name}: {result['score']}/100 ({result['category']}).",
            actor="THADAM Predict Demo",
        )
    )
    db.commit()
    db.refresh(record)

    return {
        "id": record.id,
        "lake_id": lake.id,
        "lake_name": lake.name,
        "region": lake.region,
        "assessed_at": record.assessed_at.isoformat(),
        **result,
    }
