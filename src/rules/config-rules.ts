import { Rule } from './types.js';

const CONFIG_EXTS = ['.yml', '.yaml', '.toml', '.json', '.tf', '.hcl'];
const CI_EXTS = ['.yml', '.yaml'];

export const configRules: Rule[] = [
  {
    id: 'cron-llm-healthcheck',
    name: 'LLM cron for health checks',
    severity: 'critical',
    category: 'config',
    description: 'Cron job using LLM for health checks or uptime monitoring',
    suggestion: 'Use curl, wget, or a dedicated monitoring tool (UptimeRobot, Pingdom, healthcheck.io)',
    fileExtensions: CONFIG_EXTS,
    patterns: [
      /(?:cron|schedule|interval|every)\b.*(?:openai|anthropic|claude|gpt|llm).*(?:health|status|ping|uptime|alive|check)/i,
      /(?:health|status|ping|uptime|alive|check).*(?:openai|anthropic|claude|gpt|llm).*(?:cron|schedule|interval)/i,
    ],
  },
  {
    id: 'cron-llm-cleanup',
    name: 'LLM cron for cleanup',
    severity: 'high',
    category: 'config',
    description: 'Cron job using LLM for file cleanup, log rotation, or maintenance tasks',
    suggestion: 'Use shell scripts, logrotate, find -delete, or tmpwatch',
    fileExtensions: CONFIG_EXTS,
    patterns: [
      /(?:cron|schedule|interval|every)\b.*(?:openai|anthropic|claude|gpt|llm).*(?:clean|delete|remove|purge|rotate|archive|prune)/i,
      /(?:clean|delete|remove|purge|rotate|archive|prune).*(?:openai|anthropic|claude|gpt|llm).*(?:cron|schedule|interval)/i,
    ],
  },
  {
    id: 'cron-llm-polling',
    name: 'LLM cron for polling',
    severity: 'high',
    category: 'config',
    description: 'Cron job using LLM to poll queues, APIs, or resources',
    suggestion: 'Use webhooks, event-driven architecture, or simple polling scripts',
    fileExtensions: CONFIG_EXTS,
    patterns: [
      /(?:cron|schedule|interval|every)\b.*(?:openai|anthropic|claude|gpt|llm).*(?:poll|queue|check.*new|fetch.*pending|watch)/i,
      /(?:poll|queue|check.*new|fetch.*pending|watch).*(?:openai|anthropic|claude|gpt|llm).*(?:cron|schedule)/i,
    ],
  },
  {
    id: 'ci-llm-lint',
    name: 'AI linting in CI',
    severity: 'medium',
    category: 'config',
    description: 'CI/CD pipeline using AI/LLM for code linting or formatting',
    suggestion: 'Use ESLint, Prettier, Rubocop, Black, or language-specific linters',
    fileExtensions: CI_EXTS,
    patterns: [
      /(?:openai|anthropic|claude|gpt|llm|ai).*(?:lint|format|style.*check|code.*review|check.*style)/i,
      /(?:step|job|stage|task).*(?:ai|llm|gpt|claude).*(?:lint|format|review)/i,
    ],
    antiPatterns: [
      /security.*review|vulnerability|penetration|threat/i,
    ],
  },
  {
    id: 'agent-simple-route',
    name: 'Agent for simple routing',
    severity: 'medium',
    category: 'config',
    description: 'AI agent configured for simple request routing that could be middleware',
    suggestion: 'Use express middleware, nginx routing, API gateway, or a simple router',
    fileExtensions: [...CONFIG_EXTS, '.ts', '.js', '.py'],
    patterns: [
      /(?:agent|assistant).*(?:route|forward|redirect|dispatch|proxy).*(?:request|message|query)/i,
      /(?:route|forward|redirect|dispatch).*(?:agent|assistant|llm|ai).*(?:based on|depending|if.*then)/i,
    ],
    antiPatterns: [
      /intent.*detect|natural language.*rout|semantic.*rout|complex.*decision/i,
    ],
  },
];
