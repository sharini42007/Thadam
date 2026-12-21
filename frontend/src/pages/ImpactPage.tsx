import React, { useEffect, useState } from 'react';
import { Building2, HeartPulse, Route as RouteIcon, School, Users } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { GlacialLake, InfrastructureItem, Settlement } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { StatCard } from '@/components/shared/StatCard';
import { ThadamMap } from '@/components/maps/ThadamMap';
import { riskBadgeClass } from '@/lib/utils';

export const ImpactPage: React.FC = () => {
  const { region } = useAppContext();
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [infrastructure, setInfrastructure] = useState<InfrastructureItem[]>([]);
  const [lakes, setLakes] = useState<GlacialLake[]>([]);
  const [selected, setSelected] = useState<Settlement | null>(null);
  const [filterCat, setFilterCat] = useState<string>('All');

  useEffect(() => {
    api.getSettlements(region).then((items) => {
      setSettlements(items);
      if (items.length > 0) setSelected(items[0]);
    });
    api.getInfrastructure(region).then(setInfrastructure);
    api.getLakes(region).then(setLakes);
  }, [region]);

  const filtered = settlements.filter(
    (s) => filterCat === 'All' || s.vulnerability_category === filterCat
  );

  const totalPop = filtered.reduce((sum, s) => sum + s.population, 0);
  const bridges = filtered.reduce((sum, s) => sum + s.bridges_exposed, 0);
  const schools = filtered.reduce((sum, s) => sum + s.schools_exposed, 0);
  const hospitals = filtered.reduce((sum, s) => sum + s.hospitals_exposed, 0);

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">Module 03</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Impact — Community Vulnerability Mapping</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Inspect potentially exposed downstream settlements, roads, bridges, schools, hospitals, and safe shelters.
        </p>
      </div>

      <DemoBanner text="Population figures, arrival times, and infrastructure exposure counts are sample demonstration records intended to illustrate geospatial impact analysis." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Est. Population Exposed" value={totalPop.toLocaleString()} sublabel={`${filtered.length} settlements shown`} icon={Users} accent="warn" badge="Demo" />
        <StatCard label="Bridges in Corridor" value={bridges} sublabel="Sample critical crossings" icon={RouteIcon} accent="danger" />
        <StatCard label="Schools Identified" value={schools} sublabel="Candidate muster sites" icon={School} accent="glacier" />
        <StatCard label="Health Facilities" value={hospitals} sublabel="Triage & clinics" icon={HeartPulse} accent="green" />
      </div>

      {/* Vulnerability filter pills */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Very High', 'High', 'Moderate', 'Low'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              filterCat === cat
                ? 'border-[#38BDF8] bg-[#38BDF8]/20 text-white'
                : 'border-white/10 bg-[#0B2438] text-[#A7B8C8] hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <ThadamMap
            lakes={lakes}
            settlements={filtered}
            infrastructure={infrastructure}
            heightClass="h-[460px]"
            layers={{ lakes: true, drainage: true, settlements: true, infrastructure: true, riskZones: true }}
            onSelectSettlement={(s) => setSelected(s)}
          />
        </div>

        <div className="space-y-4 xl:col-span-4">
          {selected && (
            <div className="thadam-card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#67E8F9]">
                    Selected Settlement
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-white">{selected.name}</h2>
                  <p className="text-xs text-[#A7B8C8]">{selected.region} • {selected.basin}</p>
                </div>
                <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${riskBadgeClass(selected.vulnerability_category)}`}>
                  {selected.vulnerability_category}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Population (Demo)</div>
                  <div className="mt-1 text-base font-bold text-white">{selected.population.toLocaleString()}</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Vulnerability Index</div>
                  <div className="mt-1 text-base font-bold text-[#F59E0B]">{selected.vulnerability_index}/100</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Distance to Lake</div>
                  <div className="mt-1 text-base font-bold text-white">{selected.distance_from_lake_km} km</div>
                </div>
                <div className="rounded-xl bg-[#071B2C]/75 p-3">
                  <div className="text-[#A7B8C8]">Est. Arrival Time</div>
                  <div className="mt-1 text-base font-bold text-[#EF4444]">~{selected.estimated_flood_arrival_min} min</div>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-xs">
                <div className="font-semibold text-[#34D399]">Nearest Designated Shelter (Demo)</div>
                <div className="mt-0.5 text-white">{selected.nearest_shelter}</div>
              </div>
            </div>
          )}

          <div className="thadam-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-white">
              <Building2 className="h-4 w-4 text-[#67E8F9]" /> Critical Infrastructure ({infrastructure.length})
            </h3>
            <div className="mt-3 max-h-[240px] space-y-2 overflow-y-auto pr-1">
              {infrastructure.map((inf) => (
                <div key={inf.id} className="flex items-center justify-between rounded-xl bg-[#071B2C]/70 px-3 py-2 text-xs">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{inf.name}</div>
                    <div className="capitalize text-[#A7B8C8]">{inf.infra_type} • {inf.region}</div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${riskBadgeClass(inf.exposure_level)}`}>
                    {inf.exposure_level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Settlements table */}
      <div className="thadam-card p-5">
        <h3 className="text-base font-bold text-white">Downstream Settlement Exposure Table (Demo)</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#A7B8C8]">
                <th className="py-2 pr-3">Settlement</th>
                <th className="py-2 pr-3">Region</th>
                <th className="py-2 pr-3">Population</th>
                <th className="py-2 pr-3">Elevation</th>
                <th className="py-2 pr-3">Roads / Bridges</th>
                <th className="py-2 pr-3">Schools / Clinics</th>
                <th className="py-2">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((s) => (
                <tr key={s.id} onClick={() => setSelected(s)} className="cursor-pointer transition hover:bg-white/5">
                  <td className="py-2.5 pr-3 font-semibold text-white">{s.name}</td>
                  <td className="py-2.5 pr-3 text-[#A7B8C8]">{s.region}</td>
                  <td className="py-2.5 pr-3 text-white">{s.population.toLocaleString()}</td>
                  <td className="py-2.5 pr-3 text-[#A7B8C8]">{s.elevation_m.toLocaleString()} m</td>
                  <td className="py-2.5 pr-3 text-[#A7B8C8]">{s.roads_exposed} / {s.bridges_exposed}</td>
                  <td className="py-2.5 pr-3 text-[#A7B8C8]">{s.schools_exposed} / {s.hospitals_exposed}</td>
                  <td className="py-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${riskBadgeClass(s.vulnerability_category)}`}>
                      {s.vulnerability_category}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
