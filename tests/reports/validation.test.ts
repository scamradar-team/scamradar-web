import { describe, expect, it } from 'vitest';
import { toCreateReportInput, toReviewInput, validateReport, validateReview } from '../../src/features/reports/validation';

describe('validación de reportes', () => {
  it('rechaza dominio vacío, URL, IP y hostname inválido sin visitar nada', () => {
    for (const domain of ['', 'https://example.test/path', '192.168.0.1', 'bad_domain', '-bad.test']) {
      expect(validateReport({ domain, description: 'Observación', declaredSeller: '' }).domain).toBeTruthy();
    }
  });
  it('acepta y normaliza hostname, recorta la descripción y omite vendedor vacío', () => {
    const values = { domain: ' EXAMPLE.TEST ', description: ' Observación ', declaredSeller: ' ' };
    expect(validateReport(values)).toEqual({});
    expect(toCreateReportInput(values)).toEqual({ domain: 'example.test', description: 'Observación' });
  });
  it('aplica límites SDL a descripción y vendedor', () => {
    expect(validateReport({ domain: 'example.test', description: 'x'.repeat(5001), declaredSeller: '' }).description).toContain('5000');
    expect(validateReport({ domain: 'example.test', description: 'ok', declaredSeller: 'x'.repeat(201) }).declaredSeller).toContain('200');
    expect(validateReport({ domain: 'example.test', description: ' ', declaredSeller: '' }).description).toBeTruthy();
  });
  it('requiere motivo y captura decisión y versión al revisar', () => {
    expect(validateReview({ decision: 'VALIDATED', reason: ' ' })).toBeTruthy();
    expect(validateReview({ decision: 'DISCARDED', reason: 'x'.repeat(2001) })).toContain('2000');
    expect(toReviewInput('report-1', 7, { decision: 'DISCARDED', reason: ' Motivo ' })).toEqual({
      reportId: 'report-1', decision: 'DISCARDED', reason: 'Motivo', expectedVersion: 7,
    });
  });
});
