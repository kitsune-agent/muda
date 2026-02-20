import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

// WASTE: Using LLM for static translations
async function translateLabel(text: string) {
  const user_message = "translate this text to spanish: " + text;
  const response = await anthropic.messages.create({
    model: 'claude-3-opus-20240229',
    max_tokens: 100,
    messages: [{ role: 'user', content: user_message }],
  });
  return response;
}
