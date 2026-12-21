"""Automated backend tests for THADAM API."""

from __future__ import annotations

import os
import sys

# Ensure isolated test SQLite database
os.environ["DATABASE_URL"] = "sqlite:///./test_thadam.db"
os.environ["ENABLE_LIVE_WEATHER"] = "false"

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient

from app.database import engine
from app.main import app


def test_full_api_flow():
    with TestClient(app) as client:
        # Health
        r = client.get("/api/health")
        assert r.status_code == 200
        body = r.json()
        assert body["status"] == "ok"
        assert body["database_dialect"] == "sqlite"

        # Glaciers & Lakes
        g = client.get("/api/glaciers")
        assert g.status_code == 200
        assert g.json()["count"] >= 6

        l = client.get("/api/lakes")
        assert l.status_code == 200
        lakes = l.json()["items"]
        assert len(lakes) >= 6
        lake_id = lakes[0]["id"]

        # Risk Assessment
        ra = client.post(
            "/api/risk/assess",
            json={
                "lake_id": lake_id,
                "lake_area_ha": 150.0,
                "water_level_indicator": 82.0,
                "temperature_trend": 1.3,
                "glacier_change_indicator": 80.0,
                "terrain_drainage_factor": 75.0,
                "historical_event_count": 2,
            },
        )
        assert ra.status_code == 201
        assert ra.json()["category"] in ("Low", "Moderate", "High", "Very High")
        assert 0 <= ra.json()["score"] <= 100

        # Impact
        imp = client.get("/api/impact/summary")
        assert imp.status_code == 200
        assert imp.json()["settlements_count"] >= 8

        # Routes
        locs = client.get("/api/routes/locations").json()
        start_name = locs["starts"][0]["name"]
        end_name = locs["destinations"][0]["name"]
        rt = client.post(
            "/api/routes/plan",
            json={
                "region": "Sikkim",
                "start_name": start_name,
                "end_name": end_name,
                "avoid_hazards": True,
            },
        )
        assert rt.status_code == 200
        assert rt.json()["simulated"] is True
        assert len(rt.json()["routes"]) == 2

        # Alerts CRUD
        al = client.post(
            "/api/alerts",
            json={
                "title": "Pytest Alert Check",
                "severity": "Advisory",
                "category": "Test",
                "region": "Sikkim",
                "message": "Simulated test alert message for verification.",
            },
        )
        assert al.status_code == 201
        alert_id = al.json()["id"]
        ack = client.patch(
            f"/api/alerts/{alert_id}/acknowledge",
            json={"acknowledged_by": "Automated Test"},
        )
        assert ack.status_code == 200
        assert ack.json()["acknowledged"] is True
        assert client.delete(f"/api/alerts/{alert_id}").status_code == 204

        # Rescue Tasks CRUD
        tk = client.post(
            "/api/rescue/tasks",
            json={
                "title": "Pytest Shelter Check",
                "region": "Sikkim",
                "location_name": "Chungthang",
                "priority": "High",
                "resources_needed": "VHF radio",
            },
        )
        assert tk.status_code == 201
        tid = tk.json()["id"]
        upd = client.patch(f"/api/rescue/tasks/{tid}", json={"status": "Completed"})
        assert upd.status_code == 200
        assert upd.json()["status"] == "Completed"

        # Analytics & CSV Export
        ov = client.get("/api/analytics/overview")
        assert ov.status_code == 200
        assert ov.json()["kpis"]["glaciers_monitored"] >= 6

        csv_resp = client.get("/api/analytics/export/csv?dataset=lakes")
        assert csv_resp.status_code == 200
        assert "text/csv" in csv_resp.headers["content-type"]

        # Auth demo login
        login = client.post(
            "/api/auth/login",
            json={"email": "demo@thadam.org", "password": "ThadamDemo2026"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        me = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert me.status_code == 200
        assert me.json()["email"] == "demo@thadam.org"

    engine.dispose()
    if os.path.exists("./test_thadam.db"):
        os.remove("./test_thadam.db")
