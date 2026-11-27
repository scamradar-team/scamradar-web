export type InvestigationStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED';
export type InvestigationFailureCode =
  | 'PROVIDER_UNAVAILABLE'
  | 'TIME_LIMIT_EXCEEDED'
  | 'TOOL_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export interface InvestigationEvidence {
  source: string;
  evidenceId: string;
  description: string;
}

export interface InvestigationReport {
  summary: string;
  evidence: InvestigationEvidence[];
  contradictions: string[];
  missingInformation: string[];
  recommendedChecks: string[];
}

export interface Investigation {
  id: string;
  caseId: string;
  status: InvestigationStatus;
  attempt: number;
  createdAt: string;
  updatedAt: string;
  failureCode: InvestigationFailureCode | null;
  report: InvestigationReport | null;
}

export interface StartInvestigationInput {
  caseId: string;
  idempotencyKey: string;
}

export interface RetryInvestigationInput {
  investigationId: string;
  idempotencyKey: string;
}
