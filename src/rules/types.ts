export type Severity = 'low' | 'medium' | 'high' | 'critical';
export type Confidence = 'low' | 'medium' | 'high';
export type Category = 'code' | 'config' | 'dependency';
export type FrequencyType = 'one-time' | 'recurring';

export interface Rule {
  id: string;
  name: string;
  severity: Severity;
  category: Category;
  description: string;
  suggestion: string;
  patterns: RegExp[];
  /** File extensions this rule applies to (e.g., ['.ts', '.js', '.py']). Empty = all files. */
  fileExtensions: string[];
  /** Anti-patterns: if these match in the surrounding context, suppress the finding. */
  antiPatterns?: RegExp[];
}

export interface Finding {
  rule: Rule;
  file: string;
  line: number;
  column: number;
  match: string;
  context: string;
  confidence: Confidence;
  frequencyType: FrequencyType;
}

export interface ScanResult {
  findings: Finding[];
  filesScanned: number;
  scanDuration: number;
}

export interface ScoreBreakdown {
  score: number;
  totalFindings: number;
  bySeverity: Record<Severity, number>;
  byCategory: Record<Category, number>;
  estimatedMonthlyCost: number;
}

export const SEVERITY_WEIGHT: Record<Severity, number> = {
  critical: 10,
  high: 5,
  medium: 3,
  low: 1,
};

export const CONFIDENCE_MULTIPLIER: Record<Confidence, number> = {
  high: 1.0,
  medium: 0.7,
  low: 0.4,
};

export const FREQUENCY_MULTIPLIER: Record<FrequencyType, number> = {
  recurring: 2,
  'one-time': 1,
};
