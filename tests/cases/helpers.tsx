import { useEffect } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from '../../src/app/App';
import { ApiProvider } from '../../src/app/ApiProvider';
import { SessionProvider, useSession } from '../../src/session/SessionProvider';
import type { CaseResult } from '../../src/api/case-types';
import { sessionFixture } from '../helpers';

export const resultFixture: CaseResult = {
  case: { id: 'case-test', offerText: 'Oferta de prueba', declaredSeller: 'Vendedor de prueba', offerUrl: null,
    domain: null, status: 'COMPLETED', createdAt: '2026-11-16T12:00:00Z', updatedAt: '2026-11-16T12:00:00Z' },
  analysis: { id: 'analysis-test', caseId: 'case-test', score: 0, band: 'LOW', rulesVersion: 'v1.0',
    completedAt: '2026-11-16T12:00:00Z', activatedRules: [], evidence: [], thresholds: { mediumFrom: 40, highFrom: 70 } },
};
function AuthenticatedApp() {
  const { session, startSession } = useSession();
  useEffect(() => { startSession(sessionFixture()); }, []);
  return session ? <ApiProvider endpoint="http://localhost:3000/graphql"><App /></ApiProvider> : null;
}
export function renderCaseApp(path = '/cases/new', fetcher = vi.fn<typeof fetch>()) {
  vi.stubGlobal('fetch', fetcher);
  return { fetcher, ...render(<MemoryRouter initialEntries={[path]}><SessionProvider>
    <AuthenticatedApp />
  </SessionProvider></MemoryRouter>) };
}
