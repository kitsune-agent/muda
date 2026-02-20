import { readFileSync, statSync } from 'node:fs';
import { resolve, extname, basename } from 'node:path';
import { glob } from 'glob';

const DEFAULT_IGNORE = [
  'node_modules/**',
  'dist/**',
  'build/**',
  '.git/**',
  'vendor/**',
  '*.min.js',
  '*.bundle.js',
  'coverage/**',
  '__pycache__/**',
  '.venv/**',
  'venv/**',
  '.next/**',
  '.nuxt/**',
];

const SCANNABLE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
  '.py', '.rb', '.go', '.rs', '.java', '.kt',
  '.yml', '.yaml', '.toml', '.json',
  '.tf', '.hcl',
  '.sh', '.bash',
  '.dockerfile',
  '', // files without extensions (Dockerfile, Makefile, etc.)
]);

const SCANNABLE_BASENAMES = new Set([
  'Dockerfile', 'Makefile', 'Gemfile', 'Pipfile',
  'package.json', 'requirements.txt', 'go.mod', 'Cargo.toml',
  '.github', 'docker-compose.yml', 'docker-compose.yaml',
]);

export function isScannable(filePath: string): boolean {
  const ext = extname(filePath).toLowerCase();
  const base = basename(filePath);
  return SCANNABLE_EXTENSIONS.has(ext) || SCANNABLE_BASENAMES.has(base);
}

export async function getFiles(
  targetPath: string,
  ignorePatterns: string[] = [],
): Promise<string[]> {
  const resolved = resolve(targetPath);
  const stat = statSync(resolved);

  if (stat.isFile()) {
    return [resolved];
  }

  const allIgnore = [...DEFAULT_IGNORE, ...ignorePatterns];
  const files = await glob('**/*', {
    cwd: resolved,
    absolute: true,
    nodir: true,
    ignore: allIgnore,
    dot: false,
  });

  return files.filter(isScannable);
}

export function readFileSafe(filePath: string): string | null {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

export function isConfigFile(filePath: string): boolean {
  const ext = extname(filePath).toLowerCase();
  const base = basename(filePath).toLowerCase();
  return (
    ['.yml', '.yaml', '.toml', '.tf', '.hcl'].includes(ext) ||
    base.includes('docker-compose') ||
    base === 'dockerfile' ||
    filePath.includes('.github/')
  );
}

export function isDepFile(filePath: string): boolean {
  const base = basename(filePath).toLowerCase();
  return [
    'package.json', 'requirements.txt', 'pipfile',
    'pyproject.toml', 'gemfile', 'go.mod', 'cargo.toml',
  ].includes(base);
}
