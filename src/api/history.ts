import { gql, type TypedDocumentNode } from '@apollo/client';
import type { CaseSummary } from './case-types';
import type { Connection, PageInput } from './journey-types';

export const LIST_CASES: TypedDocumentNode<{ cases: Connection<CaseSummary> }, { page: PageInput }> = gql`
  query CaseHistory($page: PageInput) {
    cases(page: $page) {
      nodes { id offerText declaredSeller offerUrl domain status createdAt updatedAt }
      pageInfo { endCursor hasNextPage }
    }
  }
`;
export interface DomainReport {
  id: string; domain: string; status: 'PENDING' | 'VALIDATED' | 'DISCARDED'; createdAt: string; reviewedAt: string | null;
}
export const DOMAIN_REPORTS: TypedDocumentNode<{ domainReports: Connection<DomainReport> }, { domain: string; page: PageInput }> = gql`
  query DomainHistory($domain: String!, $page: PageInput) {
    domainReports(domain: $domain, page: $page) {
      nodes { id domain status createdAt reviewedAt }
      pageInfo { endCursor hasNextPage }
    }
  }
`;
