export function getGraphqlUrl(value?: string): string {
  const endpoint = value?.trim() || '/graphql';
  if (endpoint === '/graphql') return endpoint;
  let url: URL;
  try { url = new URL(endpoint); }
  catch { throw new Error('La dirección del servicio no es válida.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.hash) {
    throw new Error('La dirección del servicio no es válida.');
  }
  return url.href;
}
