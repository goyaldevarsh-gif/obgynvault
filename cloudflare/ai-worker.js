/**
 * ObGynVault "Ask AI" server (Cloudflare Worker, free plan).
 * - Only signed-in ObGynVault users: checks the Firebase ID token sent by the app.
 * - Only the question and the topic text built by the app are sent to the model; no personal data.
 * - Model: Gemma 4 26B on Cloudflare Workers AI (free plan, 10,000 neurons/day ≈ 250 questions).
 * Needs one binding: Workers AI, variable name AI.
 */
const MODEL = '@cf/google/gemma-4-26b-a4b-it';
// Used only if Gemma returns an empty answer.
const FALLBACK_MODEL = '@cf/mistralai/mistral-small-3.1-24b-instruct';
const PROJECT_ID = 'obgynvault-a4c7f';
const ORIGINS = ['https://goyaldevarsh-gif.github.io', 'http://localhost:5173', 'http://localhost:4173'];
const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

let jwks = null;
let jwksAt = 0;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}
const json = (body, status, origin) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

/** Verifies a Firebase Auth ID token (RS256, Google's public keys). Returns the user id or null. */
async function verifyFirebaseToken(token) {
  const parts = (token || '').split('.');
  if (parts.length !== 3) return null;
  const header = JSON.parse(new TextDecoder().decode(b64url(parts[0])));
  const claims = JSON.parse(new TextDecoder().decode(b64url(parts[1])));
  const now = Math.floor(Date.now() / 1000);
  if (header.alg !== 'RS256' || claims.aud !== PROJECT_ID || claims.iss !== `https://securetoken.google.com/${PROJECT_ID}`) return null;
  if (!(claims.exp > now) || !(claims.iat <= now + 60) || !claims.sub) return null;
  if (!jwks || Date.now() - jwksAt > 3600_000) {
    jwks = (await (await fetch(JWKS_URL)).json()).keys;
    jwksAt = Date.now();
  }
  const jwk = jwks.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64url(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
  return ok ? claims.sub : null;
}

/** Pulls the final answer out of any Workers AI output shape and drops any thinking text. */
function answerText(out) {
  if (typeof out === 'string') return clean(out);
  const msg = out?.choices?.[0]?.message;
  let c = msg?.content ?? out?.choices?.[0]?.text ?? out?.response ?? out?.result?.response ?? '';
  if (Array.isArray(c)) c = c.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('');
  if (typeof c !== 'string') c = c ? JSON.stringify(c) : '';
  return clean(c);
}
function clean(t) {
  return t
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/<\|channel>thought[\s\S]*?<channel\|>/g, '')
    .trim();
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'POST') return json({ error: 'Use POST' }, 405, origin);
    if (!ORIGINS.includes(origin)) return json({ error: 'Not allowed' }, 403, origin);

    const uid = await verifyFirebaseToken((request.headers.get('Authorization') || '').replace(/^Bearer /, '')).catch(() => null);
    if (!uid) return json({ error: 'Please sign in again.' }, 401, origin);

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'Bad request' }, 400, origin);
    }
    const question = String(body.question || '').slice(0, 600).trim();
    const system = String(body.system || '').slice(0, 60000);
    if (!question) return json({ error: 'Empty question' }, 400, origin);

    if (!env.AI) return json({ error: 'unavailable: Workers AI binding "AI" is missing' }, 503, origin);

    const messages = [
      { role: 'system', content: system },
      { role: 'user', content: question },
    ];
    // Gemma 4 is a reasoning model: with thinking on, it can spend the whole token budget thinking and
    // return an empty answer. Ask for no thinking; if this account's schema rejects that key, retry plain.
    const base = { messages, max_completion_tokens: 2048, temperature: 0.2 };
    let out;
    try {
      try {
        out = await env.AI.run(MODEL, { ...base, chat_template_kwargs: { enable_thinking: false } });
      } catch (e) {
        if (/daily|neuron|4006/i.test(String(e?.message || e))) throw e;
        out = await env.AI.run(MODEL, base);
      }
    } catch (e) {
      // Daily free limit reached or model busy: the app shows a clear message.
      return json({ error: `unavailable: ${String(e?.message || e).slice(0, 200)}` }, 503, origin);
    }
    let text = answerText(out);
    if (text) return json({ text }, 200, origin);
    // Still empty: one try on a non-reasoning model with a long context (topic text can be large).
    try {
      text = answerText(await env.AI.run(FALLBACK_MODEL, { messages, max_tokens: 1500, temperature: 0.2 }));
      if (text) return json({ text }, 200, origin);
    } catch (e) {
      console.log('fallback failed', String(e?.message || e).slice(0, 300));
    }
    const finish = out?.choices?.[0]?.finish_reason || 'none';
    console.log('empty answer', JSON.stringify(out).slice(0, 1500));
    return json({ error: `empty answer (finish: ${finish})` }, 502, origin);
  },
};
