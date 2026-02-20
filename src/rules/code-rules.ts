import { Rule } from './types.js';

const JS_TS_PY = ['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.py'];

export const codeRules: Rule[] = [
  {
    id: 'llm-string-format',
    name: 'LLM for string formatting',
    severity: 'high',
    category: 'code',
    description: 'LLM API call used for string formatting or template rendering',
    suggestion: 'Use template literals, printf-style formatting, or a templating library (Handlebars, EJS)',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:format|template|interpolat|concat|render.*string)/i,
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:format this|convert this text to|rewrite this as|change the format)/i,
    ],
    antiPatterns: [
      /creative|rewrite.*tone|summariz|analyz|sentiment|translate.*language/i,
    ],
  },
  {
    id: 'llm-json-parse',
    name: 'LLM for JSON parsing',
    severity: 'critical',
    category: 'code',
    description: 'LLM used to parse or extract data from JSON',
    suggestion: 'Use JSON.parse(), json.loads(), jq, or a JSON schema validator',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:parse this json|extract.*from.*json|convert.*json|read this json)/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:json\.parse|parse.*json|extract.*json)/i,
    ],
    antiPatterns: [
      /unstructured|natural language|ambiguous|unknown.*schema|infer.*schema/i,
    ],
  },
  {
    id: 'llm-regex-task',
    name: 'LLM for pattern matching',
    severity: 'high',
    category: 'code',
    description: 'LLM used for tasks achievable with regex or string methods',
    suggestion: 'Use RegExp, String.match(), String.replace(), or a parsing library',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:extract all (?:emails|urls|phone|numbers|ip address)|find (?:all )?(?:matches|occurrences)|replace (?:all )?(?:instances|occurrences))/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:regex|pattern.match|find.*all.*in.*string)/i,
    ],
    antiPatterns: [
      /natural language|semantic|meaning|context|intent/i,
    ],
  },
  {
    id: 'llm-validation',
    name: 'LLM for input validation',
    severity: 'high',
    category: 'code',
    description: 'LLM used for input validation (email, URL, phone, etc.)',
    suggestion: 'Use zod, joi, yup, validator.js, or built-in validation functions',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:valid(?:ate)?.*(?:email|url|phone|address|zip|postal|credit.card|ssn|ip)|check if.*(?:valid|correct|proper).*(?:email|url|phone|format))/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:validate|verification|check.*valid)/i,
    ],
    antiPatterns: [
      /semantic.*valid|content.*valid|fact.check|accuracy/i,
    ],
  },
  {
    id: 'llm-date-parse',
    name: 'LLM for date parsing',
    severity: 'high',
    category: 'code',
    description: 'LLM used for date/time parsing or formatting',
    suggestion: 'Use date-fns, dayjs, luxon, moment, or Date.parse()',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:parse.*date|convert.*date|format.*date|extract.*date|what day|calculate.*days.*between)/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:date.*pars|date.*format|time.*convert)/i,
    ],
    antiPatterns: [
      /natural language.*date|relative.*date.*context|ambiguous.*date/i,
    ],
  },
  {
    id: 'llm-csv-process',
    name: 'LLM for CSV processing',
    severity: 'high',
    category: 'code',
    description: 'LLM used to process, parse, or transform CSV data',
    suggestion: 'Use papaparse, csv-parse, pandas, or built-in CSV libraries',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:parse.*csv|extract.*csv|convert.*csv|read.*csv|process.*csv|csv.*to.*json)/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:csv|comma.separated|spreadsheet.*data)/i,
    ],
    antiPatterns: [
      /analyz.*csv|insight|trend|anomal|predict/i,
    ],
  },
  {
    id: 'llm-html-extract',
    name: 'LLM for HTML extraction',
    severity: 'medium',
    category: 'code',
    description: 'LLM used to extract data from HTML with known structure',
    suggestion: 'Use cheerio, jsdom, BeautifulSoup, or CSS selectors',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:extract.*from.*html|parse.*html|scrape.*(?:page|html|dom)|get.*from.*html)/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:html.*extract|scrape|parse.*dom|querySelector)/i,
    ],
    antiPatterns: [
      /unknown.*structure|dynamic.*content|understand.*page|semantic.*extract/i,
    ],
  },
  {
    id: 'llm-classification-simple',
    name: 'LLM for simple classification',
    severity: 'medium',
    category: 'code',
    description: 'LLM used for simple yes/no or binary classification with clear rules',
    suggestion: 'Use if/else, switch statements, lookup tables, or simple rule engines',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:classify.*(?:as|into).*(?:true|false|yes|no|spam|not spam|positive|negative)|is this.*(?:spam|valid|correct|safe|appropriate)\?|categorize.*(?:into|as).*(?:two|2|binary))/i,
      /(?:openai|anthropic|claude|gpt|llm|chat\.completions?|messages\.create)\b.*(?:classify|categoriz|label|binary.*classif)/i,
    ],
    antiPatterns: [
      /sentiment|nuanc|context.dependent|subjective|multi.class|complex.*classif|fine.grain/i,
    ],
  },
  {
    id: 'llm-summarize-structured',
    name: 'LLM for structured data summarization',
    severity: 'medium',
    category: 'code',
    description: 'LLM used to summarize structured/tabular data (counts, averages, totals)',
    suggestion: 'Use aggregation functions (reduce, GROUP BY), SQL queries, or data processing libraries',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:summarize.*(?:table|data|records|rows|entries|database)|count.*(?:how many|total|number of)|calculate.*(?:average|sum|total|mean|median))/i,
    ],
    antiPatterns: [
      /narrative|natural language.*summary|insight|explain|interpret/i,
    ],
  },
  {
    id: 'llm-translate-static',
    name: 'LLM for static string translation',
    severity: 'low',
    category: 'code',
    description: 'LLM used to translate static/known strings instead of using i18n',
    suggestion: 'Use i18next, react-intl, gettext, or static translation files',
    fileExtensions: JS_TS_PY,
    patterns: [
      /(?:prompt|system_message|user_message)\s*[=:]\s*[`"'].*(?:translate.*(?:to|into).*(?:spanish|french|german|chinese|japanese|korean|portuguese|arabic|russian|italian)|translate this (?:text|string|message|label|button))/i,
    ],
    antiPatterns: [
      /dynamic.*content|user.generated|creative|nuanc|tone|context.*aware/i,
    ],
  },
];
