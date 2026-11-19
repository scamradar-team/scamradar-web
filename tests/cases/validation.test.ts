import { expect, it } from 'vitest';
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';
import { validateOffer, toOfferInput } from '../../src/features/cases/validation';
import { caseErrorCode, getCaseError } from '../../src/features/cases/errors';

const valid = { offerText: ' Oferta\ncompleta ', declaredSeller: ' Vendedor ', offerUrl: '' };
it('valida y recorta campos, sin enviar identidad ni enlaces ausentes', () => {
  expect(validateOffer(valid)).toEqual({});
  expect(toOfferInput(valid)).toEqual({ offerText: 'Oferta\ncompleta', declaredSeller: 'Vendedor' });
  expect(toOfferInput({ ...valid, offerUrl: ' https://example.test/oferta ' }).offerUrl).toBe('https://example.test/oferta');
});
it.each([
  [{ ...valid, offerText: '' }, 'offerText'], [{ ...valid, offerText: 'x'.repeat(10001) }, 'offerText'],
  [{ ...valid, declaredSeller: '' }, 'declaredSeller'], [{ ...valid, declaredSeller: 'x'.repeat(201) }, 'declaredSeller'],
  ...['sin-url', 'javascript:alert(1)', 'https://user:pass@example.test', 'https://example.test/\nx', 'https://example.test/' + 'x'.repeat(2048)]
    .map((offerUrl) => [{ ...valid, offerUrl }, 'offerUrl']),
])('detecta un campo inválido', (values, field) => {
  expect(validateOffer(values as typeof valid)[field as keyof typeof valid]).toBeTruthy();
});
it.each(['BAD_USER_INPUT', 'NOT_FOUND', 'UNAUTHENTICATED', 'FORBIDDEN', 'RATE_LIMITED', 'SERVICE_UNAVAILABLE', 'TIMEOUT'])
  ('presenta el código %s sin exponer mensajes internos', (code) => {
    const error = new CombinedGraphQLErrors({ errors: [{ message: 'DETALLE_INTERNO', extensions: { code } }] });
    expect(caseErrorCode(error)).toBe(code);
    expect(getCaseError(error)).not.toContain('DETALLE_INTERNO');
    expect(getCaseError(error)).not.toContain('Comprueba tu conexión');
  });
it('informa de registro incierto sin afirmar que se perdió la oferta', () => {
  expect(getCaseError(new Error('secreto'), true)).toContain('podría haberse registrado');
  expect(getCaseError(new Error('secreto'), true)).not.toContain('secreto');
  const error = new CombinedGraphQLErrors({ errors: [{ message: 'privado', extensions: { code: 123 } }] });
  expect(caseErrorCode(error)).toBeUndefined();
  expect(getCaseError(error)).toContain('Comprueba tu conexión');
});
it('reconoce cuota HTTP 429', () => {
  const error = new ServerError('privado', { response: new Response('', { status: 429 }), bodyText: '' });
  expect(caseErrorCode(error)).toBe('RATE_LIMITED');
});
