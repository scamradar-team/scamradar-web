import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

const messages: Record<string, string> = {
  UNAUTHENTICATED: 'El correo o la contraseña no son correctos.',
  REGISTRATION_REJECTED: 'No se pudo completar el registro. Revisa los datos o intenta iniciar sesión.',
  BAD_USER_INPUT: 'Revisa los datos ingresados e inténtalo nuevamente.',
  RATE_LIMITED: 'Has realizado varios intentos. Espera un momento antes de volver a intentarlo.',
  SERVICE_UNAVAILABLE: 'El servicio no está disponible temporalmente. Inténtalo más tarde.',
  TIMEOUT: 'La solicitud tardó demasiado. Comprueba el resultado antes de volver a intentarlo.',
};

export function getAccessError(error: unknown): string {
  if (CombinedGraphQLErrors.is(error)) {
    const code = error.errors[0]?.extensions?.code;
    if (typeof code === 'string' && messages[code]) return messages[code];
  }
  if (ServerError.is(error) && error.statusCode === 429) return messages.RATE_LIMITED;
  return 'No se pudo completar la solicitud. Comprueba tu conexión y la disponibilidad del servicio.';
}
