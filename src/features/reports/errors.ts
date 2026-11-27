import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { getJourneyError } from '../../api/journey-errors';

export function reportError(error: unknown): string {
  if (CombinedGraphQLErrors.is(error) && error.errors.some((item) => item.extensions?.code === 'CONFLICT')) {
    return 'El reporte cambió desde la última consulta. Actualiza la información antes de revisar de nuevo.';
  }
  return getJourneyError(error);
}
