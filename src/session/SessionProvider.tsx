import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AccessSession } from '../api/access';

interface SessionContextValue {
  session: AccessSession | null;
  startSession: (session: AccessSession) => void;
  endSession: () => void;
}
const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AccessSession | null>(null);
  useEffect(() => {
    if (!session) return;
    const remaining = Date.parse(session.expiresAt) - Date.now();
    if (!Number.isFinite(remaining) || remaining <= 0) {
      setSession(null);
      return;
    }
    const timer = window.setTimeout(() => setSession(null), Math.min(remaining, 2147483647));
    return () => window.clearTimeout(timer);
  }, [session]);
  return <SessionContext.Provider value={{ session, startSession: setSession, endSession: () => setSession(null) }}>
    {children}
  </SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);
  if (!context) throw new Error('La sesión requiere su proveedor.');
  return context;
}
