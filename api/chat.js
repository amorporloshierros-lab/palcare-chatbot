import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '../lib/prompt.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { message, history = [] } = req.body ?? {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'message requerido' });
  }

  try {
    // Build messages array from history + current message
    // history: [{ role: 'user'|'assistant', content: string }, ...]
    const messages = [
      ...history
        .filter(h => h.role && h.content)
        .slice(-18), // Keep last 18 turns (9 exchanges) to stay within context
      { role: 'user', content: message.trim() }
    ];

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: SYSTEM_PROMPT,
      messages
    });

    const reply = response.content[0]?.text ?? '¿Podés repetir eso? No entendí bien.';

    return res.status(200).json({ reply });

  } catch (err) {
    console.error('chat error:', err);
    return res.status(500).json({
      reply: '⚠️ Disculpá, tuve un inconveniente técnico. Intentá de nuevo en un momento o contactanos directamente: info@palcarehealth.com'
    });
  }
}
