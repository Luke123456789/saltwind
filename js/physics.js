// Things with weight: they fall, roll, tumble, float, smash and blow up.
// A body is a few corner points on a solid thing. Each point that touches the ground is pushed back, with friction, and that makes it tumble.
const bodies = [], GRAV = 17, _r = new T.Vector3(), _n = new T.Vector3(), _u = new T.Vector3(), _w = new T.Vector3(), _dq = new T.Quaternion();
const _pt = [new T.Vector3()], corners = (x, y, z) => [-1, 1].flatMap(a => [-1, 1].flatMap(b => [-1, 1].map(c => new T.Vector3(a * x, b * y, c * z))));
const drum = (r, h, n = 8) => [-1, 1].flatMap(s => Array.from({ length: n }, (_, i) => new T.Vector3(Math.cos(i / n * 6.283) * r, s * h, Math.sin(i / n * 6.283) * r)));
const ball = r => { const o = [], n = 22; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, k = Math.sqrt(1 - y * y), a = i * 2.39996; o.push(new T.Vector3(Math.cos(a) * k * r, y * r, Math.sin(a) * k * r)); } return o; };
function addBody(o) { const b = { v: new T.Vector3(), w: new T.Vector3(), p: o.g.position, q: o.g.quaternion, still: 0, asleep: false, hit: 0, bounce: .18, grip: .55, float: 0, t: 0, ...o }; b.R = Math.max(...b.pts.map(p => p.length())); b.mid = b.mid || b.R * .75; b.I = b.m * b.R * b.R * .45; if (!b.g.parent) scene.add(b.g); bodies.push(b); return b; }
function dropBody(b) { const i = bodies.indexOf(b); if (i < 0) return; bodies.splice(i, 1); scene.remove(b.g); b.gone = 1; if (b.prop) { b.prop.b = null; b.prop.wait = b.broke ? 300 : 0; } }
function clearBodies() { while (bodies.length) dropBody(bodies[0]); for (const p of PROPS) p.wait = 0; booms.length = 0; }
const wake = b => { b.asleep = false; b.still = 0; };
function shove(b, x, y, z) { wake(b); b.v.x += x; b.v.y += y; b.v.z += z; b.w.x += z / b.R * .5; b.w.z -= x / b.R * .5; }
function upAt(x, z, out) { const e = .35; return out.set(groundAt(x - e, z) - groundAt(x + e, z), 2 * e, groundAt(x, z - e) - groundAt(x, z + e)).normalize(); }

