export type RiskLevel = 'GENUINE' | 'LOW_RISK' | 'MEDIUM_RISK' | 'HIGH_RISK' | 'FORGED';

export interface SuspiciousRegion {
  page?: number; // Page number (1-based)
  x: number; // Percentage 0-100
  y: number; // Percentage 0-100
  width: number; // Percentage 0-100
  height: number; // Percentage 0-100
  label: string;
}

export interface EvidenceItem {
  module: string; // e.g., "Pixel-Forensics"
  finding: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface ModuleData {
  score: number; // 0-100
  flags: string[];
  details?: string;
}

export interface ForensicModules {
  image_quality: ModuleData;
  handwriting_forensics: ModuleData;
  ink_print_analysis: ModuleData;
  pixel_forensics: ModuleData & { ai_probability: number };
  content_validation: ModuleData;
}

export interface AnalysisResult {
  document_type_detected: string; // e.g., "Bank Cheque", "Invoice"
  modules: ForensicModules;
  composite_score: number; // 0-100
  risk_level: RiskLevel;
  confidence: number; // 0-100
  evidence_chain: EvidenceItem[];
  recommended_action: string;
  suspiciousRegions: SuspiciousRegion[]; 
  primaryReason: string; // Extracted summary for table view
}

export interface UploadedFile {
  id: string;
  file: File;
  previewUrl: string;
  status: 'pending' | 'analyzing' | 'complete' | 'error';
  result?: AnalysisResult;
  error?: string;
}