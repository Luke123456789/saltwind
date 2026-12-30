// The list of weapon powers that are already taken. It keeps only weapon codes: nothing about the player.
// The first player to send a power gets it. Sending your own code again is fine.
import { getStore } from '@netlify/blobs';

const CODE = /^[0-5]\.(\d{1,2}\.\d{1,2}\.\d{1,2}\.\d{1,2}\.\d{1,2})\.[0-9a-f]{8}$/;
const say = (o, status = 200) => Response.json(o, { status, headers: { 'Cache-Control': 'no-store' } });

export default async req => {
  const code = (await req.text()).slice(0, 60), m = CODE.exec(code);
  const p = m && m[1].split('.').map(Number);
  if (!p || p.some(v => v > 11) || p[2] === p[3]) return say({ error: 'bad code' }, 400);
  const key = p.join('.'), store = getStore({ name: 'weapons', consistency: 'strong' });
  const { modified } = await store.set(key, code, { onlyIfNew: true });
  return say({ mine: modified || await store.get(key) === code });
};

export const config = { path: '/api/weapon', method: 'POST', rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
