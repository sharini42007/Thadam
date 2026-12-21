export type RiskCategory = 'Low' | 'Moderate' | 'High' | 'Very High';
export type AlertSeverity = 'Info' | 'Advisory' | 'Warning' | 'Critical';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';

export interface GeoPolygon {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface GeoLineString {
  type: 'LineString';
  coordinates: number[][];
}

export interface Glacier {
  id: number;
  code: string;
  name: string;
  region: string;
  basin: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  area_km2: number;
  retreat_rate_m_yr: number;
  mass_balance_mwe: number;
  status: string;
  data_source: string;
  last_observed_at: string | null;
  boundary: GeoPolygon;
  description: string;
}

export interface GlacierObservation {
  id: number;
  observed_date: string;
  area_km2: number;
  snow_line_m: number;
  surface_temp_c: number;
  precipitation_mm: number;
  ice_velocity_m_yr: number;
  sensor: string;
  cloud_cover_pct: number;
  data_quality: string;
  notes: string;
}

export interface LakeHistoricalPoint {
  year: number;
  area_ha: number;
  temp_c: number;
  water_level_idx: number;
}

export interface GlacialLake {
  id: number;
  code: string;
  name: string;
  region: string;
  basin: string;
  lake_type: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  area_ha: number;
  area_change_pct_5yr: number;
  estimated_volume_mcm: number;
  water_level_index: number;
  temp_trend_c_decade: number;
  glacier_change_index: number;
  drainage_slope_deg: number;
  dam_freeboard_m: number;
  downstream_exposure_score: number;
  risk_category: RiskCategory;
  risk_score: number;
  data_source: string;
  last_observed_at: string | null;
  polygon: GeoPolygon;
  drainage: GeoLineString;
  historical_series: LakeHistoricalPoint[];
}

export interface ContributingFactor {
  key: string;
  label: string;
  normalized_score: number;
  weight_pct: number;
  weighted_contribution: number;
  raw_value: string;
}

export interface RiskAssessmentResult {
  id: number;
  lake_id: number;
  lake_name: string;
  region: string;
  score: number;
  category: RiskCategory;
  confidence_label: string;
  data_quality_note?: string;
  explanation: string;
  contributing_factors: ContributingFactor[];
  downstream_exposure_summary: string;
  recommended_actions: string[];
  assessed_at: string;
}

export interface Settlement {
  id: number;
  name: string;
  region: string;
  basin: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  population: number;
  distance_from_lake_km: number;
  estimated_flood_arrival_min: number;
  vulnerability_category: RiskCategory;
  vulnerability_index: number;
  nearest_shelter: string;
  roads_exposed: number;
  bridges_exposed: number;
  schools_exposed: number;
  hospitals_exposed: number;
  data_source: string;
}

export interface InfrastructureItem {
  id: number;
  name: string;
  infra_type: 'bridge' | 'road' | 'school' | 'hospital' | 'shelter' | 'hydro' | string;
  region: string;
  latitude: number;
  longitude: number;
  elevation_m: number;
  exposure_level: string;
  capacity: number;
  status: string;
  notes: string;
}

export interface AlertItem {
  id: number;
  title: string;
  severity: AlertSeverity;
  category: string;
  region: string;
  message: string;
  channel: string;
  sender: string;
  acknowledged: boolean;
  acknowledged_by: string | null;
  created_at: string | null;
  simulated?: boolean;
}

export interface RescueTeam {
  id: number;
  name: string;
  unit_type: string;
  region: string;
  base_location: string;
  latitude: number;
  longitude: number;
  personnel_count: number;
  availability: 'Available' | 'Deployed' | 'Standby';
  equipment_summary: string;
  contact_channel: string;
}

export interface RescueTask {
  id: number;
  title: string;
  region: string;
  location_name: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: TaskStatus;
  assigned_team_id: number | null;
  assigned_team_name: string;
  resources_needed: string;
  notes: string;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface MonitoringActivity {
  id: number;
  region: string;
  activity_type: string;
  description: string;
  actor: string;
  created_at: string | null;
}

export interface RouteOption {
  id: string;
  label: string;
  recommended: boolean;
  distance_km: number;
  elevation_gain_m: number;
  est_walk_min: number;
  est_vehicle_min: number;
  hazard_zone_crossings: number;
  terrain_note: string;
  geometry: GeoLineString;
}

export interface RoutePlanResponse {
  simulated: boolean;
  disclaimer: string;
  region: string;
  start: { name: string; latitude: number; longitude: number; elevation_m: number };
  end: { name: string; latitude: number; longitude: number; elevation_m: number; capacity?: number };
  routes: RouteOption[];
}

export interface LiveWeatherResponse {
  lake_id: number;
  lake_name: string;
  is_live: boolean;
  source: string;
  fetched_at: string;
  elevation_m: number;
  temperature_c: number | null;
  precipitation_mm: number | null;
  wind_speed_kmh: number | null;
  cloud_cover_pct: number | null;
}
