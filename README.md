# THADAM — Glacier Disaster Intelligence & Emergency Response Platform

> **"Monitor Glaciers. Predict Risks. Protect Communities."**

**Full Title:** Advanced Strategic Tracking & Resilient Glacier Disaster Intelligence and Emergency Response Platform  
**Track:** Track 04 – Environmental Innovation  
**Team:** Team Elevate — Chennai Institute of Technology, Chennai, Tamil Nadu, India  
**Team Members:** Kayalvizhi J • Yashaswini M • Aarthi L • Harini S

---

## Live Links & Repository

- **GitHub Repository:** `https://github.com/sharini42007/THADAM-Glacier-Intelligence`
- **Frontend Deployment (Vercel):** _To be updated after live deployment verification_
- **Backend API (Render):** _To be updated after live deployment verification_
- **API Docs (Swagger):** `<BACKEND_URL>/docs`

---

## Problem Statement

Warming trends across the Himalayas are accelerating glacier retreat and expanding moraine-dammed proglacial lakes, increasing potential Glacial Lake Outburst Flood (GLOF) hazards for narrow downstream valleys. Environmental observations, risk heuristics, community exposure maps, evacuation paths, and emergency coordination records are frequently fragmented across disconnected tools.

## Proposed Solution

**THADAM** unifies cryosphere observation, transparent GLOF risk assessment, geospatial vulnerability analysis, simulated evacuation route exploration, alert workflows, and response coordination inside one responsive ClimateTech platform — complete with an interactive **3D Himalayan Glacier Explorer** and **OpenStreetMap GIS workspace**.

---

## Six Intelligence Modules

| # | Module | Purpose |
|---|--------|---------|
| 01 | **THADAM Watch** | Interactive glacier boundary, lake polygon, drainage, terrain tile layers, historical slider, and optional live Open-Meteo basin weather. |
| 02 | **THADAM Predict** | Transparent, configurable rule-based **prototype** GLOF risk model with factor breakdown, explanation, and recommended monitoring actions. |
| 03 | **THADAM Impact** | Downstream community vulnerability mapping covering settlements, roads, bridges, schools, hospitals, and elevated shelters. |
| 04 | **THADAM Route** | Simulated evacuation corridor planner comparing primary ridge paths vs. valley-bypass alternatives, elevation gain, and hazard crossings. |
| 05 | **THADAM Connect** | Emergency alert creation, severity filtering, acknowledgement status, and stakeholder communication history (simulated). |
| 06 | **THADAM Rescue** | Response team readiness tracking, resource requirements, and interactive task progression (`Pending` → `In Progress` → `Completed`). |

Plus a public **Landing Page** with an interactive 3D Himalayan scene, **Overview Dashboard**, **Data & Analytics** (Recharts + CSV export), and **Settings & Diagnostics**.

---

## Real vs. Demonstration Data Notice

THADAM maintains strict scientific and operational transparency:

- **Real External Data:**
  - **Open-Meteo Public API** (optional live fetch in THADAM Watch for current basin temperature, wind, and precipitation; no key required; falls back gracefully when offline).
  - **OpenStreetMap / CARTO / OpenTopoMap** interactive basemap tiles.
- **Demonstration / Prototype Data:**
  - Glacier boundaries, proglacial lake areas/volumes, historical time-series, rule-based GLOF risk scores, settlement populations, simulated evacuation routes, emergency alerts, and rescue coordination tasks.
  - This prototype **does not** claim scientifically validated GLOF prediction, live satellite imagery ingestion, or real-world emergency dispatch.

---

## Technology Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, Framer Motion, Lucide React
- **3D Visualization:** Three.js, React Three Fiber, Drei
- **Maps & GIS:** Leaflet, OpenStreetMap, OpenTopoMap, GeoJSON, Turf.js
- **Charts:** Recharts
- **Backend:** Python 3.11, FastAPI, Pydantic v2, SQLAlchemy 2.x, Pandas, NumPy, Requests
- **Database:** PostgreSQL / PostGIS (production), SQLite fallback (local demonstration)

---

## Local Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/sharini42007/THADAM-Glacier-Intelligence.git
cd THADAM-Glacier-Intelligence
```

### 2. Backend Setup (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate  |  macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

- Health check: `http://localhost:8000/api/health`
- Interactive Swagger docs: `http://localhost:8000/docs`
- SQLite database (`thadam_demo.db`) is automatically initialized and seeded on first startup.

### 3. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` requests directly to `http://localhost:8000`.

### 4. Demo Login Credentials (Optional)

In **Dashboard → Settings**, you can test demo coordinator authentication:
- **Email:** `demo@thadam.org`
- **Password:** `ThadamDemo2026`

*(For demonstration sessions only. Never reuse demo passwords in production.)*

---

## Running Automated Tests

```bash
# Backend API integration tests
cd backend
python -m pytest -v tests/test_api.py

# Frontend TypeScript check + production build
cd frontend
npm run build
```

---

## Deployment Guide

### Backend → Render (using `render.yaml`)
1. Push this repo to GitHub.
2. Create a new **Blueprint** or **Web Service** on Render pointing to `backend/`.
3. Set `CORS_ORIGINS` to your Vercel frontend URL and optionally attach a PostgreSQL/PostGIS `DATABASE_URL`.
4. Verify `https://<your-render-url>/api/health`.

### Frontend → Vercel (using `vercel.json`)
1. Import `THADAM-Glacier-Intelligence` on Vercel.
2. Add environment variable: `VITE_API_BASE_URL=https://<your-render-url>`.
3. Deploy — `vercel.json` builds `frontend/` and enables SPA routing.

---

## System Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the full architecture diagram, database entity overview, API surface, and security checklist.

---

## Future Enhancements

- Connect Copernicus Sentinel-1 SAR / Sentinel-2 optical imagery change-detection pipelines.
- Replace the conceptual 3D terrain mesh with real SRTM / ALOS 30 m Digital Elevation Models.
- Integrate ECMWF ERA5 reanalysis datasets and hydrodynamic breach modelling validated with glaciologists.
- Add GeoPandas / Rasterio backend raster tiles and PostGIS spatial indexing at national scale.
- Integrate official SMS/CAP emergency alert gateways for authorized agencies.

---

## Team Elevate — Chennai Institute of Technology

- **Kayalvizhi J**
- **Yashaswini M**
- **Aarthi L**
- **Harini S**

*Track 04 – Environmental Innovation • Chennai, Tamil Nadu, India*
