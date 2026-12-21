import type {
  AlertItem,
  GlacialLake,
  Glacier,
  GlacierObservation,
  InfrastructureItem,
  LiveWeatherResponse,
  MonitoringActivity,
  RescueTask,
  RescueTeam,
  RiskAssessmentResult,
  RoutePlanResponse,
  Settlement,
} from '@/types';
import {
  DEMO_ACTIVITIES,
  DEMO_ALERTS,
  DEMO_GLACIERS,
  DEMO_INFRASTRUCTURE,
  DEMO_LAKES,
  DEMO_SETTLEMENTS,
  DEMO_TASKS,
  DEMO_TEAMS,
} from './demoData';

const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';
export const API_BASE_URL = RAW_BASE.replace(/\/+$/, '');

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `HTTP ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  async health() {
    return request<{
      status: string;
      app: string;
      version: string;
      database_dialect: string;
      postgis_enabled: boolean;
      is_sqlite_fallback: boolean;
      timestamp: string;
    }>('/api/health');
  },

  async login(email: string, password: string) {
    return request<{
      access_token: string;
      user: { id: number; email: string; full_name: string; role: string; organization: string };
    }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  },

  async getOverview(region?: string): Promise<{
    kpis: {
      glaciers_monitored: number;
      glacial_lakes_observed: number;
      high_risk_lakes: number;
      vulnerable_settlements: number;
      population_exposed: number;
      active_alerts: number;
      response_teams: number;
      available_teams: number;
    };
    risk_distribution: { category: string; count: number }[];
    yearly_trends: { year: number; total_lake_area_ha: number; avg_temp_c: number }[];
    recent_activities: MonitoringActivity[];
    offlineFallback?: boolean;
  }> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      return await request(`/api/analytics/overview${q}`);
    } catch {
      const filteredLakes = region && region !== 'All Regions' ? DEMO_LAKES.filter((l) => l.region === region) : DEMO_LAKES;
      const filteredGlaciers = region && region !== 'All Regions' ? DEMO_GLACIERS.filter((g) => g.region === region) : DEMO_GLACIERS;
      const filteredSettlements = region && region !== 'All Regions' ? DEMO_SETTLEMENTS.filter((s) => s.region === region) : DEMO_SETTLEMENTS;
      const riskDist = { Low: 0, Moderate: 0, High: 0, 'Very High': 0 };
      filteredLakes.forEach((l) => { riskDist[l.risk_category] += 1; });
      return {
        kpis: {
          glaciers_monitored: filteredGlaciers.length,
          glacial_lakes_observed: filteredLakes.length,
          high_risk_lakes: riskDist.High + riskDist['Very High'],
          vulnerable_settlements: filteredSettlements.length,
          population_exposed: filteredSettlements.reduce((s, x) => s + x.population, 0),
          active_alerts: DEMO_ALERTS.filter((a) => !a.acknowledged).length,
          response_teams: DEMO_TEAMS.length,
          available_teams: DEMO_TEAMS.filter((t) => t.availability === 'Available').length,
        },
        risk_distribution: Object.entries(riskDist).map(([category, count]) => ({ category, count })),
        yearly_trends: [
          { year: 2020, total_lake_area_ha: 327.1, avg_temp_c: -1.28 },
          { year: 2022, total_lake_area_ha: 349.9, avg_temp_c: -0.95 },
          { year: 2024, total_lake_area_ha: 370.3, avg_temp_c: -0.7 },
          { year: 2026, total_lake_area_ha: 385.5, avg_temp_c: -0.45 },
        ],
        recent_activities: DEMO_ACTIVITIES,
        offlineFallback: true,
      };
    }
  },

  async getGlaciers(region?: string, search?: string): Promise<Glacier[]> {
    try {
      const p = new URLSearchParams();
      if (region && region !== 'All Regions') p.set('region', region);
      if (search) p.set('search', search);
      const res = await request<{ items: Glacier[] }>(`/api/glaciers?${p.toString()}`);
      return res.items;
    } catch {
      return DEMO_GLACIERS.filter((g) => (!region || region === 'All Regions' || g.region === region));
    }
  },

  async getGlacierDetail(id: number): Promise<Glacier & { observations: GlacierObservation[] }> {
    return request(`/api/glaciers/${id}`);
  },

  async getLakes(region?: string, search?: string): Promise<GlacialLake[]> {
    try {
      const p = new URLSearchParams();
      if (region && region !== 'All Regions') p.set('region', region);
      if (search) p.set('search', search);
      const res = await request<{ items: GlacialLake[] }>(`/api/lakes?${p.toString()}`);
      return res.items;
    } catch {
      return DEMO_LAKES.filter((l) => (!region || region === 'All Regions' || l.region === region));
    }
  },

  async getLakeWeather(id: number): Promise<LiveWeatherResponse> {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        return await request(`/api/lakes/${id}/weather`, { signal: controller.signal });
      } finally {
        clearTimeout(timer);
      }
    } catch {
      const lake = DEMO_LAKES.find((l) => l.id === id) || DEMO_LAKES[0];
      return {
        lake_id: id,
        lake_name: lake.name,
        is_live: false,
        source: 'Offline Demonstration Fallback (weather API unreachable)',
        fetched_at: new Date().toISOString(),
        elevation_m: lake.elevation_m,
        temperature_c: lake.historical_series[lake.historical_series.length - 1]?.temp_c ?? -1.2,
        precipitation_mm: 0.4,
        wind_speed_kmh: 12.5,
        cloud_cover_pct: 24,
      };
    }
  },

  async getAssessments(region?: string): Promise<RiskAssessmentResult[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: RiskAssessmentResult[] }>(`/api/risk/assessments${q}`);
      return res.items;
    } catch {
      return [];
    }
  },

  async runRiskAssessment(payload: {
    lake_id: number;
    lake_area_ha: number;
    water_level_indicator: number;
    temperature_trend: number;
    glacier_change_indicator: number;
    terrain_drainage_factor: number;
    historical_event_count: number;
    weights?: Record<string, number>;
  }): Promise<RiskAssessmentResult> {
    return request('/api/risk/assess', { method: 'POST', body: JSON.stringify(payload) });
  },

  async getSettlements(region?: string): Promise<Settlement[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: Settlement[] }>(`/api/impact/settlements${q}`);
      return res.items;
    } catch {
      return DEMO_SETTLEMENTS.filter((s) => (!region || region === 'All Regions' || s.region === region));
    }
  },

  async getInfrastructure(region?: string): Promise<InfrastructureItem[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: InfrastructureItem[] }>(`/api/impact/infrastructure${q}`);
      return res.items;
    } catch {
      return DEMO_INFRASTRUCTURE.filter((i) => (!region || region === 'All Regions' || i.region === region));
    }
  },

  async getRouteLocations() {
    try {
      return await request<{
        starts: { name: string; region: string; latitude: number; longitude: number; elevation_m: number }[];
        destinations: { name: string; region: string; type: string; latitude: number; longitude: number; elevation_m: number; capacity?: number }[];
      }>('/api/routes/locations');
    } catch {
      return {
        starts: DEMO_SETTLEMENTS.map((s) => ({ name: s.name, region: s.region, latitude: s.latitude, longitude: s.longitude, elevation_m: s.elevation_m })),
        destinations: DEMO_INFRASTRUCTURE.filter((i) => i.infra_type === 'shelter').map((i) => ({ name: i.name, region: i.region, type: i.infra_type, latitude: i.latitude, longitude: i.longitude, elevation_m: i.elevation_m, capacity: i.capacity })),
      };
    }
  },

  async planRoute(payload: { region: string; start_name: string; end_name: string; avoid_hazards: boolean }): Promise<RoutePlanResponse> {
    return request('/api/routes/plan', { method: 'POST', body: JSON.stringify(payload) });
  },

  async getAlerts(region?: string): Promise<AlertItem[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: AlertItem[] }>(`/api/alerts${q}`);
      return res.items;
    } catch {
      return DEMO_ALERTS;
    }
  },

  async createAlert(payload: { title: string; severity: string; category: string; region: string; message: string; channel?: string }): Promise<AlertItem> {
    return request('/api/alerts', { method: 'POST', body: JSON.stringify(payload) });
  },

  async acknowledgeAlert(id: number, acknowledged_by: string): Promise<AlertItem> {
    return request(`/api/alerts/${id}/acknowledge`, { method: 'PATCH', body: JSON.stringify({ acknowledged_by }) });
  },

  async deleteAlert(id: number): Promise<void> {
    return request(`/api/alerts/${id}`, { method: 'DELETE' });
  },

  async getTeams(region?: string): Promise<RescueTeam[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: RescueTeam[] }>(`/api/rescue/teams${q}`);
      return res.items;
    } catch {
      return DEMO_TEAMS;
    }
  },

  async updateTeamStatus(id: number, availability: 'Available' | 'Deployed' | 'Standby') {
    return request(`/api/rescue/teams/${id}`, { method: 'PATCH', body: JSON.stringify({ availability }) });
  },

  async getTasks(region?: string): Promise<RescueTask[]> {
    try {
      const q = region && region !== 'All Regions' ? `?region=${encodeURIComponent(region)}` : '';
      const res = await request<{ items: RescueTask[] }>(`/api/rescue/tasks${q}`);
      return res.items;
    } catch {
      return DEMO_TASKS;
    }
  },

  async createTask(payload: {
    title: string; region: string; location_name: string; priority: string;
    assigned_team_id?: number | null; resources_needed?: string; notes?: string;
  }): Promise<RescueTask> {
    return request('/api/rescue/tasks', { method: 'POST', body: JSON.stringify(payload) });
  },

  async updateTask(id: number, payload: { status?: string; priority?: string; assigned_team_id?: number | null; notes?: string }): Promise<RescueTask> {
    return request(`/api/rescue/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });
  },

  async getAnalyticsTimeseries(region?: string, yearFrom = 2020, yearTo = 2026) {
    const p = new URLSearchParams({ year_from: String(yearFrom), year_to: String(yearTo) });
    if (region && region !== 'All Regions') p.set('region', region);
    return request<{
      lake_series: { year: number; total_area_ha: number; avg_water_level: number; avg_temp_c: number }[];
      glacier_summary: { name: string; region: string; area_km2: number; retreat_rate_m_yr: number; mass_balance_mwe: number }[];
      observation_counts: { year: number; observations: number }[];
      exposure_by_settlement: { name: string; region: string; population: number; vulnerability_index: number; category: string }[];
      alerts_by_severity: { severity: string; count: number }[];
      tasks_summary: { pending: number; in_progress: number; completed: number };
      data_sources: { name: string; type: string; status: string }[];
    }>(`/api/analytics/timeseries?${p.toString()}`);
  },

  csvExportUrl(dataset: 'lakes' | 'glaciers' | 'settlements' | 'alerts', region?: string) {
    const p = new URLSearchParams({ dataset });
    if (region && region !== 'All Regions') p.set('region', region);
    return `${API_BASE_URL}/api/analytics/export/csv?${p.toString()}`;
  },
};
