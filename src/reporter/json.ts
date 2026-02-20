import { Finding, ScoreBreakdown } from '../rules/types.js';
import { relative } from 'node:path';

export interface JsonReport {
  score: ScoreBreakdown;
  findings: JsonFinding[];
  meta: {
    filesScanned: number;
    scanDuration: number;
    timestamp: string;
  };
}

interface JsonFinding {
  ruleId: string;
  ruleName: string;
  severity: string;
  category: string;
  file: string;
  line: number;
  column: number;
  match: string;
  confidence: string;
  frequencyType: string;
  description: string;
  suggestion: string;
}

export function formatJsonReport(
  findings: Finding[],
  scoreBreakdown: ScoreBreakdown,
  filesScanned: number,
  duration: number,
  basePath: string,
): string {
  const report: JsonReport = {
    score: scoreBreakdown,
    findings: findings.map((f) => ({
      ruleId: f.rule.id,
      ruleName: f.rule.name,
      severity: f.rule.severity,
      category: f.rule.category,
      file: relative(basePath, f.file),
      line: f.line,
      column: f.column,
      match: f.match,
      confidence: f.confidence,
      frequencyType: f.frequencyType,
      description: f.rule.description,
      suggestion: f.rule.suggestion,
    })),
    meta: {
      filesScanned,
      scanDuration: Math.round(duration),
      timestamp: new Date().toISOString(),
    },
  };

  return JSON.stringify(report, null, 2);
}
