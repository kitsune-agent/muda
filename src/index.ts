#!/usr/bin/env node

import { Command } from 'commander';
import { resolve } from 'node:path';
import { scanCode } from './scanner/code-scanner.js';
import { scanConfig } from './scanner/config-scanner.js';
import { scanDeps } from './scanner/dep-scanner.js';
import { calculateScore } from './utils/score.js';
import { formatTextReport, formatScoreOnly } from './reporter/text.js';
import { formatJsonReport } from './reporter/json.js';
import { formatMarkdownReport } from './reporter/markdown.js';
import { Finding, Severity } from './rules/types.js';

const program = new Command();

program
  .name('muda')
  .description('Stop feeding tokens to tasks that don\'t need intelligence.')
  .version('0.1.0');

interface ScanOptions {
  code?: boolean;
  config?: boolean;
  deps?: boolean;
  format?: 'text' | 'json' | 'md';
  severity?: Severity;
  ignore?: string[];
}

program
  .command('scan')
  .description('Scan for AI waste patterns')
  .argument('[path]', 'path to scan', '.')
  .option('--code', 'scan code patterns only')
  .option('--config', 'scan config patterns only')
  .option('--deps', 'scan dependencies only')
  .option('--format <format>', 'output format: text, json, md', 'text')
  .option('--severity <level>', 'minimum severity: low, medium, high, critical')
  .option('--ignore <patterns...>', 'glob patterns to ignore')
  .action(async (path: string, options: ScanOptions) => {
    const targetPath = resolve(path);
    const ignorePatterns = options.ignore || [];
    const scanAll = !options.code && !options.config && !options.deps;

    let allFindings: Finding[] = [];
    let totalFiles = 0;
    let totalDuration = 0;

    if (scanAll || options.code) {
      const result = await scanCode(targetPath, ignorePatterns);
      allFindings.push(...result.findings);
      totalFiles += result.filesScanned;
      totalDuration += result.scanDuration;
    }

    if (scanAll || options.config) {
      const result = await scanConfig(targetPath, ignorePatterns);
      allFindings.push(...result.findings);
      totalFiles += result.filesScanned;
      totalDuration += result.scanDuration;
    }

    if (scanAll || options.deps) {
      const result = await scanDeps(targetPath, ignorePatterns);
      allFindings.push(...result.findings);
      totalFiles += result.filesScanned;
      totalDuration += result.scanDuration;
    }

    // Filter by severity
    if (options.severity) {
      const levels: Severity[] = ['critical', 'high', 'medium', 'low'];
      const minIndex = levels.indexOf(options.severity);
      if (minIndex >= 0) {
        const allowed = new Set(levels.slice(0, minIndex + 1));
        allFindings = allFindings.filter((f) => allowed.has(f.rule.severity));
      }
    }

    const score = calculateScore(allFindings);

    switch (options.format) {
      case 'json':
        console.log(formatJsonReport(allFindings, score, totalFiles, totalDuration, targetPath));
        break;
      case 'md':
        console.log(formatMarkdownReport(allFindings, score, totalFiles, totalDuration, targetPath));
        break;
      default:
        console.log(formatTextReport(allFindings, score, totalFiles, totalDuration, targetPath));
    }

    // Exit with error code if findings exist
    if (allFindings.length > 0) {
      process.exit(1);
    }
  });

program
  .command('report')
  .description('Generate markdown waste report')
  .argument('[path]', 'path to scan', '.')
  .option('--ignore <patterns...>', 'glob patterns to ignore')
  .action(async (path: string, options: { ignore?: string[] }) => {
    const targetPath = resolve(path);
    const ignorePatterns = options.ignore || [];

    const [codeResult, configResult, depResult] = await Promise.all([
      scanCode(targetPath, ignorePatterns),
      scanConfig(targetPath, ignorePatterns),
      scanDeps(targetPath, ignorePatterns),
    ]);

    const allFindings = [...codeResult.findings, ...configResult.findings, ...depResult.findings];
    const totalFiles = codeResult.filesScanned + configResult.filesScanned + depResult.filesScanned;
    const totalDuration = codeResult.scanDuration + configResult.scanDuration + depResult.scanDuration;
    const score = calculateScore(allFindings);

    console.log(formatMarkdownReport(allFindings, score, totalFiles, totalDuration, targetPath));
  });

program
  .command('score')
  .description('Show waste score (0-100)')
  .argument('[path]', 'path to scan', '.')
  .option('--ignore <patterns...>', 'glob patterns to ignore')
  .action(async (path: string, options: { ignore?: string[] }) => {
    const targetPath = resolve(path);
    const ignorePatterns = options.ignore || [];

    const [codeResult, configResult, depResult] = await Promise.all([
      scanCode(targetPath, ignorePatterns),
      scanConfig(targetPath, ignorePatterns),
      scanDeps(targetPath, ignorePatterns),
    ]);

    const allFindings = [...codeResult.findings, ...configResult.findings, ...depResult.findings];
    const score = calculateScore(allFindings);

    console.log(formatScoreOnly(score));
  });

program.parse();
