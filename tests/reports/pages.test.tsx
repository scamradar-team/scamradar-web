import { GraphQLError } from 'graphql';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { useLocation } from 'react-router-dom';
import { CREATE_REPORT, GET_REPORT, PENDING_REPORTS, REVIEW_REPORT } from '../../src/api/reports';
import type { Report } from '../../src/api/report-types';
import { AdminReportsPage } from '../../src/features/reports/AdminReportsPage';
import { NewReportForm } from '../../src/features/reports/NewReportForm';
import { ReportDetailPage } from '../../src/features/reports/ReportDetail';
import { renderReportView } from './helpers';

const report: Report = { id: 'report-test', domain: 'example.test', description: 'Mensaje observado',
  declaredSeller: null, status: 'PENDING', version: 1, createdAt: '2026-11-20T10:00:00Z', reviews: [] };
const pageMock = (item: Report) => ({ request: { query: PENDING_REPORTS,
  variables: { page: { first: 20 } } }, result: { data: { pendingReports: { nodes: [item],
    pageInfo: { endCursor: null, hasNextPage: false } } } } });
function Location() { return <output data-testid="location">{useLocation().pathname}</output>; }

it('no envía formulario vacío, valida hostname y navega al ID confirmado', async () => {
  const user = userEvent.setup();
  const mocks = [{ request: { query: CREATE_REPORT, variables: { input: { domain: 'example.test', description: 'Observación' } } },
    result: { data: { createReport: { id: 'report-test', domain: 'example.test', description: 'Observación',
      declaredSeller: null, status: 'PENDING', version: 1, createdAt: '2026-11-20T10:00:00Z' } } } }];
  renderReportView(<><NewReportForm /><Location /></>, 'USER', mocks, '/reports/new');
  await user.click(screen.getByRole('button', { name: 'Enviar reporte' }));
  expect(screen.getByText('Ingresa el dominio del sitio.')).toBeVisible();
  await user.type(screen.getByLabelText('Dominio'), 'EXAMPLE.TEST');
  await user.type(screen.getByLabelText('Descripción'), 'Observación');
  await user.click(screen.getByRole('button', { name: 'Enviar reporte' }));
  await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/reports/report-test'));
});

it('precarga el dominio enlazado desde antecedentes sin abrir el sitio', () => {
  renderReportView(<NewReportForm />, 'USER', [], '/reports/new?domain=example.test');
  expect(screen.getByLabelText('Dominio')).toHaveValue('example.test');
  expect(screen.queryByRole('link', { name: 'example.test' })).not.toBeInTheDocument();
});

it('presenta el reporte pendiente como no verificado y mantiene el dominio como texto', async () => {
  renderReportView(<ReportDetailPage />, 'USER', [{ request: { query: GET_REPORT, variables: { id: 'report-test' } },
    result: { data: { report: { ...report, domain: '<script>example.test</script>' } } } }]);
  expect(await screen.findByText('Pendiente · sin verificar')).toBeVisible();
  expect(screen.getByText('<script>example.test</script>')).toBeVisible();
  expect(screen.getByText(/no certifica la identidad/)).toBeVisible();
  expect(screen.queryByRole('link', { name: /example.test/ })).not.toBeInTheDocument();
});

it('traduce NOT_FOUND sin mostrar el mensaje interno y permite volver a consultar', async () => {
  const user = userEvent.setup();
  renderReportView(<ReportDetailPage />, 'USER', [
    { request: { query: GET_REPORT, variables: { id: 'report-test' } }, result: { errors: [
      new GraphQLError('secreto', { extensions: { code: 'NOT_FOUND' } }),
    ] } },
    { request: { query: GET_REPORT, variables: { id: 'report-test' } }, result: { data: { report } } },
  ]);
  expect(await screen.findByRole('alert')).toHaveTextContent('no existe o no tienes acceso');
  expect(screen.queryByText('secreto')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Volver a consultar' }));
  expect(await screen.findByText('Pendiente · sin verificar')).toBeVisible();
});

it('usuario sin rol ADMIN no consulta pendientes ni monta revisión', () => {
  renderReportView(<AdminReportsPage />, 'USER');
  expect(screen.getByRole('heading', { name: 'Acceso restringido' })).toBeVisible();
  expect(screen.getByRole('alert')).toHaveTextContent('solo para administradores');
  expect(screen.queryByRole('button', { name: 'Guardar revisión' })).not.toBeInTheDocument();
});

it('administrador revisa con expectedVersion del reporte obtenido', async () => {
  const user = userEvent.setup();
  renderReportView(<AdminReportsPage />, 'ADMIN', [
    pageMock(report),
    { request: { query: REVIEW_REPORT, variables: { input: { reportId: report.id, decision: 'DISCARDED',
      reason: 'Motivo de prueba', expectedVersion: report.version } } },
      result: { data: { reviewReport: { ...report, status: 'DISCARDED', version: 2,
        reviews: [{ decision: 'DISCARDED', reason: 'Motivo de prueba', reviewedAt: '2026-11-21T10:00:00Z' }] } } } },
    { request: { query: PENDING_REPORTS, variables: { page: { first: 20 } } },
      result: { data: { pendingReports: { nodes: [], pageInfo: { endCursor: null, hasNextPage: false } } } } },
  ]);
  await user.selectOptions(await screen.findByLabelText('Decisión'), 'DISCARDED');
  await user.type(screen.getByLabelText('Motivo de la revisión'), 'Motivo de prueba');
  await user.click(screen.getByRole('button', { name: 'Guardar revisión' }));
  expect(await screen.findByText('No hay reportes pendientes en esta página.')).toBeVisible();
});

it('un conflicto conserva el motivo y ofrece refrescar antes de reenviar', async () => {
  const user = userEvent.setup();
  const changed = { ...report, version: 2 };
  renderReportView(<AdminReportsPage />, 'ADMIN', [pageMock(report),
    { request: { query: REVIEW_REPORT, variables: { input: { reportId: report.id, decision: 'VALIDATED',
      reason: 'Revisar después', expectedVersion: 1 } } }, result: { errors: [
      new GraphQLError('interno', { extensions: { code: 'CONFLICT' } }),
    ] } },
    { request: { query: PENDING_REPORTS, variables: { page: { first: 20 } } },
      result: { data: { pendingReports: { nodes: [changed], pageInfo: { endCursor: null, hasNextPage: false } } } } },
  ]);
  await screen.findByText('example.test');
  await user.type(screen.getByLabelText('Motivo de la revisión'), 'Revisar después');
  await user.click(screen.getByRole('button', { name: 'Guardar revisión' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('cambió desde la última consulta');
  expect(screen.getByLabelText('Motivo de la revisión')).toHaveValue('Revisar después');
  await user.click(screen.getByRole('button', { name: 'Actualizar reportes' }));
  expect(await screen.findByText(/Versión consultada: 2\./)).toBeVisible();
  expect(screen.getByLabelText('Motivo de la revisión')).toHaveValue('Revisar después');
});
