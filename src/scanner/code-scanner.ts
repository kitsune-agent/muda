import { extname } from 'node:path';
import { codeRules } from '../rules/index.js';
import { Finding, Rule, ScanResult, Confidence } from '../rules/types.js';
import { getFiles, readFileSafe } from '../utils/file.js';

function getConfidence(line: string, rule: Rule): Confidence {
  // Higher confidence if both an API call pattern AND a task pattern match
  const hasApiPattern = /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)/i.test(line);
  const hasTaskPattern = /(?:prompt|system_message|user_message)\s*[=:]/i.test(line);

  if (hasApiPattern && hasTaskPattern) return 'high';
  if (hasApiPattern || hasTaskPattern) return 'medium';
  return 'low';
}

function scanFileContent(filePath: string, content: string, rules: Rule[]): Finding[] {
  const findings: Finding[] = [];
  const ext = extname(filePath).toLowerCase();
  const lines = content.split('\n');

  for (const rule of rules) {
    if (rule.fileExtensions.length > 0 && !rule.fileExtensions.includes(ext)) {
      continue;
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      for (const pattern of rule.patterns) {
        const match = pattern.exec(line);
        if (!match) continue;

        // Check surrounding context for anti-patterns (5 lines before and after)
        const contextStart = Math.max(0, i - 5);
        const contextEnd = Math.min(lines.length, i + 6);
        const context = lines.slice(contextStart, contextEnd).join('\n');

        if (rule.antiPatterns?.some((ap) => ap.test(context))) {
          continue;
        }

        const confidence = getConfidence(line, rule);

        findings.push({
          rule,
          file: filePath,
          line: i + 1,
          column: match.index + 1,
          match: match[0],
          context: context,
          confidence,
          frequencyType: 'one-time',
        });

        // Only one match per rule per line
        break;
      }
    }
  }

  return findings;
}

export async function scanCode(
  targetPath: string,
  ignorePatterns: string[] = [],
): Promise<ScanResult> {
  const start = performance.now();
  const files = await getFiles(targetPath, ignorePatterns);
  const findings: Finding[] = [];

  for (const file of files) {
    const content = readFileSafe(file);
    if (!content) continue;
    findings.push(...scanFileContent(file, content, codeRules));
  }

  return {
    findings,
    filesScanned: files.length,
    scanDuration: performance.now() - start,
  };
}

export { scanFileContent };
