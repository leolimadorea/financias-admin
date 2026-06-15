'use client';

/**
 * Mock authentication. No backend — the session is just a token stashed in
 * localStorage so the admin "feels" gated and survives refreshes. Replace
 * `login()` in `./api` and this provider's storage with a real auth flow later.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { AdminSession } from './types';
import { login as apiLogin } from './api';

const STORAGE_KEY = 'financas.admin.session';

interface AuthContextValue {
  session: AdminSession | null;
  /** True until we've read localStorage on the client (avoids redirect flash). */
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSession(JSON.parse(raw) as AdminSession);
    } catch {
      // ignore malformed storage
    }
    setReady(true);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const next = await apiLogin(email, password);
    setSession(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(() => ({ session, ready, signIn, signOut }), [session, ready, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
