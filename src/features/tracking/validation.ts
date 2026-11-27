const FORBIDDEN = /[\s/\\:@?#\[\]]/u;
const HOSTNAME = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/u;
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/u;

export function normalizeDomain(value: string): string | null {
  const input = value.trim().replace(/\.$/u, '');
  if (!input || input.length > 253 || FORBIDDEN.test(input)) return null;
  try {
    const hostname = new URL(`https://${input}`).hostname.toLowerCase();
    if (!HOSTNAME.test(hostname) || IPV4.test(hostname)) return null;
    return hostname;
  } catch { return null; }
}

export function domainError(value: string): string | undefined {
  if (!value.trim()) return 'Ingresa un dominio para seguir.';
  if (!normalizeDomain(value)) return 'Ingresa solo un dominio válido, sin protocolo ni ruta.';
  return undefined;
}
