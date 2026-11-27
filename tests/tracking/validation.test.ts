import { describe, expect, it } from 'vitest';
import { domainError, normalizeDomain } from '../../src/features/tracking/validation';

describe('validación de dominios de seguimiento', () => {
  it('normaliza hostname a minúsculas y acepta punto final', () => {
    expect(normalizeDomain(' Tienda.Example.CL. ')).toBe('tienda.example.cl');
  });
  it.each(['', 'https://tienda.example.cl', 'tienda.example.cl/oferta', 'usuario@tienda.example.cl', '127.0.0.1'])
    ('rechaza entradas que no son un dominio hostname: %s', (value) => {
      expect(normalizeDomain(value)).toBeNull();
      expect(domainError(value)).toBeTruthy();
    });
  it('explica que se requiere hostname sin protocolo', () => {
    expect(domainError('https://ejemplo.cl')).toBe('Ingresa solo un dominio válido, sin protocolo ni ruta.');
  });
});
