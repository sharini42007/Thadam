import React, { useEffect, useState } from 'react';
import {
  Cloud,
  Droplets,
  Layers,
  Mountain,
  RefreshCw,
  Satellite,
  Thermometer,
  Wind,
} from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { GlacialLake, Glacier, LiveWeatherResponse, Settlement } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { ThadamMap, type MapLayerVisibility } from '@/components/maps/ThadamMap';
import { riskBadgeClass } from '@/lib/utils';

export const WatchPage: React.FC = () => {
  const { region, globalSearch } = useAppContext();
  const [glaciers, setGlaciers] = useState<Glacier[]>([]);
  const [lakes, setLakes] = useState<GlacialLake[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [selectedLake, setSelectedLake] = useState<GlacialLake | null>(null);
  const [compareYear, setCompareYear] = useState<number>(2020);
  const [weather, setWeather] = useState<LiveWeatherResponse | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [layers, setLayers] = useState<MapLayerVisibility>({
    glaciers: true,
    lakes: true,
    drainage: true,
    settlements: true,
    riskZones: true,
    terrainTiles: false,
  });

  useEffect(() => {
    api.getGlaciers(region, globalSearch).then(setGlaciers);
    api.getLakes(region, globalSearch).then((items) => {
      setLakes(items);
      if (items.length > 0) setSelectedLake((prev) => items.find((x) => x.id === prev?.id) || items[0]);
    });
    api.getSettlements(region).then(setSettlements);
  }, [region, globalSearch]);

  useEffect(() => {
    if (!selectedLake) return;
    setWeather(null);
    setWeatherLoading(true);
    api
      .getLakeWeather(selectedLake.id)
      .then(setWeather)
      .catch(() => setWeather(null))
      .finally(() => setWeatherLoading(false));
  }, [selectedLake]);

  const toggleLayer = (key: keyof MapLayerVisibility) =>
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  const comparePoint = selectedLake?.historical_series.find((p) => p.year === compareYear) || selectedLake?.historical_series[0];
  const latestPoint = selectedLake?.historical_series[selectedLake.historical_series.length - 1];
  const areaDelta =
    comparePoint && latestPoint ? (latestPoint.area_ha - comparePoint.area_ha).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">Module 01</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Watch — Glacier &amp; Lake Monitoring</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Explore glacier boundaries, glacial lake changes, drainage channels, and historical observation comparisons.
        </p>
      </div>

      <DemoBanner text="Satellite observation cards, glacier polygons, and lake time-series shown below are clearly labelled demonstration records. Weather panel optionally pulls real-time mountain telemetry from Open-Meteo when reachable." />

      {/* Layer Controls Bar */}
      <div className="thadam-card flex flex-wrap items-center gap-2 p-3">
        <span className="flex items-center gap-1.5 px-2 text-xs font-semibold text-[#67E8F9]">
          <Layers className="h-4 w-4" /> Map Layers:
        </span>
        {(
          [
            ['glaciers', 'Glacier Boundaries'],
            ['lakes', 'Glacial Lakes'],
            ['drainage', 'Rivers & Drainage'],
            ['settlements', 'Settlements'],
            ['riskZones', 'Buffer Zones'],
            ['terrainTiles', 'Topo Terrain Tiles'],
          ] as [keyof MapLayerVisibility, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => toggleLayer(key)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              layers[key]
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/20 text-white'
                : 'border-white/10 bg-white/5 text-[#A7B8C8] hover:text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Map */}
        <div className="xl:col-span-8">
          <ThadamMap
            glaciers={glaciers}
            lakes={lakes}
            settlements={settlements}
            layers={layers}
            heightClass="h-[490px]"
            onSelectLake={(l) => setSelectedLake(l)}
          />
        </div>

        {/* Selected Lake & Weather Inspection Panel */}
        <div className="space-y-4 xl:col-span-4">
          {selectedLake ? (
            <div className="thadam-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#67E8F9]">
                    {selectedLake.code} • {selectedLake.region}
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-white">{selectedLake.name}</h2>
                  <p className="text-xs text-[#A7B8C8]">{selectedLake.lake_type} • {selectedLake.elevation_m.toLocaleString()} m</p>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${riskBadgeClass(selectedLake.risk_category)}`}>
                  {selectedLake.risk_category}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Lake Area</div>
                  <div className="mt-1 text-base font-bold text-white">{selectedLake.area_ha} ha</div>
                  <div className="text-[10px] text-[#F59E0B]">+{selectedLake.area_change_pct_5yr}% (5yr demo)</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Est. Volume</div>
                  <div className="mt-1 text-base font-bold text-white">{selectedLake.estimated_volume_mcm} MCM</div>
                  <div className="text-[10px] text-[#A7B8C8]">Freeboard: {selectedLake.dam_freeboard_m} m</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Water-Level Index</div>
                  <div className="mt-1 text-base font-bold text-[#38BDF8]">{selectedLake.water_level_index}/100</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Temp Trend</div>
                  <div className="mt-1 text-base font-bold text-[#F59E0B]">{selectedLake.temp_trend_c_decade > 0 ? '+' : ''}{selectedLake.temp_trend_c_decade}°C/dec</div>
                </div>
              </div>

              {/* Historical Comparison Slider */}
              <div className="mt-4 rounded-xl border border-sky-300/15 bg-[#071B2C]/65 p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Historical Comparison</span>
                  <span className="text-[#67E8F9]">{compareYear} → {latestPoint?.year}</span>
                </div>
                <input
                  type="range"
                  min={selectedLake.historical_series[0]?.year || 2020}
                  max={(latestPoint?.year || 2026) - 1}
                  value={compareYear}
                  onChange={(e) => setCompareYear(Number(e.target.value))}
                  className="mt-2 w-full accent-[#38BDF8]"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A7B8C8]">
                  <span>{comparePoint?.area_ha} ha ({compareYear})</span>
                  <span className="font-semibold text-[#F59E0B]">Δ +{areaDelta} ha</span>
                </div>
              </div>

              {/* Satellite Demo Concept Box */}
              <div className="mt-4 rounded-xl border border-sky-300/15 bg-gradient-to-br from-[#0F2D45] to-[#071B2C] p-3.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9]">
                  <Satellite className="h-4 w-4" />
                  Satellite Scene Panel (Demo Concept)
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#A7B8C8]">
                  Placeholder metadata for Copernicus Sentinel-2 (10 m optical) &amp; Sentinel-1 SAR
                  change-detection pipeline. Live tile ingestion is not connected in this prototype.
                </p>
              </div>
            </div>
          ) : null}

          {/* Optional Live Weather Panel (Open-Meteo) */}
          <div className="thadam-card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Cloud className="h-4 w-4 text-[#38BDF8]" />
                Current Basin Weather
              </div>
              {weather && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    weather.is_live
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {weather.is_live ? 'LIVE Open-Meteo' : 'Offline Fallback'}
                </span>
              )}
            </div>
            {weatherLoading ? (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#A7B8C8]">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Fetching mountain conditions...
              </div>
            ) : weather ? (
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-lg bg-[#071B2C]/75 p-2 text-center">
                  <Thermometer className="mx-auto h-3.5 w-3.5 text-[#38BDF8]" />
                  <div className="mt-1 font-bold text-white">{weather.temperature_c ?? '—'}°C</div>
                </div>
                <div className="rounded-lg bg-[#071B2C]/75 p-2 text-center">
                  <Droplets className="mx-auto h-3.5 w-3.5 text-[#67E8F9]" />
                  <div className="mt-1 font-bold text-white">{weather.precipitation_mm ?? '—'} mm</div>
                </div>
                <div className="rounded-lg bg-[#071B2C]/75 p-2 text-center">
                  <Wind className="mx-auto h-3.5 w-3.5 text-[#34D399]" />
                  <div className="mt-1 font-bold text-white">{weather.wind_speed_kmh ?? '—'} km/h</div>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-[#A7B8C8]">Select a glacial lake to inspect weather context.</p>
            )}
            {weather && <p className="mt-2 text-[10px] text-[#A7B8C8]">Source: {weather.source}</p>}
          </div>
        </div>
      </div>

      {/* Observation timeline chart + Glacier table */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="thadam-card p-5 lg:col-span-6">
          <h3 className="text-base font-bold text-white">
            {selectedLake ? `${selectedLake.name} — Area Timeline (Demo)` : 'Lake Timeline'}
          </h3>
          <p className="text-xs text-[#A7B8C8]">Annual sample surface area (hectares)</p>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={selectedLake?.historical_series || []}>
                <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="year" stroke="#A7B8C8" fontSize={12} />
                <YAxis stroke="#A7B8C8" fontSize={12} unit=" ha" />
                <Tooltip contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }} />
                <Line type="monotone" dataKey="area_ha" name="Area (ha)" stroke="#67E8F9" strokeWidth={2.5} dot={{ r: 4, fill: '#38BDF8' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="thadam-card p-5 lg:col-span-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <Mountain className="h-4 w-4 text-[#67E8F9]" /> Tracked Glaciers Directory (Demo)
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[#A7B8C8]">
                  <th className="py-2 pr-3">Glacier</th>
                  <th className="py-2 pr-3">Region</th>
                  <th className="py-2 pr-3">Area</th>
                  <th className="py-2 pr-3">Retreat</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {glaciers.map((g) => (
                  <tr key={g.id} className="hover:bg-white/5">
                    <td className="py-2.5 pr-3 font-semibold text-white">{g.name}</td>
                    <td className="py-2.5 pr-3 text-[#A7B8C8]">{g.region}</td>
                    <td className="py-2.5 pr-3 text-white">{g.area_km2} km²</td>
                    <td className="py-2.5 pr-3 text-[#F59E0B]">{g.retreat_rate_m_yr} m/yr</td>
                    <td className="py-2 text-[#67E8F9]">{g.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
