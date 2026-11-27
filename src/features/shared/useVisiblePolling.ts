import { useEffect, useRef } from 'react';

/** La vista decide cuándo un estado o error debe detener las consultas. */
export function useVisiblePolling(refresh: () => Promise<unknown>, active: boolean, intervalMs = 5000) {
  const latest = useRef(refresh);
  latest.current = refresh;
  useEffect(() => {
    if (!active) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    let pending = false;
    let stopped = false;
    const tick = async () => {
      if (pending || stopped || document.visibilityState === 'hidden') return;
      pending = true;
      try { await latest.current(); } catch {
        stopped = true;
        if (timer) clearInterval(timer);
      } finally { pending = false; }
    };
    const visibility = () => {
      if (timer) clearInterval(timer);
      if (!stopped && document.visibilityState !== 'hidden') timer = setInterval(() => { void tick(); }, intervalMs);
    };
    visibility();
    document.addEventListener('visibilitychange', visibility);
    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [active, intervalMs]);
}
