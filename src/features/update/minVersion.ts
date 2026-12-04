import { useEffect, useState } from 'react';

import { APP_VERSION } from '../../lib/app';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

/** -1 if a < b, 0 if equal, 1 if a > b. Compares "1.2.10"-style versions number by number. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

export interface UpdateRequired {
  storeUrl: string | null;
}

/**
 * Asks the server once per launch for the oldest app version that still works (table `app_config`, 0005).
 * Returns what to show when this build is older, or null. Offline, or on any error, the app keeps working:
 * this only blocks a version the server explicitly says is too old.
 * Prepared for the App Store, not published: `min_ios_version` is empty, so it never blocks anything, and
 * `store_url` (the update button) would point at a store page that does not exist yet.
 */
export function useUpdateRequired(): UpdateRequired | null {
  const [required, setRequired] = useState<UpdateRequired | null>(null);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    supabase
      .from('app_config')
      .select('min_ios_version, store_url')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (alive && data?.min_ios_version && compareVersions(APP_VERSION, data.min_ios_version) < 0) {
          setRequired({ storeUrl: data.store_url ?? null });
        }
      });
    return () => {
      alive = false;
    };
  }, []);
  return required;
}
