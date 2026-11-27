import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

const messages: Record<string, string> = {
  BAD_USER_INPUT: 'Revisa el dominio ingresado.',
  UNAUTHENTICATED: 'Tu sesión ya no está disponible. Vuelve a ingresar.',
  NOT_FOUND: 'El aviso o dominio ya no está disponible.',
  RATE_LIMITED: 'Espera un momento antes de volver a intentarlo.',
  SERVICE_UNAVAILABLE: 'El seguimiento no está disponible temporalmente.',
  TIMEOUT: 'La solicitud tardó demasiado. Vuelve a consultar antes de repetirla.',
};

export function trackingError(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const code = error.errors[0]?.extensions?.code;
    if (typeof code === 'string' && messages[code]) return messages[code];
  }
  if (ServerError.is(error) && error.statusCode === 429) return messages.RATE_LIMITED;
  return 'No se pudo completar la solicitud. Comprueba la conexión e inténtalo nuevamente.';
}
