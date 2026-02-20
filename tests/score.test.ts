import { describe, it, expect } from 'vitest';
import { calculateScore } from '../src/utils/score.js';
import { Finding } from '../src/rules/types.js';
import { codeRules } from '../src/rules/code-rules.js';

function makeFinding(overrides: Partial<Finding> = {}): Finding {
  return {
    rule: codeRules[0],
    file: 'test.ts',
    line: 1,
    column: 1,
    match: 'test',
    context: 'test context',
    confidence: 'high',
    frequencyType: 'one-time',
    ...overrides,
  };
}

describe('Score Calculator', () => {
  it('returns score 0 for no findings', () => {
    const result = calculateScore([]);
    expect(result.score).toBe(0);
    expect(result.totalFindings).toBe(0);
  });

  it('calculates score for multiple findings', () => {
    const findings = [
      makeFinding({ confidence: 'high' }),
      makeFinding({ confidence: 'medium' }),
      makeFinding({ confidence: 'low' }),
    ];
    const result = calculateScore(findings);
    expect(result.score).toBeGreaterThan(0);
    expect(result.score).toBeLessThanOrEqual(100);
    expect(result.totalFindings).toBe(3);
  });

  it('scores recurring findings higher', () => {
    const oneTime = calculateScore([makeFinding({ frequencyType: 'one-time' })]);
    const recurring = calculateScore([makeFinding({ frequencyType: 'recurring' })]);
    expect(recurring.score).toBeGreaterThan(oneTime.score);
  });

  it('breaks down findings by severity', () => {
    const criticalRule = { ...codeRules[1], severity: 'critical' as const };
    const findings = [
      makeFinding({ rule: criticalRule }),
      makeFinding(),
    ];
    const result = calculateScore(findings);
    expect(result.bySeverity.critical).toBe(1);
    expect(result.bySeverity.high).toBe(1);
  });

  it('breaks down findings by category', () => {
    const result = calculateScore([makeFinding()]);
    expect(result.byCategory.code).toBe(1);
    expect(result.byCategory.config).toBe(0);
    expect(result.byCategory.dependency).toBe(0);
  });

  it('estimates monthly cost', () => {
    const findings = [
      makeFinding({ frequencyType: 'recurring' }),
    ];
    const result = calculateScore(findings);
    expect(result.estimatedMonthlyCost).toBeGreaterThan(0);
  });

  it('caps score at 100', () => {
    // Generate many high-severity findings
    const findings = Array.from({ length: 100 }, () =>
      makeFinding({ frequencyType: 'recurring', confidence: 'high' }),
    );
    const result = calculateScore(findings);
    expect(result.score).toBeLessThanOrEqual(100);
  });
});
