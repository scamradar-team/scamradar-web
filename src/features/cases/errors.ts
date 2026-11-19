import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

const messages: Record<string, string> = {
  BAD_USER_INPUT: 'Revisa el texto, el vendedor y el enlace de la oferta.',
  NOT_FOUND: 'No encontramos ese caso o no tienes acceso a él.',
  UNAUTHENTICATED: 'Tu sesión ya no es válida. Sal e inicia sesión nuevamente.',
  FORBIDDEN: 'No tienes permiso para consultar este caso.',
  RATE_LIMITED: 'Has realizado varias solicitudes. Espera un momento antes de intentarlo otra vez.',
  SERVICE_UNAVAILABLE: 'No podemos consultar el servicio ahora. Inténtalo más tarde.',
  TIMEOUT: 'No pudimos confirmar la respuesta a tiempo.',
};
export function caseErrorCode(error: unknown): string | undefined {
  if (CombinedGraphQLErrors.is(error)) {
    const code = error.errors[0]?.extensions?.code;
    return typeof code === 'string' ? code : undefined;
  }
  if (ServerError.is(error) && error.statusCode === 429) return 'RATE_LIMITED';
  return undefined;
}
export function getCaseError(error: unknown, creating = false): string {
  const code = caseErrorCode(error);
  const message = code && messages[code] ? messages[code] : 'No pudimos confirmar la respuesta del servicio. Comprueba tu conexión.';
  return creating && (!code || code === 'TIMEOUT' || code === 'INTERNAL_ERROR')
    ? `${message} La oferta podría haberse registrado; compruébalo antes de reenviarla.` : message;
}
