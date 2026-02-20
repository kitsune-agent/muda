import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import { scanConfig } from '../src/scanner/config-scanner.js';

const FIXTURES = resolve(__dirname, 'fixtures');
const WASTEFUL = resolve(FIXTURES, 'wasteful-app');
const CLEAN = resolve(FIXTURES, 'clean-app');

describe('Config Scanner', () => {
  it('detects AI waste in config files', async () => {
    const result = await scanConfig(WASTEFUL);
    expect(result.findings.length).toBeGreaterThan(0);
  });

  it('finds LLM health check cron waste', async () => {
    const result = await scanConfig(WASTEFUL);
    const healthFindings = result.findings.filter((f) => f.rule.id === 'cron-llm-healthcheck');
    expect(healthFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM cleanup cron waste', async () => {
    const result = await scanConfig(WASTEFUL);
    const cleanupFindings = result.findings.filter((f) => f.rule.id === 'cron-llm-cleanup');
    expect(cleanupFindings.length).toBeGreaterThan(0);
  });

  it('finds LLM polling cron waste', async () => {
    const result = await scanConfig(WASTEFUL);
    const pollFindings = result.findings.filter((f) => f.rule.id === 'cron-llm-polling');
    expect(pollFindings.length).toBeGreaterThan(0);
  });

  it('finds AI linting in CI waste', async () => {
    const result = await scanConfig(WASTEFUL);
    const lintFindings = result.findings.filter((f) => f.rule.id === 'ci-llm-lint');
    expect(lintFindings.length).toBeGreaterThan(0);
  });

  it('marks cron findings as recurring', async () => {
    const result = await scanConfig(WASTEFUL);
    const cronFindings = result.findings.filter((f) => f.rule.id.startsWith('cron-'));
    for (const finding of cronFindings) {
      expect(finding.frequencyType).toBe('recurring');
    }
  });

  it('produces zero config findings for clean app', async () => {
    const result = await scanConfig(CLEAN);
    expect(result.findings.length).toBe(0);
  });
});
