import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export const DashboardLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#071B2C] text-[#F8FAFC]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 lg:px-6">
          <Outlet />
        </main>
        <footer className="border-t border-sky-300/10 px-6 py-4 text-center text-xs text-[#A7B8C8]">
          THADAM — Advanced Strategic Tracking &amp; Resilient Glacier Disaster Intelligence Platform
          • Track 04 • Team Elevate, Chennai Institute of Technology •{' '}
          <span className="text-[#67E8F9]">Prototype / Demonstration Data</span>
        </footer>
      </div>
    </div>
  );
};
