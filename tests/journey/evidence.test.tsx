import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { jsonResponse } from '../helpers';
import { renderCaseApp, resultFixture } from '../cases/helpers';

it('presenta evidencias como texto y diferencia antecedentes pendientes, validados y descartados', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async (_url, options) => {
    const operation = JSON.parse(String(options?.body)).operationName;
    if (operation === 'CaseResult') return jsonResponse({ data: { case: { ...resultFixture.case, domain: 'example.test' },
      analysis: { ...resultFixture.analysis, activatedRules: [{ id: 'r1', description: 'Solicitud de códigos',
        version: 'v2', weight: 50, evidenceIds: ['e1'] }], evidence: [{ id: 'e1', ruleId: 'r1',
        description: 'Fragmento de la oferta', excerpt: '<script>no ejecutar</script>' }] } } });
    return jsonResponse({ data: { domainReports: { nodes: ['PENDING', 'VALIDATED', 'DISCARDED'].map((status) => ({
      id: status, domain: 'example.test', status, createdAt: '2026-11-27T12:00:00Z', reviewedAt: null,
    })), pageInfo: { hasNextPage: false, endCursor: null } } } });
  });
  renderCaseApp('/cases/case-test', fetcher);
  expect(await screen.findByText('Pendiente · no verificado')).toBeVisible();
  expect(screen.getByText('Validado', { exact: true })).toBeVisible();
  expect(screen.getByText('Descartado', { exact: true })).toBeVisible();
  expect(screen.getByText('<script>no ejecutar</script>')).toBeVisible();
  expect(screen.getByText('Peso: 50')).toBeVisible();
  expect(screen.getByRole('link', { name: 'Reportar este dominio' })).toHaveAttribute('href', '/reports/new?domain=example.test');
});
it('un fallo de antecedentes no se presenta como ausencia de reportes', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async (_url, options) => {
    if (JSON.parse(String(options?.body)).operationName === 'CaseResult') return jsonResponse({
      data: { ...resultFixture, case: { ...resultFixture.case, domain: 'example.test' } },
    });
    return jsonResponse({ errors: [{ message: 'detalle interno', extensions: { code: 'SERVICE_UNAVAILABLE' } }] });
  });
  renderCaseApp('/cases/case-test', fetcher);
  expect(await screen.findByRole('alert')).toHaveTextContent('no está disponible temporalmente');
  expect(screen.queryByText('No se encontraron reportes de este dominio.')).not.toBeInTheDocument();
  expect(screen.getByText('0', { exact: true })).toBeVisible();
});
