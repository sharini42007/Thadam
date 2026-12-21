import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Calendar, Globe, Menu, Search, UserCircle2 } from 'lucide-react';
import { useAppContext } from '@/context/AppContext';
import { REGIONS } from '@/lib/utils';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu }) => {
  const { region, setRegion, globalSearch, setGlobalSearch, unackAlertsCount, backendStatus, user } =
    useAppContext();

  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-sky-300/15 bg-[#071B2C]/92 px-4 backdrop-blur-md lg:px-6">
      <div className="flex flex-1 items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-xl border border-sky-300/20 bg-white/5 p-2 text-[#F8FAFC] hover:bg-white/10 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="relative hidden max-w-md flex-1 sm:block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A7B8C8]" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            placeholder="Search glaciers, lakes, basins..."
            className="w-full rounded-xl border border-sky-300/15 bg-[#0B2438] py-2 pl-9 pr-3 text-sm text-[#F8FAFC] placeholder-[#A7B8C8]/75 outline-none transition focus:border-[#38BDF8]/60"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Region filter */}
        <div className="flex items-center gap-1.5 rounded-xl border border-sky-300/20 bg-[#0B2438] px-2.5 py-1.5">
          <Globe className="h-3.5 w-3.5 text-[#67E8F9]" />
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="Monitoring region"
            className="bg-transparent text-xs font-medium text-[#F8FAFC] outline-none"
          >
            {REGIONS.map((r) => (
              <option key={r} value={r} className="bg-[#0B2438] text-[#F8FAFC]">
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Date pill */}
        <div className="hidden items-center gap-1.5 rounded-xl border border-sky-300/15 bg-[#0B2438]/70 px-3 py-1.5 text-xs text-[#A7B8C8] xl:flex">
          <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
          <span>{today}</span>
        </div>

        {/* API status indicator */}
        <span
          className="hidden items-center gap-1.5 rounded-full border border-sky-300/15 bg-[#0B2438] px-2.5 py-1 text-[11px] font-medium md:flex"
          title="FastAPI backend connection status"
        >
          <span
            className={`h-2 w-2 rounded-full ${
              backendStatus === 'online'
                ? 'bg-[#34D399]'
                : backendStatus === 'checking'
                ? 'bg-[#F59E0B]'
                : 'bg-[#F59E0B]'
            }`}
          />
          <span className="text-[#A7B8C8]">
            {backendStatus === 'online' ? 'API Live' : 'Demo Mode'}
          </span>
        </span>

        {/* Notifications */}
        <Link
          to="/dashboard/connect"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-sky-300/20 bg-[#0B2438] text-[#F8FAFC] transition hover:border-[#38BDF8]/50"
          aria-label="Alerts and notifications"
        >
          <Bell className="h-4 w-4" />
          {unackAlertsCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white">
              {unackAlertsCount}
            </span>
          )}
        </Link>

        {/* User Profile */}
        <Link
          to="/dashboard/settings"
          className="flex items-center gap-2 rounded-xl border border-sky-300/15 bg-[#0B2438] px-2.5 py-1.5 transition hover:border-[#38BDF8]/40"
        >
          <UserCircle2 className="h-5 w-5 text-[#67E8F9]" />
          <span className="hidden text-xs font-medium text-[#F8FAFC] md:inline">
            {user ? user.full_name.split(' ')[0] : 'Team Elevate'}
          </span>
        </Link>
      </div>
    </header>
  );
};
