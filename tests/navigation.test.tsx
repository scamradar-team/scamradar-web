import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { jsonResponse, renderApp, sessionFixture } from './helpers';

it('redirige rutas privadas al acceso sin consultar recursos', () => {
  const { fetcher } = renderApp('/history');
  expect(screen.getByRole('heading', { name: 'Vuelve con calma.' })).toBeVisible();
  expect(fetcher).not.toHaveBeenCalled();
});

it('entra al contenedor, navega el historial privado y sale sin persistir credenciales', async () => {
  const user = userEvent.setup();
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async (_url, options) => {
    const operation = JSON.parse(String(options?.body)).operationName;
    return jsonResponse({ data: operation === 'Login' ? { login: sessionFixture() }
      : { cases: { nodes: [], pageInfo: { endCursor: null, hasNextPage: false } } } });
  });
  renderApp('/login', fetcher);
  await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
  await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
  await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
  expect(await screen.findByRole('heading', { name: /Todo empieza/ })).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Nuevo caso' }));
  expect(screen.getByRole('heading', { name: 'Mira la oferta con calma.' })).toBeVisible();
  expect(document.title).toBe('Nueva oferta · ScamRadar');
  expect(screen.getByRole('main')).toHaveFocus();
  await user.click(screen.getByRole('link', { name: 'Historial' }));
  expect(await screen.findByText('Todavía no has registrado ofertas.')).toBeVisible();
  await user.click(screen.getByRole('link', { name: 'Inicio' }));
  expect(screen.getByRole('heading', { name: /Todo empieza/ })).toBeVisible();
  expect(fetcher).toHaveBeenCalledTimes(2);
  expect(localStorage.length).toBe(0);
  expect(sessionStorage.length).toBe(0);
  await user.click(screen.getByRole('button', { name: 'Salir' }));
  expect(screen.getByRole('heading', { name: 'Vuelve con calma.' })).toBeVisible();
  await waitFor(() => expect(document.title).toBe('Iniciar sesión · ScamRadar'));
});

it('presenta una ruta desconocida sin simular funcionalidades', () => {
  renderApp('/no-existe');
  expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeVisible();
});

it('no abre sesión con una respuesta de un formulario abandonado', async () => {
  const user = userEvent.setup();
  let finish!: (response: Response) => void;
  const fetcher = vi.fn<typeof fetch>(() => new Promise((resolve) => { finish = resolve; }));
  renderApp('/login', fetcher);
  await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
  await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
  await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
  await user.click(screen.getByRole('link', { name: 'Crea una cuenta' }));
  finish(jsonResponse({ data: { login: sessionFixture() } }));
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Crea tu cuenta.' })).toBeVisible());
  expect(screen.queryByRole('button', { name: 'Salir' })).not.toBeInTheDocument();
});

it('presenta fallo de conexión sin inventar un acceso exitoso', async () => {
  const user = userEvent.setup();
  renderApp('/login', vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Detalle de conexión privado')));
  await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
  await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
  await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
  expect(await screen.findByRole('alert')).toHaveTextContent('disponibilidad del servicio');
  expect(screen.queryByText('Detalle de conexión privado')).not.toBeInTheDocument();
});
