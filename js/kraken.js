// The grown-up kraken. At level 5 the baby kraken gets big enough to ride, but only in the sea. On land it goes small again.
// While you ride it, it is a living boat: KR.b sits in the boats list (lent, so it is never saved as a real boat).
const KR = { b: null, cd: 0, w: 0, wcd: 0, tick: 0, atk: -1, hit: 0, sp: 0, look: 0, spot: null, tip: 6, space: 0, grow: 1, turn: 0 };
const KSEAT = 1.5, kGrown = () => critOn('kraken') && clv('kraken') > 4, onKraken = () => !!KR.b && H.boat === KR.b, kName = () => critName('kraken');

// ---------- what it looks like ----------
function krakenModel() {
  const c = '#f0ad2e', d = '#c9801c', l = '#ffdc86', sk = '#fff1d2', g = new T.Group(), body = new T.Group(), y0 = .55;
  const fix = mesh([
    [ico1, c, 0, y0 + .35, .75, 0, 0, 0, 1.05, .95, .95], [ico1, c, 0, y0 + .2, -.2, 0, 0, 0, 1.15, .75, 1.1], [ico1, d, 0, y0 - .25, .2, 0, 0, 0, 1.2, .5, 1.3], [ico1, c, 0, y0 + .75, -1.75, -.5, 0, 0, 1.15, 1, 1.5], [ico1, d, 0, y0 + 1.25, -2.75, -.6, 0, 0, .62, .55, .9],
    ...[-1, 1].flatMap(s => [[box, l, s * .95, y0 + 1, -2.3, -.5, s * .5, s * .35, .9, .08, .9], [ico1, '#fffaf0', s * .62, y0 + .72, 1.32, 0, 0, 0, .36, .4, .3], [ico1, '#1c1016', s * .67, y0 + .72, 1.5, 0, 0, 0, .22, .3, .18], [ico, '#ffffff', s * .67 + .09, y0 + .86, 1.64, 0, 0, 0, .075], [box, d, s * .62, y0 + 1.16, 1.36, 0, 0, s * -.22, .62, .13, .26], [ico, '#ff9f7a', s * .86, y0 + .25, 1.32, 0, 0, 0, .16, .1, .1]]),
    ...[[.4, 1.55, -1.5, .2], [-.5, 1.45, -1.9, .26], [.1, 1.75, -2.1, .17], [-.25, 1.55, -1.1, .15], [.75, 1.2, -1.9, .18], [-.85, 1.05, -1.3, .17]].map(([x, y, z, r]) => [ico, l, x, y0 + y - .05, z, 0, 0, 0, r, r * .5, r]),
    [ico1, '#7a3b24', 0, y0 + .98, -.3, 0, 0, 0, .52, .16, .6], [box, '#5a2a1a', 0, y0 + 1.14, -.78, -.25, 0, 0, .8, .34, .12], [torus(1.13, .05, 18), '#5a2a1a', 0, y0 + .2, -.3, 0, 0, 0, 1.03, .74, 1],
    [cyl(.42, .5, .16, 9), '#ffffff', 0, y0 + 1.3, .7], ...[0, 1, 2, 3, 4, 5].map(i => [cone(.1, .36, 4), '#ffffff', Math.cos(i * 1.047) * .41, y0 + 1.5, .7 + Math.sin(i * 1.047) * .41]), ...[0, 1, 2].map(i => [octa, '#5fd0ff', Math.sin((i - 1) * .7) * .47, y0 + 1.3, .7 + Math.cos((i - 1) * .7) * .47, 0, 0, 0, .07, .09, .05])]);
  body.add(fix); const N = 6, arms = Array.from({ length: 8 }, (_, i) => {
    const s = i % 2 ? 1 : -1, k = i >> 1, a = [.5, 1.15, 1.85, 2.55][k] * s, q = at(new T.Group(), Math.sin(a) * .8, y0 - .2, .1 + Math.cos(a) * .9), J = []; let on = q;
    for (let j = 0; j < N; j++) { const r0 = .34 * (1 - j / (N + .6)), r1 = .34 * (1 - (j + 1) / (N + .6)), L = .78 - j * .05, w = new T.Group(); if (j) w.position.z = .78 - (j - 1) * .05; w.add(mesh([[cyl(r1, r0, L * 1.06, 7), j % 2 ? d : c, 0, 0, L / 2, PI / 2], [ico1, j % 2 ? d : c, 0, 0, 0, 0, 0, 0, r0 * 1.02], ...(j < 5 ? [[ico, sk, 0, -r0 * .82, L * .3, 0, 0, 0, r0 * .42, r0 * .24, r0 * .42], [ico, sk, 0, -r1 * .88, L * .75, 0, 0, 0, r1 * .42, r1 * .24, r1 * .42]] : [])])); on.add(w); on = w; J.push(w); }
    body.add(q); return { q, J, a, s, k };
  });
  g.add(body); let yaws = arms.map(o => o.a);
  return { g, arms, anim(t, sp, atk = -1, spin = 0) { // swimming: the arms stream out behind. hitting: up, then down hard
    const up = atk < 0 ? 0 : atk < .5 ? Math.sin(atk * PI) : Math.max(0, 1 - (atk - .5) * 5), slam = atk < .5 ? 0 : Math.max(0, Math.sin((atk - .5) * 2 * PI));
    arms.forEach((o, i) => { const back = (PI - .16 - o.k * .07) * o.s, f = clamp(sp, 0, 1) * (atk >= 0 || spin ? 0 : 1) * [.45, .7, .9, 1][o.k]; yaws[i] = lerp(yaws[i], lerp(o.a, back, f) + (spin ? .5 : 0), .12); o.q.rotation.y = yaws[i] + Math.sin(t * 1.7 + i * 1.3) * .1; const w = t * (1.8 + sp * 4) + i * 1.9;
      o.J.forEach((n, j) => { const calmX = [.12, .1, -.12, -.3, -.42, -.5][j] * (1 - f * .8) + Math.sin(w - j * .9) * (.1 + j * .035); n.rotation.x = calmX * (1 - up) - up * [1.15, .2, .1, -.15, -.35, -.5][j] + slam * [.2, .08, .1, .25, .35, .4][j]; n.rotation.y = Math.sin(w * .8 - j * .8) * .1 + (spin ? .22 : 0); }); });
    body.position.y = Math.sin(t * 1.6) * .06 + up * .25; body.rotation.x = -up * .16 + slam * .1; fix.scale.set(1 + Math.sin(t * 2.2) * .015, 1 - Math.sin(t * 2.2) * .02, 1); } };
}
const boatModel6 = boatModel; boatModel = function (k) { return k === 'kraken' ? krakenModel() : boatModel6(k); }; // friends see it too
const dressBoat6 = dressBoat; dressBoat = function (b) { if (b.k !== 'kraken') dressBoat6(b); };

