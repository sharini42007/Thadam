import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Eye,
  LayoutDashboard,
  MapPin,
  Route,
  Settings,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/watch', label: 'THADAM Watch', icon: Eye },
  { to: '/dashboard/predict', label: 'THADAM Predict', icon: Activity },
  { to: '/dashboard/impact', label: 'THADAM Impact', icon: Users },
  { to: '/dashboard/route', label: 'THADAM Route', icon: Route },
  { to: '/dashboard/connect', label: 'THADAM Connect', icon: Bell },
  { to: '/dashboard/rescue', label: 'THADAM Rescue', icon: ShieldAlert },
  { to: '/dashboard/analytics', label: 'Data & Analytics', icon: BarChart3 },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderNavContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-sky-300/15 px-4">
        <Link to="/" className="flex items-center gap-3 overflow-hidden" onClick={onCloseMobile}>
          <img src="/thadam-icon.svg" alt="THADAM logo" className="h-9 w-9 shrink-0 rounded-xl" />
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-base font-extrabold tracking-wide text-white">THADAM</div>
              <div className="truncate text-[10px] font-medium uppercase tracking-widest text-[#67E8F9]">
                Glacier Intelligence
              </div>
            </div>
          )}
        </Link>
        <button
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-[#A7B8C8] hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'border border-sky-400/35 bg-sky-500/15 text-white shadow-sm'
                  : 'border border-transparent text-[#A7B8C8] hover:bg-white/5 hover:text-white'
              )
            }
          >
            <Icon className="h-4.5 w-4.5 shrink-0 h-[18px] w-[18px]" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-sky-300/15 p-3">
        {!collapsed && (
          <div className="mb-3 rounded-xl border border-teal-400/20 bg-teal-500/10 p-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#67E8F9]">
              <MapPin className="h-3.5 w-3.5" />
              Team Elevate • Track 04
            </div>
            <p className="mt-1 text-[11px] leading-snug text-[#A7B8C8]">
              Chennai Institute of Technology
            </p>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="hidden w-full items-center justify-center gap-2 rounded-xl border border-sky-300/15 bg-white/5 py-2 text-xs font-medium text-[#A7B8C8] transition hover:bg-white/10 hover:text-white lg:flex"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <><ChevronLeft className="h-4 w-4" /> Collapse</>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          'hidden shrink-0 border-r border-sky-300/15 bg-[#0B2438]/95 backdrop-blur transition-all duration-200 lg:block',
          collapsed ? 'w-[76px]' : 'w-[252px]'
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent()}</div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside className="relative z-10 h-full w-[264px] border-r border-sky-300/20 bg-[#0B2438]">
            {renderNavContent()}
          </aside>
        </div>
      )}
    </>
  );
};
