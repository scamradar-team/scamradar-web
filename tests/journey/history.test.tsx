import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { jsonResponse } from '../helpers';
import { renderCaseApp, resultFixture } from '../cases/helpers';

it('consulta historial por GraphQL, presenta vacío y conserva error público', async () => {
  const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(jsonResponse({ errors: [{
    message: 'detalle privado', extensions: { code: 'SERVICE_UNAVAILABLE' },
  }] })).mockResolvedValueOnce(jsonResponse({ data: { cases: { nodes: [], pageInfo: { hasNextPage: false, endCursor: null } } } }));
  renderCaseApp('/history', fetcher);
  expect(await screen.findByRole('alert')).toHaveTextContent('no está disponible temporalmente');
  expect(screen.queryByText('detalle privado')).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Volver a consultar' }));
  expect(await screen.findByText('Todavía no has registrado ofertas.')).toBeVisible();
});
it('pagina el historial con cursores del BFF y navega al detalle privado', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async (_url, options) => {
    const { operationName, variables } = JSON.parse(String(options?.body));
    if (operationName === 'CaseResult') return jsonResponse({ data: resultFixture });
    return jsonResponse({ data: { cases: { nodes: [{ ...resultFixture.case,
      declaredSeller: variables.page.after ? 'Segunda página' : 'Primera página' }],
    pageInfo: { endCursor: variables.page.after ? null : 'cursor-real', hasNextPage: !variables.page.after } } } });
  });
  renderCaseApp('/history', fetcher);
  await screen.findByRole('link', { name: 'Primera página' });
  await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
  await screen.findByRole('link', { name: 'Segunda página' });
  expect(JSON.parse(String(fetcher.mock.calls[1][1]?.body)).variables).toEqual({ page: { first: 20, after: 'cursor-real' } });
  await userEvent.click(screen.getByRole('button', { name: 'Anterior' }));
  await userEvent.click(await screen.findByRole('link', { name: 'Primera página' }));
  expect(await screen.findByRole('heading', { name: 'Oferta registrada' })).toBeVisible();
});
it('impide consultar moderación para USER y no presenta el enlace administrativo', async () => {
  const { fetcher } = renderCaseApp('/admin/reports');
  expect(await screen.findByRole('heading', { name: 'Acceso restringido' })).toBeVisible();
  expect(screen.queryByRole('link', { name: 'Revisión' })).not.toBeInTheDocument();
  expect(fetcher).not.toHaveBeenCalled();
});
