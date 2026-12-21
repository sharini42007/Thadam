import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LandingPage } from '@/pages/LandingPage';
import { OverviewPage } from '@/pages/OverviewPage';
import { WatchPage } from '@/pages/WatchPage';
import { PredictPage } from '@/pages/PredictPage';
import { ImpactPage } from '@/pages/ImpactPage';
import { RoutePage } from '@/pages/RoutePage';
import { ConnectPage } from '@/pages/ConnectPage';
import { RescuePage } from '@/pages/RescuePage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { SettingsPage } from '@/pages/SettingsPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<OverviewPage />} />
            <Route path="watch" element={<WatchPage />} />
            <Route path="predict" element={<PredictPage />} />
            <Route path="impact" element={<ImpactPage />} />
            <Route path="route" element={<RoutePage />} />
            <Route path="connect" element={<ConnectPage />} />
            <Route path="rescue" element={<RescuePage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
