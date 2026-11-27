import type { CreateReportInput, ReviewDecision, ReviewReportInput } from '../../api/report-types';

export interface ReportValues { domain: string; description: string; declaredSeller: string }
export type ReportErrors = Partial<Record<keyof ReportValues, string>>;
export interface ReviewValues { decision: ReviewDecision; reason: string }

export function validateReport(values: ReportValues): ReportErrors {
  const errors: ReportErrors = {};
  const domain = values.domain.trim();
  const labels = domain.toLowerCase().split('.');
  const validDomain = domain.length <= 253 && labels.length >= 2 &&
    labels.every((label) => label.length > 0 && label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label)) && /[a-z]/i.test(labels.at(-1) ?? '') &&
    !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(domain);
  if (!domain) errors.domain = 'Ingresa el dominio del sitio.';
  else if (!validDomain) errors.domain = 'Ingresa un hostname válido, sin protocolo ni ruta.';
  if (!values.description.trim()) errors.description = 'Describe por qué reportas este dominio.';
  else if (values.description.trim().length > 5000) errors.description = 'La descripción admite hasta 5000 caracteres.';
  if (values.declaredSeller.trim().length > 200) errors.declaredSeller = 'El vendedor admite hasta 200 caracteres.';
  return errors;
}

export function toCreateReportInput(values: ReportValues): CreateReportInput {
  return { domain: values.domain.trim().toLowerCase(), description: values.description.trim(),
    ...(values.declaredSeller.trim() ? { declaredSeller: values.declaredSeller.trim() } : {}) };
}

export function validateReview(values: ReviewValues): string | undefined {
  if (!values.reason.trim()) return 'Escribe el motivo de la revisión.';
  if (values.reason.trim().length > 2000) return 'El motivo admite hasta 2000 caracteres.';
}

export function toReviewInput(reportId: string, version: number, values: ReviewValues): ReviewReportInput {
  return { reportId, expectedVersion: version, decision: values.decision, reason: values.reason.trim() };
}
