import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json());

// CLEAN: Using zod for validation
const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  age: z.number().int().positive(),
});

app.post('/users', (req, res) => {
  const result = userSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.issues });
  }
  return res.json({ user: result.data });
});

// CLEAN: Using template literals
function formatGreeting(name: string, role: string): string {
  return `Hello ${name}, you are a ${role}`;
}

// CLEAN: Using regex for extraction
function extractEmails(text: string): string[] {
  const emailRegex = /[\w.-]+@[\w.-]+\.\w+/g;
  return text.match(emailRegex) || [];
}

// CLEAN: Using JSON.parse
function parseData(jsonStr: string): Record<string, unknown> {
  return JSON.parse(jsonStr);
}

// CLEAN: Using date-fns for dates
function formatDate(date: Date): string {
  return date.toISOString();
}

app.listen(3000);
