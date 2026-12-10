'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseBrowserClient } from './client';

export type AppUser = {
  id: string;
  email: string;
  name: string | null;
  role: 'USER' | 'ADMIN';
  image: string | null;
};

type Ctx = {
  client: SupabaseClient | null;
  user: AppUser | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
};

const SupabaseAuthContext = createContext<Ctx | null>(null);

export function SupabaseAuthProvider({ children }: { children: ReactNode }) {
  const [client] = useState(() => { try { return createSupabaseBrowserClient(); } catch { return null; } });
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/me', { cache: 'no-store' });
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      if (active) await refresh();
    };
    sync();

    const { data: sub } = client?.auth.onAuthStateChange(() => {
      // Debounce-ish: sync after the event settles.
      setTimeout(() => {
        if (active) void refresh();
      }, 0);
    }) ?? { data: null };

    return () => {
      active = false;
      sub?.subscription.unsubscribe();
    };
  }, [client, refresh]);

  const signOut = useCallback(async () => {
    await client?.auth.signOut();
    setUser(null);
  }, [client]);

  return (
    <SupabaseAuthContext.Provider value={{ client, user, loading, signOut, refresh }}>
      {children}
    </SupabaseAuthContext.Provider>
  );
}

export function useSupabaseAuth() {
  const ctx = useContext(SupabaseAuthContext);
  if (!ctx) throw new Error('useSupabaseAuth must be used within SupabaseAuthProvider');
  return ctx;
}