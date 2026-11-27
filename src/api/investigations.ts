import { gql, type TypedDocumentNode } from '@apollo/client';
import type {
  Investigation,
  RetryInvestigationInput,
  StartInvestigationInput,
} from './investigation-types';

const INVESTIGATION_FIELDS = gql`
  fragment InvestigationFields on Investigation {
    id caseId status attempt createdAt updatedAt failureCode
    report {
      summary evidence { source evidenceId description }
      contradictions missingInformation recommendedChecks
    }
  }
`;

export const START_INVESTIGATION: TypedDocumentNode<
  { startInvestigation: Investigation }, { input: StartInvestigationInput }
> = gql`
  ${INVESTIGATION_FIELDS}
  mutation StartInvestigation($input: StartInvestigationInput!) {
    startInvestigation(input: $input) { ...InvestigationFields }
  }
`;

export const RETRY_INVESTIGATION: TypedDocumentNode<
  { retryInvestigation: Investigation }, { input: RetryInvestigationInput }
> = gql`
  ${INVESTIGATION_FIELDS}
  mutation RetryInvestigation($input: RetryInvestigationInput!) {
    retryInvestigation(input: $input) { ...InvestigationFields }
  }
`;

export const GET_INVESTIGATION: TypedDocumentNode<
  { investigation: Investigation }, { id: string }
> = gql`
  ${INVESTIGATION_FIELDS}
  query Investigation($id: ID!) {
    investigation(id: $id) { ...InvestigationFields }
  }
`;
