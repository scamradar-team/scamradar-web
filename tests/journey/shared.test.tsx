import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { useVisiblePolling } from '../../src/features/shared/useVisiblePolling';
import { useCursorPage } from '../../src/features/shared/useCursorPage';

it('consulta solo visible y activa, sin superponer solicitudes y limpia al salir', async () => {
  vi.useFakeTimers();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  let finish!: () => void;
  const refresh = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
  const { rerender, unmount } = renderHook(({ active }) => useVisiblePolling(refresh, active), { initialProps: { active: true } });
  await act(() => vi.advanceTimersByTimeAsync(15000));
  expect(refresh).toHaveBeenCalledTimes(1);
  await act(async () => finish());
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  await act(() => vi.advanceTimersByTimeAsync(10000));
  expect(refresh).toHaveBeenCalledTimes(1);
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  await act(() => vi.advanceTimersByTimeAsync(5000));
  expect(refresh).toHaveBeenCalledTimes(2);
  rerender({ active: false });
  await act(() => vi.advanceTimersByTimeAsync(10000));
  expect(refresh).toHaveBeenCalledTimes(2);
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it('detiene el temporizador tras un fallo y no vuelve al mostrar la pestaña', async () => {
  vi.useFakeTimers();
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
  const refresh = vi.fn().mockRejectedValue(new Error('fallo de prueba'));
  renderHook(() => useVisiblePolling(refresh, true));
  await act(() => vi.advanceTimersByTimeAsync(15000));
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  await act(() => vi.advanceTimersByTimeAsync(10000));
  expect(refresh).toHaveBeenCalledTimes(1);
});
it('mantiene la navegación de cursores sin inventar posición ni propietario', () => {
  const { result } = renderHook(() => useCursorPage());
  act(() => result.current.next('cursor-uno'));
  act(() => result.current.next('cursor-dos'));
  expect(result.current.page).toEqual({ first: 20, after: 'cursor-dos' });
  act(() => result.current.previous());
  expect(result.current.page.after).toBe('cursor-uno');
  act(() => result.current.reset());
  expect(result.current.canPrevious).toBe(false);
});
