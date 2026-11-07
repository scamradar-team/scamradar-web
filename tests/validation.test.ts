import { describe, expect, it } from 'vitest';
import { validateAccess } from '../src/features/access/validation';
import { getGraphqlUrl } from '../src/api/config';
import { getAccessError } from '../src/api/errors';
import { CombinedGraphQLErrors, ServerError } from '@apollo/client/errors';

describe('validación de acceso', () => {
  const valid = { email: 'usuario@example.test', password: 'ClaveFicticia123!', confirmation: 'ClaveFicticia123!' };
  it('acepta registro válido y correo con espacios exteriores', () => {
    expect(validateAccess({ ...valid, email: ' usuario@example.test ' }, 'register')).toEqual({});
  });
  it('exige correo y contraseña', () => {
    expect(validateAccess({ email: '', password: '', confirmation: '' }, 'login')).toEqual({
      email: 'Ingresa tu correo electrónico.', password: 'Ingresa tu contraseña.',
    });
  });
  it.each(['sin-arroba', 'a@', 'a b@example.test', `${'a'.repeat(250)}@x.test`])('rechaza correo inválido %s', (email) => {
    expect(validateAccess({ ...valid, email }, 'login').email).toBeTruthy();
  });
  it('distingue largo de registro y acceso sin recortar la contraseña', () => {
    expect(validateAccess({ ...valid, password: 'x' }, 'login')).toEqual({});
    expect(validateAccess({ ...valid, password: 'x' }, 'register').password).toContain('12');
    expect(validateAccess({ ...valid, password: 'x'.repeat(129) }, 'login').password).toContain('128');
    expect(validateAccess({ ...valid, password: ' '.repeat(12), confirmation: ' '.repeat(12) }, 'register')).toEqual({});
  });
  it('exige confirmación coincidente solo en registro', () => {
    expect(validateAccess({ ...valid, confirmation: '' }, 'register').confirmation).toBeTruthy();
    expect(validateAccess({ ...valid, confirmation: '' }, 'login')).toEqual({});
  });
});

describe('configuración GraphQL', () => {
  it('acepta ruta local por defecto o URL HTTP/HTTPS', () => {
    expect(getGraphqlUrl()).toBe('/graphql');
    expect(getGraphqlUrl('  ')).toBe('/graphql');
    expect(getGraphqlUrl('https://api.example.test/graphql')).toBe('https://api.example.test/graphql');
    expect(getGraphqlUrl('http://localhost:3000/graphql')).toBe('http://localhost:3000/graphql');
  });
  it.each(['no-url', '/otro', 'javascript:alert(1)', 'https://user:pass@example.test', 'https://example.test/#token'])
    ('rechaza configuración insegura o inválida %s', (url) => expect(() => getGraphqlUrl(url)).toThrow());
});

describe('errores públicos', () => {
  it.each(['UNAUTHENTICATED', 'REGISTRATION_REJECTED', 'BAD_USER_INPUT', 'RATE_LIMITED', 'SERVICE_UNAVAILABLE', 'TIMEOUT'])
    ('traduce %s sin exponer el texto recibido', (code) => {
      const error = new CombinedGraphQLErrors({ errors: [{ message: 'DETALLE_INTERNO', extensions: { code } }] });
      expect(getAccessError(error)).not.toContain('DETALLE_INTERNO');
      expect(getAccessError(error)).not.toContain('disponibilidad del servicio');
    });
  it('sanea errores desconocidos y códigos ausentes', () => {
    for (const error of [new Error('secreto'), null,
      new CombinedGraphQLErrors({ errors: [{ message: 'secreto' }] }),
      new CombinedGraphQLErrors({ errors: [{ message: 'secreto', extensions: { code: 'UNKNOWN' } }] })]) {
      expect(getAccessError(error)).toContain('No se pudo completar');
      expect(getAccessError(error)).not.toContain('secreto');
    }
  });
  it('presenta el límite HTTP 429', () => {
    const error = new ServerError('detalle', { response: new Response('', { status: 429 }), bodyText: '' });
    expect(getAccessError(error)).toContain('varios intentos');
  });
});
