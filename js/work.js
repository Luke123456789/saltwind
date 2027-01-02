// Working with your hands: chopping, mining, building, farming and opening chests.
// A job is one action with an animation. do() runs at the moment the tool lands.
const hasTool = k => !!(S.own[k + '0'] || S.own[k + '1'] || S.own[k + '2']);
const needTools = () => !hasTool('axe') || !hasTool('pick');
const toolFor = n => NODES[n.type].gives === 'wood' ? 'axe' : 'pick';
const JOBS = { chop: [.66, .56], mine: [.72, .56], hammer: [1.05, .12], dig: [1.0, .62], pick: [.8, .45], open: [1.25, .34], spade: [2.3, .92], mend: [1.9, .86] }; // seconds, and when it lands (0 to 1)
function startJob(kind, x, z, run, tool = '') { if (H.job || H.boat || H.swim) return false; H.job = { kind, t: 0, run, tool }; H.atk = -1; if (dist2(x, z, H.x, H.z) > .3) H.yaw = Math.atan2(x - H.x, z - H.z); return true; }
function stepJob(dt) {
  const j = H.job; if (!j) return; const [len, land] = JOBS[j.kind]; j.t += dt / len;
  if (j.kind === 'hammer' || j.kind === 'mend') { const q = j.kind === 'mend' ? 5 : 3, n = Math.floor(j.t * q + .45); if (n > (j.n || 0) && n <= q) { j.n = n; SFX.build(); const [fx, fz] = [Math.sin(H.yaw), Math.cos(H.yaw)]; puff(H.x + fx, H.y + .8, H.z + fz, ['#ffe9a8', '#c79a62'], 5, 2.5, 2.5, .6, .4); } }
  if (j.kind === 'dig' && !j.n && j.t > .24) { j.n = 1; SFX.chop(); puff(H.x + Math.sin(H.yaw), H.y + .2, H.z + Math.cos(H.yaw), '#8a6a4a', 6, 2, 2.4, .7, .5); }
  if (j.kind === 'spade') { const n = Math.floor(j.t * 4.5); if (n > (j.n || 0)) { j.n = n; SFX.chop(); puff(H.x + Math.sin(H.yaw), H.y + .2, H.z + Math.cos(H.yaw), ['#8a6a4a', '#6b4f36'], 9, 2.4, 4, .9, .7); } }
  if (!j.done && j.t >= land) { j.done = 1; j.run && j.run(); } if (j.t >= 1 && H.job === j) H.job = null;
}
// Chopping and mining. Plants are still picked straight away.
function gather(n) {
  if (H.gather > 0 || H.job) return; const d = NODES[n.type];
  if (d.hp === 1) { H.yaw = Math.atan2(n.x - H.x, n.z - H.z); H.gather = .25; return hitNode(n); }
  const k = toolFor(n); if (!hasTool(k)) { if (clock > (H.nag || 0)) { H.nag = clock + 2.5; toast(k === 'axe' ? 'You need an axe. Tobin at the dock has one' : 'You need a pickaxe. Tobin at the dock has one'); SFX.no(); } return; }
  startJob(k === 'axe' ? 'chop' : 'mine', n.x, n.z, () => { if (!n.gone) hitNode(n); }, k); SFX.swing();
}

