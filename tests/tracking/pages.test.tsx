import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { NotificationsPage } from '../../src/features/tracking/NotificationsPage';
import { TrackingPage } from '../../src/features/tracking/TrackingPage';
import { createTrackingFetcher, emptyPage, renderTrackingPage } from './helpers';

it('permite reintentar una consulta fallida y muestra el estado vacío', async () => {
  let attempts = 0;
  const fetcher = createTrackingFetcher(() => ++attempts === 1
    ? { errors: [{ message: 'detalle interno', extensions: { code: 'SERVICE_UNAVAILABLE' } }] }
    : { data: { followedDomains: emptyPage } });
  renderTrackingPage(<TrackingPage />, fetcher);
  expect(await screen.findByRole('alert')).toHaveTextContent('temporalmente');
  await userEvent.click(screen.getByRole('button', { name: 'Volver a consultar' }));
  expect(await screen.findByText('Todavía no sigues dominios.')).toBeVisible();
});

it('valida hostname, traduce errores GraphQL y sigue el dominio usando la operación pública', async () => {
  let attempts = 0;
  let followed = false;
  const fetcher = createTrackingFetcher((operation) => {
    if (operation === 'FollowDomain') {
      if (++attempts === 1) return { errors: [{ message: 'privado', extensions: { code: 'BAD_USER_INPUT' } }] };
      followed = true;
      return { data: { followDomain: { id: 'follow-1', domain: 'tienda.example.cl', createdAt: '2026-11-27T12:00:00Z' } } };
    }
    return { data: { followedDomains: { ...emptyPage, nodes: followed
      ? [{ id: 'follow-1', domain: 'tienda.example.cl', createdAt: '2026-11-27T12:00:00Z' }] : [] } } };
  });
  renderTrackingPage(<TrackingPage />, fetcher);
  const user = userEvent.setup();
  const input = screen.getByLabelText('Dominio');
  await user.type(input, 'https://tienda.example.cl/oferta');
  await user.click(screen.getByRole('button', { name: 'Seguir dominio' }));
  expect(screen.getByRole('alert')).toHaveTextContent('sin protocolo');
  expect(attempts).toBe(0);

  await user.clear(input);
  await user.type(input, 'tienda.example.cl');
  await user.click(screen.getByRole('button', { name: 'Seguir dominio' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Revisa el dominio');
  await user.click(screen.getByRole('button', { name: 'Seguir dominio' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Ahora sigues tienda.example.cl');
  expect(await screen.findByText('tienda.example.cl')).toBeVisible();
  const sent = fetcher.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
  expect(sent.find((item) => item.operationName === 'FollowDomain')?.variables).toEqual({
    input: { domain: 'tienda.example.cl' },
  });
});

it('deja de seguir el dominio desde la lista y vuelve a consultar la primera página', async () => {
  let followed = true;
  const fetcher = createTrackingFetcher((operation) => {
    if (operation === 'UnfollowDomain') {
      followed = false;
      return { data: { unfollowDomain: { domain: 'tienda.example.cl', removed: true } } };
    }
    return { data: { followedDomains: { ...emptyPage, nodes: followed
      ? [{ id: 'follow-1', domain: 'tienda.example.cl', createdAt: '2026-11-27T12:00:00Z' }] : [] } } };
  });
  renderTrackingPage(<TrackingPage />, fetcher);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Dejar de seguir' }));
  expect(await screen.findByText('Todavía no sigues dominios.')).toBeVisible();
  const sent = fetcher.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
  expect(sent.find((item) => item.operationName === 'UnfollowDomain')?.variables).toEqual({
    input: { domain: 'tienda.example.cl' },
  });
});

it('envía el cursor del BFF al avanzar y vuelve al cursor anterior', async () => {
  const requests: { operation: string; variables: Record<string, unknown> }[] = [];
  const fetcher = createTrackingFetcher((operation, variables) => {
    requests.push({ operation, variables });
    const after = (variables.page as { after?: string }).after;
    const item = after
      ? { id: 'follow-2', domain: 'segundo.example.cl', createdAt: '2026-11-27T12:00:00Z' }
      : { id: 'follow-1', domain: 'primero.example.cl', createdAt: '2026-11-27T12:00:00Z' };
    return { data: { followedDomains: { nodes: [item], pageInfo: { endCursor: after ? null : 'cursor-seguido', hasNextPage: !after } } } };
  });
  renderTrackingPage(<TrackingPage />, fetcher);
  const user = userEvent.setup();
  await screen.findByText('primero.example.cl');
  await user.click(screen.getByRole('button', { name: 'Siguiente' }));
  expect(await screen.findByText('segundo.example.cl')).toBeVisible();
  expect(requests.at(-1)?.variables.page).toEqual({ first: 20, after: 'cursor-seguido' });
  await user.click(screen.getByRole('button', { name: 'Anterior' }));
  expect(await screen.findByText('primero.example.cl')).toBeVisible();
});

it('separa avisos leídos y no leídos, conserva dominio nulo y marca con Apollo', async () => {
  let read = false;
  const unreadNotice = { id: 'notice-1', domain: null, message: 'Un análisis está disponible.',
    createdAt: '2026-11-27T12:00:00Z', readAt: read ? '2026-11-27T12:01:00Z' : null };
  const fetcher = createTrackingFetcher((operation) => {
    if (operation === 'MarkNotificationRead') {
      read = true;
      return { data: { markNotificationRead: { ...unreadNotice, domain: null, readAt: '2026-11-27T12:01:00Z' } } };
    }
    return { data: { notifications: { ...emptyPage, nodes: [{ ...unreadNotice,
      readAt: read ? '2026-11-27T12:01:00Z' : null }] } } };
  });
  renderTrackingPage(<NotificationsPage />, fetcher);
  const user = userEvent.setup();
  expect(await screen.findByText('Sin dominio asociado')).toBeVisible();
  expect(screen.getByRole('heading', { name: 'Sin leer' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Marcar como leída' }));
  expect(await screen.findByRole('heading', { name: 'Leídos' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Marcar como leída' })).not.toBeInTheDocument();
});
