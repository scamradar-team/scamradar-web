import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { jsonResponse } from '../helpers';
import { renderCaseApp, resultFixture } from './helpers';

it('presenta carga mientras consulta un caso', () => {
  renderCaseApp('/cases/case-test', vi.fn<typeof fetch>(() => new Promise(() => {})));
  expect(screen.getByRole('status')).toHaveTextContent('Consultando el caso');
});
it('muestra resultado, reglas y enlace como texto sin abrir la oferta', async () => {
  const data = { case: { ...resultFixture.case, offerText: '<script>alert(1)</script>', offerUrl: 'https://example.test/oferta' },
    analysis: { ...resultFixture.analysis!, score: 70, band: 'HIGH', activatedRules: [{ id: 'r', description: 'Solicitud de credenciales.', version: '1', weight: 70, evidenceIds: [] }] } };
  renderCaseApp('/cases/case-test', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data })));
  expect(await screen.findByText('Señales altas')).toBeVisible();
  expect(screen.getByText('70')).toBeVisible();
  expect(screen.getByText('Solicitud de credenciales.')).toBeVisible();
  expect(screen.getByText('<script>alert(1)</script>')).toBeVisible();
  expect(screen.getByText('https://example.test/oferta')).toBeVisible();
  expect(screen.queryByRole('link', { name: 'https://example.test/oferta' })).not.toBeInTheDocument();
  expect(screen.getByText(/Versión de reglas/)).toHaveTextContent('v1.0');
});
it('un análisis ausente no se presenta como puntuación cero', async () => {
  renderCaseApp('/cases/case-test', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data: { ...resultFixture, analysis: null } })));
  expect(await screen.findByRole('heading', { name: 'Resultado todavía no disponible' })).toBeVisible();
  expect(screen.queryByText('/ 100')).not.toBeInTheDocument();
});
it('presenta error y permite volver a consultar sin crear otro caso', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({ errors: [
    { message: 'dato interno', extensions: { code: 'NOT_FOUND' } },
  ] })).mockResolvedValueOnce(jsonResponse({ data: resultFixture }));
  renderCaseApp('/cases/case-test', fetcher);
  expect(await screen.findByRole('alert')).toHaveTextContent('No encontramos ese caso o no tienes acceso');
  await user.click(screen.getByRole('button', { name: 'Volver a consultar' }));
  expect(await screen.findByRole('heading', { name: 'Oferta registrada' })).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body)).operationName).toBe('CaseResult');
});
it('permite consultar nuevamente y volver al formulario', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => jsonResponse({ data: resultFixture }));
  renderCaseApp('/cases/case-test', fetcher);
  await screen.findByRole('heading', { name: 'Oferta registrada' });
  await user.click(screen.getByRole('button', { name: 'Volver a consultar' }));
  await screen.findByRole('heading', { name: 'Oferta registrada' });
  expect(fetcher).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole('link', { name: /Registrar otra oferta/ }));
  expect(screen.getByRole('heading', { name: 'Mira la oferta con calma.' })).toBeVisible();
});
