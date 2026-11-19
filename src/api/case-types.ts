export interface OfferInput { offerText: string; declaredSeller: string; offerUrl?: string }
export interface CaseSummary {
  id: string; offerText: string; declaredSeller: string; offerUrl: string | null;
  domain: string | null; status: 'PENDING' | 'ANALYZING' | 'COMPLETED' | 'FAILED';
  createdAt: string; updatedAt: string;
}
export interface InitialAnalysis {
  id: string; caseId: string; score: number; band: 'LOW' | 'MEDIUM' | 'HIGH';
  rulesVersion: string; completedAt: string;
  activatedRules: { id: string; description: string }[];
}
export interface CaseResult { case: CaseSummary; analysis: InitialAnalysis | null }
