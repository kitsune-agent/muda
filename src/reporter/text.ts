import chalk from 'chalk';
import { Finding, ScoreBreakdown, Severity } from '../rules/types.js';
import { relative } from 'node:path';

const SEVERITY_COLORS: Record<Severity, (s: string) => string> = {
  critical: chalk.bgRed.white.bold,
  high: chalk.red.bold,
  medium: chalk.yellow,
  low: chalk.blue,
};

const SEVERITY_ICONS: Record<Severity, string> = {
  critical: '!!!',
  high: ' !! ',
  medium: ' !  ',
  low: ' .  ',
};

function severityBar(score: number): string {
  const filled = Math.round(score / 5);
  const empty = 20 - filled;
  let color: (s: string) => string;

  if (score >= 70) color = chalk.red;
  else if (score >= 40) color = chalk.yellow;
  else if (score >= 15) color = chalk.blue;
  else color = chalk.green;

  return color('\u2588'.repeat(filled)) + chalk.gray('\u2591'.repeat(empty));
}

export function formatTextReport(
  findings: Finding[],
  scoreBreakdown: ScoreBreakdown,
  filesScanned: number,
  duration: number,
  basePath: string,
): string {
  const lines: string[] = [];

  // Header
  lines.push('');
  lines.push(chalk.bold.white('  \u7121\u99c4  muda') + chalk.gray(' \u2014 AI waste detector'));
  lines.push(chalk.gray('  ' + '\u2500'.repeat(50)));
  lines.push('');

  // Score
  const scoreColor = scoreBreakdown.score >= 70 ? chalk.red.bold
    : scoreBreakdown.score >= 40 ? chalk.yellow.bold
    : scoreBreakdown.score >= 15 ? chalk.blue.bold
    : chalk.green.bold;

  lines.push(`  Waste Score:  ${severityBar(scoreBreakdown.score)}  ${scoreColor(String(scoreBreakdown.score) + '/100')}`);
  lines.push('');

  // Stats
  lines.push(chalk.gray('  Files scanned: ') + chalk.white(String(filesScanned)));
  lines.push(chalk.gray('  Findings:      ') + chalk.white(String(scoreBreakdown.totalFindings)));
  lines.push(chalk.gray('  Est. cost:     ') + chalk.white('$' + scoreBreakdown.estimatedMonthlyCost.toFixed(2) + '/mo'));
  lines.push(chalk.gray('  Scan time:     ') + chalk.white(Math.round(duration) + 'ms'));
  lines.push('');

  if (findings.length === 0) {
    lines.push(chalk.green.bold('  \u2713 Clean! No AI waste detected.'));
    lines.push('');
    return lines.join('\n');
  }

  // Severity summary
  lines.push(chalk.gray('  ' + '\u2500'.repeat(50)));
  lines.push('');

  if (scoreBreakdown.bySeverity.critical > 0) {
    lines.push(`  ${SEVERITY_COLORS.critical(' CRIT ')} ${scoreBreakdown.bySeverity.critical} critical`);
  }
  if (scoreBreakdown.bySeverity.high > 0) {
    lines.push(`  ${SEVERITY_COLORS.high(' HIGH ')} ${scoreBreakdown.bySeverity.high} high`);
  }
  if (scoreBreakdown.bySeverity.medium > 0) {
    lines.push(`  ${SEVERITY_COLORS.medium(' MED  ')} ${scoreBreakdown.bySeverity.medium} medium`);
  }
  if (scoreBreakdown.bySeverity.low > 0) {
    lines.push(`  ${SEVERITY_COLORS.low(' LOW  ')} ${scoreBreakdown.bySeverity.low} low`);
  }
  lines.push('');

  // Findings
  lines.push(chalk.gray('  ' + '\u2500'.repeat(50)));
  lines.push('');

  // Group by file
  const byFile = new Map<string, Finding[]>();
  for (const f of findings) {
    const rel = relative(basePath, f.file);
    if (!byFile.has(rel)) byFile.set(rel, []);
    byFile.get(rel)!.push(f);
  }

  for (const [file, fileFindings] of byFile) {
    lines.push(`  ${chalk.underline.white(file)}`);
    lines.push('');

    for (const finding of fileFindings) {
      const sev = SEVERITY_COLORS[finding.rule.severity](` ${finding.rule.severity.toUpperCase().padEnd(4)} `);
      const conf = chalk.gray(`[${finding.confidence}]`);

      lines.push(`    ${sev} ${conf} ${chalk.white(finding.rule.name)}`);
      lines.push(`    ${chalk.gray('Line ' + finding.line + ':')} ${chalk.dim(truncate(finding.match, 80))}`);
      lines.push(`    ${chalk.cyan('\u2192')} ${chalk.cyan(finding.rule.suggestion)}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

function truncate(str: string, maxLen: number): string {
  const cleaned = str.replace(/\n/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return cleaned.slice(0, maxLen - 3) + '...';
}

export function formatScoreOnly(scoreBreakdown: ScoreBreakdown): string {
  const lines: string[] = [];
  const scoreColor = scoreBreakdown.score >= 70 ? chalk.red.bold
    : scoreBreakdown.score >= 40 ? chalk.yellow.bold
    : scoreBreakdown.score >= 15 ? chalk.blue.bold
    : chalk.green.bold;

  lines.push('');
  lines.push(`  ${severityBar(scoreBreakdown.score)}  ${scoreColor(String(scoreBreakdown.score))}`);
  lines.push('');
  return lines.join('\n');
}
