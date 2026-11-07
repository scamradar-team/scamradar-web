import { gql, type ApolloClient, type TypedDocumentNode } from '@apollo/client';

export type AccessMode = 'login' | 'register';
export interface Credentials { email: string; password: string }
export interface Account { id: string; email: string; role: 'USER' | 'ADMIN' }
export interface AccessSession { accessToken: string; expiresAt: string; account: Account }

export const LOGIN: TypedDocumentNode<{ login: AccessSession }, { input: Credentials }> = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) { accessToken expiresAt account { id email role } }
  }
`;
export const REGISTER: TypedDocumentNode<{ register: AccessSession }, { input: Credentials }> = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input) { accessToken expiresAt account { id email role } }
  }
`;

export async function submitAccess(client: ApolloClient, mode: AccessMode, input: Credentials) {
  if (mode === 'login') {
    const { data } = await client.mutate({ mutation: LOGIN, variables: { input } });
    if (data?.login) return data.login;
  } else {
    const { data } = await client.mutate({ mutation: REGISTER, variables: { input } });
    if (data?.register) return data.register;
  }
  throw new Error('No se recibió una respuesta de acceso.');
}