// The hero's body during a job. k goes from 0 to 1.
const ease = (a, b, k, from, to) => lerp(from, to, smooth(a, b, k));
function poseJob(P, { kind, t: k }) {
  const both = (x, r = .3, l = -.5) => { P.armR.rotation.set(x, 0, r); P.armL.rotation.set(x, 0, l); }, stand = (f, b) => { P.legL.rotation.x = -f; P.legR.rotation.x = b; };
  const wind = smooth(0, .4, k), hit = smooth(.42, .57, k), back = smooth(.72, 1, k), u = P.upper;
  if (kind === 'chop') { both(lerp(lerp(-1, -2, wind), -1.12, hit) + back * .3); u.rotation.set(.05 + .16 * hit * (1 - back), lerp(-.95 * wind, .4, hit) * (1 - back), 0); stand(.4, .4); }
  if (kind === 'mine') { both(lerp(lerp(-1, -2.95, wind), -.72, hit)); u.rotation.set((lerp(-.22 * wind, .5, hit)) * (1 - back), 0, 0); stand(.45, .35); u.position.y = -.05 * hit * (1 - back); }
  if (kind === 'hammer' || kind === 'mend') { const s = Math.abs(Math.cos(k * (kind === 'mend' ? 5 : 3) * PI)); P.armR.rotation.set(-.75 - 1.35 * s, 0, .15); P.armL.rotation.set(-1, 0, -.25); u.rotation.set(.38 * Math.min(1, 6 * k, 6 * (1 - k)), 0, 0); stand(.35, .3); }
  if (kind === 'dig' || kind === 'spade') { const s = Math.abs(Math.sin(k * (kind === 'dig' ? 2.5 : 4.5) * PI)) * (1 - back); both(-.75 - 1.1 * s); u.rotation.set((.52 - .3 * s) * (1 - back), 0, 0); stand(.35, .35); }
  if (kind === 'pick') { const d = ease(0, .42, k, 0, 1) * (1 - smooth(.5, .72, k)), up = smooth(.5, .75, k) * (1 - smooth(.88, 1, k)); u.rotation.set(1.05 * d, 0, 0); u.position.y = -.12 * d; P.armR.rotation.set(-1.3 * d - 2.5 * up, 0, -.1); P.armL.rotation.set(-1.1 * d - .3 * up, 0, .1); stand(.3 * d, .35 * d); P.head.rotation.x = -.2 * up; }
  if (kind === 'open') { const d = ease(0, .3, k, 0, 1) * (1 - smooth(.42, .6, k)), up = smooth(.45, .66, k) * (1 - smooth(.86, 1, k)); u.rotation.set(.8 * d - .1 * up, 0, 0); P.armR.rotation.set(-1.15 * d - 2.7 * up, 0, -.12 - .25 * up); P.armL.rotation.set(-1.15 * d - 2.7 * up, 0, .12 + .25 * up); u.position.y = -.08 * d + Math.sin(up * PI) * .05; stand(.35 * d, .35 * d); P.head.rotation.x = -.25 * up; }
}