// ---------- getting on and off ----------
function rideKraken(quiet) {
  const s = KR.spot || seaSpot(); if (!kGrown() || !s) return; const p = crits.kraken, b = { k: 'kraken', x: s[0], z: s[1], ry: s[2], v: 0, t: 1, lent: 1, guns: 1, B: krakenModel() }; if (p) dropKraken(); scene.add(b.B.g); boats.push(b); KR.b = b; Object.assign(KR, { cd: .4, w: 0, atk: -1, sp: 0, grow: quiet ? 1 : .2, spot: null }); H.job = null; H.ride = false; board(b); H.x = b.x; H.z = b.z; H.y = 0; b.B.g.position.set(b.x, 0, b.z);
  if (quiet) return; SFX.roar(); SFX.big(); ringFx(b.x, .25, b.z, 9, '#dff7ff', .8); puff(b.x, .5, b.z, ['#ffffff', '#dffaf6', '#8fe3ff'], 70, 7, 8, 1.5, 1.2, 9); if (!calm) cam.shake = .35;
}
function dropKraken() { const b = KR.b; KR.b = null; KR.w = 0; kWhirl.visible = false; if (!b) return; scene.remove(b.B.g); b.B.g.traverse(o => o.isMesh && o.userData.own && o.geometry.dispose()); const i = boats.indexOf(b); if (i >= 0) boats.splice(i, 1); if (H.boat === b) H.boat = null; const p = crits.kraken; if (p) { p.x = H.x + 1; p.z = H.z; p.y = H.y; p.joy = 1; } }
const board6 = board; board = function (b) { board6(b); if (b.k === 'kraken') hint(touch ? 'Push the stick up to swim, and sideways to turn. Hit smashes or shoots ink. Spin makes a whirlpool' : 'W to swim, A and D to turn, click to smash or shoot ink, Space for a whirlpool, E to get off'); };
const shoreBoat6 = shoreBoat; shoreBoat = function (b) { if (b.k !== 'kraken') shoreBoat6(b); };
const loadCrits6 = loadCrits; loadCrits = function () { dropKraken(); loadCrits6(); KR.wcd = 0; KR.tip = 6; KR.spot = null; if (S.riding === 'kraken' && kGrown() && !H.boat && !H.cave && groundAt(H.x, H.z) < -.6 && surfaceAt(H.x, H.z) < 0) rideKraken(1); };
const critNear6 = critNear; critNear = function (t) { critNear6(t); if (KR.spot && crits.kraken) t(crits.kraken, 2.9, 3, 'kraken', 'Ride ' + kName(), 0); };
const critUse6 = critUse; critUse = function (k, o) { if (k === 'kraken') { rideKraken(); return true; } return critUse6(k, o); };
const stepCritter6 = stepCritter; stepCritter = function (p, i, dt) { if (p.id === 'kraken' && KR.b) { Object.assign(p, { x: KR.b.x, z: KR.b.z, y: 0, atk: -1, cd: 1 }); p.M.g.visible = false; return; } stepCritter6(p, i, dt); };

