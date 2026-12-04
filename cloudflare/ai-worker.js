/**
 * ObGynVault "Ask AI" server (Cloudflare Worker, free plan).
 * - Only signed-in ObGynVault users: checks the Firebase ID token sent by the app.
 * - Only the question and the topic text built by the app are sent to the model; no personal data.
 * - Model: Gemma 4 26B on Cloudflare Workers AI (free plan, 10,000 neurons/day ≈ 250 questions).
 * Needs one binding: Workers AI, variable name AI.
 */
const MODEL = '@cf/google/gemma-4-26b-a4b-it';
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

    try {
      const out = await env.AI.run(MODEL, {
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: question },
        ],
        max_tokens: 1200,
        temperature: 0.2,
      });
      const text = (out?.response ?? out?.choices?.[0]?.message?.content ?? '').trim();
      return text ? json({ text }, 200, origin) : json({ error: 'No answer came back.' }, 502, origin);
    } catch (e) {
      // Daily free limit reached or model busy: the app shows "temporarily unavailable".
      return json({ error: `unavailable: ${String(e?.message || e).slice(0, 200)}` }, 503, origin);
    }
  },
};
