# 無駄 muda

**Stop feeding tokens to tasks that don't need intelligence.**

A linter for AI overuse. muda scans your codebase and infrastructure for patterns where LLMs are being used for tasks that have deterministic, cheaper, faster solutions.

This is not anti-AI. It's about using the right tool for the job.

An LLM for creative writing? Great. An LLM to check if a file exists? *Waste.*

## Install

```sh
npm install -g muda
```

## Quick Start

```sh
# Full scan of current directory
muda scan

# Scan a specific path
muda scan ./src

# Just the waste score
muda score

# Generate a markdown report
muda report > waste-report.md
```

## Usage

### `muda scan [path]`

Scan for AI waste patterns. Exits with code 1 if findings exist.

```sh
muda scan                     # full scan
muda scan --code              # code patterns only
muda scan --config            # config patterns only
muda scan --deps              # dependency analysis only
muda scan --format json       # output as JSON
muda scan --format md         # output as markdown
muda scan --severity high     # only high and critical
muda scan --ignore "test/**"  # ignore patterns
```

### `muda report [path]`

Generate a markdown waste report.

```sh
muda report ./src > report.md
```

### `muda score [path]`

Single waste score from 0 (clean) to 100 (maximum waste).

```sh
muda score
```

## What It Detects

### Code Patterns

| Rule | Severity | What it catches | What to use instead |
|------|----------|----------------|-------------------|
| `llm-string-format` | high | LLM for string formatting | Template literals |
| `llm-json-parse` | critical | LLM to parse JSON | `JSON.parse()` |
| `llm-regex-task` | high | LLM for pattern matching | RegExp |
| `llm-validation` | high | LLM for input validation | zod, joi, validator.js |
| `llm-date-parse` | high | LLM for date parsing | date-fns, dayjs |
| `llm-csv-process` | high | LLM for CSV processing | papaparse, csv-parse |
| `llm-html-extract` | medium | LLM for HTML extraction | cheerio, jsdom |
| `llm-classification-simple` | medium | LLM for yes/no classification | if/else, switch |
| `llm-summarize-structured` | medium | LLM summarizing tabular data | SQL, reduce, GROUP BY |
| `llm-translate-static` | low | LLM translating static strings | i18n libraries |

### Config Patterns

| Rule | Severity | What it catches | What to use instead |
|------|----------|----------------|-------------------|
| `cron-llm-healthcheck` | critical | LLM cron for health checks | curl, monitoring tools |
| `cron-llm-cleanup` | high | LLM cron for file cleanup | Shell scripts, logrotate |
| `cron-llm-polling` | high | LLM cron for queue polling | Webhooks, event-driven |
| `ci-llm-lint` | medium | AI linting in CI/CD | ESLint, Prettier |
| `agent-simple-route` | medium | Agent for simple routing | Express middleware |

### Dependency Patterns

| Rule | Severity | What it catches | What to use instead |
|------|----------|----------------|-------------------|
| `dep-ai-unused` | medium | AI SDK barely used | Remove it |
| `dep-multi-provider` | low | Multiple AI providers | Consolidate, use Vercel AI SDK |
| `dep-ai-heavy` | medium | Heavy AI framework for light use | Use provider SDK directly |

## Waste Score

```
0-14   ███░░░░░░░░░░░░░░░░░  Clean
15-39  ████████░░░░░░░░░░░░  Some waste
40-69  ████████████████░░░░  Significant waste
70-100 ████████████████████  Maximum waste
```

Score = sum(severity × confidence × frequency) / max_possible, normalized to 0–100.

Each finding contributes based on:
- **Severity weight**: critical=10, high=5, medium=3, low=1
- **Confidence**: high=1.0, medium=0.7, low=0.4
- **Frequency**: recurring=2×, one-time=1×

## Output Formats

**Terminal** (default) — colored, grouped by file:

```
  無駄  muda — AI waste detector
  ──────────────────────────────────────────────────

  Waste Score:  ████████████░░░░░░░░  47/100

  src/api.ts

     HIGH  [high] LLM for JSON parsing
    Line 23: parse this json and extract the name
    → Use JSON.parse(), json.loads(), jq
```

**JSON** — for CI integration:

```sh
muda scan --format json | jq '.score.score'
```

**Markdown** — for reports and PRs:

```sh
muda report > WASTE_REPORT.md
```

## Philosophy

Every token spent on a deterministic task is waste. Not because AI is bad, but because:

1. **It's slower.** A regex runs in microseconds. An API call takes seconds.
2. **It's expensive.** `JSON.parse()` is free. GPT-4 is not.
3. **It's non-deterministic.** `2 + 2` should always equal `4`, not "probably 4."
4. **It's fragile.** API outages don't affect `String.replace()`.

muda helps you find these patterns and replace them with the right tool.

## Zero AI

muda itself uses zero AI. It's pure pattern matching — regex, AST-free static analysis, and deterministic rules. It practices what it preaches.

## License

MIT
