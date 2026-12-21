"""Transparent, configurable rule-based GLOF Risk Assessment Engine (DEMO/PROTOTYPE).

IMPORTANT:
This is an educational / innovation-competition prototype model that uses
weighted indicator scoring to demonstrate how multiple environmental inputs
combine into an indicative risk tier. It is NOT a scientifically validated
operational GLOF forecasting system and does not claim real-world predictive accuracy.
"""

from __future__ import annotations

from typing import Dict, List, Optional, Tuple


DEFAULT_WEIGHTS: Dict[str, float] = {
    "lake_area": 0.22,
    "water_level": 0.24,
    "temperature_trend": 0.16,
    "glacier_change": 0.18,
    "terrain_drainage": 0.14,
    "historical_events": 0.06,
}


def _normalize_weights(custom: Optional[Dict[str, float]]) -> Dict[str, float]:
    weights = dict(DEFAULT_WEIGHTS)
    if custom:
        for key in DEFAULT_WEIGHTS:
            val = custom.get(key)
            if isinstance(val, (int, float)) and val >= 0:
                weights[key] = float(val)
    total = sum(weights.values())
    if total <= 0:
        return dict(DEFAULT_WEIGHTS)
    return {k: v / total for k, v in weights.items()}


def _classify(score: float) -> str:
    if score >= 75:
        return "Very High"
    if score >= 55:
        return "High"
    if score >= 35:
        return "Moderate"
    return "Low"


def assess_glof_risk(
    *,
    lake_name: str,
    region: str,
    lake_area_ha: float,
    water_level_indicator: float,
    temperature_trend: float,
    glacier_change_indicator: float,
    terrain_drainage_factor: float,
    historical_event_count: int = 0,
    downstream_population: int = 0,
    custom_weights: Optional[Dict[str, float]] = None,
) -> dict:
    weights = _normalize_weights(custom_weights)

    # Normalize each input onto a 0-100 prototype index
    area_idx = min(100.0, max(0.0, (lake_area_ha / 180.0) * 100.0))
    water_idx = min(100.0, max(0.0, water_level_indicator))
    # Map temperature trend (-0.5 to +2.0 C/decade) to 0-100
    temp_idx = min(100.0, max(0.0, ((temperature_trend + 0.5) / 2.5) * 100.0))
    glacier_idx = min(100.0, max(0.0, glacier_change_indicator))
    terrain_idx = min(100.0, max(0.0, terrain_drainage_factor))
    history_idx = min(100.0, max(0.0, (historical_event_count / 4.0) * 100.0))

    raw_components = [
        ("lake_area", "Lake Surface Area", area_idx, f"{lake_area_ha:.1f} ha"),
        ("water_level", "Water-Level Indicator", water_idx, f"{water_level_indicator:.0f}/100"),
        ("temperature_trend", "Temperature Trend", temp_idx, f"{temperature_trend:+.2f} °C/decade"),
        ("glacier_change", "Glacier Change & Calving", glacier_idx, f"{glacier_change_indicator:.0f}/100"),
        ("terrain_drainage", "Terrain & Drainage Context", terrain_idx, f"{terrain_drainage_factor:.0f}/100"),
        ("historical_events", "Historical Observations", history_idx, f"{historical_event_count} events"),
    ]

    score = 0.0
    factors: List[dict] = []
    for key, label, idx, raw_display in raw_components:
        weight = weights[key]
        contribution = idx * weight
        score += contribution
        factors.append(
            {
                "key": key,
                "label": label,
                "normalized_score": round(idx, 1),
                "weight_pct": round(weight * 100, 1),
                "weighted_contribution": round(contribution, 1),
                "raw_value": raw_display,
            }
        )

    score = round(min(100.0, max(0.0, score)), 1)
    category = _classify(score)

    top_drivers = sorted(factors, key=lambda f: f["weighted_contribution"], reverse=True)[:3]
    driver_summary = ", ".join(f"{d['label']} ({d['raw_value']})" for d in top_drivers)

    explanation = (
        f"Prototype rule-based score for {lake_name} ({region}) is {score}/100 ({category}). "
        f"Primary weighted drivers: {driver_summary}. "
        "This output is a transparent demonstration index and not a scientifically validated forecast; "
        "operational GLOF decisions require hydrodynamic modelling, field bathymetry, and verified satellite/sensor data."
    )

    if category == "Very High":
        actions = [
            "Escalate to simulated daily observation review and cross-check optical + SAR imagery.",
            "Trigger mock stakeholder briefing with district disaster management authorities.",
            "Review community evacuation routes and shelter readiness along the downstream valley.",
            "Recommend field instrumentation verification (automated water-level & moraine tilt sensors).",
        ]
    elif category == "High":
        actions = [
            "Increase demonstration monitoring cadence to bi-weekly lake boundary checks.",
            "Validate downstream bridge and school exposure data with local records.",
            "Conduct tabletop communication drill via THADAM Connect.",
        ]
    elif category == "Moderate":
        actions = [
            "Maintain routine seasonal monitoring across melt months (May–October).",
            "Track temperature trend anomalies and upstream glacier terminus retreat.",
            "Keep baseline evacuation maps archived and accessible to local responders.",
        ]
    else:
        actions = [
            "Continue standard quarterly archive comparison.",
            "Log baseline lake elevation and surrounding slope notes for longitudinal reference.",
        ]

    exposure_summary = (
        f"Approximately {downstream_population:,} residents in demonstration downstream settlements "
        f"within the {region} valley corridor may warrant situational awareness reviews."
        if downstream_population > 0
        else f"Downstream valley exposure data for {region} is available in THADAM Impact (demonstration layer)."
    )

    return {
        "score": score,
        "category": category,
        "confidence_label": "Prototype Rule-Based Model (Demo Only)",
        "data_quality_note": (
            "Weighted multi-indicator heuristic using sample Himalayan basin parameters. "
            "Not calibrated against observed outburst hydrographs."
        ),
        "explanation": explanation,
        "contributing_factors": factors,
        "downstream_exposure_summary": exposure_summary,
        "recommended_actions": actions,
        "weights_used": {k: round(v, 4) for k, v in weights.items()},
    }
