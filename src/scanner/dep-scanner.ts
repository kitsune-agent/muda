import { basename } from 'node:path';
import { depRules, AI_PACKAGES } from '../rules/index.js';
import { Finding, ScanResult } from '../rules/types.js';
import { getFiles, readFileSafe, isDepFile } from '../utils/file.js';

interface DepInfo {
  name: string;
  version: string;
  isDev: boolean;
}

function extractDepsFromPackageJson(content: string): DepInfo[] {
  try {
    const pkg = JSON.parse(content);
    const deps: DepInfo[] = [];

    for (const [name, version] of Object.entries(pkg.dependencies || {})) {
      deps.push({ name, version: String(version), isDev: false });
    }
    for (const [name, version] of Object.entries(pkg.devDependencies || {})) {
      deps.push({ name, version: String(version), isDev: true });
    }

    return deps;
  } catch {
    return [];
  }
}

function extractDepsFromRequirements(content: string): DepInfo[] {
  return content
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('#'))
    .map((line) => {
      const [name, version = '*'] = line.split(/[>=<~!]/);
      return { name: name.trim().toLowerCase(), version: version.trim(), isDev: false };
    });
}

function extractDepsFromPyproject(content: string): DepInfo[] {
  const deps: DepInfo[] = [];
  const depSection = content.match(/\[project\]\s*[\s\S]*?dependencies\s*=\s*\[([\s\S]*?)\]/);
  if (depSection) {
    const entries = depSection[1].match(/"([^"]+)"/g);
    if (entries) {
      for (const entry of entries) {
        const name = entry.replace(/"/g, '').split(/[>=<~!]/)[0].trim();
        deps.push({ name: name.toLowerCase(), version: '*', isDev: false });
      }
    }
  }
  return deps;
}

function findAiDeps(deps: DepInfo[]): DepInfo[] {
  return deps.filter((dep) =>
    AI_PACKAGES.some((pkg) => dep.name.toLowerCase() === pkg.toLowerCase()),
  );
}

function scanDepFile(filePath: string, content: string): Finding[] {
  const findings: Finding[] = [];
  const base = basename(filePath).toLowerCase();
  let deps: DepInfo[] = [];

  if (base === 'package.json') {
    deps = extractDepsFromPackageJson(content);
  } else if (base === 'requirements.txt') {
    deps = extractDepsFromRequirements(content);
  } else if (base === 'pyproject.toml') {
    deps = extractDepsFromPyproject(content);
  }

  const aiDeps = findAiDeps(deps);

  if (aiDeps.length === 0) return findings;

  // Check each dep rule
  for (const rule of depRules) {
    if (rule.id === 'dep-multi-provider' && aiDeps.length >= 2) {
      // Find providers (exclude frameworks)
      const providers = aiDeps.filter(
        (d) => !/(langchain|llamaindex|llama-index|autogen|crewai|semantic-kernel)/i.test(d.name),
      );
      if (providers.length >= 2) {
        const line = findDepLine(content, providers[1].name);
        findings.push({
          rule,
          file: filePath,
          line,
          column: 1,
          match: providers.map((d) => d.name).join(', '),
          context: `Multiple AI providers detected: ${providers.map((d) => d.name).join(', ')}`,
          confidence: 'high',
          frequencyType: 'one-time',
        });
      }
    }

    if (rule.id === 'dep-ai-heavy') {
      const heavy = aiDeps.filter((d) =>
        /(langchain|llamaindex|llama-index|autogen|crewai|semantic-kernel)/i.test(d.name),
      );
      for (const dep of heavy) {
        const line = findDepLine(content, dep.name);
        findings.push({
          rule,
          file: filePath,
          line,
          column: 1,
          match: dep.name,
          context: `Heavy AI framework "${dep.name}" installed — may be overkill if only doing simple completions`,
          confidence: 'medium',
          frequencyType: 'one-time',
        });
      }
    }

    if (rule.id === 'dep-ai-unused') {
      for (const dep of aiDeps) {
        const line = findDepLine(content, dep.name);
        findings.push({
          rule,
          file: filePath,
          line,
          column: 1,
          match: dep.name,
          context: `AI dependency "${dep.name}" found — verify it's not used for trivial tasks`,
          confidence: 'low',
          frequencyType: 'one-time',
        });
      }
    }
  }

  return findings;
}

function findDepLine(content: string, depName: string): number {
  const lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(depName)) return i + 1;
  }
  return 1;
}

export async function scanDeps(
  targetPath: string,
  ignorePatterns: string[] = [],
): Promise<ScanResult> {
  const start = performance.now();
  const files = await getFiles(targetPath, ignorePatterns);
  const depFiles = files.filter(isDepFile);
  const findings: Finding[] = [];

  for (const file of depFiles) {
    const content = readFileSafe(file);
    if (!content) continue;
    findings.push(...scanDepFile(file, content));
  }

  return {
    findings,
    filesScanned: depFiles.length,
    scanDuration: performance.now() - start,
  };
}

export { scanDepFile };
