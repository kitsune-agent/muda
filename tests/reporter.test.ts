import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { scanCode } from '../src/scanner/code-scanner.js';
import { calculateScore } from '../src/utils/score.js';
import { formatJsonReport } from '../src/reporter/json.js';
import { formatMarkdownReport } from '../src/reporter/markdown.js';
import { formatTextReport } from '../src/reporter/text.js';

const FIXTURES = resolve(__dirname, 'fixtures');
const WASTEFUL = resolve(FIXTURES, 'wasteful-app');

describe('Reporter', () => {
  it('generates valid JSON report', async () => {
    const result = await scanCode(WASTEFUL);
    const score = calculateScore(result.findings);
    const json = formatJsonReport(result.findings, score, result.filesScanned, result.scanDuration, WASTEFUL);

    const parsed = JSON.parse(json);
    expect(parsed.score).toBeDefined();
    expect(parsed.findings).toBeInstanceOf(Array);
    expect(parsed.meta.filesScanned).toBeGreaterThan(0);
    expect(parsed.meta.timestamp).toBeDefined();
  });

  it('JSON findings have correct structure', async () => {
    const result = await scanCode(WASTEFUL);
    const score = calculateScore(result.findings);
    const json = formatJsonReport(result.findings, score, result.filesScanned, result.scanDuration, WASTEFUL);
    const parsed = JSON.parse(json);

    for (const finding of parsed.findings) {
      expect(finding.ruleId).toBeDefined();
      expect(finding.ruleName).toBeDefined();
      expect(finding.severity).toBeDefined();
      expect(finding.file).toBeDefined();
      expect(finding.line).toBeGreaterThan(0);
      expect(finding.suggestion).toBeDefined();
    }
  });

  it('generates markdown report', async () => {
    const result = await scanCode(WASTEFUL);
    const score = calculateScore(result.findings);
    const md = formatMarkdownReport(result.findings, score, result.filesScanned, result.scanDuration, WASTEFUL);

    expect(md).toContain('# muda');
    expect(md).toContain('Waste Score');
    expect(md).toContain('## Findings');
    expect(md).toContain('Suggestion:');
  });

  it('generates text report', async () => {
    const result = await scanCode(WASTEFUL);
    const score = calculateScore(result.findings);
    const text = formatTextReport(result.findings, score, result.filesScanned, result.scanDuration, WASTEFUL);

    expect(text).toContain('muda');
    expect(text).toContain('Waste Score');
    expect(text).toContain('Files scanned');
  });

  it('text report shows clean message when no findings', () => {
    const score = calculateScore([]);
    const text = formatTextReport([], score, 10, 100, '/tmp');
    expect(text).toContain('Clean');
  });

  it('markdown report shows clean message when no findings', () => {
    const score = calculateScore([]);
    const md = formatMarkdownReport([], score, 10, 100, '/tmp');
    expect(md).toContain('Clean');
  });
});
