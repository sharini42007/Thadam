import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Compass, Mountain, Navigation, Route as RouteIcon } from 'lucide-react';
import { api } from '@/lib/api';
import type { GlacialLake, InfrastructureItem, RoutePlanResponse, Settlement } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { ThadamMap } from '@/components/maps/ThadamMap';

export const RoutePage: React.FC = () => {
  const [starts, setStarts] = useState<{ name: string; region: string; latitude: number; longitude: number; elevation_m: number }[]>([]);
  const [destinations, setDestinations] = useState<{ name: string; region: string; type: string; latitude: number; longitude: number; elevation_m: number; capacity?: number }[]>([]);
  const [startName, setStartName] = useState<string>('');
  const [endName, setEndName] = useState<string>('');
  const [avoidHazards, setAvoidHazards] = useState<boolean>(true);
  const [plan, setPlan] = useState<RoutePlanResponse | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('primary');
  const [loading, setLoading] = useState(false);
  const [lakes, setLakes] = useState<GlacialLake[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [infra, setInfra] = useState<InfrastructureItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getRouteLocations().then((res) => {
      setStarts(res.starts);
      setDestinations(res.destinations);
      if (res.starts.length > 0) setStartName(res.starts[0].name);
      if (res.destinations.length > 0) {
        const sikkimShelter = res.destinations.find((d) => d.region === res.starts[0]?.region) || res.destinations[0];
        setEndName(sikkimShelter.name);
      }
    });
    api.getLakes().then(setLakes);
    api.getSettlements().then(setSettlements);
    api.getInfrastructure().then(setInfra);
  }, []);

  const handlePlan = async () => {
    if (!startName || !endName) return;
    setLoading(true);
    setError(null);
    const startObj = starts.find((s) => s.name === startName);
    try {
      const res = await api.planRoute({
        region: startObj?.region || 'Sikkim',
        start_name: startName,
        end_name: endName,
        avoid_hazards: avoidHazards,
      });
      setPlan(res);
      setSelectedRouteId(res.routes.find((r) => r.recommended)?.id || res.routes[0].id);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Route simulation API unreachable (${err.message}). Ensure FastAPI backend is running.`
          : 'Failed to simulate route.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#34D399]">Module 04</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Route — Evacuation Planning</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Explore simulated evacuation corridors between downstream settlements and higher-elevation emergency shelters.
        </p>
      </div>

      <DemoBanner
        tone="warning"
        title="Simulated Route Disclaimer"
        text="All routes shown here are simulated paths generated for demonstration. Never treat any route as guaranteed safe during a real emergency without verified road status, field terrain inspection, and official disaster-authority instructions."
      />

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Route controls */}
        <div className="space-y-4 xl:col-span-4">
          <div className="thadam-card space-y-4 p-5">
            <h2 className="text-base font-bold text-white">Plan Evacuation Corridor</h2>

            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Starting Location (Settlement)</label>
              <select
                value={startName}
                onChange={(e) => setStartName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none focus:border-[#38BDF8]"
              >
                {starts.map((s) => (
                  <option key={s.name} value={s.name}>
                    {s.name} ({s.region} • {s.elevation_m} m)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[#A7B8C8]">Destination (Shelter / Facility)</label>
              <select
                value={endName}
                onChange={(e) => setEndName(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none focus:border-[#38BDF8]"
              >
                {destinations.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.region} • {d.type})
                  </option>
                ))}
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-white/10 bg-[#071B2C]/65 p-3 text-xs text-[#F8FAFC]">
              <input
                type="checkbox"
                checked={avoidHazards}
                onChange={(e) => setAvoidHazards(e.target.checked)}
                className="h-4 w-4 accent-[#34D399]"
              />
              Prefer simulated high-contour hazard avoidance
            </label>

            {error && (
              <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              onClick={handlePlan}
              disabled={loading || !startName || !endName}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#34D399] to-[#38BDF8] py-3 text-sm font-bold text-[#071B2C] transition hover:opacity-95 disabled:opacity-60"
            >
              <Navigation className="h-4 w-4" />
              {loading ? 'Calculating Simulated Routes...' : 'Generate Evacuation Routes'}
            </button>
          </div>

          {plan && (
            <div className="space-y-3">
              {plan.routes.map((r) => (
                <div
                  key={r.id}
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`thadam-card cursor-pointer p-4 transition ${
                    selectedRouteId === r.id ? 'border-[#34D399] bg-[#0F2D45]' : 'hover:border-sky-300/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-bold text-white">{r.label}</div>
                    {r.recommended && (
                      <span className="shrink-0 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-[#34D399]">
                        Suggested Demo
                      </span>
                    )}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-[#071B2C]/75 p-2">
                      <Compass className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <div className="mt-1 font-bold text-white">{r.distance_km} km</div>
                    </div>
                    <div className="rounded-lg bg-[#071B2C]/75 p-2">
                      <Clock className="h-3.5 w-3.5 text-[#67E8F9]" />
                      <div className="mt-1 font-bold text-white">{r.est_walk_min}m walk</div>
                    </div>
                    <div className="rounded-lg bg-[#071B2C]/75 p-2">
                      <Mountain className="h-3.5 w-3.5 text-[#34D399]" />
                      <div className="mt-1 font-bold text-white">+{r.elevation_gain_m} m</div>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between text-[11px]">
                    <span className="text-[#A7B8C8]">Vehicle est.: ~{r.est_vehicle_min} min</span>
                    <span className={r.hazard_zone_crossings > 0 ? 'flex items-center gap-1 text-[#F59E0B]' : 'text-[#34D399]'}>
                      {r.hazard_zone_crossings > 0 && <AlertTriangle className="h-3 w-3" />}
                      {r.hazard_zone_crossings} hazard crossings
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] text-[#A7B8C8]">{r.terrain_note}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        <div className="xl:col-span-8">
          <ThadamMap
            lakes={lakes}
            settlements={settlements}
            infrastructure={infra}
            routes={plan?.routes || []}
            selectedRouteId={selectedRouteId}
            heightClass="h-[520px]"
            layers={{
              lakes: true,
              drainage: true,
              settlements: true,
              infrastructure: true,
              riskZones: true,
              terrainTiles: true,
            }}
          />
          {!plan && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#A7B8C8]">
              <RouteIcon className="h-4 w-4 text-[#34D399]" />
              Select a start settlement and shelter destination, then click <strong className="text-white">Generate Evacuation Routes</strong> to visualize simulated paths.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
