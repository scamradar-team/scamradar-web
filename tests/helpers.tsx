import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from '../src/app/App';
import { ApiProvider } from '../src/app/ApiProvider';
import { SessionProvider } from '../src/session/SessionProvider';
import type { AccessSession } from '../src/api/access';

export function sessionFixture(): AccessSession {
  return {
    accessToken: 'TOKEN_FICTICIO_DE_PRUEBA',
    expiresAt: new Date(Date.now() + 900000).toISOString(),
    account: { id: 'account-test', email: 'usuario@example.test', role: 'USER' },
  };
}

export function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

export function renderApp(path = '/login', fetcher = vi.fn<typeof fetch>()) {
  vi.stubGlobal('fetch', fetcher);
  return {
    fetcher,
    ...render(<MemoryRouter initialEntries={[path]}><SessionProvider>
      <ApiProvider endpoint="http://localhost:3000/graphql"><App /></ApiProvider>
    </SessionProvider></MemoryRouter>),
  };
}
