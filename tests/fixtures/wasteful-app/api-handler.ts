import OpenAI from 'openai';

const openai = new OpenAI();

// WASTE: Using LLM to format strings
async function formatUserGreeting(name: string, role: string) {
  const prompt = "format this text: Hello {name}, you are a {role}";
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
  });
  return response.choices[0].message.content;
}

// WASTE: Using LLM to parse JSON
async function parseUserData(jsonString: string) {
  const user_message = "parse this json and extract the name and email fields";
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      { role: 'system', content: 'You parse JSON' },
      { role: 'user', content: `${user_message}: ${jsonString}` },
    ],
  });
  return response.choices[0].message.content;
}

// WASTE: Using LLM to validate emails
async function validateEmail(email: string) {
  const prompt = "validate this email address and check if valid: " + email;
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
  });
  return response.choices[0].message.content;
}

// WASTE: Using LLM to extract emails from text
async function extractEmails(text: string) {
  const user_message = "extract all emails from this text";
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: `${user_message}: ${text}` }],
  });
  return response.choices[0].message.content;
}

// WASTE: Using LLM to parse dates
async function parseDate(dateString: string) {
  const prompt = "parse this date and convert date to ISO format: " + dateString;
  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [{ role: 'user', content: prompt }],
  });
  return response.choices[0].message.content;
}
