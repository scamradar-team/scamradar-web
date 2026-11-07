import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';

export function createApiClient(endpoint: string, token?: string, fetcher: typeof fetch = fetch) {
  const identity = new SetContextLink(() => ({
    headers: token ? { authorization: `Bearer ${token}` } : {},
  }));
  const transport = new HttpLink({ uri: endpoint, credentials: 'omit', fetch: fetcher });
  return new ApolloClient({
    link: identity.concat(transport),
    cache: new InMemoryCache(),
    defaultOptions: {
      query: { fetchPolicy: 'no-cache' },
      watchQuery: { fetchPolicy: 'no-cache' },
      mutate: { fetchPolicy: 'no-cache' },
    },
  });
}
