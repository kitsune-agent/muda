import {
  Finding,
  ScoreBreakdown,
  Severity,
  Category,
  SEVERITY_WEIGHT,
  CONFIDENCE_MULTIPLIER,
  FREQUENCY_MULTIPLIER,
} from '../rules/types.js';

/** Average cost per 1K tokens (input + output blend) in USD */
const COST_PER_1K_TOKENS = 0.005;
/** Estimated tokens per LLM call */
const AVG_TOKENS_PER_CALL = 500;

export function calculateScore(findings: Finding[]): ScoreBreakdown {
  const bySeverity: Record<Severity, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  };

  const byCategory: Record<Category, number> = {
    code: 0,
    config: 0,
    dependency: 0,
  };

  let rawScore = 0;

  for (const finding of findings) {
    bySeverity[finding.rule.severity]++;
    byCategory[finding.rule.category]++;

    const weight = SEVERITY_WEIGHT[finding.rule.severity];
    const confidence = CONFIDENCE_MULTIPLIER[finding.confidence];
    const frequency = FREQUENCY_MULTIPLIER[finding.frequencyType];

    rawScore += weight * confidence * frequency;
  }

  // Normalize to 0-100 with a soft cap
  // Use a logarithmic scale so scores don't saturate immediately
  const maxReasonable = 50; // ~50 weighted points = score of ~80
  const score = Math.min(100, Math.round((rawScore / maxReasonable) * 80));

  // Estimate monthly cost: assume each recurring finding fires ~30x/month
  let estimatedMonthlyCost = 0;
  for (const finding of findings) {
    const calls = finding.frequencyType === 'recurring' ? 30 : 1;
    estimatedMonthlyCost += calls * AVG_TOKENS_PER_CALL * (COST_PER_1K_TOKENS / 1000);
  }

  return {
    score,
    totalFindings: findings.length,
    bySeverity,
    byCategory,
    estimatedMonthlyCost: Math.round(estimatedMonthlyCost * 100) / 100,
  };
}
