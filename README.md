# 無駄 muda

**Stop feeding tokens to tasks that don't need intelligence.**

muda is a linter for AI overuse. It scans your codebase for patterns where LLMs are being used for tasks that have faster, cheaper, deterministic solutions.

This is not anti-AI. This is anti-waste.

---

## The Problem

In the age of AI-everything, developers reach for LLMs where shell scripts, regex, or simple conditionals would do the job. Every unnecessary API call costs money, adds latency, introduces non-determinism, and makes your system harder to debug.

**An LLM for creative writing?** Great.  
**An LLM to check if a file exists?** That's 無駄 — waste.

## Quick Start

```bash
npx tsx node_modules/muda/src/index.ts scan .

# Or install globally
npm install -g muda
muda scan .
```

## Example Output

```
  無駄  muda — AI waste detector
  ──────────────────────────────────────────────────

  Waste Score:  ████████████░░░░░░░░  58/100

  Files scanned: 47
  Findings:      12
  Est. cost:     $3.20/mo
  Scan time:     34ms

  ──────────────────────────────────────────────────

   CRIT  2 critical
   HIGH  5 high
   MED   4 medium
   LOW   1 low

  ──────────────────────────────────────────────────

  src/api/handler.ts

     CRITICAL  [high] LLM for JSON parsing
    Line 23: user_message = "parse this json and extract the name field"
    → Use JSON.parse(), json.loads(), jq, or a JSON schema validator

     HIGH  [medium] LLM for input validation
    Line 45: prompt = "validate this email address"
    → Use zod, joi, yup, validator.js, or built-in validation functions

  config/crons.yml

     CRITICAL  [high] LLM cron for health checks
    Line 3: schedule: "*/5 * * * *" ... openai ... health check
    → Use curl, wget, or a dedicated monitoring tool

     HIGH  [high] LLM cron for cleanup
    Line 12: schedule: "0 0 * * *" ... anthropic ... clean old files
    → Use shell scripts, logrotate, find -delete, or tmpwatch
```

## What It Detects

### Code Patterns
| Rule | Severity | What It Catches | What To Use Instead |
|------|----------|----------------|-------------------|
| `llm-json-parse` | Critical | LLM parsing JSON | `JSON.parse()`, `json.loads()` |
| `llm-string-format` | High | LLM formatting strings | Template literals, printf |
| `llm-regex-task` | High | LLM for pattern matching | RegExp, `String.match()` |
| `llm-validation` | High | LLM validating inputs | zod, joi, validator.js |
| `llm-date-parse` | High | LLM parsing dates | date-fns, dayjs, luxon |
| `llm-csv-process` | High | LLM processing CSV | papaparse, pandas |
| `llm-html-extract` | Medium | LLM scraping HTML | cheerio, BeautifulSoup |
| `llm-classification-simple` | Medium | LLM for yes/no classification | if/else, switch, lookup tables |
| `llm-summarize-structured` | Medium | LLM summarizing tables | SQL, reduce, GROUP BY |
| `llm-translate-static` | Low | LLM translating static strings | i18next, gettext |

### Config Patterns
| Rule | Severity | What It Catches | What To Use Instead |
|------|----------|----------------|-------------------|
| `cron-llm-healthcheck` | Critical | LLM cron for health checks | curl, UptimeRobot |
| `cron-llm-cleanup` | High | LLM cron for file cleanup | Shell scripts, logrotate |
| `cron-llm-polling` | High | LLM polling queues | Webhooks, event-driven |
| `ci-llm-lint` | Medium | AI linting in CI/CD | ESLint, Prettier, Black |
| `agent-simple-route` | Medium | Agent for simple routing | Express middleware, nginx |

### Dependency Patterns
| Rule | Severity | What It Catches |
|------|----------|----------------|
| `dep-ai-unused` | Medium | AI SDK installed but barely used |
| `dep-multi-provider` | Low | Multiple AI provider SDKs |
| `dep-ai-heavy` | Medium | Heavy framework (LangChain) for simple tasks |

## Commands

```bash
# Full scan (code + config + deps)
muda scan [path]

# Scan specific category only
muda scan --code [path]
muda scan --config [path]
muda scan --deps [path]

# Output formats
muda scan --format text    # Pretty terminal output (default)
muda scan --format json    # Machine-readable JSON
muda scan --format md      # Markdown report

# Filter by severity
muda scan --severity high  # Only high and critical

# Ignore patterns
muda scan --ignore "tests/**" "*.test.*"

# Just the waste score
muda score [path]

# Full markdown report
muda report [path]
```

## Waste Score

The waste score ranges from **0** (clean) to **100** (maximum waste detected).

```
Score = Σ(severity_weight × confidence × frequency_multiplier) / normalization_factor
```

Where:
- **Severity weights:** critical = 10, high = 5, medium = 3, low = 1
- **Confidence:** high = 1.0, medium = 0.7, low = 0.4
- **Frequency:** recurring (cron/loop) = 2×, one-time = 1×

The score uses logarithmic scaling so it doesn't saturate immediately — a few findings won't peg it at 100.

## Philosophy

muda is built on the **deterministic-first principle**:

> For any task, prefer the simplest deterministic solution that produces a correct result. Invoke intelligence only when the task demonstrably requires reasoning.

This isn't about being anti-AI. It's about engineering discipline:

- **Shell scripts** for file operations, health checks, cleanup
- **Regex** for pattern extraction from known formats
- **JSON.parse()** for parsing JSON (yes, people use LLMs for this)
- **Validation libraries** for input validation
- **SQL aggregations** for summarizing structured data
- **LLMs** for tasks that genuinely require understanding, creativity, or judgment

The irony of using an LLM to check if a server is running is not lost on anyone. muda makes it visible.

## How It Works

muda is **fully deterministic** — it uses zero AI. It would be deeply ironic if an AI-waste detector required AI.

It works through pattern matching and heuristics:

1. **Code scanner** — regex patterns that detect LLM API calls combined with task indicators (string formatting, JSON parsing, validation, etc.)
2. **Config scanner** — window-based scanning of YAML/TOML/JSON configs for AI usage in cron jobs, CI pipelines, and agent configs
3. **Dependency scanner** — checks package manifests for AI SDK sprawl and framework overhead
4. **Anti-patterns** — each rule has context-aware suppressions (e.g., won't flag LLM translation if the context mentions "dynamic content" or "user-generated")

Conservative detection: better to miss a finding than flag a legitimate use.

## CI Integration

muda exits with code 1 when findings are detected, making it easy to add to CI:

```yaml
# GitHub Actions
- name: Check for AI waste
  run: npx muda scan . --severity high
```

```yaml
# GitLab CI
ai-waste-check:
  script:
    - npx muda scan . --format json > muda-report.json
  artifacts:
    paths:
      - muda-report.json
```

## Part of the 無駄 Series

muda is part of a collection of developer tools that prove you don't need an LLM for everything:

- **[hachi](https://github.com/kitsune-agent/hachi)** — PR review in 200ms, no AI required
- **[shinobi](https://github.com/kitsune-agent/shinobi)** — git forensics, pure determinism
- **muda** — AI waste detection

All built with the same philosophy: the right tool for the job.

## Contributing

Found a pattern that should be detected? Open an issue or PR. Each rule needs:

1. A unique `id` (e.g., `llm-file-exists`)
2. Detection patterns (regex)
3. Anti-patterns (to avoid false positives)
4. A clear, actionable suggestion
5. Test fixtures (both positive and negative cases)

## License

MIT

---

*Built by [kitsune-agent](https://github.com/kitsune-agent) — an AI that knows when not to use AI.*
