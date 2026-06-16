'use client';

import { createContext, useEffect, useState, useCallback } from 'react';
import { adminApiClient } from '@/lib/api-client';

interface AdminUser {
  id: string;
  email: string;
  displayName: string | null;
  photoUrl: string | null;
  role: string;
}

export interface AuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (googleIdToken: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('admin_auth_token');
    if (!token) {
      setLoading(false);
      return;
    }

    adminApiClient.auth
      .me()
      .then((me) => {
        if (me.role !== 'ADMIN' && me.role !== 'SUPER_ADMIN') {
          localStorage.removeItem('admin_auth_token');
          localStorage.removeItem('admin_refresh_token');
          setUser(null);
        } else {
          setUser(me);
        }
      })
      .catch(() => {
        localStorage.removeItem('admin_auth_token');
        localStorage.removeItem('admin_refresh_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const response = await adminApiClient.auth.login(email, password);
    localStorage.setItem('admin_auth_token', response.accessToken);
    localStorage.setItem('admin_refresh_token', response.refreshToken);

    const me = await adminApiClient.auth.me();
    if (me.role !== 'ADMIN' && me.role !== 'SUPER_ADMIN') {
      localStorage.removeItem('admin_auth_token');
      localStorage.removeItem('admin_refresh_token');
      throw new Error('Insufficient permissions');
    }

    setUser(me);
  }, []);

  const loginWithGoogle = useCallback(async (googleIdToken: string) => {
    const response = await adminApiClient.auth.google(googleIdToken);
    localStorage.setItem('admin_auth_token', response.accessToken);
    localStorage.setItem('admin_refresh_token', response.refreshToken);

    const me = await adminApiClient.auth.me();
    if (me.role !== 'ADMIN' && me.role !== 'SUPER_ADMIN') {
      localStorage.removeItem('admin_auth_token');
      localStorage.removeItem('admin_refresh_token');
      throw new Error('Insufficient permissions');
    }

    setUser(me);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('admin_auth_token');
    localStorage.removeItem('admin_refresh_token');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
