import type {
  AlertItem,
  GlacialLake,
  Glacier,
  InfrastructureItem,
  MonitoringActivity,
  RescueTask,
  RescueTeam,
  Settlement,
} from '@/types';

function makePoly(lat: number, lon: number, dlat: number, dlon: number) {
  return {
    type: 'Polygon' as const,
    coordinates: [
      [
        [Number((lon - dlon).toFixed(5)), Number((lat - dlat * 0.6).toFixed(5))],
        [Number((lon - dlon * 0.4).toFixed(5)), Number((lat + dlat * 0.9).toFixed(5))],
        [Number((lon + dlon * 0.7).toFixed(5)), Number((lat + dlat * 0.8).toFixed(5))],
        [Number((lon + dlon).toFixed(5)), Number((lat - dlat * 0.2).toFixed(5))],
        [Number((lon + dlon * 0.2).toFixed(5)), Number((lat - dlat).toFixed(5))],
        [Number((lon - dlon).toFixed(5)), Number((lat - dlat * 0.6).toFixed(5))],
      ],
    ],
  };
}

export const DEMO_GLACIERS: Glacier[] = [
  {
    id: 1, code: 'GL-SK-01', name: 'South Lhonak Glacier', region: 'Sikkim', basin: 'Teesta Basin',
    latitude: 27.915, longitude: 88.181, elevation_m: 5420, area_km2: 8.4, retreat_rate_m_yr: 24.5,
    mass_balance_mwe: -0.82, status: 'Elevated Watch', data_source: 'Offline Demo Fallback',
    last_observed_at: '2026-12-19T08:00:00Z', boundary: makePoly(27.915, 88.181, 0.028, 0.036),
    description: 'High-altitude Sikkim glacier feeding proglacial South Lhonak Lake (demo record).',
  },
  {
    id: 2, code: 'GL-SK-02', name: 'Zemu Glacier', region: 'Sikkim', basin: 'Teesta Basin',
    latitude: 27.728, longitude: 88.248, elevation_m: 4980, area_km2: 26.2, retreat_rate_m_yr: 15.8,
    mass_balance_mwe: -0.54, status: 'Monitored', data_source: 'Offline Demo Fallback',
    last_observed_at: '2026-12-19T08:00:00Z', boundary: makePoly(27.728, 88.248, 0.028, 0.036),
    description: 'Largest glacier in the Eastern Himalaya near Kangchenjunga (demo record).',
  },
  {
    id: 3, code: 'GL-UK-01', name: 'Chorabari Glacier', region: 'Uttarakhand', basin: 'Alaknanda–Mandakini',
    latitude: 30.768, longitude: 79.055, elevation_m: 4450, area_km2: 5.6, retreat_rate_m_yr: 18.2,
    mass_balance_mwe: -0.71, status: 'Elevated Watch', data_source: 'Offline Demo Fallback',
    last_observed_at: '2026-12-19T08:00:00Z', boundary: makePoly(30.768, 79.055, 0.028, 0.036),
    description: 'Monitored valley glacier north of Kedarnath corridor (demo record).',
  },
  {
    id: 4, code: 'GL-HP-01', name: 'Gepang Gath Glacier', region: 'Himachal Pradesh', basin: 'Chenab–Sutlej',
    latitude: 32.521, longitude: 77.211, elevation_m: 4720, area_km2: 10.9, retreat_rate_m_yr: 21.6,
    mass_balance_mwe: -0.77, status: 'Elevated Watch', data_source: 'Offline Demo Fallback',
    last_observed_at: '2026-12-19T08:00:00Z', boundary: makePoly(32.521, 77.211, 0.028, 0.036),
    description: 'Rapidly thinning glacier in Lahaul-Spiti region (demo record).',
  },
  {
    id: 5, code: 'GL-LD-01', name: 'Siachen–Nubra Fringe', region: 'Ladakh', basin: 'Shyok–Nubra',
    latitude: 34.812, longitude: 77.456, elevation_m: 5150, area_km2: 32.5, retreat_rate_m_yr: 9.8,
    mass_balance_mwe: -0.31, status: 'Stable Watch', data_source: 'Offline Demo Fallback',
    last_observed_at: '2026-12-19T08:00:00Z', boundary: makePoly(34.812, 77.456, 0.028, 0.036),
    description: 'High-altitude Karakoram-adjacent demonstration glacier site.',
  },
];

