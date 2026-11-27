import { caseErrorCode } from '../cases/errors';

const messages: Record<string, string> = {
  BAD_USER_INPUT: 'No se pudo procesar esta solicitud de investigación.',
  NOT_FOUND: 'No encontramos esta investigación o no tienes acceso a ella.',
  UNAUTHENTICATED: 'Tu sesión ya no es válida. Inicia sesión nuevamente.',
  FORBIDDEN: 'No tienes permiso para consultar esta investigación.',
  SERVICE_UNAVAILABLE: 'El servicio de investigación no está disponible ahora.',
  TIMEOUT: 'La respuesta tardó demasiado. Puedes volver a consultar el estado.',
  RATE_LIMITED: 'Espera un momento antes de volver a intentarlo.',
};

export function getInvestigationError(error: unknown): string {
  const code = caseErrorCode(error);
  return code && messages[code]
    ? messages[code]
    : 'No pudimos confirmar la respuesta. Comprueba tu conexión antes de volver a intentarlo.';
}
