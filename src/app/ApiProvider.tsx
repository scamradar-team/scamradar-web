import { useEffect, useMemo, type ReactNode } from 'react';
import { ApolloProvider } from '@apollo/client/react';
import { createApiClient } from '../api/client';
import { useSession } from '../session/SessionProvider';

export function ApiProvider({ endpoint, children }: { endpoint: string; children: ReactNode }) {
  const { session } = useSession();
  const client = useMemo(() => createApiClient(endpoint, session?.accessToken), [endpoint, session?.accessToken]);
  useEffect(() => () => client.stop(), [client]);
  return <ApolloProvider client={client}>{children}</ApolloProvider>;
}