export const DEMO_LAKES: GlacialLake[] = [
  {
    id: 1, code: 'LK-SK-01', name: 'South Lhonak Lake', region: 'Sikkim', basin: 'Teesta Basin',
    lake_type: 'Moraine-dammed', latitude: 27.911, longitude: 88.198, elevation_m: 5200,
    area_ha: 162.4, area_change_pct_5yr: 22.8, estimated_volume_mcm: 58.2, water_level_index: 84,
    temp_trend_c_decade: 1.42, glacier_change_index: 86, drainage_slope_deg: 21.5, dam_freeboard_m: 2.4,
    downstream_exposure_score: 88, risk_category: 'Very High', risk_score: 82.6,
    data_source: 'Offline Demo Fallback', last_observed_at: '2026-12-20T09:00:00Z',
    polygon: makePoly(27.911, 88.198, 0.011, 0.015),
    drainage: { type: 'LineString', coordinates: [[88.198, 27.911], [88.31, 27.86], [88.45, 27.79], [88.55, 27.72], [88.56, 27.62]] },
    historical_series: [
      { year: 2020, area_ha: 132.2, temp_c: -1.4, water_level_idx: 66 },
      { year: 2021, area_ha: 138.6, temp_c: -1.2, water_level_idx: 70 },
      { year: 2022, area_ha: 144.9, temp_c: -0.9, water_level_idx: 74 },
      { year: 2023, area_ha: 150.1, temp_c: -0.7, water_level_idx: 79 },
      { year: 2024, area_ha: 155.4, temp_c: -0.6, water_level_idx: 80 },
      { year: 2025, area_ha: 159.2, temp_c: -0.4, water_level_idx: 82 },
      { year: 2026, area_ha: 162.4, temp_c: -0.3, water_level_idx: 84 },
    ],
  },
  {
    id: 2, code: 'LK-HP-01', name: 'Gepang Gath Lake', region: 'Himachal Pradesh', basin: 'Chenab–Sutlej',
    lake_type: 'Moraine-dammed', latitude: 32.529, longitude: 77.218, elevation_m: 4068,
    area_ha: 106.8, area_change_pct_5yr: 19.3, estimated_volume_mcm: 33.1, water_level_index: 76,
    temp_trend_c_decade: 1.28, glacier_change_index: 78, drainage_slope_deg: 20.4, dam_freeboard_m: 3.1,
    downstream_exposure_score: 76, risk_category: 'High', risk_score: 69.8,
    data_source: 'Offline Demo Fallback', last_observed_at: '2026-12-20T09:00:00Z',
    polygon: makePoly(32.529, 77.218, 0.011, 0.015),
    drainage: { type: 'LineString', coordinates: [[77.218, 32.529], [77.14, 32.55], [77.05, 32.57], [76.96, 32.56]] },
    historical_series: [
      { year: 2020, area_ha: 89.5, temp_c: 0.2, water_level_idx: 62 },
      { year: 2021, area_ha: 92.4, temp_c: 0.3, water_level_idx: 64 },
      { year: 2022, area_ha: 95.3, temp_c: 0.5, water_level_idx: 67 },
      { year: 2023, area_ha: 98.7, temp_c: 0.6, water_level_idx: 70 },
      { year: 2024, area_ha: 101.6, temp_c: 0.8, water_level_idx: 72 },
      { year: 2025, area_ha: 104.2, temp_c: 0.9, water_level_idx: 74 },
      { year: 2026, area_ha: 106.8, temp_c: 1.0, water_level_idx: 76 },
    ],
  },
  {
    id: 3, code: 'LK-UK-01', name: 'Vasudhara Tal', region: 'Uttarakhand', basin: 'Alaknanda–Chamoli',
    lake_type: 'Moraine-dammed', latitude: 30.892, longitude: 79.772, elevation_m: 4695,
    area_ha: 74.2, area_change_pct_5yr: 13.4, estimated_volume_mcm: 19.6, water_level_index: 64,
    temp_trend_c_decade: 1.08, glacier_change_index: 62, drainage_slope_deg: 19.8, dam_freeboard_m: 4.9,
    downstream_exposure_score: 68, risk_category: 'High', risk_score: 59.4,
    data_source: 'Offline Demo Fallback', last_observed_at: '2026-12-20T09:00:00Z',
    polygon: makePoly(30.892, 79.772, 0.011, 0.015),
    drainage: { type: 'LineString', coordinates: [[79.772, 30.892], [79.68, 30.81], [79.58, 30.72], [79.56, 30.56]] },
    historical_series: [
      { year: 2020, area_ha: 65.4, temp_c: -0.8, water_level_idx: 53 },
      { year: 2021, area_ha: 66.8, temp_c: -0.7, water_level_idx: 55 },
      { year: 2022, area_ha: 68.9, temp_c: -0.5, water_level_idx: 57 },
      { year: 2023, area_ha: 70.1, temp_c: -0.4, water_level_idx: 59 },
      { year: 2024, area_ha: 71.8, temp_c: -0.3, water_level_idx: 61 },
      { year: 2025, area_ha: 73.1, temp_c: -0.1, water_level_idx: 63 },
      { year: 2026, area_ha: 74.2, temp_c: 0.0, water_level_idx: 64 },
    ],
  },
  {
    id: 4, code: 'LK-LD-01', name: 'Nubra Moraine Tarn', region: 'Ladakh', basin: 'Shyok–Nubra',
    lake_type: 'Bedrock / Moraine', latitude: 34.791, longitude: 77.482, elevation_m: 4810,
    area_ha: 42.1, area_change_pct_5yr: 5.2, estimated_volume_mcm: 8.4, water_level_index: 34,
    temp_trend_c_decade: 0.58, glacier_change_index: 31, drainage_slope_deg: 10.6, dam_freeboard_m: 9.8,
    downstream_exposure_score: 28, risk_category: 'Low', risk_score: 30.2,
    data_source: 'Offline Demo Fallback', last_observed_at: '2026-12-20T09:00:00Z',
    polygon: makePoly(34.791, 77.482, 0.011, 0.015),
    drainage: { type: 'LineString', coordinates: [[77.482, 34.791], [77.52, 34.72], [77.56, 34.63], [77.59, 34.56]] },
    historical_series: [
      { year: 2020, area_ha: 40.0, temp_c: -3.1, water_level_idx: 30 },
      { year: 2022, area_ha: 40.8, temp_c: -2.9, water_level_idx: 31 },
      { year: 2024, area_ha: 41.5, temp_c: -2.7, water_level_idx: 33 },
      { year: 2026, area_ha: 42.1, temp_c: -2.5, water_level_idx: 34 },
    ],
  },
];

