import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '../../lib/prompt.js';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export default async function handler(req, res) {
  // CORS preflight
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const sessionId = crypto.randomUUID();

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 256,
      system: SYSTEM_PROMPT,
      messages: [{
        role: 'user',
        content: 'Saluda al usuario de forma breve y cálida. Preséntate como PalBot y preguntá en qué podés ayudar. Máximo 2 oraciones. No uses listas.'
      }]
    });

    const greeting = response.content[0].text;

    return res.status(200).json({ session_id: sessionId, greeting });

  } catch (err) {
    console.error('session/new error:', err);
    return res.status(500).json({
      error: 'Error al iniciar sesión',
      greeting: '¡Hola! Soy PalBot 👋 ¿En qué puedo ayudarte hoy?',
      session_id: crypto.randomUUID()
    });
  }
}
