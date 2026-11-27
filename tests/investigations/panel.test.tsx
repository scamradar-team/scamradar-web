import { MockedProvider, type MockedProviderProps } from '@apollo/client/testing/react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET_INVESTIGATION, RETRY_INVESTIGATION, START_INVESTIGATION } from '../../src/api/investigations';
import { InvestigationPanel } from '../../src/features/investigations/InvestigationPanel';
import { investigationFixture, reportFixture } from './fixtures';

const { pollingCalls } = vi.hoisted(() => ({ pollingCalls: vi.fn() }));
vi.mock('../../src/features/shared/useVisiblePolling', () => ({ useVisiblePolling: pollingCalls }));
const caseId = 'case-1';
const startInput = (idempotencyKey: string) => ({ input: { caseId, idempotencyKey } });
const startMock = (idempotencyKey: string, investigation: ReturnType<typeof investigationFixture>, error?: Error) => ({
  request: { query: START_INVESTIGATION, variables: startInput(idempotencyKey) },
  ...(error ? { error } : { result: { data: { startInvestigation: investigation } } }),
});
const queryMock = (investigation: ReturnType<typeof investigationFixture>, error?: Error) => ({
  request: { query: GET_INVESTIGATION, variables: { id: investigation.id } },
  ...(error ? { error } : { result: { data: { investigation } } }),
});
function renderPanel(mocks: NonNullable<MockedProviderProps['mocks']>, path = `/cases/${caseId}`) {
  return render(<MemoryRouter initialEntries={[path]}><MockedProvider mocks={mocks}>
    <InvestigationPanel caseId={caseId} />
  </MockedProvider></MemoryRouter>);
}

describe('InvestigationPanel', () => {
  beforeEach(() => { pollingCalls.mockClear(); });

  it.each([
    ['PENDING', 'La investigación está en espera.'],
    ['RUNNING', 'La investigación está en curso.'],
  ] as const)('muestra estado %s y activa polling de cinco segundos', async (status, message) => {
    const item = investigationFixture(status);
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000001');
    const user = userEvent.setup();
    renderPanel([startMock('00000000-0000-4000-8000-000000000001', item), queryMock(item)]);
    await user.click(screen.getByRole('button', { name: 'Investigar' }));
    expect(await screen.findByRole('status')).toHaveTextContent(message);
    expect(pollingCalls).toHaveBeenLastCalledWith(expect.any(Function), true, 5000);
  });

  it('presenta un informe estructurado como texto, sin seguir referencias', async () => {
    const item = investigationFixture('COMPLETED', { report: reportFixture });
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000001');
    const user = userEvent.setup();
    renderPanel([startMock('00000000-0000-4000-8000-000000000001', item), queryMock(item)]);
    await user.click(screen.getByRole('button', { name: 'Investigar' }));
    expect(await screen.findByText(reportFixture.summary)).toBeVisible();
    expect(screen.getByText(/evidence-4/)).toBeVisible();
    expect(screen.getByText(reportFixture.contradictions[0])).toBeVisible();
    expect(screen.getByText(reportFixture.missingInformation[0])).toBeVisible();
    expect(screen.getByText(reportFixture.recommendedChecks[0])).toBeVisible();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(pollingCalls).toHaveBeenLastCalledWith(expect.any(Function), false, 5000);
  });

  it('recupera una investigación de la URL solo si pertenece al caso actual', async () => {
    const otherCase = investigationFixture('COMPLETED', { caseId: 'case-other', report: reportFixture });
    renderPanel([queryMock(otherCase)], `/cases/${caseId}?investigationId=${otherCase.id}`);
    expect(await screen.findByRole('alert')).toHaveTextContent('pertenece a otro caso');
    expect(screen.queryByText(reportFixture.summary)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Reintentar investigación' })).not.toBeInTheDocument();
  });

  it('carga el informe de la investigación indicada por la URL', async () => {
    const completed = investigationFixture('COMPLETED', { report: reportFixture });
    renderPanel([queryMock(completed)], `/cases/${caseId}?view=result&investigationId=${completed.id}`);
    expect(await screen.findByText(reportFixture.summary)).toBeVisible();
    expect(pollingCalls).toHaveBeenLastCalledWith(expect.any(Function), false, 5000);
  });

  it('reutiliza la misma clave tras fallo de red al iniciar', async () => {
    const item = investigationFixture('PENDING');
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000003');
    const user = userEvent.setup();
    renderPanel([
      startMock('00000000-0000-4000-8000-000000000003', item, new Error('detalle interno')),
      startMock('00000000-0000-4000-8000-000000000003', item), queryMock(item),
    ]);
    await user.click(screen.getByRole('button', { name: 'Investigar' }));
    expect(await screen.findByRole('alert')).not.toHaveTextContent('detalle interno');
    await user.click(screen.getByRole('button', { name: 'Reintentar solicitud' }));
    expect(await screen.findByText('La investigación está en espera.')).toBeVisible();
    expect(crypto.randomUUID).toHaveBeenCalledTimes(1);
  });

  it('permite reintento explícito desde FAILED y conserva la clave si falla la red', async () => {
    const failed = investigationFixture('FAILED', { failureCode: 'PROVIDER_UNAVAILABLE' });
    const pending = investigationFixture('PENDING', { attempt: 2 });
    vi.spyOn(crypto, 'randomUUID').mockReturnValueOnce('00000000-0000-4000-8000-000000000001').mockReturnValueOnce('00000000-0000-4000-8000-000000000002');
    const retryInput = { input: { investigationId: failed.id, idempotencyKey: '00000000-0000-4000-8000-000000000002' } };
    const user = userEvent.setup();
    renderPanel([
      startMock('00000000-0000-4000-8000-000000000001', failed), queryMock(failed),
      { request: { query: RETRY_INVESTIGATION, variables: retryInput }, error: new Error('no disponible') },
      { request: { query: RETRY_INVESTIGATION, variables: retryInput }, result: { data: { retryInvestigation: pending } } },
    ]);
    await user.click(screen.getByRole('button', { name: 'Investigar' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El proveedor de análisis no está disponible.');
    await user.click(screen.getByRole('button', { name: 'Reintentar investigación' }));
    await user.click(await screen.findByRole('button', { name: 'Reintentar solicitud' }));
    expect(await screen.findByText('La investigación está en espera.')).toBeVisible();
    expect(crypto.randomUUID).toHaveBeenCalledTimes(2);
  });

  it('detiene polling al fallar la consulta y permite volver a consultar manualmente', async () => {
    const item = investigationFixture('RUNNING');
    const user = userEvent.setup();
    vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000001');
    const queryAttempts = vi.fn();
    renderPanel([
      startMock('00000000-0000-4000-8000-000000000001', item),
      queryMock(item, new Error('red caída')),
      { request: { query: GET_INVESTIGATION, variables: { id: item.id } },
        result: () => { queryAttempts(); return { data: { investigation: item } }; } },
    ]);
    await user.click(screen.getByRole('button', { name: 'Investigar' }));
    await user.click(await screen.findByRole('button', { name: 'Volver a consultar' }));
    expect(await screen.findByText('La investigación está en curso.')).toBeVisible();
    await waitFor(() => expect(queryAttempts).toHaveBeenCalledTimes(1));
    expect(pollingCalls).toHaveBeenLastCalledWith(expect.any(Function), true, 5000);
  });
});
