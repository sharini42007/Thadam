import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/lib/api';
import type { GlacialLake, RiskAssessmentResult } from '@/types';
import { DemoBanner } from '@/components/shared/DemoBanner';
import { formatDateTime, riskBadgeClass, riskHexColor } from '@/lib/utils';

export const PredictPage: React.FC = () => {
  const { region } = useAppContext();
  const [lakes, setLakes] = useState<GlacialLake[]>([]);
  const [lakeId, setLakeId] = useState<number>(1);
  const [areaHa, setAreaHa] = useState<number>(162);
  const [waterLevel, setWaterLevel] = useState<number>(84);
  const [tempTrend, setTempTrend] = useState<number>(1.42);
  const [glacierChange, setGlacierChange] = useState<number>(86);
  const [terrainFactor, setTerrainFactor] = useState<number>(78);
  const [histEvents, setHistEvents] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RiskAssessmentResult | null>(null);
  const [history, setHistory] = useState<RiskAssessmentResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getLakes(region).then((items) => {
      setLakes(items);
      if (items.length > 0) applyLakeDefaults(items[0]);
    });
    api.getAssessments(region).then((list) => {
      setHistory(list);
      if (list.length > 0 && !result) setResult(list[0]);
    });
  }, [region]);

  const applyLakeDefaults = (lake: GlacialLake) => {
    setLakeId(lake.id);
    setAreaHa(lake.area_ha);
    setWaterLevel(lake.water_level_index);
    setTempTrend(lake.temp_trend_c_decade);
    setGlacierChange(lake.glacier_change_index);
    setTerrainFactor(Math.min(100, Math.round(lake.drainage_slope_deg * 3.8)));
  };

  const handleSelectLake = (id: number) => {
    const found = lakes.find((l) => l.id === id);
    if (found) applyLakeDefaults(found);
  };

  const handleAssess = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await api.runRiskAssessment({
        lake_id: lakeId,
        lake_area_ha: areaHa,
        water_level_indicator: waterLevel,
        temperature_trend: tempTrend,
        glacier_change_indicator: glacierChange,
        terrain_drainage_factor: terrainFactor,
        historical_event_count: histEvents,
      });
      setResult(res);
      setHistory((prev) => [res, ...prev.slice(0, 9)]);
    } catch (err) {
      setError(
        err instanceof Error
          ? `Could not reach backend assessment API (${err.message}). Start the FastAPI server to persist new assessments.`
          : 'Assessment request failed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const resetInputs = () => {
    const found = lakes.find((l) => l.id === lakeId);
    if (found) applyLakeDefaults(found);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#F59E0B]">Module 02</span>
        <h1 className="mt-1 text-2xl font-bold text-white">THADAM Predict — GLOF Risk Assessment</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Transparent, configurable rule-based prototype model evaluating multi-factor glacial lake hazard indicators.
        </p>
      </div>

      <DemoBanner
        tone="warning"
        title="Prototype / Demo Risk Model Disclaimer"
        text="This module uses a transparent weighted heuristic for educational and competition demonstration. It does NOT claim scientifically validated prediction or operational accuracy. Real GLOF risk management requires hydrodynamic modelling, bathymetry, and verified field/satellite datasets."
      />

      <div className="grid gap-6 xl:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleAssess} className="thadam-card space-y-4 p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white">Assessment Inputs</h2>
            <button
              type="button"
              onClick={resetInputs}
              className="flex items-center gap-1 text-xs text-[#67E8F9] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset to Lake Defaults
            </button>
          </div>

          <div>
            <label className="text-xs font-medium text-[#A7B8C8]">Select Glacial Lake</label>
            <select
              value={lakeId}
              onChange={(e) => handleSelectLake(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2.5 text-sm text-white outline-none focus:border-[#38BDF8]"
            >
              {lakes.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.region})
                </option>
              ))}
            </select>
          </div>

          <SliderInput
            label="Lake Area (hectares)"
            value={areaHa}
            min={5}
            max={250}
            step={1}
            display={`${areaHa.toFixed(1)} ha`}
            onChange={setAreaHa}
          />
          <SliderInput
            label="Water-Level Indicator (0–100)"
            value={waterLevel}
            min={0}
            max={100}
            step={1}
            display={`${waterLevel}/100`}
            onChange={setWaterLevel}
          />
          <SliderInput
            label="Temperature Trend (°C / decade)"
            value={tempTrend}
            min={-0.5}
            max={2.5}
            step={0.05}
            display={`${tempTrend >= 0 ? '+' : ''}${tempTrend.toFixed(2)} °C`}
            onChange={setTempTrend}
          />
          <SliderInput
            label="Glacier Change & Calving Indicator"
            value={glacierChange}
            min={0}
            max={100}
            step={1}
            display={`${glacierChange}/100`}
            onChange={setGlacierChange}
          />
          <SliderInput
            label="Terrain & Drainage Slope Context"
            value={terrainFactor}
            min={0}
            max={100}
            step={1}
            display={`${terrainFactor}/100`}
            onChange={setTerrainFactor}
          />
          <SliderInput
            label="Historical Observation Events"
            value={histEvents}
            min={0}
            max={6}
            step={1}
            display={`${histEvents} events`}
            onChange={setHistEvents}
          />

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#14B8A6] py-3 text-sm font-bold text-[#071B2C] transition hover:opacity-95 disabled:opacity-60"
          >
            <Play className="h-4 w-4" />
            {loading ? 'Running Prototype Assessment...' : 'Compute Demo Risk Assessment'}
          </button>
        </form>

        {/* Results Panel */}
        <div className="space-y-6 xl:col-span-7">
          {result ? (
            <div className="thadam-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#67E8F9]">
                    Assessment Result • {result.confidence_label}
                  </div>
                  <h2 className="mt-1 text-xl font-bold text-white">{result.lake_name}</h2>
                  <p className="text-xs text-[#A7B8C8]">
                    {result.region} • Assessed: {formatDateTime(result.assessed_at)}
                  </p>
                </div>
                <div className="text-right">
                  <div
                    className="text-4xl font-extrabold"
                    style={{ color: riskHexColor(result.category) }}
                  >
                    {result.score}
                    <span className="text-lg text-[#A7B8C8]">/100</span>
                  </div>
                  <span
                    className={`mt-1 inline-block rounded-full border px-3 py-0.5 text-xs font-bold ${riskBadgeClass(
                      result.category
                    )}`}
                  >
                    {result.category} Risk (Demo)
                  </span>
                </div>
              </div>

              <p className="mt-4 rounded-xl border border-white/10 bg-[#071B2C]/70 p-3.5 text-xs leading-relaxed text-[#D4E3F0]">
                {result.explanation}
              </p>

              <h3 className="mt-5 text-sm font-bold text-white">Contributing Indicator Breakdown</h3>
              <div className="mt-2 h-[220px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.contributing_factors} layout="vertical" margin={{ left: 20 }}>
                    <CartesianGrid stroke="rgba(167,184,200,0.12)" strokeDasharray="3 3" />
                    <XAxis type="number" stroke="#A7B8C8" fontSize={11} domain={[0, 30]} />
                    <YAxis type="category" dataKey="label" stroke="#A7B8C8" fontSize={11} width={145} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0B2438', borderColor: 'rgba(103,232,249,0.3)', borderRadius: 10 }}
                    />
                    <Bar dataKey="weighted_contribution" name="Weighted Pts" fill="#38BDF8" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-sky-300/15 bg-[#071B2C]/65 p-4">
                  <div className="text-xs font-bold text-[#67E8F9]">Downstream Exposure Context</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A7B8C8]">
                    {result.downstream_exposure_summary}
                  </p>
                </div>
                <div className="rounded-xl border border-teal-400/20 bg-[#071B2C]/65 p-4">
                  <div className="text-xs font-bold text-[#34D399]">Recommended Monitoring Actions</div>
                  <ul className="mt-1.5 space-y-1.5 text-xs text-[#D4E3F0]">
                    {result.recommended_actions.map((act, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#34D399]" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="thadam-card flex h-64 items-center justify-center p-6 text-center text-sm text-[#A7B8C8]">
              <div>
                <Activity className="mx-auto h-10 w-10 text-[#38BDF8]" />
                <p className="mt-3">Run a demonstration assessment to inspect weighted factor breakdown.</p>
              </div>
            </div>
          )}

          {/* Assessment History */}
          <div className="thadam-card p-5">
            <h3 className="text-sm font-bold text-white">Recent Assessment History</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[#A7B8C8]">
                    <th className="py-2 pr-3">Lake</th>
                    <th className="py-2 pr-3">Region</th>
                    <th className="py-2 pr-3">Score</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {history.slice(0, 6).map((h) => (
                    <tr
                      key={h.id}
                      onClick={() => setResult(h)}
                      className="cursor-pointer transition hover:bg-white/5"
                    >
                      <td className="py-2 pr-3 font-semibold text-white">{h.lake_name}</td>
                      <td className="py-2 pr-3 text-[#A7B8C8]">{h.region}</td>
                      <td className="py-2 pr-3 font-bold text-[#67E8F9]">{h.score}</td>
                      <td className="py-2 pr-3">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${riskBadgeClass(h.category)}`}>
                          {h.category}
                        </span>
                      </td>
                      <td className="py-2 text-[#A7B8C8]">{formatDateTime(h.assessed_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SliderInput: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, display, onChange }) => (
  <div>
    <div className="flex items-center justify-between text-xs">
      <span className="font-medium text-[#A7B8C8]">{label}</span>
      <span className="font-bold text-[#67E8F9]">{display}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="mt-1.5 w-full accent-[#38BDF8]"
    />
  </div>
);
