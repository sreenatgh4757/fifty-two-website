import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { greeting, londonNow, shopStatus } from './hours';

/** Re-evaluates the greeting and shop status every minute, and as soon as the app comes back to the foreground. */
export function useShopStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    const sub = AppState.addEventListener('change', s => { if (s === 'active') setNow(new Date()); });
    return () => { clearInterval(t); sub.remove(); };
  }, []);
  return { status: shopStatus(now), greeting: greeting(now), today: londonNow(now).day };
}