function moveBody(b, h) {
  b.v.y -= GRAV * h; let deep = 0, hits = 0, bang = 0; const sea = b.float && groundAt(b.p.x, b.p.z) < 0 && b.p.y - b.R < .6 ? waveY(b.p.x, b.p.z, WIND.value) : -99;
  if (b.round) upAt(b.p.x, b.p.z, _pt[0]).multiplyScalar(-b.round);
  for (const c of b.round ? _pt : b.pts) { // a round thing touches the ground at one place, so it rolls smoothly
    b.round ? _r.copy(c) : _r.copy(c).applyQuaternion(b.q); const x = b.p.x + _r.x, y = b.p.y + _r.y, z = b.p.z + _r.z;
    if (y < sea) { const f = GRAV * b.float * h / (b.round ? 1 : b.pts.length) * Math.min(1, (sea - y) * 3); b.v.y += f; _w.set(-_r.z * f, 0, _r.x * f).multiplyScalar(b.m / b.I); b.w.add(_w); const k = 1 - 1.6 * h / b.pts.length * 4; b.v.multiplyScalar(k); b.w.multiplyScalar(k); }
    const f = surfaceAt(x, z, y + .5); if (y >= f) continue; hits++; deep = Math.max(deep, f - y); if (f > groundAt(x, z) + .02) _n.set(0, 1, 0); else upAt(x, z, _n);
    _u.crossVectors(b.w, _r).add(b.v); const vn = _u.dot(_n); if (vn >= 0) continue; bang = Math.max(bang, -vn); _w.crossVectors(_r, _n); const j = -(1 + (vn < -1.2 ? b.bounce : 0)) * vn / (1 / b.m + _w.lengthSq() / b.I);
    b.v.addScaledVector(_n, j / b.m); b.w.addScaledVector(_w, j / b.I); _u.addScaledVector(_n, -vn); const s = _u.length(); if (s > .001) { _u.multiplyScalar(1 / s); _w.crossVectors(_r, _u); const t = Math.min(b.grip * j, s / (1 / b.m + _w.lengthSq() / b.I)); b.v.addScaledVector(_u, -t / b.m); b.w.addScaledVector(_w, -t / b.I); }
  }
  if (deep > .01) b.p.y += Math.min(deep - .01, .25) * .5; if (hits) { b.w.multiplyScalar(1 - (b.round ? .3 : .9) * h); b.v.multiplyScalar(1 - .15 * h); }
  eachSolid(b.p.x, b.p.z, c => { const dx = b.p.x - c.x, dz = b.p.z - c.z, d = Math.hypot(dx, dz) || .01, m = c.r + b.mid; if (d >= m || b.p.y > groundAt(c.x, c.z) + 3.5) return; const x = dx / d, z = dz / d, v = b.v.x * x + b.v.z * z; b.p.x += x * (m - d) * .5; b.p.z += z * (m - d) * .5; if (v < 0) { bang = Math.max(bang, -v); b.v.x -= x * v * 1.25; b.v.z -= z * v * 1.25; } });
  if (b.deck && b.deck.hold) { const { x, z } = b.p; b.deck.clamp(b.p, b.mid); if (Math.abs(b.p.x - x) > .001) b.v.x *= -.3; if (Math.abs(b.p.z - z) > .001) b.v.z *= -.3; }
  const sp = b.v.length(); if (sp > 26) b.v.multiplyScalar(26 / sp); const ws = b.w.length(); if (ws > 16) b.w.multiplyScalar(16 / ws); b.p.addScaledVector(b.v, h); const a = b.w.length(); if (a > .001) { _dq.setFromAxisAngle(_w.copy(b.w).multiplyScalar(1 / a), a * h); b.q.premultiply(_dq).normalize(); }
  if (hits && b.v.lengthSq() + b.w.lengthSq() * b.R * b.R < .12) { b.still += h; if (b.still > .5) { b.asleep = true; b.v.set(0, 0, 0); b.w.set(0, 0, 0); } } else b.still = 0;
  if (bang > 2.5 && b.t > .2 && dist2(b.p.x, b.p.z, H.x, H.z) < 30 && !(b.snd > 0)) { b.snd = .15; b.m > 200 ? tone(70, .2, 'sine', Math.min(.3, bang * .04), 40) : hiss(.06, 900, Math.min(.2, bang * .025)); }
  if (b.kind && bang > KINDS[b.kind].snap) b.kind === 'powder' ? light(b, .05) : smash(b);
}
function touchAll(b, h) { // other things, you, and monsters
  for (const o of bodies) { if (o === b || (!o.asleep && o.id < b.id) || b.bit && o.bit) continue; _n.subVectors(o.p, b.p); const m = b.mid + o.mid, d = _n.length(); if (d >= m || d < .001) continue; _n.multiplyScalar(1 / d); const k = o.m / (b.m + o.m), v = (b.v.x - o.v.x) * _n.x + (b.v.y - o.v.y) * _n.y + (b.v.z - o.v.z) * _n.z; b.p.addScaledVector(_n, (d - m) * k * .4); if (v > .3 || !o.asleep) { wake(o); o.p.addScaledVector(_n, (m - d) * (1 - k) * .4); } if (v > 0) { const j = v * 1.2 / (1 / b.m + 1 / o.m); b.v.addScaledVector(_n, -j / b.m); o.v.addScaledVector(_n, j / o.m); } }
}
function heroTouch(b, dt) {
  if (b.bit || H.ride) return; const bt = H.boat, dx = b.p.x - (bt ? bt.x : H.x), dz = b.p.z - (bt ? bt.z : H.z), d = Math.hypot(dx, dz) || .01, m = b.mid + (bt ? 1.7 : .34); if (d > m || b.p.y - b.mid > H.y + 1.9 || b.p.y + b.mid < H.y + .1) return;
  const x = dx / d, z = dz / d, into = b.v.x * x + b.v.z * z, mine = clamp((H.vxr || 0) * x + (H.vzr || 0) * z, 0, 14), W1 = bt ? 900 : 85, k = W1 / (W1 + b.m);
  if (!bt && into < -4 && b.hurts) { hurtMe(Math.min(70, -into * Math.sqrt(b.m) * .33), b.p.x, b.p.z); b.v.x *= .5; b.v.z *= .5; }
  if (mine > .4 && mine * k > into) { const a = mine * k * 1.1 - Math.max(0, into); wake(b); b.v.x += x * a; b.v.z += z * a; b.w.x += z * a * .4 / b.R; b.w.z -= x * a * .4 / b.R; } if (!b.asleep) { b.p.x += x * (m - d) * k; b.p.z += z * (m - d) * k; }
  if (!bt) { const s = (m - d) * (b.asleep ? 1 : 1 - k), nx = H.x - x * s, nz = H.z - z * s; if (surfaceAt(nx, nz, H.y + .2) - H.y < .6) { H.x = nx; H.z = nz; } }
}
function foeTouch(b) { for (const f of foes) { if (f.dead || f.d.sea || f.toss) continue; const dx = b.p.x - f.x, dz = b.p.z - f.z, d = Math.hypot(dx, dz) || .01, m = b.mid + f.d.r; if (d > m || b.p.y - b.mid > f.y + (f.fy || 0) + f.h || b.p.y + b.mid < f.y + (f.fy || 0)) continue; const x = dx / d, z = dz / d, into = b.v.x * x + b.v.z * z; if (into < -3.5 && b.hurts && b.hit <= 0) { b.hit = .5; hurtFoe(f, Math.min(140, -into * Math.sqrt(b.m) * .5) * toughMul(f), -x * 6, -z * 6, '#d8caa0'); } if (into < 0) { const k = f.d.champ ? 1.3 : .6; b.v.x -= x * into * k; b.v.z -= z * into * k; } if (!b.asleep) { b.p.x += x * (m - d) * .5; b.p.z += z * (m - d) * .5; } } }
const toughMul = f => Math.max(1, f.d.hp / FOES[f.type].hp * .8); // a boulder still matters to a boss that has grown

