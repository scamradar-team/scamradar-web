import { gql, type ApolloClient, type TypedDocumentNode } from '@apollo/client';
import type { CreateReportInput, Report, ReportConnection, ReportCreated, ReviewReportInput, ReportsPageInput } from './report-types';

export const CREATE_REPORT: TypedDocumentNode<{ createReport: ReportCreated }, { input: CreateReportInput }> = gql`
  mutation CreateReport($input: CreateReportInput!) {
    createReport(input: $input) { id domain description declaredSeller status version createdAt }
  }
`;
export const GET_REPORT: TypedDocumentNode<{ report: Report }, { id: string }> = gql`
  query GetReport($id: ID!) {
    report(id: $id) { id domain description declaredSeller status version createdAt
      reviews { decision reason reviewedAt } }
  }
`;
export const PENDING_REPORTS: TypedDocumentNode<{ pendingReports: ReportConnection }, { page?: ReportsPageInput }> = gql`
  query PendingReports($page: PageInput) {
    pendingReports(page: $page) { nodes { id domain description declaredSeller status version createdAt
      reviews { decision reason reviewedAt } } pageInfo { endCursor hasNextPage } }
  }
`;
export const REVIEW_REPORT: TypedDocumentNode<{ reviewReport: Report }, { input: ReviewReportInput }> = gql`
  mutation ReviewReport($input: ReviewReportInput!) {
    reviewReport(input: $input) { id domain description declaredSeller status version createdAt
      reviews { decision reason reviewedAt } }
  }
`;
export async function createReport(client: ApolloClient, input: CreateReportInput): Promise<ReportCreated> {
  const { data } = await client.mutate({ mutation: CREATE_REPORT, variables: { input } });
  if (!data?.createReport?.id) throw new Error('No se recibió el reporte creado.');
  return data.createReport;
}
