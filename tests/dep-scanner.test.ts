import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { scanDeps } from '../src/scanner/dep-scanner.js';

const FIXTURES = resolve(__dirname, 'fixtures');
const WASTEFUL = resolve(FIXTURES, 'wasteful-app');
const CLEAN = resolve(FIXTURES, 'clean-app');

describe('Dependency Scanner', () => {
  it('detects AI dependencies in wasteful app', async () => {
    const result = await scanDeps(WASTEFUL);
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it('finds multiple AI provider SDKs', async () => {
    const result = await scanDeps(WASTEFUL);
    const multiFindings = result.findings.filter((f) => f.rule.id === 'dep-multi-provider');
    expect(multiFindings.length).toBeGreaterThan(0);
    // Should mention both openai and anthropic
    const match = multiFindings[0].match;
    expect(match).toContain('openai');
    expect(match).toContain('@anthropic-ai/sdk');
  });

  it('finds heavy AI framework dependency', async () => {
    const result = await scanDeps(WASTEFUL);
    const heavyFindings = result.findings.filter((f) => f.rule.id === 'dep-ai-heavy');
    expect(heavyFindings.length).toBeGreaterThan(0);
    expect(heavyFindings[0].match).toContain('langchain');
  });

  it('flags AI dependencies for review', async () => {
    const result = await scanDeps(WASTEFUL);
    const unusedFindings = result.findings.filter((f) => f.rule.id === 'dep-ai-unused');
    expect(unusedFindings.length).toBeGreaterThan(0);
  });

  it('produces zero dep findings for clean app', async () => {
    const result = await scanDeps(CLEAN);
    expect(result.findings.length).toBe(0);
  });

  it('returns correct line numbers for dependencies', async () => {
    const result = await scanDeps(WASTEFUL);
    for (const finding of result.findings) {
      expect(finding.line).toBeGreaterThan(0);
    }
  });
});