// Tools. Level 0 is the old stone set from Tobin.
// The axe and pickaxe look like what they are made from: stone, copper, bogsilver, frost and gems. Each one is [solid parts, glowing parts].
// t is the top of the handle. An axe cuts towards +x. A pickaxe points both ways along x.
const both = f => [1, -1].flatMap(f), TOOLLOOK = {
  axe: [
    t => [[[cyl(.036, .046, 1.2, 5), '#7a5a3c', 0, t - .6, 0], [ico, '#8f8a80', .17, t - .15, 0, .3, .2, 0, .2, .2, .085], [ico, '#a5a096', .27, t - .15, 0, 0, .5, .3, .13, .21, .055], [ico, '#7d786f', -.07, t - .14, 0, 1, 0, 0, .1, .1, .08], ...[-.09, 0, .09].map((y, i) => [box, '#d8c49a', .01, t - .14 + y, 0, 0, 0, i % 2 ? .5 : -.5, .17, .035, .15])]],
    t => [[[cyl(.036, .042, 1.2, 6), '#8a5f3c', 0, t - .6, 0], ...[0, 1, 2].map(i => [cyl(.05, .05, .05, 6), '#5b3d28', 0, t - 1.08 + i * .09, 0]), [box, '#a85a30', 0, t - .14, 0, 0, 0, 0, .13, .22, .13], [box, '#d9824a', .14, t - .14, 0, 0, 0, 0, .2, .17, .07], [cyl(.24, .24, .06, 3), '#e08a52', .25, t - .14, 0, PI / 2, PI / 6, 0], [box, '#ffc49a', .375, t - .14, 0, 0, 0, 0, .03, .4, .03], [box, '#d9824a', -.12, t - .14, 0, 0, 0, 0, .13, .13, .1], [ico, '#ffc49a', 0, t - .09, .07, 0, 0, 0, .025], [ico, '#ffc49a', 0, t - .19, .07, 0, 0, 0, .025]]],
    t => [[[cyl(.034, .042, 1.2, 6), '#4a4238', 0, t - .6, 0], ...[0, 1, 2, 3].map(i => [cyl(.046, .046, .03, 6), '#8fb5a6', 0, t - 1.1 + i * .08, 0]), [box, '#6f9486', 0, t - .14, 0, 0, 0, 0, .12, .26, .12], [box, '#a9cfc0', .13, t - .14, 0, 0, 0, 0, .18, .14, .06], ...[-3, -2, -1, 0, 1, 2, 3].map(i => [box, i % 2 ? '#cfe6dc' : '#b9d8cc', .31 - i * i * .021, t - .14 + i * .085, 0, 0, 0, i * .36, .2 - Math.abs(i) * .035, .135, .045]), [cone(.05, .3, 4), '#a9cfc0', -.19, t - .14, 0, 0, 0, PI / 2], [cone(.045, .2, 4), '#cfe6dc', 0, t + .1, 0]], [[octa, '#7be8b0', 0, t - .14, .075, 0, 0, 0, .04, .07, .02], [octa, '#7be8b0', 0, t - .14, -.075, 0, 0, 0, .04, .07, .02], [box, '#a8ffd6', .19, t - .14, 0, 0, 0, 0, .13, .025, .07]]],
  ],
  pick: [
    t => [[[cyl(.036, .046, 1.2, 5), '#7a5a3c', 0, t - .6, 0], ...both(s => [[ico, '#8f8a80', .16 * s, t - .12, 0, 0, s, 0, .17, .085, .08], [cone(.065, .3, 4), '#a5a096', .36 * s, t - .17, 0, 0, 0, -1.9 * s]]), ...[-.05, .05].map((x, i) => [box, '#d8c49a', x, t - .12, 0, 0, 0, i ? .5 : -.5, .035, .22, .19])]],
    t => [[[cyl(.036, .042, 1.2, 6), '#8a5f3c', 0, t - .6, 0], ...[0, 1, 2].map(i => [cyl(.05, .05, .05, 6), '#5b3d28', 0, t - 1.08 + i * .09, 0]), [box, '#a85a30', 0, t - .1, 0, 0, 0, 0, .17, .17, .14], ...both(s => [[box, '#d9824a', .17 * s, t - .1, 0, 0, 0, -.14 * s, .24, .1, .1], [cone(.066, .36, 4), '#e08a52', .42 * s, t - .17, 0, 0, 0, -1.85 * s], [ico, '#ffc49a', .05 * s, t - .1, .075, 0, 0, 0, .025]])]],
    t => [[[cyl(.034, .042, 1.2, 6), '#6a7f95', 0, t - .6, 0], ...[0, 1, 2, 3].map(i => [cyl(.046, .046, .03, 6), '#dff4ff', 0, t - 1.1 + i * .08, 0]), [box, '#5f93bd', 0, t - .1, 0, 0, 0, 0, .18, .19, .15], ...both(s => [[box, '#8fc4ea', .17 * s, t - .1, 0, 0, 0, -.16 * s, .22, .11, .1], [octa, '#bdeaff', .1 * s, t + .03, 0, 0, 0, -.45 * s, .045, .15, .045]])], [...both(s => [[octa, '#9fdcff', .41 * s, t - .16, 0, 0, 0, -1.85 * s, .07, .27, .07], [octa, '#e6fbff', .3 * s, t - .05, .01, 0, 0, -1.1 * s, .035, .11, .035]]), [octa, '#e6fbff', 0, t - .1, .09, 0, 0, 0, .05, .08, .03]]],
    t => [[[cyl(.034, .044, 1.2, 6), '#2f2a3a', 0, t - .6, 0], ...[0, 1, 2, 3].map(i => [cyl(.047, .047, .03, 8), '#ffd257', 0, t - 1.1 + i * .08, 0]), [box, '#ffd257', 0, t - .1, 0, 0, 0, 0, .2, .21, .16], [cyl(.06, .09, .07, 6), '#e8a92e', 0, t + .03, 0], ...both(s => [[box, '#e8a92e', .19 * s, t - .1, 0, 0, 0, -.16 * s, .2, .13, .12]])], [[octa, '#ff4a62', .42, t - .17, 0, 0, 0, -1.85, .085, .29, .085], [octa, '#3fd67a', -.42, t - .17, 0, 0, 0, 1.85, .085, .29, .085], [octa, '#5affc0', 0, t - .1, .09, 0, 0, 0, .06, .08, .03], [octa, '#5affc0', 0, t - .1, -.09, 0, 0, 0, .06, .08, .03], [octa, '#ffffff', 0, t + .13, 0, 0, 0, 0, .05, .09, .05]]],
  ],
}, toolLook = k => k === 'pick' && S.own.pick3 ? 3 : toolLvl(k);
const METAL = { hoe: ['#a5a096'], hammer: ['#8b9099'], spade: ['#8b9099'] };
function toolModel(kind, lvl) {
  const hold = m => { m.position.set(0, -.6, .04); m.rotation.set(kind === 'hammer' ? 1.75 : 2.25, kind === 'axe' ? 0 : -PI / 2, 0); return m; }; if (TOOLLOOK[kind]) { const [solid, glow] = (TOOLLOOK[kind][lvl] || TOOLLOOK[kind][0])(1.02), m = mesh(solid); if (glow) m.add(mesh(glow, glowMat)); return hold(m); }
  const c = METAL[kind][lvl] || METAL[kind][0], L = kind === 'hammer' ? .62 : 1.2, y0 = kind === 'hammer' ? -.1 : -.18, top = y0 + L, wood = [cyl(.036, .044, L, 6), '#7a5a3c', 0, y0 + L / 2, 0];
  const m = mesh({
    hoe: [wood, [box, c, .15, top - .06, 0, 0, 0, -.35, .32, .05, .2]],
    spade: [wood, [box, c, 0, top + .1, 0, 0, 0, 0, .28, .34, .05], [cone(.14, .16, 4), c, 0, top + .34, 0, 0, PI / 4, 0, 1.35, 1, .3]],
    hammer: [wood, [box, c, 0, top - .02, 0, 0, 0, 0, .34, .16, .16]],
  }[kind]);
  return hold(m);
}
const cropInHand = { wheat: '#f0cf6a', carrot: '#f08a35', pumpkin: '#ee8a2f', herb: '#5fc06a' };
function showTool() {
  const j = H.job, kind = j && ({ chop: 'axe', mine: 'pick', hammer: 'hammer', dig: 'hoe', spade: 'spade', mend: 'hammer' }[j.kind] || ''), key = !j ? '' : kind ? kind + toolLook(kind) : j.crop && j.done ? 'c' + j.crop : 'bare';
  if (key !== toolKey) { if (heroTool) hero.armR.remove(heroTool); heroTool = !j || key === 'bare' ? null : kind ? toolModel(kind, toolLook(kind)) : mesh([[ico, cropInHand[j.crop] || '#ffffff', 0, -.7, .05, 0, 0, 0, .17], [cone(.07, .22, 4), '#58b04c', 0, -.88, .05, PI]]); if (heroTool) hero.armR.add(heroTool); toolKey = key; }
  if (heroBlade) heroBlade.visible = !j; if (heroShield) heroShield.visible = !j;
}

