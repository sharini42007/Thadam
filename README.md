# 🏔️ THADAM
### Advanced Strategic Tracking & Resilient Glacier Disaster Intelligence and Emergency Response Platform

<p align="center">

**Monitor Glaciers. Predict Risks. Protect Communities.**

An integrated ClimateTech platform for glacier monitoring, GLOF risk assessment, community vulnerability analysis, evacuation planning, and emergency response coordination.

</p>

<p align="center">

![Track](https://img.shields.io/badge/Track-04%20Environmental%20Innovation-16865A?style=for-the-badge)
![Platform](https://img.shields.io/badge/Platform-ClimateTech-2E7D32?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Prototype-DAA520?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

</p>

---

## 🌍 About THADAM

Climate change is accelerating glacier retreat across the Himalayas, contributing to the expansion of glacial lakes and increasing the potential threat of **Glacial Lake Outburst Floods (GLOFs)**.

THADAM brings critical environmental intelligence and emergency response workflows together in one unified platform.

It combines interactive glacier visualization, transparent risk assessment, geospatial vulnerability mapping, evacuation route exploration, emergency alert workflows, and rescue coordination.

Our goal is to make complex glacier-related hazard information easier to explore, understand, and act upon.

## ✨ What Makes THADAM Different?

- 🏔️ **Interactive 3D Glacier Explorer** – Explore a visual representation of Himalayan glacier terrain.
- 📡 **Glacier Intelligence** – Visualize glacier boundaries, glacial lakes, drainage networks, and terrain layers.
- ⚠️ **Transparent Risk Assessment** – Understand GLOF risk factors through an explainable, configurable prototype model.
- 🗺️ **Geospatial Intelligence** – Identify potentially vulnerable communities and critical infrastructure.
- 🧭 **Evacuation Planning** – Explore alternative evacuation corridors and compare route characteristics.
- 🚨 **Emergency Coordination** – Manage simulated alerts, response teams, resources, and rescue tasks.

---

## 🧠 Six Intelligence Modules

THADAM is structured around six connected modules, each addressing a critical part of glacier disaster preparedness.

| Module | Name | Key Capabilities |
|:---:|---|---|
| 01 | 🏔️ **THADAM Watch** | Glacier and lake visualization, terrain layers, historical slider, optional live basin weather. |
| 02 | ⚠️ **THADAM Predict** | Configurable rule-based GLOF risk assessment, factor breakdown, explanations, and monitoring recommendations. |
| 03 | 🗺️ **THADAM Impact** | Vulnerability mapping of settlements, roads, bridges, schools, hospitals, and shelters. |
| 04 | 🧭 **THADAM Route** | Simulated evacuation corridor planning, elevation gain, and hazard-crossing comparisons. |
| 05 | 🚨 **THADAM Connect** | Emergency alert creation, severity filtering, acknowledgements, and communication history. |
| 06 | 🛟 **THADAM Rescue** | Response team readiness, resource tracking, and rescue task progression. |

### Additional Platform Features

- **Public Landing Page:** Interactive 3D Himalayan visual experience.
- **Overview Dashboard:** Centralized view of platform modules and demonstration indicators.
- **Data & Analytics:** Interactive charts, insights, and CSV export.
- **Settings & Diagnostics:** Application configuration and system status information.

---

## 🏔️ Explore the Platform

<p align="center">

**THADAM — From Environmental Observation to Emergency Preparedness**

</p>

| Watch | Predict | Impact |
|---|---|---|
| Observe glacier and lake features | Explore transparent risk factors | Identify vulnerable locations |

| Route | Connect | Rescue |
|---|---|---|
| Compare evacuation corridors | Manage simulated alerts | Coordinate response activities |

> Add screenshots of your actual deployed application here to make the repository more visual. Recommended screenshots: Landing Page, Overview Dashboard, 3D Glacier Explorer, Risk Assessment, GIS Map, and Rescue Dashboard.

---

## 🔬 Real Data vs. Prototype Demonstration Data

THADAM follows a transparent approach to environmental intelligence. It distinguishes externally sourced information from simulated prototype scenarios.

### 🌐 Real External Data Sources

| Source | Usage |
|---|---|
| **Open-Meteo API** | Optional live basin temperature, wind, and precipitation data. |
| **OpenStreetMap** | Interactive geographical basemap. |
| **CARTO** | Alternative map tile visualization. |
| **OpenTopoMap** | Terrain-oriented map visualization. |

### 🧪 Demonstration / Prototype Data

The following capabilities currently use demonstration or simulated data:

- Glacier boundaries and glacial lake polygons.
- Historical glacier and lake time-series.
- Lake area and volume representations.
- Rule-based GLOF risk scores.
- Settlement population and infrastructure exposure.
- Simulated evacuation routes.
- Emergency alerts and rescue coordination records.

**Important:** THADAM is a prototype platform. It does not claim scientifically validated GLOF prediction, live satellite imagery ingestion, operational evacuation guidance, or real-world emergency dispatch. Its risk scores and route outputs are intended for demonstration and exploration, not actual disaster-response decisions.

---

## 🛠️ Technology Stack

THADAM combines modern frontend engineering, geospatial technologies, 3D visualization, and Python-based backend services.

### Frontend

![React](https://img.shields.io/badge/React-2026-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build-646CFF?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Development-3178C6?logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-06B6D4?logo=tailwindcss&logoColor=white)

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Framer Motion
- Lucide React

### 3D Visualization & GIS

- Three.js
- React Three Fiber
- Drei
- Leaflet
- OpenStreetMap
- OpenTopoMap
- GeoJSON
- Turf.js

### Charts & Analytics

- Recharts
- CSV Export

### Backend & Database

![Python](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white)

- Python 3.11
- FastAPI
- Pydantic v2
- SQLAlchemy 2.x
- Pandas
- NumPy
- Requests
- PostgreSQL / PostGIS
- SQLite fallback for local demonstrations

---

## 🚀 Getting Started

Follow these steps to run THADAM locally.

### Prerequisites

Ensure the following tools are installed:

- Python 3.11+
- Node.js and npm
- Git
- PostgreSQL (optional for local demonstration)

### 1. Clone the Repository

```bash
git clone https://github.com/sharini42007/THADAM-Glacier-Intelligence.git
cd THADAM-Glacier-Intelligence
```

### 2. Start the Backend

```bash
cd backend

python -m venv .venv
```

**Activate the virtual environment**

Windows:

```bash
.venv\Scripts\activate
```

macOS / Linux:

```bash
source .venv/bin/activate
```

**Install dependencies and configure the environment**

```bash
pip install -r requirements.txt
```

Copy `.env.example` to `.env`, then configure the required environment variables.

**Run the FastAPI server**

```bash
uvicorn app.main:app --reload --port 8000
```

Backend endpoints:

- Health Check: `http://localhost:8000/api/health`
- Swagger API Documentation: `http://localhost:8000/docs`

The SQLite demonstration database is initialized and seeded on first startup, as configured by the application.

### 3. Start the Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` and configure the frontend environment variables.

Start the development server:

```bash
npm run dev
```

Open:

`http://localhost:5173`

The Vite development server proxies `/api/*` requests to the local backend at `http://localhost:8000`, according to the project configuration.

---

## 🧪 Testing & Validation

### Backend API Tests

```bash
cd backend
python -m pytest -v tests/test_api.py
```

### Frontend TypeScript & Production Build

```bash
cd frontend
npm run build
```

These commands validate the backend test suite and frontend production build.

---

## ☁️ Deployment

THADAM uses a separate frontend and backend deployment architecture.

### Frontend — Vercel

1. Import the GitHub repository into Vercel.
2. Configure the frontend project with the appropriate build settings.
3. Set the environment variable:

```env
VITE_API_BASE_URL=https://your-render-backend-url
```

4. Deploy the frontend.
5. Verify the production application and API connectivity.

### Backend — Render

1. Create a Render Web Service or Blueprint using the repository configuration.
2. Configure the backend root directory as `backend/`.
3. Set the required environment variables.
4. Configure `CORS_ORIGINS` with the deployed frontend URL.
5. Optionally configure a PostgreSQL/PostGIS database.
6. Verify the backend health endpoint:

```text
https://your-render-backend-url/api/health
```

### Live Project Links

| Resource | Link |
|---|---|
| GitHub Repository | [THADAM – Source Code](https://github.com/sharini42007/THADAM-Glacier-Intelligence) |
| Frontend | Add verified Vercel URL |
| Backend API | Add verified Render URL |
| Swagger Documentation | `YOUR_BACKEND_URL/docs` |

---

## 🏗️ System Architecture

THADAM follows a modular architecture connecting the React frontend, FastAPI backend, database layer, external data sources, and visualization components.

**Architecture documentation:** [View System Architecture](https://github.com/sharini42007/Thadam/blob/main/docs/ARCHITECTURE.md)

The architecture documentation covers:

- Application architecture.
- Database entities and relationships.
- API endpoints.
- Data flow between modules.
- Security considerations.

---

## 🔮 Future Enhancements

THADAM is designed with scope for future research and development.

| Area | Planned Enhancement |
|---|---|
| Satellite Intelligence | Copernicus Sentinel-1 SAR and Sentinel-2 optical imagery change detection. |
| Terrain Modelling | Integration of SRTM / ALOS 30 m Digital Elevation Models. |
| Climate Analytics | ECMWF ERA5 historical climate datasets. |
| Scientific Risk Modelling | Hydrodynamic breach modelling and validation with glaciologists. |
| Geospatial Processing | GeoPandas, Rasterio, and PostGIS spatial indexing. |
| Emergency Communication | Authorized SMS and Common Alerting Protocol (CAP) integrations. |

---

## 👥 Team Elevate

**Track 04 – Environmental Innovation**

**Chennai Institute of Technology**  
Chennai, Tamil Nadu, India

| Team Member |
|---|
| Kayalvizhi J |
| Yashaswini M |
| Aarthi L |
| Harini S |

---

<p align="center">

### 🌱 Building Technology for a Safer Tomorrow

**THADAM — Monitor Glaciers. Predict Risks. Protect Communities.**

*Environmental Intelligence • Geospatial Innovation • Disaster Preparedness*

</p>
