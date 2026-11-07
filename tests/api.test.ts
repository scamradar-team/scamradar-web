import { gql } from '@apollo/client';
import { describe, expect, it, vi } from 'vitest';
import { createApiClient } from '../src/api/client';
import { submitAccess, type AccessMode } from '../src/api/access';
import { jsonResponse, sessionFixture } from './helpers';

describe('cliente y operaciones de acceso con transporte simulado', () => {
  it.each(['login', 'register'] as AccessMode[])('%s envía solo credenciales del contrato', async (mode) => {
    const session = sessionFixture();
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data: { [mode]: session } }));
    const client = createApiClient('https://api.example.test/graphql', undefined, fetcher);
    const input = { email: 'usuario@example.test', password: ' ClaveFicticia123! ' };
    await expect(submitAccess(client, mode, input)).resolves.toEqual(session);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe('https://api.example.test/graphql');
    expect(JSON.parse(String(options?.body)).variables).toEqual({ input });
    expect(options?.credentials).toBe('omit');
    expect(new Headers(options?.headers).has('authorization')).toBe(false);
    expect(client.cache.extract()).toEqual({});
    client.stop();
  });
  it('adjunta el token recibido sin interpretarlo', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data: { me: { id: 'test' } } }));
    const client = createApiClient('/graphql', 'TOKEN_DE_PRUEBA', fetcher);
    await client.query({ query: gql`query Me { me { id } }` });
    expect(new Headers(fetcher.mock.calls[0][1]?.headers).get('authorization')).toBe('Bearer TOKEN_DE_PRUEBA');
    expect(client.cache.extract()).toEqual({});
    client.stop();
  });
  it.each(['login', 'register'] as AccessMode[])('%s rechaza respuestas sin sesión', async (mode) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ data: { [mode]: null } }));
    const client = createApiClient('/graphql', undefined, fetcher);
    await expect(submitAccess(client, mode, { email: 'x@y.test', password: 'prueba' })).rejects.toThrow();
    client.stop();
  });
  it('no acepta éxito parcial con errores GraphQL', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({
      data: { login: sessionFixture() }, errors: [{ message: 'Rechazado', extensions: { code: 'UNAUTHENTICATED' } }],
    }));
    const client = createApiClient('/graphql', undefined, fetcher);
    await expect(submitAccess(client, 'login', { email: 'x@y.test', password: 'prueba' })).rejects.toThrow();
    client.stop();
  });
});
