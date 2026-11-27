import type { Connection, PageInput } from './journey-types';

export type ReportStatus = 'PENDING' | 'VALIDATED' | 'DISCARDED';
export type ReviewDecision = Exclude<ReportStatus, 'PENDING'>;
export interface CreateReportInput { domain: string; description: string; declaredSeller?: string }
export interface ReviewReportInput {
  reportId: string; decision: ReviewDecision; reason: string; expectedVersion: number;
}
export interface ReportReview { decision: ReviewDecision; reason: string; reviewedAt: string }
export interface Report {
  id: string; domain: string; description: string; declaredSeller: string | null;
  status: ReportStatus; version: number; createdAt: string; reviews: ReportReview[];
}
export type ReportCreated = Omit<Report, 'reviews'>;
export type ReportConnection = Connection<Report>;
export type ReportsPageInput = PageInput;
