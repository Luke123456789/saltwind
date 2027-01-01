// Siege weapons you build and aim yourself, and the raiders who come for your base on some nights.
// S.hurt = { which building: how broken, 0 to 1 }. S.raid = { next: the day they come next, won: raids beaten }.
const SIEGE = { // v: speed of the shot, cd: seconds to load, turn: how fast it swings round, cam: [how far back, how high]
  scorpion: { dmg: 46, blast: 0, v: 62, grav: 3, near: 6, far: 75, cd: 1.1, turn: 5, cam: [6.5, 3.6], c: '#c9a070', s: .2, y: 1.7, sit: 2.1 },
  catapult: { dmg: 62, blast: 4.2, v: 26, grav: 13, near: 12, far: 80, cd: 2.6, turn: 3.4, cam: [9, 5.4], c: '#8a867d', s: .5, y: 3, sit: 2.9 },
  trebuchet: { dmg: 130, blast: 7.5, v: 27, grav: 11, near: 24, far: 125, cd: 5, turn: 2.4, cam: [13, 9], c: '#77736b', s: .85, y: 8, sit: 4.2 },
};
const WHEELS = (x, z, r) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([a, b]) => [[cyl(r, r, .18, 10), dark, a * x, r, b * z, 0, 0, PI / 2], [cyl(r * .3, r * .3, .24, 6), '#4b4f59', a * x, r, b * z, 0, 0, PI / 2]]);
const SGP = { // base: stands still. head: turns round. arm: moves when it fires, measured from its own hinge
  scorpion: { base: [[cyl(.16, .2, 1.2, 7), dark, 0, .75, 0], ...[0, 1, 2].map(i => [cyl(.08, .1, 1.5, 5), dark, Math.sin(i * 2.1) * .5, .45, Math.cos(i * 2.1) * .5, Math.cos(i * 2.1) * -.75, 0, Math.sin(i * 2.1) * .75])],
    head: [[box, wood, 0, 1.45, 0, 0, 0, 0, .3, .2, 2.3], [box, dark, 0, 1.45, .75, 0, 0, 0, .9, .34, .3], [box, '#4b4f59', 0, 1.64, .75, 0, 0, 0, .95, .06, .32], ...[1, -1].map(s => [cyl(.06, .1, 1.35, 5), '#8a5630', s * 1, 1.5, .55, PI / 2, 0, s * -1.25]), [cyl(.16, .16, .5, 8), '#4b4f59', 0, 1.4, -1, 0, 0, PI / 2]],
    hinge: [0, 1.62, .1], arm: [[cyl(.05, .05, 2, 5), '#d9c9a0', 0, 0, .1, PI / 2], [cone(.12, .35, 5), '#aeb6bf', 0, 0, 1.2, PI / 2], [box, '#d6503f', 0, .06, -.8, 0, 0, 0, .03, .18, .3]] },
  catapult: { base: [], head: [...WHEELS(1.15, 1.2, .5), ...[1, -1].flatMap(s => [[box, wood, s * .85, .75, 0, 0, 0, 0, .26, .3, 3.5], [box, dark, s * .85, 1.6, .55, -.3, 0, 0, .22, 1.9, .24]]), ...[-1.5, 1.5].map(z => [box, dark, 0, .75, z, 0, 0, 0, 1.9, .24, .26]), [box, '#8a5630', 0, 2.4, .8, 0, 0, 0, 2, .3, .32], [cyl(.2, .2, 1.8, 8), '#d9c9a0', 0, .95, -.2, 0, 0, PI / 2]],
    hinge: [0, .95, -.2], arm: [[box, wood, 0, 1.3, 0, 0, 0, 0, .2, 2.7, .22], [cyl(.5, .28, .3, 8), dark, 0, 2.7, .12, PI / 2], [ico, '#8a867d', 0, 2.75, .32, 0, 0, 0, .36]] },
  trebuchet: { base: [], head: [...WHEELS(1.9, 1.9, .55), ...[1, -1].flatMap(s => [[box, wood, s * 1.5, .9, 0, 0, 0, 0, .34, .36, 5.6], [box, dark, s * 1.3, 3.2, 1.05, -.42, 0, 0, .28, 5.2, .3], [box, dark, s * 1.3, 3.2, -1.05, .42, 0, 0, .28, 5.2, .3]]), ...[-2.5, 0, 2.5].map(z => [box, dark, 0, .9, z, 0, 0, 0, 3.2, .28, .32]), [cyl(.16, .16, 3.1, 8), '#4b4f59', 0, 5.5, 0, 0, 0, PI / 2]],
    hinge: [0, 5.5, 0], arm: [[box, '#a87a48', 0, 2, 0, 0, 0, 0, .3, 7, .32], [box, '#5d3b26', 0, -2, 0, 0, 0, 0, 1.6, 1.3, 1.3], [box, '#4b4f59', 0, -1.45, 0, 0, 0, 0, 1.7, .14, 1.4], [cyl(.04, .04, 1.5, 4), '#d9c9a0', 0, 5.2, .6, 1.1], [ico, '#77736b', 0, 4.9, 1.2, 0, 0, 0, .5]] },
};
const REST = { scorpion: 0, catapult: -1.25, trebuchet: -2.1 }, THROWN = { scorpion: 0, catapult: .25, trebuchet: .35 };
BCATS.splice(1, 0, 'Defence');
for (const [id, name, cost, note, cols] of [['scorpion', 'Scorpion', { wood: 12, kbar: 2, hide: 2 }, 'A giant crossbow. Fast and straight. Best for one monster at a time', [[0, 0, .7]]], ['catapult', 'Catapult', { wood: 22, stone: 10, ibar: 2 }, 'Throws big rocks that hit a whole group', [[0, -1, 1], [0, .8, 1]]], ['trebuchet', 'Trebuchet', { wood: 45, stone: 25, ibar: 5 }, 'Slow, but it throws a huge rock a very long way. Great against raider ships', [[0, -1.6, 1.5], [0, 0, 1.5], [0, 1.6, 1.5]]]]) {
  const P = SGP[id], b = { id, name, cat: 'Defence', cost, note, cols, siege: SIEGE[id], parts: [] }, arm = bake(P.arm), body = bake([...P.base, ...P.head]); arm.rotateX(REST[id]); arm.translate(...P.hinge);
  b.geo = new T.BufferGeometry(); for (const k of Object.keys(body.attributes)) { const p = body.attributes[k], q = arm.attributes[k], F = new Float32Array(p.array.length + q.array.length); F.set(p.array); F.set(q.array, p.array.length); b.geo.setAttribute(k, new T.BufferAttribute(F, p.itemSize)); } // the whole thing in one piece, for the see-through building
  P.g = [P.base.length ? bake(P.base) : null, bake(P.head), bake(P.arm)]; BUILDS.push(b); buildById[id] = b;
}
const raise9 = raise; raise = function (e) { const o = raise9(e); if (o.b.siege) { const P = SGP[o.b.id], part = g => { const m = new T.Mesh(g, litMat); m.castShadow = m.receiveShadow = true; return m; }; o.g.children[0].visible = false; if (P.g[0]) o.g.add(part(P.g[0])); o.head = grp(part(P.g[1])); o.arm = at(part(P.g[2]), ...P.hinge); o.arm.rotation.x = REST[o.b.id]; o.head.add(o.arm); o.g.add(o.head); o.load = 0; o.face = 0; } if (S.hurt && S.hurt[buildKey(e)]) o.bt = 0; return o; };
const raze9 = raze; raze = function (o) { if (H.siege === o) leaveSiege(); if (S.hurt) delete S.hurt[buildKey(o.e)]; raze9(o); };

