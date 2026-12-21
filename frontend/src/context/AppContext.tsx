import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '@/lib/api';

interface AppUser {
  id: number;
  email: string;
  full_name: string;
  role: string;
  organization: string;
}

interface AppContextValue {
  region: string;
  setRegion: (r: string) => void;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
  unackAlertsCount: number;
  refreshAlertsCount: () => Promise<void>;
  backendStatus: 'checking' | 'online' | 'offline';
  user: AppUser | null;
  setUser: (u: AppUser | null, token?: string) => void;
  logout: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [region, setRegion] = useState<string>('All Regions');
  const [globalSearch, setGlobalSearch] = useState<string>('');
  const [unackAlertsCount, setUnackAlertsCount] = useState<number>(2);
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');
  const [user, setUserState] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem('thadam_user');
      return saved ? (JSON.parse(saved) as AppUser) : null;
    } catch {
      return null;
    }
  });

  const refreshAlertsCount = useCallback(async () => {
    const list = await api.getAlerts(region);
    setUnackAlertsCount(list.filter((a) => !a.acknowledged).length);
  }, [region]);

  useEffect(() => {
    api
      .health()
      .then(() => setBackendStatus('online'))
      .catch(() => setBackendStatus('offline'));
  }, []);

  useEffect(() => {
    refreshAlertsCount().catch(() => {});
  }, [refreshAlertsCount]);

  const setUser = (u: AppUser | null, token?: string) => {
    setUserState(u);
    if (u) {
      localStorage.setItem('thadam_user', JSON.stringify(u));
      if (token) localStorage.setItem('thadam_token', token);
    } else {
      localStorage.removeItem('thadam_user');
      localStorage.removeItem('thadam_token');
    }
  };

  const logout = () => setUser(null);

  return (
    <AppContext.Provider
      value={{
        region,
        setRegion,
        globalSearch,
        setGlobalSearch,
        unackAlertsCount,
        refreshAlertsCount,
        backendStatus,
        user,
        setUser,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
