// The players' page. A game only sends its numbers here if the player said yes.
// POST /api/stats       { id, key, s }        keep these numbers (the key is secret, so nobody can change another player's)
// POST /api/stats       { id, key, off: 1 }   forget this player
// POST /api/stats/view  { password }          everybody's numbers. The password is kept in Netlify as STATS_PASSWORD, never in the code.
import { getStore } from '@netlify/blobs';
import { createHash, timingSafeEqual } from 'node:crypto';

const MAX = 1000, OLD = 180 * 864e5, ID = /^[0-9a-f]{32}$/;
const hash = s => createHash('sha256').update(String(s)).digest(), say = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });
// Every number that is allowed, and the biggest it can be. Anything else is thrown away.
const NUM = { played: 1e8, day: 1e6, joined: 5, lands: 10, book: 100, goalFor: 1e8, bosses: 40, chests: 60, levels: 6, creatures: 6, dragons: 9, weaponLv: 10, ship: 4, trips: 1e6, ride: 999, arena: 999, mine: 9 };
const WORD = { name: 16, goal: 10, pet: 20, weapon: 30 };
function tidy(s) {
  const o = {}; if (!s || typeof s !== 'object') return null;
  for (const k in NUM) o[k] = Number.isFinite(s[k]) ? Math.min(NUM[k], Math.max(0, Math.round(s[k]))) : 0;
  for (const k in WORD) o[k] = typeof s[k] === 'string' ? s[k].replace(/[^\p{L}\p{N} '\-]/gu, '').trim().slice(0, WORD[k]) : '';
  return o;
}
async function all(store) {
  const { blobs } = await store.list(), L = [], now = Date.now();
  for (let i = 0; i < blobs.length; i += 40) L.push(...await Promise.all(blobs.slice(i, i + 40).map(async b => {
    const p = await store.get(b.key, { type: 'json' }).catch(() => null); if (!p) return null;
    if (now - p.at > OLD) { await store.delete(b.key); return null; } // not seen for half a year: forget them
    return { ...p.s, seen: p.at, since: p.since };
  })));
  return L.filter(Boolean);
}

export default async req => {
  const text = await req.text(); if (text.length > 2000) return say({ error: 'too big' }, 413);
  let q; try { q = JSON.parse(text); } catch { return say({ error: 'bad' }, 400); } if (!q || typeof q !== 'object') return say({ error: 'bad' }, 400);
  const store = getStore({ name: 'players', consistency: 'strong' });
  if (new URL(req.url).pathname.endsWith('/view')) {
    const pw = process.env.STATS_PASSWORD || ''; if (pw.length < 8) return say({ error: 'no password set' }, 503);
    if (typeof q.password !== 'string' || !timingSafeEqual(hash(q.password), hash(pw))) return say({ error: 'wrong' }, 401);
    return say({ now: Date.now(), players: await all(store) });
  }
  if (!ID.test(q.id) || !ID.test(q.key)) return say({ error: 'bad' }, 400);
  const was = await store.get(q.id, { type: 'json' }), k = hash(q.key).toString('hex'); if (was && was.k !== k) return say({ error: 'not yours' }, 403);
  if (q.off) { if (was) await store.delete(q.id); return say({ ok: true }); }
  const s = tidy(q.s); if (!s) return say({ error: 'bad' }, 400);
  if (!was && (await store.list()).blobs.length >= MAX) return say({ error: 'full' }, 507);
  const at = Date.now(); await store.setJSON(q.id, { k, s, at, since: was ? was.since : at }); return say({ ok: true });
};

export const config = { path: ['/api/stats', '/api/stats/view'], method: 'POST', rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
