import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, KeyRound, LogOut, Server, Shield } from 'lucide-react';
import { api, API_BASE_URL } from '@/lib/api';
import { useAppContext } from '@/context/AppContext';

export const SettingsPage: React.FC = () => {
  const { user, setUser, logout, backendStatus } = useAppContext();
  const [health, setHealth] = useState<{
    status: string;
    app: string;
    version: string;
    database_dialect: string;
    postgis_enabled: boolean;
    is_sqlite_fallback: boolean;
    timestamp: string;
  } | null>(null);

  const [email, setEmail] = useState('demo@thadam.org');
  const [password, setPassword] = useState('ThadamDemo2026');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth(null));
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthMsg(null);
    try {
      const res = await api.login(email, password);
      setUser(res.user, res.access_token);
      setAuthMsg(`Signed in as ${res.user.full_name} (${res.user.role}).`);
    } catch (err) {
      setAuthMsg(err instanceof Error ? err.message : 'Login failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-[#67E8F9]">System</span>
        <h1 className="mt-1 text-2xl font-bold text-white">Settings, Data Sources &amp; API Diagnostics</h1>
        <p className="mt-1 text-sm text-[#A7B8C8]">
          Inspect backend health, database dialect, environmental data integrations, and demo authentication.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Backend Health */}
        <div className="thadam-card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Server className="h-5 w-5 text-[#38BDF8]" /> Backend API &amp; Database Status
          </h2>
          <div className="mt-4 space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl bg-[#071B2C]/75 px-4 py-3">
              <span className="text-[#A7B8C8]">Connection State</span>
              <span className={`font-bold ${backendStatus === 'online' ? 'text-[#34D399]' : 'text-[#F59E0B]'}`}>
                {backendStatus === 'online' ? 'Connected (Live FastAPI)' : 'Offline Demo Fallback'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#071B2C]/75 px-4 py-3">
              <span className="text-[#A7B8C8]">API Endpoint Base</span>
              <span className="font-mono text-[#67E8F9]">{API_BASE_URL || 'Same-origin / Vite proxy'}</span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#071B2C]/75 px-4 py-3">
              <span className="text-[#A7B8C8]">Database Dialect</span>
              <span className="font-semibold text-white">
                {health ? `${health.database_dialect.toUpperCase()}${health.postgis_enabled ? ' + PostGIS' : ' (SQLite fallback)'}` : 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-[#071B2C]/75 px-4 py-3">
              <span className="text-[#A7B8C8]">Swagger API Docs</span>
              <a
                href={`${API_BASE_URL || 'http://localhost:8000'}/docs`}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#38BDF8] hover:underline"
              >
                Open /docs →
              </a>
            </div>
          </div>
        </div>

        {/* Demo Auth Card */}
        <div className="thadam-card p-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <KeyRound className="h-5 w-5 text-[#34D399]" /> Demo Coordinator Account
          </h2>
          {user ? (
            <div className="mt-4 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
                <CheckCircle2 className="h-6 w-6 text-[#34D399]" />
                <div>
                  <div className="text-sm font-bold text-white">{user.full_name}</div>
                  <div className="text-xs text-[#A7B8C8]">{user.email} • {user.role}</div>
                  <div className="text-[11px] text-[#67E8F9]">{user.organization}</div>
                </div>
              </div>
              <button
                onClick={logout}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-4 space-y-3">
              <p className="text-xs text-[#A7B8C8]">
                Demo credentials (pre-filled for innovation competition review): <code className="text-[#67E8F9]">demo@thadam.org</code>
              </p>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="Email"
                className="w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2 text-sm text-white outline-none"
              />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="Password"
                className="w-full rounded-xl border border-sky-300/20 bg-[#071B2C] px-3 py-2 text-sm text-white outline-none"
              />
              {authMsg && <p className="text-xs text-[#67E8F9]">{authMsg}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#38BDF8] py-2.5 text-sm font-bold text-[#071B2C] hover:bg-[#67E8F9]"
              >
                Sign In (Demo Session)
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Planned External Integrations */}
      <div className="thadam-card p-6">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <Database className="h-5 w-5 text-[#67E8F9]" /> Environmental Data Integration Roadmap
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { name: 'Open-Meteo Weather API', mode: 'Active (Optional Live)', desc: 'Real-time temperature, wind, and precipitation at glacial lake coordinates. No key required; graceful offline fallback.' },
            { name: 'OpenStreetMap & OpenTopoMap', mode: 'Active (Tile Layer)', desc: 'Interactive geographic & topographic terrain base layers inside THADAM Watch, Impact, and Route.' },
            { name: 'Copernicus Sentinel-1 / 2', mode: 'Planned Integration', desc: 'SAR & optical change detection adapter for automated glacier terminus and lake polygon extraction.' },
            { name: 'NASA Earthdata & SRTM DEM', mode: 'Planned Integration', desc: 'Real elevation rasters to replace conceptual 3D DEM meshes and estimate drainage basin slope.' },
            { name: 'ECMWF ERA5 Reanalysis', mode: 'Planned Integration', desc: 'Long-term temperature and snowmelt anomaly time-series for calibrated hazard modeling.' },
            { name: 'ICIMOD HKH Inventories', mode: 'Reference Context', desc: 'Authoritative glacial lake metadata standards and regional inventory cross-checks.' },
          ].map((item) => (
            <div key={item.name} className="rounded-xl border border-white/10 bg-[#071B2C]/70 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-white">{item.name}</h3>
                <Shield className="h-3.5 w-3.5 text-[#38BDF8]" />
              </div>
              <div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-[#67E8F9]">{item.mode}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#A7B8C8]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
