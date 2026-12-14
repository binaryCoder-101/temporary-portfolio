// Visitor counter for misaque.dev, a Cloudflare Pages Function served at /api/visits.
//   GET  -> { count }                 the number of real visitors so far
//   POST -> { count, counted }        body { token }: adds one, but only for a human Cloudflare Turnstile vouches for,
//                                     and only once per person (salted hash of IP address + browser, kept 30 days)
// Needs, in the Pages project settings: a D1 binding named DB (schema in db/schema.sql)
// and a secret named TURNSTILE_SECRET (the Turnstile widget's secret key).
const KEEP_MS = 30 * 864e5;
const json = (body, status = 200) => Response.json(body, { status, headers: { 'cache-control': 'no-store' } });

async function count(db) {
  const row = await db.prepare("SELECT n FROM counters WHERE id = 'visitors'").first();
  return row ? row.n : 0;
}

async function isHuman(token, ip, secret) {
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  if (!r.ok) return false;
  const out = await r.json();
  return out.success === true;
}

async function fingerprint(request, salt) {
  const ip = request.headers.get('CF-Connecting-IP') || '';
  const ua = request.headers.get('User-Agent') || '';
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}|${ip}|${ua}`));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: 'not set up' }, 503);
  return json({ count: await count(env.DB) });
}

export async function onRequestPost({ request, env }) {
  if (!env.DB || !env.TURNSTILE_SECRET) return json({ error: 'not set up' }, 503);
  let token;
  try { ({ token } = await request.json()); } catch { return json({ error: 'bad request' }, 400); }
  if (typeof token !== 'string' || !token || token.length > 2048) return json({ error: 'bad request' }, 400);
  if (!(await isHuman(token, request.headers.get('CF-Connecting-IP'), env.TURNSTILE_SECRET))) return json({ error: 'not verified' }, 403);

  const now = Date.now();
  const h = await fingerprint(request, env.TURNSTILE_SECRET);
  await env.DB.prepare('DELETE FROM seen WHERE at < ?').bind(now - KEEP_MS).run();
  const fresh = await env.DB.prepare('INSERT OR IGNORE INTO seen (h, at) VALUES (?, ?)').bind(h, now).run();
  if (!fresh.meta.changes) return json({ count: await count(env.DB), counted: false });
  const row = await env.DB.prepare("UPDATE counters SET n = n + 1 WHERE id = 'visitors' RETURNING n").first();
  return json({ count: row ? row.n : 0, counted: true });
}
