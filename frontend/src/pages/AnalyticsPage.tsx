import React, { useEffect, useState } from 'react';
import { BarChart3, Database, Download } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { downloadCSV } from '@/lib/utils';

export const AnalyticsPage: React.FC = () => {
  const { region } = useAppContext();
  const [yearFrom, setYearFrom] = useState(2020);
  const [yearTo, setYearTo] = useState(2026);
  const [data, setData] = useState<{
    lake_series: { year: number; total_area_ha: number; avg_water_level: number; avg_temp_c: number }[];
    glacier_summary: { name: string; region: string; area_km2: number; retreat_rate_m_yr: number; mass_balance_mwe: number }[];
    observation_counts: { year: number; observations: number }[];
    exposure_by_settlement: { name: string; region: string; population: number; vulnerability_index: number; category: string }[];
    alerts_by_severity: { severity: string; count: number }[];
    tasks_summary: { pending: number; in_progress: number; completed: number };
    data_sources: { name: string; type: string; status: string }[];
  } | null>(null);

  useEffect(() => {
    api
      .getAnalyticsTimeseries(region, yearFrom, yearTo)
      .then(setData)
      .catch(async () => {
        const lakes = await api.getLakes(region);
        const glaciers = await api.getGlaciers(region);
        const settlements = await api.getSettlements(region);
        setData({
          lake_series: lakes[0]?.historical_series.map((p) => ({
            year: p.year,
            total_area_ha: p.area_ha,
            avg_water_level: p.water_level_idx,
            avg_temp_c: p.temp_c,
          })) || [],
          glacier_summary: glaciers.map((g) => ({
            name: g.name,
            region: g.region,
            area_km2: g.area_km2,
            retreat_rate_m_yr: g.retreat_rate_m_yr,
            mass_balance_mwe: g.mass_balance_mwe,
          })),
          observation_counts: [
            { year: 2021, observations: 5 },
            { year: 2023, observations: 5 },
            { year: 2025, observations: 5 },
            { year: 2026, observations: 5 },
          ],
          exposure_by_settlement: settlements.map((s) => ({
            name: s.name,
            region: s.region,
            population: s.population,
            vulnerability_index: s.vulnerability_index,
            category: s.vulnerability_category,
          })),
          alerts_by_severity: [{ severity: 'Critical', count: 1 }, { severity: 'Warning', count: 1 }],
          tasks_summary: { pending: 2, in_progress: 1, completed: 1 },
          data_sources: [
            { name: 'THADAM Demonstration Seed', type: 'Sample / Prototype', status: 'Active (Fallback)' },
            { name: 'Open-Meteo Public API', type: 'Real Weather Feed', status: 'Optional Live Fetch' },
          ],
        });
      });
  }, [region, yearFrom, yearTo]);

  const handleExport = (dataset: 'lakes' | 'glaciers' | 'settlements' | 'alerts') => {
    const url = api.csvExportUrl(dataset, region);
    window.open(url, '_blank', 'noopener,noreferrer');
    if (dataset === 'lakes' && data?.lake_series.length && !url.startsWith('http')) {
      downloadCSV(`thadam_${dataset}_demo.csv`, data.lake_series);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">Analytics</span>
          <h1 className="mt-1 text-2xl font-bold text-white">Data &amp; Environmental Analytics</h1>
          <p className="mt-1 text-sm text-[#A7B8C8]">
            Historical indicator trends, glacier retreat comparison, community exposure, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-sky-300/20 bg-[#0B2438] px-3 py-1.5 text-xs">
            <span className="text-[#A7B8C8]">Years:</span>
            <select value={yearFrom} onChange={(e) => setYearFrom(Number(e.target.value))} className="bg-transparent text-white outline-none">
              {[2020, 2021, 2022, 2023, 2024].map((y) => <option key={y} value={y} className="bg-[#0B2438]">{y}</option>)}
            </select>
            <span className="text-[#A7B8C8]">–</span>
            <select value={yearTo} onChange={(e) => setYearTo(Number(e.target.value))} className="bg-transparent text-white outline-none">
              {[2022, 2023, 2024, 2025, 2026].map((y) => <option key={y} value={y} className="bg-[#0B2438]">{y}</option>)}
            </select>
          </div>
          {(['lakes', 'glaciers', 'settlements', 'alerts'] as const).map((ds) => (
            <button
              key={ds}
              onClick={() => handleExport(ds)}
              className="flex items-center gap-1.5 rounded-xl border border-sky-300/25 bg-[#0B2438] px-3 py-1.5 text-xs font-medium text-white hover:border-[#38BDF8]"
            >
              <Download className="h-3.5 w-3.5 text-[#67E8F9]" /> {ds.toUpperCase()} CSV
            </button>
          ))}
        </div>
      </div>

      <DemoBanner text="Charts present structured demonstration trends for Sikkim, Uttarakhand, Himachal Pradesh, and Ladakh basins. Data source provenance is documented in the table below." />

      {data && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="thadam-card p-5">
              <h2 className="text-base font-bold text-white">Glacial Lake Area &amp; Water-Level Trend (Demo)</h2>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.lake_series}>
                    <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="year" stroke="#A7B8C8" fontSize={12} />
                    <YAxis stroke="#A7B8C8" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }} />
                    <Legend />
                    <Area type="monotone" dataKey="total_area_ha" name="Total Area (ha)" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.22} />
                    <Area type="monotone" dataKey="avg_water_level" name="Avg Water-Level Idx" stroke="#14B8A6" fill="#14B8A6" fillOpacity={0.18} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="thadam-card p-5">
              <h2 className="text-base font-bold text-white">Glacier Retreat Rate Comparison (Demo m/yr)</h2>
              <div className="mt-4 h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.glacier_summary} margin={{ bottom: 18 }}>
                    <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#A7B8C8" fontSize={10} interval={0} angle={-18} textAnchor="end" height={64} />
                    <YAxis stroke="#A7B8C8" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }} />
                    <Bar dataKey="retreat_rate_m_yr" name="Retreat (m/yr)" fill="#F59E0B" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="thadam-card p-5">
              <h2 className="text-base font-bold text-white">Average Basin Temperature Trend (Demo °C)</h2>
              <div className="mt-4 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.lake_series}>
                    <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="year" stroke="#A7B8C8" fontSize={12} />
                    <YAxis stroke="#A7B8C8" fontSize={12} unit="°C" />
                    <Tooltip contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }} />
                    <Line type="monotone" dataKey="avg_temp_c" name="Mean Temp (°C)" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="thadam-card p-5">
              <h2 className="flex items-center gap-2 text-base font-bold text-white">
                <BarChart3 className="h-4 w-4 text-[#34D399]" /> Settlement Population Exposure (Demo)
              </h2>
              <div className="mt-4 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.exposure_by_settlement}>
                    <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#A7B8C8" fontSize={10} interval={0} angle={-15} textAnchor="end" height={52} />
                    <YAxis stroke="#A7B8C8" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }} />
                    <Bar dataKey="population" name="Est. Population" fill="#34D399" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="thadam-card p-5">
            <h2 className="flex items-center gap-2 text-base font-bold text-white">
              <Database className="h-4 w-4 text-[#67E8F9]" /> Data Source Registry &amp; Verification Status
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[#A7B8C8]">
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2 pr-3">Classification</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.data_sources.map((src) => (
                    <tr key={src.name}>
                      <td className="py-2.5 pr-3 font-semibold text-white">{src.name}</td>
                      <td className="py-2.5 pr-3 text-[#A7B8C8]">{src.type}</td>
                      <td className="py-2 text-[#67E8F9]">{src.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