// ---------- trees that fall ----------
const falling = [], stumps = [], cracked = new Map(), rising = [];
const BARK = { oak: '#7a5638', birch: '#e8e3d6', pine: '#5f4636', bogtree: '#4a4238', palm: '#a57c4b', charred: '#29242a' }, LEAF = { oak: ['#4f9440', '#7bbd55'], birch: ['#b8cf55', '#d3dc6a'], pine: ['#2f6b5c', '#438a70'], bogtree: ['#5d7f45', '#6b8c4c'], palm: ['#6da648', '#58923f'], charred: ['#352d33', '#5a5058'] }, TALL = { oak: 5, birch: 5.4, pine: 6.4, bogtree: 4.8, palm: 4.4, charred: 4 };
function fell(n, by = H) { // by: who cut it down. It falls away from them
  const a = Math.atan2(n.x - by.x, n.z - by.z), len = TALL[n.type] * n.s, g = new T.Group(), m = new T.Mesh(NODES[n.type].geo, n.im.material); m.castShadow = true; m.scale.setScalar(n.s); m.rotation.y = n.ry - a; m.position.y = -.3 * n.s; g.add(m); g.rotation.order = 'YXZ'; g.position.set(n.x, n.y + .3 * n.s, n.z); g.rotation.y = a; scene.add(g);
  const tx = n.x + Math.sin(a) * len * .8, tz = n.z + Math.cos(a) * len * .8, rest = clamp(PI / 2 - Math.atan2(Math.max(groundAt(tx, tz), -.3) - n.y, len * .8) - .13, .9, 2);
  falling.push({ g, a, len, rest, n, ang: .03, v: .25, t: 0 }); const r = NODES[n.type].r * n.s, w = n.type === 'birch' ? .24 : .4, s = mesh([[cyl(w * .92, w * 1.08, .5, 7), BARK[n.type], 0, .16, 0], [cyl(w * .8, w * .8, .04, 7), '#e0bb85', 0, .42, 0]]); s.scale.setScalar(n.s); s.position.set(n.x, n.y, n.z); scene.add(s); stumps.push({ s, n });
  tone(120, .5, 'sawtooth', .07, 60); hiss(.45, 700, .16, 250, .2);
}
// ---------- rocks that crack and break ----------
const CORE = { rock: [.5, 1.1, .85, 1, '#3d3a36'], ore: [.6, 1.05, 1.1, 1, '#24272e'], crystal: [.3, .5, .6, .5, '#2c5f80'], ember: [.3, .5, .6, .5, '#5a1c0c'] }, pieces = {};
function solidify(o, cy) { // close the back of a wedge, so a broken piece is a lump and not a shell
  const n = o.p.length / 3, m = [0, 0, 0]; for (let i = 0; i < o.p.length; i++) m[i % 3] += o.p[i] / n; const top = [m[0] * .3, cy + (m[1] - cy) * .3, m[2] * .3];
  for (let i = 0, end = o.p.length; i < end; i += 9) for (const [a, b] of [[0, 3], [3, 6], [6, 0]]) { o.p.push(...o.p.slice(i + b, i + b + 3), ...o.p.slice(i + a, i + a + 3), ...top); for (let q = 0; q < 3; q++) o.c.push(o.c[i] * .6, o.c[i + 1] * .6, o.c[i + 2] * .6); }
}
function piecesOf(type) { // cut the rock's faces into wedges
  if (pieces[type]) return pieces[type]; const g = NODES[type].geo, p = g.attributes.position.array, c = g.attributes.color.array, N = 7, out = Array.from({ length: N }, () => ({ p: [], c: [] })), cy = (CORE[type] || CORE.ore)[0];
  for (let i = 0; i < p.length; i += 9) { const x = (p[i] + p[i + 3] + p[i + 6]) / 3, y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3, k = y > cy + .45 && Math.hypot(x, z) < .5 ? 6 : Math.floor((Math.atan2(z, x) + PI) / (2 * PI) * 5.999); for (let q = 0; q < 9; q++) { out[k].p.push(p[i + q]); out[k].c.push(c[i + q]); } }
  const base = NODES[type].mat || litMat, mat = base.clone(); mat.side = T.DoubleSide;
  return pieces[type] = { mat, list: out.filter(o => o.p.length).map(o => { solidify(o, cy); let x = 0, y = 0, z = 0; const n = o.p.length / 3; for (let i = 0; i < o.p.length; i += 3) { x += o.p[i] / n; y += o.p[i + 1] / n; z += o.p[i + 2] / n; } const q = o.p.map((v, i) => v - [x, y, z][i % 3]), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(q, 3)); geo.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); geo.computeVertexNormals(); return { geo, x, y, z }; }) };
}
function crack(n) { // the more it has been hit, the wider the dark gaps
  let g = cracked.get(n); const P = piecesOf(n.type), [cy, sx, sy, sz, col] = CORE[n.type] || CORE.ore;
  if (!g) { g = new T.Group(); for (const q of P.list) { const m = new T.Mesh(q.geo, P.mat); m.castShadow = m.receiveShadow = true; g.add(m); } g.add(mesh([[ico1, col, 0, cy, 0, 0, 0, 0, sx * .76, sy * .76, sz * .76]])); g.position.set(n.x, n.y, n.z); g.rotation.y = n.ry; g.scale.setScalar(n.s); scene.add(g); cracked.set(n, g); }
  const w = .05 + .13 * (1 - n.hp / NODES[n.type].hp); P.list.forEach((q, i) => { const d = Math.hypot(q.x, q.y - cy, q.z) || 1; g.children[i].position.set(q.x + q.x / d * w, q.y + Math.max(0, (q.y - cy) / d) * w, q.z + q.z / d * w); g.children[i].rotation.set(w * .5 * Math.sin(i * 5), 0, w * .5 * Math.cos(i * 3)); });
}
function shatter(n) {
  const old = cracked.get(n); if (old) { scene.remove(old); old.children[old.children.length - 1].geometry.dispose(); cracked.delete(n); } const P = piecesOf(n.type), c = Math.cos(n.ry), s = Math.sin(n.ry);
  for (const q of P.list) { const m = new T.Mesh(q.geo, P.mat), x = (q.x * c + q.z * s) * n.s, z = (q.z * c - q.x * s) * n.s, d = Math.hypot(x, z) || 1, v = 1.6 + Math.random() * 1.8; m.castShadow = true; m.position.set(n.x + x, n.y + q.y * n.s, n.z + z); m.rotation.y = n.ry; m.scale.setScalar(n.s * .8); bit(m, x / d * v, 2.6 + Math.random() * 2.4, z / d * v, corners(.26 * n.s, .2 * n.s, .26 * n.s), 3.2).m = 25; }
  puff(n.x, n.y + .7, n.z, ['#b8b4a8', '#8f8a80', '#d8d2c4'], 20, 4, 3, 1.5, .8, 5); hiss(.4, 500, .4, 140, .5); tone(95, .25, 'triangle', .25, 45); if (!calm) cam.shake = Math.max(cam.shake, .16);
}
function growIn(o) { o.g.scale.y = .08; rising.push({ g: o.g, t: 0 }); }

