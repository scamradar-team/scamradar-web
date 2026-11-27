import type { Investigation } from '../../src/api/investigation-types';

export function investigationFixture(
  status: Investigation['status'], overrides: Partial<Investigation> = {},
): Investigation & { __typename: 'Investigation' } {
  return {
    __typename: 'Investigation', id: 'investigation-1', caseId: 'case-1', status, attempt: 1,
    createdAt: '2026-11-27T10:00:00Z', updatedAt: '2026-11-27T10:00:00Z',
    failureCode: null, report: null, ...overrides,
  };
}

export const reportFixture = {
  __typename: 'InvestigationReport', summary: 'La oferta solicita un código de acceso.',
  evidence: [{ __typename: 'InvestigationEvidenceReference', source: 'reportes', evidenceId: 'evidence-4', description: 'Reporte validado.' }],
  contradictions: ['El dominio no coincide con el vendedor declarado.'],
  missingInformation: ['No se confirmó quién opera el sitio.'],
  recommendedChecks: ['Contactar al vendedor por un canal oficial.'],
};