// ---------- barrels, crates, pots and boulders ----------
const hoop = (y, r) => [torus(r, .03, 10), '#4a4a52', 0, y, 0, PI / 2], KINDS = {
  barrel: { m: 35, hp: 45, snap: 12, float: 2.2, pts: drum(.4, .5), y: .5, parts: [[cyl(.36, .36, 1, 10), '#9a6b3f'], [cyl(.41, .41, .5, 10), '#a87848'], hoop(.27, .41), hoop(-.27, .41)] },
  powder: { m: 40, hp: 30, snap: 10, float: 2.2, pts: drum(.4, .5), y: .5, parts: [[cyl(.36, .36, 1, 10), '#b8322c'], [cyl(.41, .41, .5, 10), '#cf3f34'], hoop(.27, .41), hoop(-.27, .41), [cyl(.42, .42, .16, 10), '#ffd257'], [cyl(.03, .03, .22, 5), '#e8dcc0', 0, .58, 0, .2]] },
  crate: { m: 26, hp: 32, snap: 11, float: 1.9, pts: corners(.42, .42, .42), y: .42, parts: [[box, '#b58a55', 0, 0, 0, 0, 0, 0, .78, .78, .78], ...[-1, 1].flatMap(a => [-1, 1].flatMap(c => [[box, '#8a6238', a * .38, 0, c * .38, 0, 0, 0, .12, .86, .12], [box, '#8a6238', 0, a * .38, c * .38, 0, 0, 0, .86, .12, .12], [box, '#8a6238', a * .38, c * .38, 0, 0, 0, 0, .12, .12, .86]]))] },
  pot: { m: 7, hp: 4, snap: 5, float: 1.5, pts: drum(.24, .3, 6), y: .3, parts: [[ico1, '#c4744a', 0, -.04, 0, 0, 0, 0, .27, .27, .27], [cyl(.13, .17, .16, 8), '#c4744a', 0, .2, 0], [cyl(.19, .17, .07, 8), '#a85c38', 0, .28, 0]] },
  boulder: { m: 700, hp: 1e9, snap: 1e9, float: .3, round: .82, pts: ball(.85), y: .8, parts: [[ico1, '#8f8c84', 0, 0, 0, .3, .5, 0, .9, .86, .9], [ico, '#a3a097', .2, .3, .1, 1, 0, 0, .62], [ico, '#7f7c75', -.25, -.2, .2, 0, 1, 0, .68]] },
};
let bodyId = 0; const inHold = z => z > 900 && HOLD.state !== 'gone' ? HOLD : z < -900 && CAVE.state !== 'gone' ? CAVE : null; const kindGeo = {};
function makeProp(kind, x, z, y, ry = 0) { const K = KINDS[kind], g = new T.Group(), m = kindGeo[kind] ? new T.Mesh(kindGeo[kind], litMat) : mesh(K.parts); kindGeo[kind] = m.geometry; m.castShadow = m.receiveShadow = true; g.add(m); g.position.set(x, y + K.y, z); g.rotation.y = ry; return addBody({ kind, id: ++bodyId, g, m: K.m, hp: K.hp, float: K.float, round: K.round, pts: K.pts, hurts: kind !== 'pot', mid: kind === 'pot' ? .27 : kind === 'boulder' ? .85 : .46 }); }
const PROPS = []; {
  const r = rng(4242), clear = (x, z, gap) => { if (groundAt(x, z) < 1.1 || LAVA.some(l => dist2(l.x, l.z, x, z) < l.r + 2) || nodes.some(n => dist2(n.x, n.z, x, z) < 1.7) || PROPS.some(p => dist2(p.x, p.z, x, z) < gap) || [...PEOPLE, ...CHESTS, ...SHRINES, ...CLUES].some(p => dist2(p.x, p.z, x, z) < 2.6) || Math.abs(x) < 2 && z > 20 && z < 50) return false; let ok = true; eachSolid(x, z, c => { if (dist2(c.x, c.z, x, z) < c.r + .9) ok = false; }); return ok; };
  const near = (kinds, ax, az, lo, hi, gap = 1.1) => { for (const kind of kinds) for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = lo + r() * (hi - lo), x = ax + Math.sin(a) * d, z = az + Math.cos(a) * d; if (slopeAt(x, z) > .22 || !clear(x, z, gap)) continue; PROPS.push({ kind, x, z, ry: r() * 6, wait: 0 }); break; } };
  CAMPS.forEach((c, i) => near(i ? ['barrel', 'crate', 'pot', 'barrel', 'crate', 'pot'] : ['barrel', 'crate', 'pot', 'pot', 'barrel', 'crate', 'pot', 'barrel', 'crate', 'pot'], c[0], c[1], i ? 5 : 9, i ? 12 : 21)); near(['barrel', 'crate', 'pot', 'pot', 'crate'], HOLLOW.x, HOLLOW.z, 4, 14); near(['pot', 'pot', 'pot', 'powder', 'crate'], RUIN.x, RUIN.z, 8, 16);
  for (const [t, x, z] of CHAMPS) if (!FOES[t].sea) near(['powder', 'powder', 'powder', 'crate'], x, z, 8, 17, 5);
  for (const l of LANDS) { if (l.own || l.islet) continue; for (let k = 0, t = 0; k < 5 && t < 300; t++) { const a = r() * 6.28, d = Math.sqrt(r()) * l.r * .8, x = l.x + Math.sin(a) * d, z = l.z + Math.cos(a) * d; if (CAMPS.some(c => dist2(c[0], c[1], x, z) < c[2] + 12) || groundAt(x, z) < 2) continue; near(['powder', 'powder', 'crate', 'barrel'], x, z, 1, 6); k++; }
    for (let k = 0, t = 0; k < 6 && t < 900; t++) { const a = r() * 6.28, d = Math.sqrt(r()) * l.r * .85, x = l.x + Math.sin(a) * d, z = l.z + Math.cos(a) * d, s = slopeAt(x, z); if (s < .2 || s > .6 || groundAt(x, z) < 3 || CAMPS.some(c => dist2(c[0], c[1], x, z) < c[2] + 14) || !clear(x, z, 9)) continue; PROPS.push({ kind: 'boulder', x, z, ry: r() * 6, wait: 0 }); k++; } }
}
function deckProps(s) { for (const [kind, a, b] of [['powder', 1.9, 1.4], ['crate', -1.9, -4.4], ['barrel', 1.9, 6.4]]) { const [x, z] = onShip(s, a, b); makeProp(kind, x, z, DECK_Y, s.ry).deck = s; } }
function smash(b) {
  if (b.gone) return; b.broke = 1; const { x, y, z } = b.p, c = b.kind === 'pot' ? '#c4744a' : '#a87848', near = dist2(x, z, H.x, H.z) < 25; dropBody(b); puff(x, y, z, [c, '#d8caa0'], 12, 3.5, 3, .8, .6); if (near) { SFX.chop(); hiss(.2, b.kind === 'pot' ? 3200 : 900, .2); }
  for (let i = 0; i < 5; i++) { const m = b.kind === 'pot' ? mesh([[ico, c, 0, 0, 0, i, i, 0, .12, .05, .12]]) : mesh([[box, i % 2 ? c : '#8a6238', 0, 0, 0, 0, 0, 0, .14, .06, .62]]); m.position.set(x, y + .1, z); m.rotation.set(i, i * 2, 0); bit(m, b.v.x * .4 + Math.random() * 4 - 2, 2 + Math.random() * 2.5, b.v.z * .4 + Math.random() * 4 - 2, b.kind === 'pot' ? corners(.1, .04, .1) : corners(.07, .03, .31), 2.6, 1); }
  if (near && Math.random() < .5) give('coin', 1 + Math.random() * 4 | 0);
}
function bit(m, vx, vy, vz, pts, life, own) { const b = addBody({ g: m, id: ++bodyId, m: 3, pts, life, bit: 1, own, float: 1.6, deck: inHold(m.position.z) }); b.v.set(vx, vy, vz); b.w.set(Math.random() * 12 - 6, Math.random() * 8 - 4, Math.random() * 12 - 6); return b; }

