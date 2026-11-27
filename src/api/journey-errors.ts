import { CombinedGraphQLErrors } from '@apollo/client/errors';

export function getJourneyError(error: unknown): string {
  const code = CombinedGraphQLErrors.is(error) ? error.errors[0]?.extensions?.code : undefined;
  const messages: Record<string, string> = {
    UNAUTHENTICATED: 'Tu sesión ya no es válida. Vuelve a iniciar sesión.',
    FORBIDDEN: 'No tienes permiso para realizar esta operación.',
    NOT_FOUND: 'El recurso no existe o no tienes acceso a él.',
    BAD_USER_INPUT: 'Revisa los datos. Si el cursor venció, vuelve a la primera página.',
    CONFLICT: 'El reporte cambió desde que lo consultaste. Actualiza sus datos antes de revisarlo.',
    RATE_LIMITED: 'Espera un momento antes de volver a consultar.',
    SERVICE_UNAVAILABLE: 'El servicio no está disponible temporalmente.',
    TIMEOUT: 'No se pudo confirmar la respuesta a tiempo. Consulta el estado antes de reenviar.',
  };
  return typeof code === 'string' && messages[code] ? messages[code]
    : 'No se pudo completar la consulta. Revisa la conexión e inténtalo nuevamente.';
}
