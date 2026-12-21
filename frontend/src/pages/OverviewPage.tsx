import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  Clock,
  Droplets,
  Mountain,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { AlertItem, GlacialLake, Glacier, MonitoringActivity } from '@/types';
import { StatCard } from '@/components/shared/StatCard';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { GlacierScene3D } from '@/components/three/GlacierScene3D';
import { ThadamMap } from '@/components/maps/ThadamMap';
import { formatDateTime, riskBadgeClass, riskHexColor, severityBadgeClass } from '@/lib/utils';

export const OverviewPage: React.FC = () => {
  const { region } = useAppContext();
  const [kpis, setKpis] = useState({
    glaciers_monitored: 6,
    glacial_lakes_observed: 6,
    high_risk_lakes: 4,
    vulnerable_settlements: 8,
    population_exposed: 40230,
    active_alerts: 2,
    response_teams: 5,
    available_teams: 3,
  });
  const [riskDist, setRiskDist] = useState<{ category: string; count: number }[]>([]);
  const [trends, setTrends] = useState<{ year: number; total_lake_area_ha: number; avg_temp_c: number }[]>([]);
  const [activities, setActivities] = useState<MonitoringActivity[]>([]);
  const [glaciers, setGlaciers] = useState<Glacier[]>([]);
  const [lakes, setLakes] = useState<GlacialLake[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);

  useEffect(() => {
    api.getOverview(region).then((res) => {
      setKpis(res.kpis);
      setRiskDist(res.risk_distribution);
      setTrends(res.yearly_trends);
      setActivities(res.recent_activities);
    });
    api.getGlaciers(region).then(setGlaciers);
    api.getLakes(region).then(setLakes);
    api.getAlerts(region).then(setAlerts);
  }, [region]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Environmental Intelligence Overview</h1>
          <p className="mt-1 text-sm text-[#A7B8C8]">
            Integrated monitoring snapshot for <span className="font-semibold text-[#67E8F9]">{region}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/dashboard/predict"
            className="rounded-xl bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#071B2C] transition hover:bg-[#67E8F9]"
          >
            Run Risk Assessment
          </Link>
          <Link
            to="/dashboard/watch"
            className="rounded-xl border border-sky-300/25 bg-[#0B2438] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#38BDF8]"
          >
            Open Watch Map
          </Link>
        </div>
      </div>

      <DemoBanner text="Displayed glacier boundaries, glacial lake indicators, alerts, and team statuses are prototype demonstration records seeded for competition evaluation. Optional live mountain weather is available inside THADAM Watch." />

      {/* 6 KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Glaciers Monitored" value={kpis.glaciers_monitored} sublabel="Tracked demo polygons" icon={Mountain} accent="ice" badge="Demo" />
        <StatCard label="Glacial Lakes" value={kpis.glacial_lakes_observed} sublabel={`${kpis.high_risk_lakes} elevated watch`} icon={Droplets} accent="glacier" badge="Demo" />
        <StatCard label="Risk Overview" value={`${kpis.high_risk_lakes} Elevated`} sublabel="High / Very High tier" icon={Activity} accent="warn" />
        <StatCard label="Vulnerable Sites" value={kpis.vulnerable_settlements} sublabel={`${kpis.population_exposed.toLocaleString()} est. pop.`} icon={Users} accent="teal" />
        <StatCard label="Active Alerts" value={kpis.active_alerts} sublabel="Unacknowledged demo" icon={Bell} accent="danger" />
        <StatCard label="Response Teams" value={kpis.response_teams} sublabel={`${kpis.available_teams} available`} icon={ShieldAlert} accent="green" />
      </div>

      {/* 3D + Map row */}
      <div className="grid gap-6 xl:grid-cols-12">
        <div className="thadam-card p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Interactive 3D Glacier Explorer</h2>
              <p className="text-xs text-[#A7B8C8]">Conceptual mountain terrain, glacier tongue &amp; proglacial lake</p>
            </div>
            <Link to="/dashboard/watch" className="text-xs font-semibold text-[#38BDF8] hover:text-[#67E8F9]">
              Inspect →
            </Link>
          </div>
          <GlacierScene3D
            compact
            showControls
            lakeName={lakes[0]?.name || 'South Lhonak Lake'}
            lakeRiskLabel={`${lakes[0]?.risk_category || 'Very High'} Demo Tier`}
          />
        </div>

        <div className="thadam-card p-5 xl:col-span-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Regional Monitoring Map</h2>
              <p className="text-xs text-[#A7B8C8]">OpenStreetMap base with demo glacier, lake &amp; drainage overlays</p>
            </div>
            <Link to="/dashboard/watch" className="text-xs font-semibold text-[#38BDF8] hover:text-[#67E8F9]">
              Full Layers →
            </Link>
          </div>
          <ThadamMap
            glaciers={glaciers}
            lakes={lakes}
            heightClass="h-[320px]"
            layers={{ glaciers: true, lakes: true, drainage: true, riskZones: true }}
          />
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="thadam-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Total Observed Lake Surface Area Trend (Demo)</h2>
              <p className="text-xs text-[#A7B8C8]">Aggregated sample hectares (2020–2026) across selected region</p>
            </div>
            <span className="rounded-full bg-[#38BDF8]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#67E8F9]">
              Sample Series
            </span>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends}>
                <defs>
                  <linearGradient id="lakeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="year" stroke="#A7B8C8" fontSize={12} />
                <YAxis stroke="#A7B8C8" fontSize={12} unit=" ha" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10, color: '#F8FAFC' }}
                />
                <Area type="monotone" dataKey="total_lake_area_ha" name="Lake Area (ha)" stroke="#38BDF8" strokeWidth={2.5} fill="url(#lakeAreaGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="thadam-card p-5 lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-bold text-white">GLOF Risk Category Distribution</h2>
            <p className="text-xs text-[#A7B8C8]">Prototype rule-based tiers for observed lakes</p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskDist}>
                <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="category" stroke="#A7B8C8" fontSize={11} />
                <YAxis stroke="#A7B8C8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10, color: '#F8FAFC' }}
                />
                <Bar dataKey="count" name="Lakes" radius={[8, 8, 0, 0]}>
                  {riskDist.map((entry) => (
                    <Cell key={entry.category} fill={riskHexColor(entry.category)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom: Recent Observations + Latest Alerts + Timeline */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="thadam-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Monitored Glacial Lakes</h3>
            <Link to="/dashboard/watch" className="text-xs text-[#38BDF8] hover:underline">View all</Link>
          </div>
          <div className="space-y-2.5">
            {lakes.slice(0, 4).map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-xl border border-white/8 bg-[#071B2C]/65 px-3.5 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{l.name}</div>
                  <div className="text-[11px] text-[#A7B8C8]">{l.region} • {l.area_ha} ha</div>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${riskBadgeClass(l.risk_category)}`}>
                  {l.risk_category}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="thadam-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Latest Simulated Alerts</h3>
            <Link to="/dashboard/connect" className="text-xs text-[#38BDF8] hover:underline">Manage</Link>
          </div>
          <div className="space-y-2.5">
            {alerts.slice(0, 3).map((a) => (
              <div key={a.id} className="rounded-xl border border-white/8 bg-[#071B2C]/65 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityBadgeClass(a.severity)}`}>
                    {a.severity}
                  </span>
                  <span className="text-[10px] text-[#A7B8C8]">{a.region}</span>
                </div>
                <p className="mt-1.5 text-xs font-semibold text-white">{a.title}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-[#A7B8C8]">{a.message}</p>
              </div>
            ))}
            {alerts.length === 0 && (
              <p className="text-xs text-[#A7B8C8]">No alerts logged for this region.</p>
            )}
          </div>
        </div>

        <div className="thadam-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-white">
              <Clock className="h-4 w-4 text-[#67E8F9]" /> Monitoring Activity
            </h3>
            <Link to="/dashboard/analytics" className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:underline">
              Analytics <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {activities.slice(0, 5).map((act) => (
              <div key={act.id} className="flex gap-3 border-l-2 border-[#38BDF8]/40 pl-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="font-semibold text-[#67E8F9]">{act.activity_type}</span>
                    <span className="text-[#A7B8C8]">• {act.region}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#F8FAFC]">{act.description}</p>
                  <p className="text-[10px] text-[#A7B8C8]">{formatDateTime(act.created_at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