// ---------- explosions ----------
const booms = [];
function light(b, t) { if (b.fuse === undefined || t < b.fuse) { if (b.fuse === undefined && t > .5) hiss(t, 4200, .16, 6000, 2); b.fuse = t; } wake(b); }
function kickBoat(b, x, z, n) { const c = Math.cos(b.ry), s = Math.sin(b.ry); b.wz = (b.wz || 0) - (x * c - z * s) * n; b.wx = (b.wx || 0) + (x * s + z * c) * n; }
function blast(x, y, z, r, hard, fire) { // the push of any explosion
  for (const b of [...bodies]) { const dx = b.p.x - x, dy = b.p.y - y, dz = b.p.z - z, d = Math.hypot(dx, dy, dz) || .1, m = r + b.mid; if (d > m) continue; const k = (1 - d / m * .7) * hard * Math.min(1.5, (45 / b.m) ** .6); shove(b, dx / d * k, Math.abs(dy) / d * k + k * .55, dz / d * k); if (b.kind === 'powder') light(b, fire ? .08 + Math.random() * .15 : 1.2); else if (b.kind) { b.hp -= hard * 5 * (1 - d / m); if (b.hp <= 0) smash(b); } }
  for (const b of boats) { const d = dist2(b.x, b.z, x, z); if (d < r + 5 && r > 1) kickBoat(b, (b.x - x) / (d || 1), (b.z - z) / (d || 1), hard * .09); }
}
function explode(x, y, z) {
  const r = 6, near = dist2(x, z, H.x, H.z); puff(x, y + .4, z, ['#ff8a2a', '#ffd257', '#ff5a3a'], 60, 11, 8, 2.6, .7, 3); puff(x, y + 1, z, ['#5a5560', '#3a363f'], 24, 5, 5, 3, 1.6, -1); ringFx(x, Math.max(surfaceAt(x, z, y + 1), 0) + .1, z, r, '#ffb05a', .4); if (near < 60) SFX.boom(); if (!calm) cam.shake = Math.max(cam.shake, clamp(1.1 - near / 30, 0, .9)); if (groundAt(x, z) < 0 && y < 1) puff(x, .2, z, '#eafffb', 30, 3, 10, 1.6, 1, 9);
  blast(x, y, z, r, 13, 1); if (H.cave) caveBlast(x, z); for (const f of [...foes]) { const dx = f.x - x, dz = f.z - z, d = Math.max(0, Math.hypot(dx, dz) - f.d.r); if (d > r || Math.abs(f.y + (f.fy || 0) - y) > 5) continue; const k = 1 - d / r * .7, a = Math.atan2(dx, dz); hurtFoe(f, (55 + power()) * k * (f.d.champ ? toughMul(f) : 1), Math.sin(a) * 9 * k, Math.cos(a) * 9 * k, '#ffb05a'); if (!f.dead) { applyFx(f, 'burn', 40); if (!f.d.champ && !f.d.sea && !f.leap) f.toss = { vy: 8 * k + 2, vx: Math.sin(a) * 8 * k, vz: Math.cos(a) * 8 * k, spin: 0 }; } }
  if (near < r && Math.abs(H.y - y) < 5 && H.inv <= 0 && !H.ride) { const k = 1 - near / r * .7; hurtMe(46 * k, x, z); if (!H.boat && !H.swim && S.hp > 0) { H.vy = 8 * k; H.ground = false; H.kx = (H.x - x) / (near || 1) * 16 * k; H.kz = (H.z - z) / (near || 1) * 16 * k; H.sit = null; } }
}
// ---------- monsters thrown in the air, and what is left when they fall ----------
function tossed(f, dt) { const t = f.toss; if (!t) return false; t.vy -= GRAV * dt; const nx = f.x + t.vx * dt, nz = f.z + t.vz * dt; if (footing(f, nx, nz) > .35) { f.x = nx; f.z = nz; } if (f.deck) keepOnDeck(f); else pushOut(f, f.d.r * .8); f.y += t.vy * dt; t.spin += dt * 7; const g = f.M.g, h = footing(f, f.x, f.z); f.atk = -1; f.al.visible = false; if (f.y <= h && t.vy < 0) { f.y = h; g.rotation.x = 0; f.toss = null; f.cd = 1.2; puff(f.x, h + .2, f.z, '#d8caa0', 10, 3, 2, 1, .6); if (t.vy < -7) hurtFoe(f, 10); } else g.rotation.x = -Math.sin(Math.min(PI, t.spin * .5)) * 1.2; g.position.set(f.x, f.y, f.z); return true; }
const _box = new T.Box3(), _sz = new T.Vector3(), _ct = new T.Vector3();
function corpse(f, kx, kz) {
  const g = f.M.g, y = f.y + (f.fy || 0); f.al.visible = false; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.updateMatrixWorld(true); _box.setFromObject(g); _box.getSize(_sz); _box.getCenter(_ct); const o = new T.Group(); g.position.copy(_ct).negate(); o.add(g); o.rotation.y = f.yaw; o.position.set(f.x + Math.sin(f.yaw) * _ct.z, y + Math.max(_ct.y, _sz.y / 2) + .05, f.z + Math.cos(f.yaw) * _ct.z);
  const big = f.d.champ ? 1 : 0, k = Math.hypot(kx, kz) || 1, dx = kx ? kx / k : -Math.sin(f.yaw), dz = kz ? kz / k : -Math.cos(f.yaw), b = addBody({ g: o, id: ++bodyId, m: big ? 500 : 60, pts: corners(_sz.x * .36, _sz.y * .46, _sz.z * .42), life: big ? 5 : 2.8, bit: 1, float: 1.25, bounce: .1, grip: .7, deck: inHold(f.z) }); const p = Math.min(k, 9);
  b.v.set(dx * (big ? 1.5 : 2 + p * .55), big ? 1 : 3.4, dz * (big ? 1.5 : 2 + p * .55)); b.w.set(dz * (big ? 1.3 : 4), Math.random() * 2 - 1, -dx * (big ? 1.3 : 4)); return b;
}
// ---------- your sword, arrows and spells ----------
function hitBodies() { const J = S.weapon === 'hammer' ? 1500 : 150; for (const b of [...bodies]) { if (b.bit && !b.own) continue; const dx = b.p.x - H.x, dz = b.p.z - H.z, d = Math.hypot(dx, dz) || .1; if (d > 2.4 + b.mid || Math.abs(angDiff(Math.atan2(dx, dz), H.yaw)) > 1.15 || Math.abs(b.p.y - H.y - .7) > 2) continue; const v = Math.min(7, J / b.m); shove(b, dx / d * v, v * .35, dz / d * v); SFX.hit(); puff(b.p.x, b.p.y, b.p.z, '#d8caa0', 5, 2, 2, .6, .4); if (b.kind === 'powder') light(b, 1.6); else if (b.kind) { b.hp -= power(); if (b.hp <= 0) smash(b); } } }
function shotBody(s) { if (s.star) return false; for (const b of bodies) if (!b.bit && Math.hypot(b.p.x - s.x, b.p.y - s.y, b.p.z - s.z) < b.mid + .3) { const v = Math.hypot(s.vx, s.vz) || 1, k = Math.min(5, (s.ball ? 900 : 90) / b.m); shove(b, s.vx / v * k, k * .3, s.vz / v * k); if (b.kind === 'powder') light(b, s.fire || s.blast ? .05 : 1.2); else if (b.kind && !s.blast) { b.hp -= s.dmg; if (b.hp <= 0) smash(b); } return true; } return false; }
function fellLog(f) { // a felled tree leaves a log, and on a hill it rolls
  const r = .26 * f.n.s, L = f.len * .27, m = mesh([[cyl(r, r * 1.12, L * 2, 8), BARK[f.n.type]], [cyl(r * .85, r * .85, L * 2 + .03, 8), '#e0bb85']]), g = new T.Group(), k = f.len * .42, x = f.n.x + Math.sin(f.a) * k, z = f.n.z + Math.cos(f.a) * k; g.add(m); g.rotation.set(PI / 2 + Math.atan2(groundAt(f.n.x, f.n.z) - groundAt(x + Math.sin(f.a) * k, z + Math.cos(f.a) * k), k * 2), f.a, 0, 'YXZ'); g.position.set(x, Math.max(groundAt(x, z), groundAt(f.n.x, f.n.z) * .5 + groundAt(x + Math.sin(f.a) * k, z + Math.cos(f.a) * k) * .5, -.2) + r + .12, z); const b = addBody({ g, id: ++bodyId, m: 160, pts: drum(r * 1.05, L), life: 16, own: 1, hurts: 1, float: 1.7, mid: Math.max(.4, r * 1.5) }); b.w.set(Math.cos(f.a) * .2, 0, Math.sin(f.a) * .2); return b;
}

