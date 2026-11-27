import { useEffect, type ReactNode } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ApiProvider } from '../../src/app/ApiProvider';
import { SessionProvider, useSession } from '../../src/session/SessionProvider';
import type { AccessSession } from '../../src/api/access';

function sessionFixture(): AccessSession {
  return { accessToken: 'TOKEN_FICTICIO_DE_PRUEBA', expiresAt: new Date(Date.now() + 900000).toISOString(),
    account: { id: 'account-test', email: 'usuario@example.test', role: 'USER' } };
}

function jsonResponse(body: unknown) {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

export function createTrackingFetcher(resolve: (operation: string, variables: Record<string, unknown>) => unknown) {
  return vi.fn<typeof fetch>().mockImplementation(async (_url, init) => {
    const payload = JSON.parse(String(init?.body)) as { operationName: string; variables: Record<string, unknown> };
    return jsonResponse(resolve(payload.operationName, payload.variables));
  });
}

function Authenticated({ children }: { children: ReactNode }) {
  const { session, startSession } = useSession();
  useEffect(() => { startSession(sessionFixture()); }, []);
  return session ? <ApiProvider endpoint="http://localhost:3000/graphql">{children}</ApiProvider> : null;
}

export function renderTrackingPage(page: ReactNode, fetcher: typeof fetch) {
  vi.stubGlobal('fetch', fetcher);
  return render(<MemoryRouter><SessionProvider><Authenticated>{page}</Authenticated></SessionProvider></MemoryRouter>);
}

export const emptyPage = { nodes: [], pageInfo: { endCursor: null, hasNextPage: false } };