// ---------- fighting ----------
const kDmg = () => critDmg('kraken'), kShips = r => SHIPS.filter(s => ['sail', 'hunt'].includes(s.state) && inShip(s, KR.b.x, KR.b.z, r));
function krakenHit() {
  if (KR.cd > 0 || KR.atk >= 0 || KR.w > 0) return; const b = KR.b, near6 = foes.some(f => !f.dead && dist2(f.x, f.z, b.x, b.z) < 8.5 + f.d.r && Math.abs(f.y - H.y) < 6) || kShips(7).length, [fx, fz] = ptrDir(); let t = null;
  if (!near6) { let bs = .55; for (const s of SHIPS) { if (s.state !== 'hunt' && s.state !== 'sail') continue; const e = Math.abs(angDiff(Math.atan2(s.x - b.x, s.z - b.z), Math.atan2(fx, fz))), D = dist2(s.x, s.z, b.x, b.z); if (D < 62 && e < bs) { bs = e; t = [s.x + Math.sin(s.ry) * s.v * D / 32, 2, s.z + Math.cos(s.ry) * s.v * D / 32]; } } if (!t) { const f = aim(50, .45); if (f) t = [f.x, f.y + (f.fy || 0) + f.h * .45, f.z]; } }
  H.calm = 0; if (!t) { KR.atk = 0; KR.hit = 0; KR.cd = 1; return; }
  KR.cd = .75; const x = b.x + Math.sin(b.ry) * 1.9, z = b.z + Math.cos(b.ry) * 1.9, y = H.y + 1.3, dx = t[0] - x, dy = t[1] - y, dz = t[2] - z, L = Math.hypot(dx, dy, dz) || 1, v = 32; shoot({ x, y, z, vx: dx / L * v, vy: dy / L * v, vz: dz / L * v, c: '#3a1a5a', s: .42, life: 1.9, fx: 'slow', blast: 2, dmg: kDmg() * 1.1 }); puff(x, y, z, ['#3a1a5a', '#5a2a7a', '#1c1026'], 14, 3, 2, 1.2, .6, 2); SFX.splash(); kickBoat(b, -fx, -fz, .4);
}
function kSmash() {
  const b = KR.b, n = kDmg() * 1.5; SFX.boom(); ringFx(b.x, .3, b.z, 9, '#dff7ff', .5); if (!calm) cam.shake = .4; for (let i = 0; i < 10; i++) { const a = i * .628; puff(b.x + Math.sin(a) * 5.5, .3, b.z + Math.cos(a) * 5.5, ['#ffffff', '#dffaf6', '#8fe3ff'], 6, 3, 8, 1.4, .9, 9); }
  for (const f of [...foes]) { const D = dist2(f.x, f.z, b.x, b.z) || 1; if (!f.dead && D < 9 + f.d.r && Math.abs(f.y - H.y) < 6.5) hurtFoe(f, n, (f.x - b.x) / D * 7, (f.z - b.z) / D * 7, '#ffdc86'); } for (const s of kShips(7.5)) hitShip({ x: s.x, y: 2, z: s.z, dmg: n });
}
const kWhirl = (() => { whirlG.children.forEach(m => { m.renderOrder = 3; }); const g = whirlG.clone(); g.visible = false; scene.add(g); return g; })();
function krakenWhirl() { if (KR.w > 0) return; if (KR.wcd > 0) { SFX.no(); return toast(`The whirlpool is ready in ${Math.ceil(KR.wcd)} seconds`); } KR.w = 3.2; KR.wcd = 14; KR.tick = .3; KR.atk = -1; H.calm = 0; SFX.roar(); SFX.boom(); banner('Whirlpool!', ''); }
function stepKWhirl(dt) {
  const b = KR.b, was = KR.w; KR.w -= dt; KR.tick -= dt; b.v *= 1 - Math.min(1, dt * 4); b.ry += dt * 5; cam.yaw += 0; H.inv = Math.max(H.inv, .2); const k = Math.min(1, (3.2 - KR.w) * 2.5, KR.w * 2.5 + .1), hit = KR.tick <= 0; kWhirl.visible = true; kWhirl.position.set(b.x, -.3 + WXS.sea * .4, b.z); kWhirl.scale.setScalar(Math.max(.05, k * 1.15)); kWhirl.children.forEach((m, i) => { if (i) m.rotation.y = WIND.value * (7 - i * .5) + i; }); if (hit) KR.tick = .45;
  for (const f of [...foes]) { const dx = f.x - b.x, dz = f.z - b.z, D = Math.hypot(dx, dz) || 1; if (f.dead || D > 21 + f.d.r || Math.abs(f.y - H.y) > 7) continue; if (!f.net && groundAt(f.x, f.z) < .2) { const p = f.d.champ ? .35 : 1, inn = D > 5.5 + f.d.r ? 11 : 0, x = f.x - dx / D * inn * p * dt + dz / D * 12 * p * dt, z = f.z - dz / D * inn * p * dt - dx / D * 12 * p * dt; if (groundAt(x, z) < .2) { f.x = x; f.z = z; } } if (hit && D < 16 + f.d.r) hurtFoe(f, kDmg() * .55, 0, 0, '#8fe3ff'); }
  for (const s of kShips(16)) { const dx = s.x - b.x, dz = s.z - b.z, D = Math.hypot(dx, dz) || 1, pull = D > 12 ? 6 : 0, x = s.x - dx / D * pull * dt + dz / D * 7 * dt, z = s.z - dz / D * pull * dt - dx / D * 7 * dt; if (groundAt(x, z) < -1.4) { s.x = x; s.z = z; } s.ry += dt * 1.6; if (hit) hitShip({ x: s.x, y: 2, z: s.z, dmg: kDmg() * .4 }); }
  if (Math.random() < dt * 40) { const a = Math.random() * 6.28, r = 4 + Math.random() * 12; puff(b.x + Math.sin(a) * r, .6, b.z + Math.cos(a) * r, ['#ffffff', '#dff7ff'], 3, 3, 4, 1.2, .7, 6); } if (was > 0 && KR.w <= 0) { kWhirl.visible = false; KR.atk = .3; KR.hit = 0; KR.cd = .8; }
}
const fireCannons6 = fireCannons; fireCannons = function () { return onKraken() ? krakenHit() : fireCannons6(); };
const bigHit6 = bigHit; bigHit = function () { return onKraken() ? krakenWhirl() : bigHit6(); };

