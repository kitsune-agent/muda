import { configRules } from '../rules/index.js';
import { Finding, Rule, ScanResult } from '../rules/types.js';
import { getFiles, readFileSafe, isConfigFile } from '../utils/file.js';
import { extname } from 'node:path';

function scanConfigContent(filePath: string, content: string, rules: Rule[]): Finding[] {
  const findings: Finding[] = [];
  const ext = extname(filePath).toLowerCase();
  const lines = content.split('\n');

  for (const rule of rules) {
    if (rule.fileExtensions.length > 0 && !rule.fileExtensions.some((e) => ext === e || filePath.endsWith(e))) {
      continue;
    }

    // Config files need block-level scanning — keywords often span multiple lines
    // (e.g., "schedule:" on one line, "openai" in the command below it)
    const WINDOW_SIZE = 6;
    const matchedWindows = new Set<number>();

    for (let i = 0; i < lines.length; i++) {
      const windowEnd = Math.min(lines.length, i + WINDOW_SIZE);
      const window = lines.slice(i, windowEnd).join(' ');

      for (const pattern of rule.patterns) {
        const match = pattern.exec(window);
        if (!match) continue;

        // Avoid duplicate findings for overlapping windows
        const blockKey = Math.floor(i / WINDOW_SIZE);
        if (matchedWindows.has(blockKey)) continue;
        matchedWindows.add(blockKey);

        const contextStart = Math.max(0, i - 2);
        const contextEnd = Math.min(lines.length, windowEnd + 2);
        const context = lines.slice(contextStart, contextEnd).join('\n');

        if (rule.antiPatterns?.some((ap) => ap.test(context))) {
          continue;
        }

        // Config findings in cron/CI are typically recurring
        const isCron = /cron|schedule|interval|every/i.test(context);

        findings.push({
          rule,
          file: filePath,
          line: i + 1,
          column: 1,
          match: match[0],
          context,
          confidence: 'high',
          frequencyType: isCron ? 'recurring' : 'one-time',
        });

        break;
      }
    }
  }

  return findings;
}

export async function scanConfig(
  targetPath: string,
  ignorePatterns: string[] = [],
): Promise<ScanResult> {
  const start = performance.now();
  const files = await getFiles(targetPath, ignorePatterns);
  const configFiles = files.filter(isConfigFile);
  const findings: Finding[] = [];

  for (const file of configFiles) {
    const content = readFileSafe(file);
    if (!content) continue;
    findings.push(...scanConfigContent(file, content, configRules));
  }

  return {
    findings,
    filesScanned: configFiles.length,
    scanDuration: performance.now() - start,
  };
}

export { scanConfigContent };