export const DEMO_SETTLEMENTS: Settlement[] = [
  { id: 1, name: 'Chungthang', region: 'Sikkim', basin: 'Teesta Basin', latitude: 27.604, longitude: 88.645, elevation_m: 1620, population: 4850, distance_from_lake_km: 58.2, estimated_flood_arrival_min: 62, vulnerability_category: 'Very High', vulnerability_index: 89, nearest_shelter: 'Chungthang Ridge Shelter', roads_exposed: 3, bridges_exposed: 2, schools_exposed: 2, hospitals_exposed: 1, data_source: 'Offline Demo Fallback' },
  { id: 2, name: 'Lachen', region: 'Sikkim', basin: 'Teesta Basin', latitude: 27.716, longitude: 88.556, elevation_m: 2750, population: 2150, distance_from_lake_km: 41.8, estimated_flood_arrival_min: 44, vulnerability_category: 'Very High', vulnerability_index: 85, nearest_shelter: 'Lachen High Terrace Safe Zone', roads_exposed: 2, bridges_exposed: 1, schools_exposed: 1, hospitals_exposed: 1, data_source: 'Offline Demo Fallback' },
  { id: 3, name: 'Joshimath Corridor', region: 'Uttarakhand', basin: 'Alaknanda–Chamoli', latitude: 30.555, longitude: 79.566, elevation_m: 1875, population: 16700, distance_from_lake_km: 43.5, estimated_flood_arrival_min: 58, vulnerability_category: 'High', vulnerability_index: 76, nearest_shelter: 'Joshimath Parade Terrace', roads_exposed: 3, bridges_exposed: 2, schools_exposed: 4, hospitals_exposed: 2, data_source: 'Offline Demo Fallback' },
  { id: 4, name: 'Sissu', region: 'Himachal Pradesh', basin: 'Chenab–Sutlej', latitude: 32.481, longitude: 77.122, elevation_m: 3120, population: 1840, distance_from_lake_km: 11.4, estimated_flood_arrival_min: 24, vulnerability_category: 'High', vulnerability_index: 74, nearest_shelter: 'Sissu Helipad Safe Zone', roads_exposed: 2, bridges_exposed: 1, schools_exposed: 1, hospitals_exposed: 0, data_source: 'Offline Demo Fallback' },
];

