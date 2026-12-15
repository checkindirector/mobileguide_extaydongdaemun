'use strict';

const { languages, instructions, fallback } = require('./_lib/concierge');

const requests = new Map();
const windowMs = 60_000;
const maxQuestionLength = 650;

function allow(ip) {
  const now = Date.now();
  for (const [key, entry] of requests) {
    if (entry.until <= now) requests.delete(key);
  }
  let entry = requests.get(ip);
  if (!entry) {
    if (requests.size >= 4000) return false;
    entry = { count: 0, until: now + windowMs };
    requests.set(ip, entry);
  }
  return ++entry.count <= 10;
}

function messageHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-4).filter(item => ['user', 'assistant'].includes(item?.role) && typeof item.content === 'string')
    .map(item => ({ role: item.role, content: item.content.slice(0, maxQuestionLength) }));
}

module.exports = async function chat(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ code: 'method' });
  }
  if (req.headers.origin && !['https://', 'http://'].some(protocol => req.headers.origin === protocol + req.headers.host)) {
    return res.status(403).json({ code: 'origin' });
  }
  const size = Number(req.headers['content-length'] || 0);
  if (size > 12_000) return res.status(413).json({ code: 'size' });
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ code: 'invalid' });
  }
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const language = Object.hasOwn(languages, body?.language) ? body.language : 'ko';
  if (!message || message.length > maxQuestionLength) return res.status(400).json({ code: 'question' });

  const ip = req.headers['x-vercel-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
  if (!allow(ip)) return res.status(429).json({ code: 'rate' });

  const guideAnswer = (status, code) => {
    const answer = fallback(message, language);
    if (answer) return res.status(200).json({ answer, source: 'guide' });
    return res.status(status).json({ code });
  };
  const key = process.env.OPENAI_API_KEY;
  if (!key) return guideAnswer(503, 'not_configured');

  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-5.4-mini',
        reasoning: { effort: 'low' },
        store: false,
        max_output_tokens: 850,
        instructions: instructions(message, language),
        input: [...messageHistory(body.history), { role: 'user', content: message }],
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return guideAnswer(502, 'upstream');
    const result = await response.json();
    const answer = (result.output || []).flatMap(item => item.content || [])
      .filter(item => item.type === 'output_text').map(item => item.text).join('\n').trim();
    if (!answer) return guideAnswer(502, 'empty');
    return res.status(200).json({ answer, source: 'openai' });
  } catch {
    return guideAnswer(502, 'upstream');
  }
};
