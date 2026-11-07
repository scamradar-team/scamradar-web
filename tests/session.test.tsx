import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { SessionProvider, useSession } from '../src/session/SessionProvider';
import { sessionFixture } from './helpers';

function SessionProbe({ expiresAt }: { expiresAt?: string }) {
  const { session, startSession } = useSession();
  return <><span>{session ? 'Sesión presente' : 'Sin sesión'}</span>
    <button onClick={() => startSession({ ...sessionFixture(), ...(expiresAt ? { expiresAt } : {}) })}>Entrar</button></>;
}

it('descarta la sesión al llegar la fecha recibida sin interpretar JWT', () => {
  vi.useFakeTimers();
  render(<SessionProvider><SessionProbe /></SessionProvider>);
  fireEvent.click(screen.getByText('Entrar'));
  expect(screen.getByText('Sesión presente')).toBeVisible();
  act(() => vi.advanceTimersByTime(900000));
  expect(screen.getByText('Sin sesión')).toBeVisible();
});

it.each(['fecha-no-válida', '2020-01-01T00:00:00Z'])('descarta expiración inválida %s', (expiresAt) => {
  render(<SessionProvider><SessionProbe expiresAt={expiresAt} /></SessionProvider>);
  fireEvent.click(screen.getByText('Entrar'));
  expect(screen.getByText('Sin sesión')).toBeVisible();
});

it('una nueva instancia no recupera una sesión anterior', () => {
  const first = render(<SessionProvider><SessionProbe /></SessionProvider>);
  fireEvent.click(screen.getByText('Entrar'));
  first.unmount();
  render(<SessionProvider><SessionProbe /></SessionProvider>);
  expect(screen.getByText('Sin sesión')).toBeVisible();
});

it('exige proveedor de sesión', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<SessionProbe />)).toThrow('La sesión requiere su proveedor.');
});
