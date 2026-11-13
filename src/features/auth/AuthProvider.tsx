import NetInfo from '@react-native-community/netinfo';
import type { Session } from '@supabase/supabase-js';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { supabase } from '../../lib/supabase';
import { useData } from '../../stores/data';
import type { Profile } from '../../types/models';

export type AuthStatus = 'loading' | 'signedOut' | 'needsProfile' | 'ready';

interface AuthCtx {
  status: AuthStatus;
  session: Session | null;
  refreshProfile: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>({ status: 'loading', session: null, refreshProfile: async () => {} });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');

  const resolveProfile = useCallback(async (s: Session | null) => {
    if (!s) {
      setStatus('signedOut');
      return;
    }
    const data = useData.getState();
    data.bindUser(s.user.id);
    // Cached profile → go straight in (works offline), refresh in the background.
    if (data.profile?.id === s.user.id) {
      setStatus('ready');
      void data.sync();
      return;
    }
    const { data: profile, error } = await supabase.from('profiles').select('*').eq('id', s.user.id).maybeSingle();
    if (error) {
      console.warn('[auth] profile fetch failed', error.message);
      setStatus('loading'); // offline on first launch; NetInfo listener retries
      return;
    }
    if (!profile) {
      setStatus('needsProfile');
      return;
    }
    useData.getState().setProfile(profile as Profile);
    setStatus('ready');
    void useData.getState().sync();
  }, []);

  useEffect(() => {
    // Wait for the persisted store to load before deciding where to route.
    const init = () =>
      supabase.auth.getSession().then(({ data }) => {
        setSession(data.session);
        void resolveProfile(data.session);
      });
    if (useData.persist.hasHydrated()) void init();
    const unsubHydrate = useData.persist.onFinishHydration(() => void init());

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') return;
      setSession(s);
      void resolveProfile(s);
    });
    return () => {
      unsubHydrate();
      sub.subscription.unsubscribe();
    };
  }, [resolveProfile]);

  // Sync whenever we come back online or back to the foreground.
  useEffect(() => {
    const unsubNet = NetInfo.addEventListener((state) => {
      if (!state.isConnected) return;
      if (status === 'loading' && session) void resolveProfile(session);
      else if (status === 'ready') void useData.getState().sync();
    });
    const appSub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && status === 'ready') void useData.getState().sync();
    });
    return () => {
      unsubNet();
      appSub.remove();
    };
  }, [status, session, resolveProfile]);

  const refreshProfile = useCallback(() => resolveProfile(session), [resolveProfile, session]);

  return <Ctx.Provider value={{ status, session, refreshProfile }}>{children}</Ctx.Provider>;
}
