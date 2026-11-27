import { useEffect, type ReactNode } from 'react';
import { MockedProvider } from '@apollo/client/testing/react';
import type { MockedResponse } from '@apollo/client/testing';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { SessionProvider, useSession } from '../../src/session/SessionProvider';
import { sessionFixture } from '../helpers';

function SessionSeed({ role, children }: { role: 'USER' | 'ADMIN'; children: ReactNode }) {
  const { session, startSession } = useSession();
  useEffect(() => { startSession({ ...sessionFixture(), account: { ...sessionFixture().account, role } }); }, [role, startSession]);
  return session ? children : null;
}
export function renderReportView(element: ReactNode, role: 'USER' | 'ADMIN' = 'USER', mocks: MockedResponse[] = [],
  path = role === 'ADMIN' ? '/admin/reports' : '/reports/report-test') {
  return render(<MemoryRouter initialEntries={[path]}><SessionProvider><SessionSeed role={role}>
    <MockedProvider mocks={mocks}><Routes>
      <Route path="/reports/:reportId" element={<>{element}</>} />
      <Route path="/admin/reports" element={<>{element}</>} />
    </Routes></MockedProvider>
  </SessionSeed></SessionProvider></MemoryRouter>);
}
