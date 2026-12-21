# THADAM System Architecture

## High-Level Overview

THADAM follows a clean three-tier modular architecture designed for both local innovation-competition demonstrations (zero-config SQLite fallback) and cloud deployment (Vercel frontend + Render/Docker FastAPI backend + PostgreSQL/PostGIS).

```
┌────────────────────────────────────────────────────────────────────┐
│  React 18 + Vite + TypeScript + Tailwind CSS (Vercel)              │
│  ├── Landing Page (Hero 3D Himalayan Scene + 7 Sections)           │
│  ├── Three.js / React Three Fiber / Drei (3D Glacier Explorer)     │
│  ├── Leaflet + OpenStreetMap / OpenTopoMap + GeoJSON               │
│  ├── Recharts Interactive Analytics & CSV Export                   │
│  └── 6 Modules: Watch, Predict, Impact, Route, Connect, Rescue     │
└───────────────────────────────┬────────────────────────────────────┘
                                │ HTTPS REST API (JSON / CSV)
┌───────────────────────────────▼────────────────────────────────────┐
│  Python FastAPI Backend (Render / Docker)                          │
│  ├── /api/health             System & DB dialect diagnostics       │
│  ├── /api/auth/*             Demo PBKDF2 + HMAC token auth         │
│  ├── /api/glaciers/*         Boundaries & observation records      │
│  ├── /api/lakes/*            Proglacial lakes + live Open-Meteo    │
│  ├── /api/risk/*             Configurable rule-based GLOF engine   │
│  ├── /api/impact/*           Settlements & infrastructure exposure │
│  ├── /api/routes/*           Simulated evacuation route planner    │
│  ├── /api/alerts/*           Simulated alert broadcast & ack CRUD  │
│  ├── /api/rescue/*           Response teams & task status CRUD     │
│  └── /api/analytics/*        Time-series aggregations & CSV export │
└───────────────────────────────┬────────────────────────────────────┘
                                │ SQLAlchemy 2.x ORM
┌───────────────────────────────▼────────────────────────────────────┐
│  PostgreSQL + PostGIS (Production) / SQLite Fallback (Local Demo)  │
└────────────────────────────────────────────────────────────────────┘
```

## Database Entities

- `users`: Demo coordinator accounts with PBKDF2-HMAC-SHA256 hashed passwords.
- `glaciers` & `glacier_observations`: Glacier metadata, GeoJSON boundary polygons, and multi-year observation series.
- `glacial_lakes`: Proglacial lake geometry, drainage `LineString`, area/volume metrics, risk tier, and historical JSON time-series.
- `risk_assessments`: Stored runs of the transparent rule-based prototype risk model including factor weights, explanations, and action lists.
- `settlements` & `infrastructure`: Downstream communities, bridges, roads, schools, hospitals, hydro intakes, and elevated shelters.
- `alerts`: Simulated emergency announcements with severity, region, channel, and acknowledgement metadata.
- `rescue_teams` & `rescue_tasks`: Team readiness states (`Available`, `Deployed`, `Standby`) and task workflows (`Pending`, `In Progress`, `Completed`).
- `monitoring_activities`: Audit trail displayed on the Overview timeline.

## Data Honesty & Safety Boundaries

- **Real external data (when reachable):** Open-Meteo Public API current weather telemetry per lake coordinate (`/api/lakes/{id}/weather`), plus OpenStreetMap / OpenTopoMap map tiles.
- **Demonstration data:** Seeded glacier boundaries, lake areas/volumes, risk indices, settlements, evacuation routes, alerts, and rescue assignments. All clearly labelled in the UI and API responses.
- **No black-box AI claims:** `backend/app/risk_engine.py` uses explicit weighted indicators that users can adjust and inspect.

## Security Measures

- Environment-driven configuration (`DATABASE_URL`, `CORS_ORIGINS`, `THADAM_AUTH_SECRET`).
- `.env` files, API secrets, `node_modules`, and local `.db` files excluded via `.gitignore`.
- Pydantic v2 request validation on every POST/PATCH endpoint.
