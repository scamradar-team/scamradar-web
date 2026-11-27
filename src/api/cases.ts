import { gql, type ApolloClient, type TypedDocumentNode } from '@apollo/client';
import type { CaseResult, OfferInput } from './case-types';

export const CREATE_CASE: TypedDocumentNode<{ createCase: { id: string } }, { input: OfferInput }> = gql`
  mutation CreateCase($input: CreateCaseInput!) {
    createCase(input: $input) { id }
  }
`;
export const GET_CASE_RESULT: TypedDocumentNode<CaseResult, { id: string }> = gql`
  query CaseResult($id: ID!) {
    case(id: $id) { id offerText declaredSeller offerUrl domain status createdAt updatedAt }
    analysis(caseId: $id) {
      id caseId score band rulesVersion completedAt
      thresholds { mediumFrom highFrom }
      activatedRules { id description version weight evidenceIds }
      evidence { id ruleId description excerpt }
    }
  }
`;
export async function createCase(client: ApolloClient, input: OfferInput): Promise<string> {
  const { data } = await client.mutate({ mutation: CREATE_CASE, variables: { input } });
  if (!data?.createCase?.id) throw new Error('No se recibió la confirmación del caso.');
  return data.createCase.id;
}