// ---------- every frame ----------
function stepKraken(dt) {
  KR.cd -= dt; KR.wcd -= dt; KR.look -= dt; const b = KR.b;
  if (b && H.boat !== b && !(H.lastBoat === b && (H.deck || H.hold || flagOn() || guestShip()) || TWS.in && TWS.in.b === b) || b && !kGrown()) dropKraken();
  if (KR.look < 0) { KR.look = .4; const s = !KR.b && kGrown() && crits.kraken && !H.boat && !H.ride && !H.cave && !H.hold && !H.deck && !H.siege && !inside && !building && !RC.on && !RUSH.on && H.y < 4.5 && !inSky() && !flagOn() ? seaSpot() : null; KR.spot = s && dist2(s[0], s[1], H.x, H.z) < 13 ? s : null; }
  if (kGrown() && !S.flags.kgrown && !panel && (KR.tip -= dt) < 0) { S.flags.kgrown = 1; SFX.big(); banner(cap(kName()) + ' has grown up!', 'Go to the sea, and you can ride it'); save(); }
  if (!KR.b) return; const c = KR.b, me = onKraken(), sp = Math.abs(c.v) / 26; KR.sp = lerp(KR.sp, sp, Math.min(1, dt * 4)); KR.grow = Math.min(1, KR.grow + dt * 1.3); const e = KR.grow; c.B.g.scale.setScalar(e >= 1 ? 1 : e * (1 + Math.sin(e * PI) * .25));
  if (me && !panel) { const s = !!keys.Space; if (s && !KR.space) krakenWhirl(); KR.space = s; } if (KR.w > 0) { if (me) stepKWhirl(dt); else { KR.w = 0; kWhirl.visible = false; } }
  if (KR.atk >= 0) { KR.atk += dt / .7; if (KR.atk > .55 && !KR.hit) { KR.hit = 1; if (me) kSmash(); } if (KR.atk >= 1) KR.atk = -1; } c.B.anim(WIND.value, KR.sp, KR.atk, KR.w > 0 ? 1 : 0); if (Math.abs(c.v) > 6 && Math.random() < dt * 20) puff(c.x - Math.sin(c.ry) * 4, .2, c.z - Math.cos(c.ry) * 4, ['#eafffb', '#ffffff'], 2, 2, 2.5, 1, .7, 6);
  if (touch && me) { const q = $('pad').querySelector('[data-pad=big]'); if (q) q.classList.toggle('dim', KR.wcd > 0); }
}