export const DEMO_INFRASTRUCTURE: InfrastructureItem[] = [
  { id: 1, name: 'Teesta Suspension Bridge (Demo)', infra_type: 'bridge', region: 'Sikkim', latitude: 27.612, longitude: 88.641, elevation_m: 1590, exposure_level: 'Very High', capacity: 0, status: 'Operational (Demo)', notes: 'Primary valley crossing.' },
  { id: 2, name: 'Chungthang Ridge Shelter', infra_type: 'shelter', region: 'Sikkim', latitude: 27.615, longitude: 88.658, elevation_m: 1785, exposure_level: 'Low', capacity: 1200, status: 'Operational (Demo)', notes: 'Elevated assembly point.' },
  { id: 3, name: 'Joshimath Parade Terrace', infra_type: 'shelter', region: 'Uttarakhand', latitude: 30.558, longitude: 79.570, elevation_m: 1960, exposure_level: 'Low', capacity: 2400, status: 'Operational (Demo)', notes: 'Upper terrace shelter.' },
  { id: 4, name: 'Sissu Helipad Safe Zone', infra_type: 'shelter', region: 'Himachal Pradesh', latitude: 32.486, longitude: 77.129, elevation_m: 3210, exposure_level: 'Low', capacity: 800, status: 'Operational (Demo)', notes: 'Air-lift zone.' },
];

export const DEMO_ALERTS: AlertItem[] = [
  { id: 1, title: 'Elevated Lake Expansion Watch – South Lhonak (Demo)', severity: 'Critical', category: 'Lake Level', region: 'Sikkim', message: 'Synthetic water-level index reached 84/100 in demonstration scenario.', channel: 'Simulated SMS / Radio', sender: 'THADAM Demo Operations', acknowledged: false, acknowledged_by: null, created_at: '2026-12-21T03:00:00Z', simulated: true },
  { id: 2, title: 'Thermal Anomaly Advisory – Lahaul-Spiti (Demo)', severity: 'Warning', category: 'Thermal Anomaly', region: 'Himachal Pradesh', message: 'Simulated warming trend driving higher inflow in Gepang Gath Lake prototype.', channel: 'Simulated Portal', sender: 'THADAM Demo Operations', acknowledged: false, acknowledged_by: null, created_at: '2026-12-20T18:00:00Z', simulated: true },
];

export const DEMO_TEAMS: RescueTeam[] = [
  { id: 1, name: 'Alpha Mountain Response', unit_type: 'NDRF', region: 'Sikkim', base_location: 'Mangan Staging Base', latitude: 27.512, longitude: 88.535, personnel_count: 28, availability: 'Deployed', equipment_summary: 'Rafts, sat phones, rope kits (demo)', contact_channel: 'Simulated VHF Ch-4' },
  { id: 2, name: 'Garhwal Drone Recon', unit_type: 'Drone Recon', region: 'Uttarakhand', base_location: 'Joshimath Hub', latitude: 30.556, longitude: 79.568, personnel_count: 8, availability: 'Available', equipment_summary: 'Mapping UAVs, thermal payloads (demo)', contact_channel: 'Simulated VHF Ch-6' },
];

export const DEMO_TASKS: RescueTask[] = [
  { id: 1, title: 'Verify Chungthang Ridge Shelter Capacity', region: 'Sikkim', location_name: 'Chungthang Ridge Shelter', priority: 'Critical', status: 'In Progress', assigned_team_id: 1, assigned_team_name: 'Alpha Mountain Response', resources_needed: 'VHF radios, lighting kits', notes: 'Simulated readiness check.' },
];

export const DEMO_ACTIVITIES: MonitoringActivity[] = [
  { id: 1, region: 'Sikkim', activity_type: 'Risk Assessment', description: 'Prototype rule-based score updated for South Lhonak Lake (fallback demo mode).', actor: 'THADAM System', created_at: '2026-12-21T03:15:00Z' },
];
