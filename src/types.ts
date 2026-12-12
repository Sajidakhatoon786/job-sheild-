export type RiskCategory = 'Low Risk' | 'Medium Risk' | 'High Risk';

export type SourceType =
  | 'Job Offer'
  | 'Email'
  | 'WhatsApp / Chat'
  | 'Recruiter Message';

export interface ScanRecord {
  id: string;
  messageText: string;
  messagePreview: string;
  sourceType: SourceType;
  riskScore: number;
  riskCategory: RiskCategory;
  redFlags: string[];
  suspiciousKeywords: string[];
  explanation: string;
  recommendations: string[];
  uncertaintyNote: string;
  createdAt: string;
}

export interface DashboardStats {
  totalScans: number;
  highRiskCount: number;
  mediumRiskCount: number;
  lowRiskCount: number;
  averageRiskScore: number;
}

export interface HistoryResponse {
  scans: ScanRecord[];
  stats: DashboardStats;
}

export interface AnalyzeResponse {
  scan: ScanRecord;
}

export interface ApiErrorPayload {
  error: string;
  errorCode?: string;
  help?: string;
}
