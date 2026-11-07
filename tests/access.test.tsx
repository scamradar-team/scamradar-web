import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { jsonResponse, renderApp, sessionFixture } from './helpers';

describe('formularios de acceso', () => {
  it('presenta validaciones, enfoca el primer error y no llama a la red', async () => {
    const user = userEvent.setup();
    const { fetcher } = renderApp();
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
    expect(screen.getByLabelText('Correo electrónico')).toHaveFocus();
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Revisa los campos');
    expect(fetcher).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
    expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('aria-invalid', 'false');
  });
  it('registra con confirmación y permite usar el teclado', async () => {
    const user = userEvent.setup();
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data: { register: sessionFixture() } }));
    renderApp('/register', fetcher);
    screen.getByLabelText('Correo electrónico').focus();
    await user.keyboard('usuario@example.test');
    await user.tab();
    expect(screen.getByLabelText('Contraseña', { exact: true })).toHaveFocus();
    await user.keyboard('ClaveFicticia123!');
    await user.tab();
    expect(screen.getByRole('button', { name: 'Mostrar contraseña' })).toHaveFocus();
    await user.tab();
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveFocus();
    await user.keyboard('ClaveFicticia123!{Enter}');
    expect(await screen.findByRole('heading', { name: /Todo empieza/ })).toBeInTheDocument();
    expect(JSON.parse(String(fetcher.mock.calls[0][1]?.body)).variables.input).toEqual({
      email: 'usuario@example.test', password: 'ClaveFicticia123!',
    });
  });
  it('muestra confirmación incorrecta sin enviar el registro', async () => {
    const user = userEvent.setup();
    const { fetcher } = renderApp('/register');
    await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
    await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'ClaveFicticia123!');
    await user.type(screen.getByLabelText('Confirmar contraseña'), 'OtraClave123456');
    await user.click(screen.getByRole('button', { name: /Crear cuenta/ }));
    expect(screen.getByLabelText('Confirmar contraseña')).toHaveFocus();
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeVisible();
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('permite mostrar y ocultar la contraseña', async () => {
    const user = userEvent.setup();
    renderApp();
    const password = screen.getByLabelText('Contraseña', { exact: true });
    await user.click(screen.getByRole('button', { name: 'Mostrar contraseña' }));
    expect(password).toHaveAttribute('type', 'text');
    await user.click(screen.getByRole('button', { name: 'Ocultar contraseña' }));
    expect(password).toHaveAttribute('type', 'password');
  });
  it('muestra errores GraphQL saneados y conserva el formulario utilizable', async () => {
    const user = userEvent.setup();
    renderApp('/login', vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ errors: [
      { message: 'DETALLE_PRIVADO', extensions: { code: 'UNAUTHENTICATED' } },
    ] })));
    await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
    await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('El correo o la contraseña no son correctos.');
    expect(screen.queryByText('DETALLE_PRIVADO')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Iniciar sesión/ })).toBeEnabled();
    await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'x');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
  it('muestra carga y bloquea envíos repetidos mientras espera', async () => {
    const user = userEvent.setup();
    let finish!: (response: Response) => void;
    const fetcher = vi.fn<typeof fetch>(() => new Promise((resolve) => { finish = resolve; }));
    renderApp('/login', fetcher);
    await user.type(screen.getByLabelText('Correo electrónico'), 'usuario@example.test');
    await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
    await user.click(screen.getByRole('button', { name: /Iniciar sesión/ }));
    expect(screen.getByRole('button', { name: /Enviando/ })).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Espera');
    fireEvent.submit(screen.getByLabelText('Correo electrónico').closest('form')!);
    expect(fetcher).toHaveBeenCalledTimes(1);
    finish(jsonResponse({ errors: [{ message: 'Error de prueba' }] }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo completar');
    await waitFor(() => expect(screen.getByRole('button', { name: /Iniciar sesión/ })).toBeEnabled());
  });
  it('al cambiar de formulario no conserva contraseñas ni errores', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.type(screen.getByLabelText('Contraseña', { exact: true }), 'clave');
    await user.click(screen.getByRole('link', { name: 'Crea una cuenta' }));
    expect(screen.getByLabelText('Contraseña', { exact: true })).toHaveValue('');
    expect(screen.getByLabelText('Confirmar contraseña')).toBeVisible();
    await user.click(screen.getByRole('link', { name: 'Inicia sesión' }));
    expect(screen.queryByLabelText('Confirmar contraseña')).not.toBeInTheDocument();
  });
});
