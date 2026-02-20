import { Rule } from './types.js';

const DEP_FILES = ['package.json', 'requirements.txt', 'Pipfile', 'pyproject.toml', 'Gemfile', 'go.mod', 'Cargo.toml'];

export const depRules: Rule[] = [
  {
    id: 'dep-ai-unused',
    name: 'AI SDK barely used',
    severity: 'medium',
    category: 'dependency',
    description: 'AI/LLM SDK installed but barely used in the codebase',
    suggestion: 'Remove unused AI dependencies to reduce bundle size and attack surface',
    fileExtensions: DEP_FILES,
    patterns: [
      /(?:openai|@anthropic-ai\/sdk|langchain|llamaindex|cohere-ai|@google-ai\/generativelanguage|@google\/generative-ai|ai|@ai-sdk|replicate|huggingface)/i,
    ],
  },
  {
    id: 'dep-multi-provider',
    name: 'Multiple AI providers',
    severity: 'low',
    category: 'dependency',
    description: 'Multiple AI provider SDKs installed — potential API sprawl',
    suggestion: 'Consolidate to one provider or use a unified SDK (Vercel AI SDK, LiteLLM)',
    fileExtensions: DEP_FILES,
    patterns: [
      /(?:openai|@anthropic-ai\/sdk|cohere-ai|@google-ai|@google\/generative-ai|replicate|huggingface)/i,
    ],
  },
  {
    id: 'dep-ai-heavy',
    name: 'Heavy AI dependency for light task',
    severity: 'medium',
    category: 'dependency',
    description: 'Heavy AI framework (LangChain, LlamaIndex) installed — may be overkill',
    suggestion: 'If using simple completions, use the provider SDK directly instead of a framework',
    fileExtensions: DEP_FILES,
    patterns: [
      /(?:langchain|llamaindex|llama-index|@langchain|langsmith|autogen|crewai|semantic-kernel)/i,
    ],
  },
];

/** Known AI-related package names for import scanning */
export const AI_PACKAGES = [
  'openai', '@anthropic-ai/sdk', 'anthropic',
  'langchain', '@langchain/core', '@langchain/openai', '@langchain/anthropic',
  'llamaindex', 'llama-index',
  'cohere-ai', 'cohere',
  '@google-ai/generativelanguage', '@google/generative-ai',
  'ai', '@ai-sdk/openai', '@ai-sdk/anthropic',
  'replicate', 'huggingface', '@huggingface/inference',
  'autogen', 'crewai', 'semantic-kernel',
];
