import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { scanCode } from '../src/scanner/code-scanner.js';

const FIXTURES = resolve(__dirname, 'fixtures');
const WASTEFUL = resolve(FIXTURES, 'wasteful-app');
const CLEAN = resolve(FIXTURES, 'clean-app');

describe('Code Scanner', () => {
  it('detects AI waste patterns in wasteful app', async () => {
    const result = await scanCode(WASTEFUL);
    expect(result.findings.length).toBeGreaterThan(0);
    expect(result.filesScanned).toBeGreaterThan(0);
  });

  it('finds LLM string formatting waste', async () => {
    const result = await scanCode(WASTEFUL);
    const formatFindings = result.findings.filter((f) => f.rule.id === 'llm-string-format');
    expect(formatFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM JSON parsing waste', async () => {
    const result = await scanCode(WASTEFUL);
    const jsonFindings = result.findings.filter((f) => f.rule.id === 'llm-json-parse');
    expect(jsonFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM validation waste', async () => {
    const result = await scanCode(WASTEFUL);
    const valFindings = result.findings.filter((f) => f.rule.id === 'llm-validation');
    expect(valFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM regex task waste', async () => {
    const result = await scanCode(WASTEFUL);
    const regexFindings = result.findings.filter((f) => f.rule.id === 'llm-regex-task');
    expect(regexFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM date parsing waste', async () => {
    const result = await scanCode(WASTEFUL);
    const dateFindings = result.findings.filter((f) => f.rule.id === 'llm-date-parse');
    expect(dateFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM CSV processing waste', async () => {
    const result = await scanCode(WASTEFUL);
    const csvFindings = result.findings.filter((f) => f.rule.id === 'llm-csv-process');
    expect(csvFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM HTML extraction waste', async () => {
    const result = await scanCode(WASTEFUL);
    const htmlFindings = result.findings.filter((f) => f.rule.id === 'llm-html-extract');
    expect(htmlFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM simple classification waste', async () => {
    const result = await scanCode(WASTEFUL);
    const classFindings = result.findings.filter((f) => f.rule.id === 'llm-classification-simple');
    expect(classFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM structured data summarization waste', async () => {
    const result = await scanCode(WASTEFUL);
    const sumFindings = result.findings.filter((f) => f.rule.id === 'llm-summarize-structured');
    expect(sumFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM static translation waste', async () => {
    const result = await scanCode(WASTEFUL);
    const transFindings = result.findings.filter((f) => f.rule.id === 'llm-translate-static');
    expect(transFindings.length).toBeGreaterThan(0);
  });

  it('produces zero code findings for clean app', async () => {
    const result = await scanCode(CLEAN);
    expect(result.findings.length).toBe(0);
  });

  it('returns correct file paths in findings', async () => {
    const result = await scanCode(WASTEFUL);
    for (const finding of result.findings) {
      expect(finding.file).toContain('wasteful-app');
      expect(finding.line).toBeGreaterThan(0);
      expect(finding.column).toBeGreaterThan(0);
    }
  });

  it('assigns confidence levels', async () => {
    const result = await scanCode(WASTEFUL);
    for (const finding of result.findings) {
      expect(['low', 'medium', 'high']).toContain(finding.confidence);
    }
  });

  it('records scan duration', async () => {
    const result = await scanCode(WASTEFUL);
    expect(result.scanDuration).toBeGreaterThan(0);
  });
});