// ---------- standing at one and aiming ----------
const ringM = new T.Mesh(new T.RingGeometry(.8, 1, 36).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#fff6da', transparent: true, opacity: .85, depthWrite: false, depthTest: false, toneMapped: false })), dotM = new T.Mesh(new T.CircleGeometry(.35, 16).rotateX(-PI / 2), ringM.material); ringM.visible = dotM.visible = false; ringM.renderOrder = dotM.renderOrder = 5; scene.add(ringM, dotM);
const SG = { d: 40, x: 0, y: 0, z: 0, hot: false }, brokenB = o => hurtOf(o) >= 1;
const mightS = () => toughen('goblin').hp / FOES.goblin.hp; // siege weapons keep up with the monsters
function takeSiege(o) {
  if (brokenB(o)) return toast('It is broken. Repair it first'); stopBuild(); H.job = null; H.atk = -1; H.roll = 0; H.siege = o; const c = o.b.siege, f = foes.filter(f => !f.dead && f.raid).sort((a, b) => dist2(a.x, a.z, o.e[1], o.e[2]) - dist2(b.x, b.z, o.e[1], o.e[2]))[0] || (RS.on ? RS : null);
  const d = f ? dist2(f.x, f.z, o.e[1], o.e[2]) : lerp(c.near, c.far, .4); cam.yaw = (f ? Math.atan2(f.x - o.e[1], f.z - o.e[2]) : o.e[4] + o.face) + PI; cam.pitch = pitchOf(c, clamp(d, c.near, c.far)); SFX.build(); hint('Look around to aim, click to fire, E to let go');
}
const pitchOf = (c, d) => lerp(.75, -.15, Math.sqrt((d - c.near) / (c.far - c.near))), farOf = (c, p) => lerp(c.near, c.far, clamp((.75 - p) / .9, 0, 1) ** 2); // look down for close, up for far
function leaveSiege() { const o = H.siege; H.siege = null; ringM.visible = dotM.visible = false; if (!o) return; H.vy = 0; H.y = surfaceAt(H.x, H.z, H.y + 1); keys.Mouse0 = 0; }
function stepSiege(dt) {
  const o = H.siege, c = o.b.siege, [x, z] = [o.e[1], o.e[2]], k = keys, play = mode === 'play' && !panel; if (mode !== 'play' || S.hp <= 0 || building || H.ride || H.boat || H.cave || H.hold || !built.includes(o) || brokenB(o)) return leaveSiege();
  if (play) { const mx = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (touch || PAD.on ? stick.dx : 0), mz = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - (touch || PAD.on ? stick.dy : 0); cam.yaw -= mx * dt * 1.1; cam.pitch -= mz * dt * .5; } cam.pitch = clamp(cam.pitch, -.15, .75);
  const want = Math.atan2(...fwd()) - o.e[4]; o.face += clamp(angDiff(want, o.face), -c.turn * dt, c.turn * dt); const a = o.e[4] + o.face, sx = Math.sin(a), sz = Math.cos(a); SG.d = lerp(SG.d, farOf(c, cam.pitch), Math.min(1, dt * 14)); SG.x = x + sx * SG.d; SG.z = z + sz * SG.d; SG.y = Math.max(groundAt(SG.x, SG.z), 0);
  Object.assign(H, { x: x - sx * c.sit, z: z - sz * c.sit, yaw: a, vy: 0, kx: 0, kz: 0, sp: 0, swim: 0, ground: true, gliding: 0, atk: -1, chg: 0, roll: 0 }); H.y = surfaceAt(H.x, H.z, o.e[3] + 1.2); H.cast = -1; for (let i = 0; i < 10; i++) H.cds[i] -= dt; H.inv -= dt; H.hurt = Math.max(0, H.hurt - dt * 2); H.calm = (H.calm || 0) + dt; H.st = Math.min(100, H.st + dt * 24); S.mp = Math.min(maxMp(), S.mp + dt * 2.6); if (H.calm > 6) S.hp = Math.min(maxHp(), S.hp + dt * 1.4);
  const r = c.blast || 1.3; ringM.visible = dotM.visible = true; ringM.position.set(SG.x, SG.y + .25, SG.z); dotM.position.copy(ringM.position); ringM.scale.setScalar(r); SG.hot = foes.some(f => !f.dead && dist2(f.x, f.z, SG.x, SG.z) < r + f.d.r) || RS.on && inShip(RS, SG.x, SG.z, r * .4) || SHIPS.some(s => ['sail', 'hunt'].includes(s.state) && inShip(s, SG.x, SG.z, r * .4)); ringM.material.color.set(o.load > 0 ? '#8fa3a8' : SG.hot ? '#ff5a4a' : '#fff6da');
  if (play && k.Mouse0) fireSiege();
}
function fireSiege() {
  const o = H.siege; if (!o || o.load > 0) return; const c = o.b.siege; o.load = c.cd; o.swing = 0; H.calm = 0; const a = o.e[4] + o.face, x = o.e[1] + Math.sin(a) * 1.2, z = o.e[2] + Math.cos(a) * 1.2, y = o.e[3] + c.y, d = Math.max(3, dist2(x, z, SG.x, SG.z)), t = d / c.v;
  shoot({ x, y, z, vx: (SG.x - x) / t, vz: (SG.z - z) / t, vy: (SG.y + (c.blast ? .1 : .9) - y) / t + c.grav * t / 2, grav: c.grav, c: c.c, s: c.s, r: c.s, life: t + 2, dmg: c.dmg * mightS(), blast: c.blast, ball: c.blast ? 1 : 0, brk: 1, siege: 1 });
  c.blast ? (SFX.chop(), hiss(.3, 500, .3, 200)) : (hiss(.14, 1500, .3, 500), tone(190, .12, 'triangle', .18, 90)); puff(x, y, z, ['#d8caa0', '#b8a888'], 8, 2, 2, 1, .6); buzz(25); if (!calm) cam.shake = Math.max(cam.shake, c.blast > 5 ? .22 : .1);
}
const stepHero9 = stepHero; stepHero = function (dt) { return H.siege ? stepSiege(dt) : stepHero9(dt); };
const attack9 = attack; attack = function () { return H.siege ? fireSiege() : attack9(); }; const dodge9 = dodge; dodge = function () { if (!H.siege) dodge9(); }; const cast9 = cast; cast = function (i) { if (H.siege && i !== 2) return toast('Let go first to cast that'); return cast9(i); };
const findNear9 = findNear; findNear = function () { if (!H.siege) return findNear9(); reach = []; return { k: 'sgoff', o: H.siege, text: 'Let go' }; };
const scopeCam9 = scopeCam; scopeCam = function () { const o = H.siege; if (!o) return scopeCam9(); const [b, h] = o.b.siege.cam, [fx, fz] = fwd(), x = o.e[1] - fx * b, z = o.e[2] - fz * b; camera.position.set(x, Math.max(o.e[3] + h, groundAt(x, z) + 1.5), z); camera.lookAt(SG.x, SG.y, SG.z); HIDE.value = 0; };
// The arms swing and are wound back, also on the ones you have left.
function stepArms(dt) { for (const o of built) if (o.arm) { const id = o.b.id, c = o.b.siege; o.load = Math.max(0, o.load - dt); o.head.rotation.y = o.face; const k = 1 - o.load / c.cd, T1 = .12; if (id === 'scorpion') { o.arm.visible = o.load < c.cd * .35; o.arm.position.z = .1 - (o.load > 0 ? 0 : .25); } else o.arm.rotation.x = o.load <= 0 ? REST[id] : k < T1 ? lerp(REST[id], THROWN[id], k / T1) : lerp(THROWN[id], REST[id], smooth(.25, 1, k)); } }

// ---------- broken buildings ----------
const hurtOf = o => S.hurt && S.hurt[buildKey(o.e)] || 0, toughB = o => 130 + Object.values(o.b.cost).reduce((a, b) => a + b, 0) * 5;
const canHurt = o => !o.b.animal && !o.b.fix && (o.b.siege || o.b.hall || ['wall', 'door', 'swall', 'window', 'fence', 'cottage', 'forge', 'garden', 'banner', 'torch'].includes(o.b.id));
const bulk = o => o.b.hall ? o.b.size * .62 : o.b.id === 'cottage' ? 3.1 : o.b.snap ? .8 : 1.3;
function hurtBuild(o, n) { const k = buildKey(o.e), was = S.hurt[k] || 0; if (was >= 1) return; const v = Math.min(1, was + n / toughB(o)); S.hurt[k] = +v.toFixed(3); puff(o.e[1], o.e[3] + 1.4, o.e[2], ['#c9a070', '#8a6242'], 10, 4, 3, 1, .7); if (v >= 1) { SFX.boom(); toast(`Your ${o.b.name.toLowerCase()} is broken! You can repair it later`); puff(o.e[1], o.e[3] + 1.5, o.e[2], ['#5a5560', '#c9a070'], 26, 5, 4, 1.8, 1.2); if (H.siege === o) leaveSiege(); } }
function fixCost(L) { const c = {}; for (const o of L) for (const k in o.b.cost) { if (!['wood', 'stone'].includes(k)) continue; c[k] = (c[k] || 0) + o.b.cost[k] * hurtOf(o) * .3; } for (const k in c) c[k] = Math.ceil(c[k]); if (!Object.keys(c).length) c.wood = 1; return c; }
const hurtNear = () => built.filter(o => hurtOf(o) > 0 && dist2(o.e[1], o.e[2], H.x, H.z) < 14 + bulk(o));
function repairAll() { const L = hurtNear(), c = fixCost(L); if (!L.length) return; if (!have(c)) { SFX.no(); return toast('To repair this you need ' + gotText(c)); } startJob('hammer', L[0].e[1], L[0].e[2], () => { if (!have(c)) return; pay(c); for (const o of L) { delete S.hurt[buildKey(o.e)]; puff(o.e[1], o.e[3] + 1, o.e[2], ['#fff3b0', '#7fe08a'], 10, 3, 3, .9, .7); } SFX.build(); SFX.good(); toast(L.length > 1 ? `${L.length} things are as good as new` : 'As good as new'); save(); }); }
function siegeNear(t) {
  for (const o of built) if (o.b.siege) { const d = dist2(o.e[1], o.e[2], H.x, H.z); if (d < 5 && !brokenB(o)) t(o, d, o.b.siege.sit + 1.2, 'siege', 'Use the ' + o.b.name.toLowerCase(), -.5); }
  if (RAID.on) return; let b = null, bd = 9; for (const o of built) if (hurtOf(o) > 0) { const d = dist2(o.e[1], o.e[2], H.x, H.z) - bulk(o); if (d < bd) { bd = d; b = o; } } if (b) t({ x: b.e[1], z: b.e[2] }, Math.max(.5, bd), 2.6, 'sgfix', `Repair (${gotText(fixCost(hurtNear()))})`, -.2);
}
function siegeUse(k, o) { if (k === 'siege') { takeSiege(o); return true; } if (k === 'sgoff') { leaveSiege(); return true; } if (k === 'sgfix') { repairAll(); return true; } if (k === 'sleep' && RAID.on) { toast('You cannot sleep now. Raiders are coming!'); return true; } return false; }

// ---------- raids ----------
const RAID = { on: 0, t: 0, x: 0, z: 0, a: 0, foes: [], left: 0, sea: 0 }; // on: 1 a warning, 2 they are here
const RS = Object.assign(boatShip(), { on: false });
function boatShip() { const B = boatModel('ship'), tx = skullSail('#2a1a1a', '#ffb04a'); B.g.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); if (m.material.map) { m.material.map = m.material.emissiveMap = tx; m.material.emissive.set('#777777'); } else m.material.color.set('#6a3f3a').multiplyScalar(1.5); }); B.g.scale.setScalar(BIG); B.g.visible = false; scene.add(B.g); return { B, x: 0, z: 0, ry: 0, v: 0, cd: 0, sink: 0, bar: { d: { name: 'Raider ship', hp: 100 }, hp: 100 } }; }
const WAYS = ['south', 'south-east', 'east', 'north-east', 'north', 'north-west', 'west', 'south-west'], wayOf = a => WAYS[Math.round(((a % 6.2832) + 6.2832) / (PI / 4)) % 8];
function cleanSiege() { const r = S.raid, h = S.hurt, K = new Set(S.builds.map(b => Array.isArray(b) ? buildKey(b) : '')); S.raid = r && typeof r === 'object' && Number.isFinite(r.next) ? { next: clamp(r.next | 0, 0, S.day + 4), won: clamp(r.won | 0, 0, 9999) } : null; S.hurt = {}; if (h && typeof h === 'object') for (const k in h) if (K.has(k) && h[k] > 0) S.hurt[k] = Math.min(1, +h[k]); endRaid(true); H.siege = null; ringM.visible = dotM.visible = false; }
const baseSpot = () => { let b = null, bd = 90; for (const o of built) if (o.b.siege) { const d = dist2(o.e[1], o.e[2], H.x, H.z); if (d < bd) { bd = d; b = o; } } return b; };
function findWay(x, z, sea) { // a direction they can come from, and how far away they can start
  const L = []; for (let i = 0; i < 24; i++) { const a = i * PI / 12; if (sea) { for (let d = 34; d < 68; d += 3) { let ok = 1; for (let q = 0; q <= 60 && ok; q += 6) for (const w of [-9, 0, 9]) if (groundAt(x + Math.sin(a) * (d + q) + Math.cos(a) * w, z + Math.cos(a) * (d + q) - Math.sin(a) * w) > -2.4) ok = 0; if (ok) { L.push([a, d]); break; } } } else { let d = 62; const ok = d => groundAt(x + Math.sin(a) * d, z + Math.cos(a) * d) > .8; while (d > 22 && !ok(d)) d -= 2; if (d > 22) L.push([a, d]); } }
  if (!L.length) return null; if (!sea) { const m = Math.max(...L.map(q => q[1])); return L.filter(q => q[1] > m * .75).sort(() => Math.random() - .5)[0]; } const m = Math.min(...L.map(q => q[1])); return L.filter(q => q[1] < m + 14).sort(() => Math.random() - .5)[0];
}
const quietR = () => mode === 'play' && !(NET.on) && !H.cave && !H.hold && !inSky() && !RD.on && !bossNow;
function warnRaid(o) {
  const x = o.e[1], z = o.e[2], won = S.raid.won, w = won > 0 && (won % 2 || Math.random() < .4) ? findWay(x, z, 1) : null, l = findWay(x, z, 0); if (!w && !l) { S.raid.next = S.day + 2; return; }
  Object.assign(RAID, { on: 1, t: 45, x, z, sea: w, land: l, foes: [], left: 0, said: 0 }); const say1 = [l && 'the ' + wayOf(l[0]), w && 'the sea in the ' + wayOf(w[0])].filter(Boolean).join(', and '); RAID.say = say1; banner('Raiders are coming!', `From ${say1}. Get to your siege weapons`); [0, .5, 1].forEach(q => tone(196, .42, 'sawtooth', .13, 185, q)); buzz([60, 60, 60]); if (once('firstraid')) toast('Broken buildings can always be repaired. Nothing is lost');
}
function startRaid() {
  RAID.on = 2; RAID.t = 210; const won = S.raid.won, { x, z } = RAID, here = landAt(x, z), P = PACKS[here && here.id] || ['goblin'], n = Math.min(12, 4 + won) - (RAID.sea ? 2 : 0);
  if (RAID.land) { const [a, d] = RAID.land; for (let i = 0; i < n; i++) { let fx, fz, t = 0; do { const b = a + (Math.random() - .5) * .5, e = d - Math.random() * 9 - t; fx = x + Math.sin(b) * e; fz = z + Math.cos(b) * e; } while (groundAt(fx, fz) < .5 && t++ < 20); const type = i % 2 || ['wisp', 'imp'].includes(P[i % P.length]) ? 'goblin' : P[i % P.length], f = makeFoe({ type, x: fx, z: fz, wait: 1e9 }); f.raid = 1; f.st = 'chase'; f.hold = i * .5; RAID.foes.push(f); } }
  if (RAID.sea) { const [a, d] = RAID.sea, h = Math.round(190 * mightS() * (1 + Math.min(1, won * .06))); Object.assign(RS, { on: true, a, d: d + 58, stop: d, x: x + Math.sin(a) * (d + 58), z: z + Math.cos(a) * (d + 58), ry: a + PI, cd: 5, sink: 0 }); RS.bar.d.hp = RS.bar.hp = h; RS.B.g.visible = true; RS.B.g.rotation.x = 0; RS.B.sail.visible = true; }
  banner('Here they come!', 'Protect your base'); SFX.roar();
}
function endRaid(quiet, good) {
  const was = RAID.on; RAID.on = 0; for (const f of RAID.foes) if (!f.dead) { if (!quiet) puff(f.x, f.y + 1, f.z, '#d8caa0', 10, 3, 2, 1, .7); dropFoe(f, 1e9); } RAID.foes = []; if (bossNow === RS.bar) bossNow = null; if (RS.on && !(RS.sink > 0) || quiet) { RS.on = false; RS.B.g.visible = false; } if (quiet || !was || !S.raid) return;
  S.raid.next = S.day + 2 + (Math.random() * 2 | 0); if (good) { S.raid.won++; const m = lootMul(heroRank()), c = Math.round((50 + Math.min(10, S.raid.won) * 15) * m); give('coin', c); give('wood', 10); give('stone', 6); if (S.raid.won % 3 === 0) give('ibar', 2); banner('You saved your base!', hurtList().length ? 'Now repair what they broke' : 'They did not break a single thing'); SFX.big(); note('Beat the raiders: ' + S.raid.won); } else { banner('The raiders have gone', 'Repair what they broke, and be ready next time'); } save();
}
const hurtList = () => built.filter(o => hurtOf(o) > 0);
function raidStep(dt) {
  if (!S.raid) { if (built.some(o => o.b.siege)) { S.raid = { next: S.day + 1, won: 0 }; } return; }
  if (!RAID.on) { if (S.day >= S.raid.next && S.hour >= 18.5 && S.hour < 22.5 && quietR()) { const o = baseSpot(); if (o) warnRaid(o); } return; }
  if (NET.on || S.hp <= 0 || H.cave || dist2(H.x, H.z, RAID.x, RAID.z) > 140) return endRaid(false, false); RAID.t -= dt;
  if (RAID.on === 1) { if (RAID.t <= 0) startRaid(); return; } const live = RAID.foes.filter(f => !f.dead).length, ship = RS.on && !(RS.sink > 0); RAID.left = live + (ship ? 1 : 0); if (!RAID.left) return endRaid(false, true); if (RAID.t <= 0) return endRaid(false, false);
}
// Raiders go for your buildings. Get close, or hit one, and it goes for you.
const stepFoe9 = stepFoe; stepFoe = function (f, dt) {
  if (!f.raid || f.net) return stepFoe9(f, dt); const D = dist2(H.x, H.z, f.x, f.z), shy = CAMPS.some(c => dist2(H.x, H.z, c[0], c[1]) < c[2]) || fireNear(H.x, H.z, 7); f.sp.x = f.x; f.sp.z = f.z; if (mode === 'play' && !shy && !H.siege && !H.ride && (D < 6.5 || f.hitT > 0 && D < 16)) { if (f.st !== 'chase') f.st = 'chase'; return stepFoe9(f, dt); }
  if (tossed(f, dt)) return; f.hitT = (f.hitT || 0) - dt; f.al.visible = false; f.t += dt; f.cd -= dt; f.pop = Math.max(0, f.pop - dt * 5); tickFoe(f, dt); if (f.dead) return; f.frz = Math.max(0, f.frz - dt); f.slow = (f.slow || 0) - dt; let sp = 0;
  if (!(f.hold > 0 && (f.hold -= dt)) && !(f.frz > 0)) {
    f.pick = (f.pick || 0) - dt; if (f.pick <= 0 || !f.goal || !built.includes(f.goal) || brokenB(f.goal)) { f.pick = 1.2; f.goal = null; let bd = 70; for (const o of built) { if (!canHurt(o) || brokenB(o)) continue; const d = dist2(o.e[1], o.e[2], f.x, f.z) - bulk(o); if (d < bd) { bd = d; f.goal = o; } } }
    const g = f.goal, tx = g ? g.e[1] : H.x, tz = g ? g.e[2] : H.z, d = dist2(tx, tz, f.x, f.z), r = g ? bulk(g) + f.d.r + 1 : 6, want = Math.atan2(tx - f.x, tz - f.z); f.yaw += clamp(angDiff(want, f.yaw), -6 * dt, 6 * dt);
    if (f.atk >= 0) { f.atk += dt / (f.d.wind * 1.5); if (f.atk > .66 && !f.done) { f.done = 1; if (g && d < r + .8) { hurtBuild(g, 11 + Math.min(14, S.raid ? S.raid.won : 0)); if (D < 40) SFX.chop(); } } if (f.atk >= 1) { f.atk = -1; f.cd = 1.3; } } else if (d > r) sp = 1; else if (g && f.cd <= 0) { f.atk = 0; f.done = 0; }
    if (sp) { const v = f.d.spd * .8 * (f.slow > 0 ? .45 : 1) * dt, go = a => { const x = f.x + Math.sin(a) * v, z = f.z + Math.cos(a) * v; if (groundAt(x, z) < .3) return false; f.x = x; f.z = z; return true; }; const ox = f.x, oz = f.z, s = Math.sin(f.t * .5) > 0 ? 1.2 : -1.2; go(f.yaw + (f.stuck > .5 ? s : 0)) || go(f.yaw + s) || go(f.yaw - s); pushOut(f, f.d.r * .8); f.stuck = dist2(f.x, f.z, ox, oz) < v * .35 ? Math.min(1.4, (f.stuck || 0) + dt) : Math.max(0, (f.stuck || 0) - dt * .6); }
  }
  f.x += f.kx * dt; f.z += f.kz * dt; f.kx *= 1 - Math.min(1, 7 * dt); f.kz *= 1 - Math.min(1, 7 * dt); pushOut(f, f.d.r * .8); for (const o of foes) if (o !== f && !o.d.sea) { const ex = f.x - o.x, ez = f.z - o.z, e = Math.hypot(ex, ez), m = (f.d.r + o.d.r) * .9; if (e < m && e > .01) { f.x += ex / e * (m - e) * .3; f.z += ez / e * (m - e) * .3; } } f.y = groundAt(f.x, f.z);
  f.sp1 = lerp(f.sp1, sp, Math.min(1, dt * 8)); const g = f.M.g; g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; const k = f.bs * (1 + f.pop * .14); g.scale.set(k, f.bs * (1 - f.pop * .1), k); if (!(f.frz > 0)) f.M.anim(f.t, f.sp1, f.atk);
};
// The raider ship stops out at sea and fires at your buildings.
const hitShip9 = hitShip; hitShip = function (sh) { if (RS.on && !(RS.sink > 0) && sh.y < 10 && inShip(RS, sh.x, sh.z, .4)) { const n = Math.round(sh.dmg); RS.bar.hp -= n; floatText(sh.x, 5, sh.z, n); puff(sh.x, sh.y, sh.z, ['#8a6242', '#ff9a3a'], 14, 4, 4, 1.2, .8); SFX.hit(); if (RS.bar.hp <= 0) { RS.bar.hp = 0; RS.sink = .01; RS.B.sail.visible = false; if (bossNow === RS.bar) bossNow = null; SFX.big(); toast('You sank the raider ship!'); puff(RS.x, 4, RS.z, ['#2b2b33', '#ff8a2a', '#ffd257'], 50, 7, 7, 2, 1.4); } return true; } return hitShip9(sh); };
function stepRShip(dt) {
  if (!RS.on) return; const g = RS.B.g, t = WIND.value; if (RS.sink > 0) { RS.sink += dt; g.rotation.x = Math.min(.5, RS.sink * .12); g.position.y = -RS.sink * 1.1; if (Math.random() < .4) puff(RS.x + Math.random() * 8 - 4, .4, RS.z + Math.random() * 8 - 4, '#eafffb', 2, 2, 3, 1.3, 1); if (RS.sink > 8) { RS.on = false; g.visible = false; } return; }
  const go = RS.d > RS.stop; if (go) RS.d = Math.max(RS.stop, RS.d - dt * 7.5); RS.x = RAID.x + Math.sin(RS.a) * RS.d; RS.z = RAID.z + Math.cos(RS.a) * RS.d; RS.ry += clamp(angDiff(RS.d > RS.stop + 9 ? RS.a + PI : RS.a + PI / 2, RS.ry), -.5 * dt, .5 * dt); g.position.set(RS.x, .1 + Math.sin(t * .9) * .15, RS.z); g.rotation.set(0, RS.ry, Math.sin(t * .8) * .03, 'YXZ'); if (!bossNow) bossNow = RS.bar;
  RS.cd -= dt; if (!go && RS.cd < 0) { RS.cd = 3.8; const L = built.filter(o => canHurt(o) && !brokenB(o) && dist2(o.e[1], o.e[2], RAID.x, RAID.z) < 45); if (!L.length) return; const o = L[Math.random() * L.length | 0], e = 3.5; fireBall(RS.x - Math.sin(RS.a) * 3, 2.8, RS.z - Math.cos(RS.a) * 3, o.e[1] + (Math.random() - .5) * e, o.e[3] + .8, o.e[2] + (Math.random() - .5) * e, { foe: 1, dmg: 10 * foePow('pirate'), blast: 2.4, rub: 30 + Math.min(20, S.raid.won * 2) }); }
}
const burst9 = burst; burst = function (s) { burst9(s); if (s.rub) for (const o of built) if (canHurt(o) && dist2(o.e[1], o.e[2], s.x, s.z) < 3 + bulk(o)) hurtBuild(o, s.rub); };
let hurtT = 0; function showHurt(dt) { // smoke, and a lean, so you can see what is broken
  if ((hurtT -= dt) > 0) return; hurtT = .3; for (const o of built) { const h = hurtOf(o), lean = h >= 1 ? .14 : h * .07; if (!o.h && !o.b.animal && canHurt(o)) o.g.rotation.z = lean; if (h > .3 && dist2(o.e[1], o.e[2], H.x, H.z) < 70 && Math.random() < h * .6) puff(o.e[1] + Math.random() - .5, o.e[3] + 1.6, o.e[2] + Math.random() - .5, h >= 1 ? '#4a4650' : '#8a8590', 1, .6, 1.6, 1.4, 1.6, -.5); }
}
function raidsStep(dt) { if (!S.hurt) return; raidStep(dt); stepRShip(dt); stepArms(dt); showHurt(dt); if (H.siege && (mode !== 'play' || S.hp <= 0)) leaveSiege(); }
const raidIdea = () => RAID.on === 1 ? `Raiders are coming from ${RAID.say}! Here in ${Math.max(1, Math.ceil(RAID.t))} seconds` : RAID.on === 2 ? `Protect your base! ${RAID.left} ${RAID.left === 1 ? 'raider' : 'raiders'} left` : S.hurt && hurtList().length ? 'Repair your broken buildings' : S.raid && S.day >= S.raid.next && S.hour > 9 && S.hour < 18.5 && baseSpot() ? 'Get ready. Raiders may come tonight' : '';
