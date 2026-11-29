import { useEffect, useState } from 'react';
import { greeting, londonNow, shopStatus } from './hours';

/** Re-evaluates the shop status every minute. */
export function useShopStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return { status: shopStatus(now), greeting: greeting(now), today: londonNow(now).day };
}
