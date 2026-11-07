import type { AccessMode } from '../../api/access';

export interface AccessValues { email: string; password: string; confirmation: string }
export type FieldErrors = Partial<Record<keyof AccessValues, string>>;

export function validateAccess(values: AccessValues, mode: AccessMode): FieldErrors {
  const errors: FieldErrors = {};
  const email = values.email.trim();
  if (!email) errors.email = 'Ingresa tu correo electrónico.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }
  if (!values.password.length) errors.password = 'Ingresa tu contraseña.';
  else if (values.password.length > 128) errors.password = 'La contraseña admite hasta 128 caracteres.';
  else if (mode === 'register' && values.password.length < 12) {
    errors.password = 'Usa al menos 12 caracteres.';
  }
  if (mode === 'register' && values.confirmation !== values.password) {
    errors.confirmation = 'Las contraseñas no coinciden.';
  }
  return errors;
}