// ---------- every moment ----------
let propT = 0;
function stepPhysics(dt) {
  if (dt > 0) { H.vxr = (H.x - (H.px ?? H.x)) / dt; H.vzr = (H.z - (H.pz ?? H.z)) / dt; } H.px = H.x; H.pz = H.z; propT -= dt;
  if (propT <= 0) { propT = .4; for (const p of PROPS) { const d = dist2(p.x, p.z, H.x, H.z); if (p.wait > 0) p.wait -= .4; else if (!p.b && d < 85 && (d > 40 || clock < 2 || !p.seen)) { let ok = true; eachSolid(p.x, p.z, c => { if (dist2(c.x, c.z, p.x, p.z) < c.r + .5) ok = false; }); if (!ok) continue; p.seen = 1; p.b = makeProp(p.kind, p.x, p.z, groundAt(p.x, p.z), p.ry); p.b.prop = p; p.b.asleep = p.kind === 'boulder'; } }
    for (const b of [...bodies]) { if (dist2(b.p.x, b.p.z, H.x, H.z) > 115 || b.p.y < -14 || b.deck && b.deck.state !== 'held' && b.deck.state !== 'sink') dropBody(b); else if (b.kind === 'powder' && dist2(b.p.x, b.p.z, H.x, H.z) < 9 && !S.flags.powder) { S.flags.powder = 1; toast('Red barrels explode! Hit one, then run'); } } }
  const n = Math.max(1, Math.ceil(dt / .017)), h = dt / n;
  for (const b of [...bodies]) {
    if (b.gone) continue; b.t += dt; b.hit -= dt; b.snd = (b.snd || 0) - dt; if (b.fuse !== undefined) { b.fuse -= dt; _r.set(0, .68, 0).applyQuaternion(b.q).add(b.p); if (Math.random() < .8) puff(_r.x, _r.y, _r.z, ['#ffd257', '#ff8a2a'], 1, 1.5, 2.5, .5, .35); if (b.fuse <= 0) { b.broke = 1; const { x, y, z } = b.p; dropBody(b); booms.push([x, y, z]); continue; } }
    if (b.life !== undefined && (b.life -= dt) < .4) { b.g.scale.setScalar(Math.max(.01, b.life / .4)); if (b.life <= 0) { if (!b.bit) puff(b.p.x, b.p.y, b.p.z, '#c79a62', 8, 2, 2, .9, .6); dropBody(b); continue; } }
    if (!b.asleep) { if (b.deck && b.p.y < DECK_Y - .5) b.deck = null; for (let i = 0; i < n && !b.gone && !b.asleep; i++) moveBody(b, h); if (b.gone) continue; touchAll(b, h); if (!b.bit) foeTouch(b); } if (!b.gone) heroTouch(b, dt);
  }
  for (const [x, y, z] of booms.splice(0)) explode(x, y, z); H.px = H.x; H.pz = H.z;
}
// Boats sit on springs: they lift on waves, lean into turns, and kick when the cannons fire.
function rideWaves(b, dt) {
  const t = WIND.value, s = Math.sin(b.ry), c = Math.cos(b.ry), y0 = waveY(b.x, b.z, t), pitch = (waveY(b.x - s * 2, b.z - c * 2, t) - waveY(b.x + s * 2, b.z + c * 2, t)) / 4, roll = (waveY(b.x + c * 1.5, b.z - s * 1.5, t) - waveY(b.x - c * 1.5, b.z + s * 1.5, t)) / 3, v = Math.abs(b.v), acc = dt ? clamp((b.v - (b.pv ?? b.v)) / dt, -14, 14) : 0; b.pv = b.v; if (b.by === undefined) { b.by = y0; b.vy = b.rx = b.wx = b.rz = b.wz = 0; }
  const n = Math.max(1, Math.ceil(dt / .02)), h = dt / n, tx = pitch * 2 + Math.sin(t * 1.1 + b.t) * .035 + Math.sin(t * 3.1 + b.t) * v * .0022 - v * .0035 - acc * .008, tz = roll * 2 + Math.sin(t * .9 + b.t) * .05 - (b.turn || 0) * (.05 + v * .0055), ty = y0 + Math.sin(t * 3.1 + b.t + .8) * v * .004;
  for (let i = 0; i < n; i++) { b.vy += ((ty - b.by) * 26 - b.vy * 3) * h; b.wx += ((tx - b.rx) * 16 - b.wx * 2.2) * h; b.wz += ((tz - b.rz) * 11 - b.wz * 1.7) * h; b.by += b.vy * h; b.rx = clamp(b.rx + b.wx * h, -.5, .5); b.rz = clamp(b.rz + b.wz * h, -.55, .55); }
}