function stepWork(dt) {
  for (let i = falling.length - 1; i >= 0; i--) {
    const f = falling[i]; f.t += dt;
    if (!f.down) { f.v += Math.sin(f.ang) * 5.2 * dt + dt * .35; f.ang += f.v * dt; if (f.ang >= f.rest) { f.ang = f.rest; f.down = f.t; f.v = 0; SFX.boom(); if (!calm) cam.shake = Math.max(cam.shake, .3); for (let q = .25; q <= 1; q += .19) { const x = f.n.x + Math.sin(f.a) * f.len * q, z = f.n.z + Math.cos(f.a) * f.len * q; puff(x, Math.max(groundAt(x, z), 0) + .4, z, q > .5 ? LEAF[f.n.type] : '#d8caa0', 9, 3.5, 3, 1.3, .9, 5); } } }
    else { const k = f.t - f.down; f.g.rotation.x = f.ang - Math.sin(Math.min(1, k / .3) * PI) * .05; if (k > 1.2) { if (!f.log) f.log = fellLog(f); const s = 1 - (k - 1.2) / .45; if (s <= 0) { for (let q = .2; q < 1; q += .3) puff(f.n.x + Math.sin(f.a) * f.len * q, f.g.position.y + .3, f.n.z + Math.cos(f.a) * f.len * q, '#c79a62', 5, 2, 3, .9, .6); scene.remove(f.g); falling.splice(i, 1); } else f.g.children[0].scale.set(f.n.s * s, f.n.s, f.n.s * s); } continue; }
    f.g.rotation.x = f.ang;
  }
  for (let i = stumps.length - 1; i >= 0; i--) if (!stumps[i].n.gone) { scene.remove(stumps[i].s); stumps[i].s.geometry.dispose(); stumps.splice(i, 1); }
  for (let i = rising.length - 1; i >= 0; i--) { const r = rising[i]; r.t += dt / .85; const k = Math.min(1, r.t); r.g.scale.y = k >= 1 ? 1 : .08 + .92 * (Math.floor(k * 3) + smooth(.35, .9, k * 3 % 1)) / 3; if (k >= 1) rising.splice(i, 1); }
}
// Put everything back, for when a game is loaded.
function clearWork() { H.job = null; for (const f of falling) scene.remove(f.g); for (const s of stumps) scene.remove(s.s); clearBodies(); for (const r of rising) r.g.scale.y = 1; for (const [n, g] of cracked) { scene.remove(g); n.hp = NODES[n.type].hp; setInst(n.im, n.i, n.x, n.y, n.z, n.ry, n.s); } falling.length = stumps.length = rising.length = 0; cracked.clear(); }
