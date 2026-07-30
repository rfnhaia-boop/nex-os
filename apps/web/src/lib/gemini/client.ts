import 'server-only';
import { GoogleGenAI } from '@google/genai';

// gemini-2.0-flash está sem cota nesse projeto (limit: 0) — 2.5-flash funciona.
export const GEMINI_MODEL = 'gemini-2.5-flash';

let client: GoogleGenAI | null = null;

export function getGeminiClient() {
  if (!client) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY não configurado.');
    }
    client = new GoogleGenAI({ apiKey });
  }
  return client;
}
