import { createContext, useContext, useState, type ReactNode } from 'react';

interface InvestigationMemory {
  jobs: Record<string, string>;
  remember: (caseId: string, jobId: string) => void;
}
const Context = createContext<InvestigationMemory>({ jobs: {}, remember: () => {} });

/** Solo referencias devueltas por el BFF; se destruyen al cerrar la sesión visual. */
export function InvestigationMemoryProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Record<string, string>>({});
  return <Context.Provider value={{ jobs, remember: (caseId, jobId) => setJobs((current) =>
    current[caseId] === jobId ? current : { ...current, [caseId]: jobId }) }}>{children}</Context.Provider>;
}

export function useInvestigationMemory() { return useContext(Context); }
