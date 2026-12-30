// Pets: a wolf you tame, and a dragon you hatch, feed and ride.
// S.pets = { wolf: { kind, name, stay }, dragon: { name, fed, at, col, stay }, egg: 1 when carried, or { x, z, t } by a fire }
const COATS = { wolf: ['Grey wolf', 11], fwolf: ['Frost wolf', 17], hound: ['Cinder hound', 23] };
const SCALES_D = { red: { c: '#b3303f', d: '#6f1c30', y: '#f0a63c', w: '#d9634a' }, blue: { c: '#2f78c4', d: '#1d4a86', y: '#a9e4ff', w: '#62b0ea' }, green: { c: '#3d9a55', d: '#23633a', y: '#e6e07a', w: '#7bc86a' }, violet: { c: '#7a4cc0', d: '#4a2b80', y: '#ffc2ea', w: '#b083e8' }, gold: { c: '#dca12e', d: '#9a6420', y: '#fff2b8', w: '#f2cf5e' } };
const GROWN = 10, HUNGRY = 40; // meals until you can ride, and seconds between meals
const pets = {}; // the ones in the world now
const petName = k => { const p = S.pets[k]; return p && p.name || (k === 'wolf' ? 'your wolf' : k === 'sky' && p ? 'your ' + SKYK[p.kind].name.toLowerCase() : 'your dragon'); };
const cap = s => s[0].toUpperCase() + s.slice(1);
const age = () => { const d = S.pets.dragon; return !d ? 0 : d.fed >= GROWN ? 3 : d.fed >= 4 ? 2 : 1; }; // 1 baby, 2 young, 3 grown
const dragonSize = () => .17 + .45 * Math.min(1, S.pets.dragon.fed / GROWN);
const hungry = () => age() && age() < 3 && S.played - (S.pets.dragon.at ?? -99) > HUNGRY;
const hearts = (x, y, z) => puff(x, y, z, ['#ff8fb0', '#ffd0dc'], 9, 1, 2.4, 1, 1, -.5);
function cleanPets(p) { // a save file can hold anything
  const o = {}; if (!p || typeof p !== 'object') return o; const spot = a => Array.isArray(a) && a.length === 2 && a.every(Number.isFinite) ? a : null;
  if (p.wolf && Object.hasOwn(COATS, p.wolf.kind)) o.wolf = { kind: p.wolf.kind, name: cleanName(p.wolf.name), stay: spot(p.wolf.stay) };
  if (p.dragon) o.dragon = { name: cleanName(p.dragon.name), fed: clamp(+p.dragon.fed || 0, 0, GROWN), at: +p.dragon.at || 0, col: Object.hasOwn(SCALES_D, p.dragon.col) ? p.dragon.col : 'red', stay: spot(p.dragon.stay) };
  else if (p.egg && !p.dragon) o.egg = Number.isFinite(p.egg.x) && Number.isFinite(p.egg.z) ? { x: p.egg.x, z: p.egg.z, t: clamp(+p.egg.t || 0, 0, 1) } : 1; const k = cleanSky(p.sky); if (k) o.sky = k; return o;
}

// ---------- the nest and the egg ----------
const eggModel = () => { const m = mesh([[sphere(.3, 9, 7), '#c43f52', 0, .38, 0, 0, 0, 0, 1, 1.32, 1], ...Array.from({ length: 15 }, (_, i) => { const y = i % 5, a = i * 2.4; return [octa, i % 2 ? '#f0a63c' : '#8e2434', Math.cos(a) * .27 * Math.cos((y - 2) * .5), .38 + (y - 2) * .13, Math.sin(a) * .27 * Math.cos((y - 2) * .5), 0, 0, 0, .06, .07, .06]; })]); return m; };
const NEST = (() => { let b = null, bs = -1; for (let i = 0; i < 900; i++) { const a = i * 2.39996, d = 45 + (i % 60), x = 415 + Math.cos(a) * d, z = 90 + Math.sin(a) * d, h = groundAt(x, z); if (h < 3 || slopeAt(x, z) > .3 || LAVA.some(l => dist2(l.x, l.z, x, z) < l.r + 5) || nodes.some(n => dist2(n.x, n.z, x, z) < 3) || CAMPS.some(c => dist2(c[0], c[1], x, z) < 40)) continue; if (h > bs) { bs = h; b = { x, z }; } } b = b || { x: 455, z: 60 }; const g = mesh([...Array.from({ length: 22 }, (_, i) => { const a = i * .571; return [cyl(.06, .08, 1.5, 4), i % 3 ? '#4a3a34' : '#6b4a36', Math.cos(a) * 1.05, .16 + (i % 3) * .13, Math.sin(a) * 1.05, PI / 2, 0, a + (i % 2 ? .3 : -.2)]; }), [cyl(.95, 1.05, .16, 9), '#2c252b', 0, .08, 0], [ico, '#f3ead2', .5, .2, .3, 0, 0, 0, .13, .09, .13], [ico, '#f3ead2', -.45, .2, -.4, 1, 0, 0, .15, .08, .1]]); place(g, b.x, b.z); b.egg = eggModel(); at(b.egg, 0, .12, 0); g.add(b.egg); b.box = [.1, 1, 1.1]; return b; })();
let eggG = null;
function layEgg() { if (eggG) scene.remove(eggG); eggG = null; const e = S.pets.egg; if (e && e.x !== undefined) { eggG = eggModel(); place(eggG, e.x, e.z); } NEST.egg.visible = !S.pets.egg && !S.pets.dragon; }
function stepEgg(dt) {
  const e = S.pets.egg; if (!e || e === 1 || !eggG) return; const warm = fireNear(e.x, e.z, 7), was = e.t; if (warm) e.t = Math.min(1, e.t + dt / 120);
  const k = e.t; eggG.rotation.z = Math.sin(WIND.value * (6 + k * 14)) * .05 * k * (Math.sin(WIND.value * 1.3) > .2 ? 1.6 : 0); if (warm && Math.random() < .03) puff(e.x, eggG.position.y + .9, e.z, '#ffb04a', 1, .4, 1, .6, .8, -.4);
  if (k >= 1 && was < 1) { toast('Your egg is hatching! Go and see it'); SFX.good(); }
  if (k >= 1 && dist2(e.x, e.z, H.x, H.z) < 13 && !H.boat) { const cols = Object.keys(SCALES_D); S.pets.dragon = { name: '', fed: 0, at: S.played - HUNGRY + 8, col: cols[Math.random() * cols.length | 0], stay: null }; S.pets.egg = 0; puff(e.x, eggG.position.y + .5, e.z, ['#c43f52', '#fff3d8', '#f0a63c'], 40, 4, 5, 1.3, 1.1); SFX.big(); layEgg(); spawnPet('dragon', e.x, e.z); banner('Your egg has hatched!', 'Press P to give your dragon a name'); save(); }
}

// ---------- in the world ----------
function dropPets() { for (const k in pets) { scene.remove(pets[k].M.g); delete pets[k]; } }
function spawnPet(who, x, z) {
  if (pets[who]) scene.remove(pets[who].M.g); const s = S.pets[who]; if (!s) return delete pets[who]; const M = who === 'sky' ? MODELS[s.kind]() : who === 'wolf' ? MODELS.wolf(who === 'wolf' && FOES[s.kind].o) : MODELS.dragon(SCALES_D[s.col]); scene.add(M.g);
  return pets[who] = { who, M, x, z, y: Math.max(surfaceAt(x, z), -.3), yaw: 0, t: Math.random() * 9, sp: 0, cd: 1, atk: -1, fly: 0, side: who === 'wolf' ? 1 : -1 };
}
function loadPets() { dropPets(); S.pets = cleanPets(S.pets); for (const k of ['wolf', 'dragon', 'sky']) if (S.pets[k]) { const st = S.pets[k].stay; spawnPet(k, st ? st[0] : H.x + (k === 'wolf' ? 1.8 : -1.8), st ? st[1] : H.z + 1.5); } layEgg(); H.ride = false; H.mk = 'dragon'; if (S.riding && !S.high && !H.boat && !(groundAt(H.x, H.z) > .35)) { const who = S.riding === 'sky' ? 'sky' : 'dragon'; if (who === 'sky' ? S.pets.sky && SKYK[S.pets.sky.kind].back : age() === 3) { mount(who); H.y += 9; } } }
function petFoe(p) { let b = null, bd = 17; for (const f of foes) { if (f.dead || f.d.sea && p.who === 'wolf' || !(f.st === 'chase' || f.hitT > 0 || f.dst && f.dst !== 'sleep') || dist2(f.x, f.z, H.x, H.z) > 18) continue; const d = dist2(f.x, f.z, p.x, p.z); if (d < bd) { bd = d; b = f; } } return b; }
function stepPet(p, dt) {
  const s = S.pets[p.who], dragon = p.who === 'dragon', size = dragon ? dragonSize() : 1, g = p.M.g; p.t += dt; p.cd -= dt;
  if (H.ride && p.who === (H.mk || 'dragon')) { p.x = H.x; p.z = H.z; p.y = H.y; p.yaw = H.yaw; p.fly = lerp(p.fly, p.who === 'sky' && !skyFly('sky') ? 0 : above() > .7 || H.rv > 14 ? 1 : 0, Math.min(1, dt * 5)); p.sp = lerp(p.sp, H.rv > 1 ? 1 : 0, dt * 6); p.breath = Math.max(0, (p.breath || 0) - dt * 2.4); }
  else {
    let tx, tz, want = null, stop = 1.1, v = 0; const f = s.stay ? null : petFoe(p), D = dist2(p.x, p.z, H.x, H.z), sea = !!H.boat && !s.stay;
    if (sea && !dragon) { const b = H.boat, L = { row: .7, sail: 1.7, ship: 2.6 }[b.k]; p.x = b.x + Math.sin(b.ry) * L; p.z = b.z + Math.cos(b.ry) * L; p.y = b.B.g.position.y + .2; p.yaw = b.ry; p.sp = 0; p.atk = -1; }
    else {
      if (!s.stay && H.deck && !dragon && Math.abs(p.y - H.y) > 1) { p.x = H.x; p.z = H.z; p.y = H.y; }
      if (!s.stay && !H.ride && H.ground && !H.boat && Math.abs(p.y - H.y) > 12) { p.x = H.x; p.z = H.z - .8; p.y = H.y; }
      if (!s.stay && (D > 42 || (H.ride && D > 25) || (H.ground && hallIn && D < 14 && Math.abs(p.y - H.y) > 2.4))) { const near1 = hallIn ? .9 : 2.5; p.x = H.x - Math.sin(H.yaw) * near1; p.z = H.z - Math.cos(H.yaw) * near1; p.y = Math.max(surfaceAt(p.x, p.z, H.y + 2), -.3); }
      // It goes to a place beside YOU, by the way you last walked. Turning the camera never moves it.
      const beast = p.who === 'sky' && s.kind !== 'fox', R = dragon ? .5 + size * 3 : beast ? 1.05 : .55, beside = dragon ? 1.9 + size * 6 : beast ? 2.7 : p.who === 'sky' ? 1.3 : 1.7, ahead = dragon ? -.4 : .9, c = Math.cos(lead.yaw), n = Math.sin(lead.yaw); let pace = 0;
      if (f) { tx = f.x; tz = f.z; stop = f.d.r + (dragon ? 7 + size * 5 : 1.25); pace = 9; p.go = 0; } else if (s.stay) { [tx, tz] = s.stay; stop = .6; pace = 5; } else {
        tx = H.x - c * p.side * beside + n * ahead; tz = H.z + n * p.side * beside + c * ahead; stop = .45; pace = lead.v; const e = dist2(tx, tz, p.x, p.z);
        // Only a big dragon that hides you for a while steps out of the way, once.
        const [fx, fz] = fwd(), block = dragon && size > .3 && lead.v < 1 && D < cam.dist + 2 && Math.abs(angDiff(Math.atan2(p.x - H.x, p.z - H.z), Math.atan2(-fx, -fz))) < .5; p.block = block ? (p.block || 0) + dt : 0; if (p.block > 1.6) { const a = Math.atan2(-fx, -fz) + (angDiff(Math.atan2(p.x - H.x, p.z - H.z), Math.atan2(-fx, -fz)) >= 0 ? 1.25 : -1.25); p.spot = [H.x + Math.sin(a) * beside, H.z + Math.cos(a) * beside]; p.block = 0; }
        if (lead.v > 1 || D > beside + 3) p.spot = null; if (p.spot) [tx, tz] = p.spot; else if (lead.v > 1 ? e > 1 : D > beside + 1.8 || D < R + .5) p.go = 1; if (p.go && dist2(tx, tz, p.x, p.z) < stop + .1 && lead.v < 1) p.go = 0; if (!p.go && !p.spot) { tx = p.x; tz = p.z; }
      }
      let dx = tx - p.x, dz = tz - p.z; const d = Math.hypot(dx, dz), up = sea || p.fly > .5 && groundAt(p.x, p.z) < .3;
      if (d > stop) { // turn towards it, and only ever walk the way it is facing
        const hx = p.x - H.x, hz = p.z - H.z, near = R + .75; if (!f && !up && D < near + 1 && dx * hx + dz * hz < 0) { const side = dx * hz - dz * hx > 0 ? 1 : -1, k = clamp((near + 1 - D) / 1.2, 0, 1) * d; dx += (hz * side / (D || 1) + hx / (D || 1) * .4) * k * 1.4; dz += (-hx * side / (D || 1) + hz / (D || 1) * .4) * k * 1.4; }
        want = Math.atan2(dx, dz); if (!f && lead.v > 1) want = lead.yaw + angDiff(want, lead.yaw) * clamp(d - .5, 0, 1); const top = Math.max(f ? 9.5 : 12, lead.v * 1.3), off = Math.abs(angDiff(want, p.yaw)); v = Math.min(top, (f || lead.v > 1 ? pace * (f ? 1 : .85) : 0) + (d - stop * .5) * 1.7 + .5); if (f) v = Math.min(9, (d - stop) * 5 + 1); v *= clamp(1.25 - off * .8, d < 2 ? .08 : .25, 1);
      } else if (f) want = Math.atan2(f.x - p.x, f.z - p.z);
      if (want !== null) p.yaw += clamp(angDiff(want, p.yaw) * (dragon ? 5 : 8), -(dragon ? 3.4 : 6.5), dragon ? 3.4 : 6.5) * dt; p.v = (p.v || 0) + clamp(v - (p.v || 0), -26 * dt, (dragon ? 13 : 17) * dt); const go = Math.min(p.v * dt, d + .05); p.x += Math.sin(p.yaw) * go; p.z += Math.cos(p.yaw) * go;
      if (!up) { pushOut(p, dragon ? .4 + size : .4); if (!H.ride && Math.abs(p.y - H.y) < 2) { const hx = p.x - H.x, hz = p.z - H.z, m = R + .3, k = Math.hypot(hx, hz) || .01; if (k < m) { p.x += hx / k * (m - k) * Math.min(1, dt * 7); p.z += hz / k * (m - k) * Math.min(1, dt * 7); } } for (const q in pets) { const o = pets[q]; if (o === p || Math.abs(o.y - p.y) > 2) continue; const hx = p.x - o.x, hz = p.z - o.z, m = q === 'dragon' ? .8 + dragonSize() * 3 : R + .4, k = Math.hypot(hx, hz) || .01; if (k < m) { p.x += hx / k * (m - k) * Math.min(1, dt * 4); p.z += hz / k * (m - k) * Math.min(1, dt * 4); } } }
      const floor = Math.max(surfaceAt(p.x, p.z, p.y + 1.2), dragon ? 0 : -.35), high = dragon && (sea || groundAt(p.x, p.z) < .1); p.fly = lerp(p.fly, high ? 1 : 0, Math.min(1, dt * 3)); p.y = lerp(p.y, floor + (high ? 3.2 + Math.sin(p.t * 1.7) * .3 : 0), Math.min(1, dt * (high ? 3 : 14))); p.sp = lerp(p.sp, clamp(p.v / (dragon ? 7 : 8), 0, 1.1), Math.min(1, dt * 9));
      const l = .7 * (dragon ? size * 3 : 1), slope = high ? 0 : clamp(Math.atan2(groundAt(p.x - Math.sin(p.yaw) * l, p.z - Math.cos(p.yaw) * l) - groundAt(p.x + Math.sin(p.yaw) * l, p.z + Math.cos(p.yaw) * l), 2 * l), -.6, .6); p.tilt = lerp(p.tilt || 0, floor > groundAt(p.x, p.z) + .1 ? 0 : slope, Math.min(1, dt * 7));
      p.idle = p.v < .3 && !f && !high && lead.v < 1 ? (p.idle || 0) + dt : 0; p.turnTo = lerp(p.turnTo || 0, p.v < 1 && D < 12 ? clamp(angDiff(Math.atan2(H.x - p.x, H.z - p.z), p.yaw), -1.1, 1.1) : 0, Math.min(1, dt * 4));
      if (p.atk >= 0) { p.atk += dt / .5; if (p.atk > .5 && !p.hit) { p.hit = 1; if (f && d < stop + 1.6) petHit(p, f, size); } if (p.atk >= 1) p.atk = -1; } else if (f && d < stop + .7 && p.cd <= 0) { p.atk = 0; p.hit = 0; p.cd = dragon ? 1.5 : 1; }
      p.breath = p.atk >= 0 && dragon ? 1 : Math.max(0, (p.breath || 0) - dt * 3);
    }
  }
  const riding = H.ride && p.who === (H.mk || 'dragon'); if (riding || p.y === undefined || H.boat && !dragon) { p.idle = 0; p.tilt = 0; p.turnTo = 0; p.v = 0; } p.rest = lerp(p.rest || 0, (p.idle || 0) > 4 ? 1 : 0, Math.min(1, dt * ((p.idle || 0) > 4 ? 2.5 : 7))); p.ph = (p.ph || 0) + (riding ? H.rv : p.v || 0) * dt * (dragon ? 1.9 / size : 3.6);
  g.position.set(p.x, p.y, p.z); g.rotation.set(riding ? H.tilt || 0 : p.tilt || 0, p.yaw, riding ? H.bank || 0 : 0, 'YXZ'); g.scale.setScalar(size); p.M.anim(p.t, p.sp, dragon ? -1 : p.atk, { fly: p.fly, breath: p.breath || 0, ph: p.ph, rest: p.rest, look: p.turnTo || 0, happy: (p.idle || 0) > 0 && dist2(p.x, p.z, H.x, H.z) < 4 ? 1 : 0, pet: 1 });
}
function petHit(p, f, size) {
  if (p.who !== 'dragon') { hurtFoe(f, p.who === 'sky' ? SKYK[S.pets.sky.kind].dmg : COATS[S.pets.wolf.kind][1], 0, 0, '#ffffff'); return; }
  const m = p.M.mouth.getWorldPosition(new T.Vector3()), dx = f.x - m.x, dy = f.y + (f.fy || 0) + f.h * .45 - m.y, dz = f.z - m.z, L = Math.hypot(dx, dy, dz) || 1, v = 24; shoot({ x: m.x, y: m.y, z: m.z, vx: dx / L * v, vy: dy / L * v, vz: dz / L * v, c: '#ff9a3a', dmg: [0, 7, 16, 32][age()], fire: 1, life: 1.4, s: .14 + size * .5, blast: age() === 3 ? 2 : 0 }); SFX.fire();
}
const lead = { x: 0, z: 0, yaw: 0, v: 0 }; // where you are heading, and how fast
function stepPets(dt) { stepEgg(dt); if (dt > 0) { const dx = H.x - lead.x, dz = H.z - lead.z, v = Math.min(40, Math.hypot(dx, dz) / dt); if (v < 39) { lead.v = lerp(lead.v, v, Math.min(1, dt * 8)); if (v > 1.5) lead.yaw += angDiff(Math.atan2(dx, dz), lead.yaw) * Math.min(1, dt * 4); } lead.x = H.x; lead.z = H.z; } for (const k in pets) if (pets[k].M.g.visible) stepPet(pets[k], dt); }

// ---------- riding ----------
const above = () => H.y - rideFloor();
function mount(who = 'dragon') { const p = pets[who]; if (!p || (who === 'sky' ? !SKYK[S.pets.sky.kind].back : age() < 3)) return; H.mk = who; S.pets[who].stay = null; H.job = null; H.atk = -1; H.ride = true; H.swim = 0; H.rv = 0; H.x = p.x; H.z = p.z; H.y = Math.max(surfaceAt(H.x, H.z, Math.max(p.y, H.y) + 1), 0); H.yaw = p.yaw; H.bank = H.tilt = 0; if (who === 'sky' && S.pets.sky.kind === 'unicorn') hint('Run anywhere, even on water. Space to jump, click for a magic beam, E to get off'); else if (once(who === 'sky' ? 'rodeg' : 'rode')) banner('You are riding ' + petName(who) + '!', 'Space goes up, Shift goes down'); else hint('Space to go up, Shift to go down, click to breathe fire, E to get off'); who === 'sky' ? SFX.good() : SFX.roar(); save(); }
function dismount() { if (above() > 3.5 || !rideOver()) return toast('Get low over land to get off'); const p = rider(), hy = H.y, hx = H.x, hz = H.z; H.ride = false; H.x += Math.cos(H.yaw) * 2.2; H.z -= Math.sin(H.yaw) * 2.2; if (hy > 90 && surfaceAt(H.x, H.z, hy + 1) < 90) { H.x = hx; H.z = hz; } H.y = surfaceAt(H.x, H.z, hy + 1); H.vy = H.kx = H.kz = 0; H.sp = 0; if (p) p.y = H.y; save(); }
function stepRide(dt, mx, mz, k) {
  const go = Math.hypot(mx, mz), [fx, fz] = fwd(), old = H.yaw; if (!rider()) { H.ride = false; return; } const uni = rideKind() === 'unicorn', slow = !uni && H.y > 105 && H.y < 178 && dist2(H.x, H.z, SKYC.x, SKYC.z) < 95; // go gently near the sky islands, so you can land
  if (go) { const a = Math.atan2(fx * mz - fz * mx, fz * mz + fx * mx); H.yaw += clamp(angDiff(a, H.yaw), -2.3 * dt, 2.3 * dt); } if (mx && free) cam.yaw -= mx * dt * .7;
  H.rv = lerp(H.rv || 0, go ? (uni ? 19 : slow ? k.ShiftLeft || k.ShiftRight ? 8 : 18 : above() > 1.2 ? 29 : 13) : 0, Math.min(1, dt * (slow ? 3.2 : 1.6))); H.x += Math.sin(H.yaw) * H.rv * dt; H.z += Math.cos(H.yaw) * H.rv * dt; if (Math.max(Math.abs(H.x), Math.abs(H.z)) > 660) { H.x = clamp(H.x, -660, 660); H.z = clamp(H.z, -660, 660); }
  const play = mode === 'play' && !panel, lift = (play && k.Space ? above() > 20 ? 19 : 11 : 0) - (play && (k.ShiftLeft || k.ShiftRight) ? slow ? 9 : above() > 20 ? 20 : 12 : 0); if (!uni) H.vy = lerp(H.vy, lift, Math.min(1, dt * 4)); if (above() < 5) pushOut(H, uni ? .8 : 1.3); H.ground = false; H.swim = 0; if (uni) { H.kx = H.kz = 0; H.dx = H.dz = 0; H.sp = 0; H.fire = (H.fire || 0) - dt; H.st = Math.min(100, H.st + dt * 20); rideUnicorn(dt, go, k); H.bank = lerp(H.bank || 0, clamp(-angDiff(H.yaw, old) / Math.max(dt, .001) * .1, -.25, .25), Math.min(1, dt * 4)); if (play && k.Mouse0) rideFire(); return; }
  const floor = Math.max(rideFloor(), .1); H.y = Math.max(floor, Math.min(H.y + H.vy * dt, SKYTOP)); if (H.y <= floor && H.vy < 0) H.vy = 0; H.ground = false; H.swim = 0; H.kx = H.kz = 0; H.dx = H.dz = 0; H.sp = 0; H.fire = (H.fire || 0) - dt; H.st = Math.min(100, H.st + dt * 20);
  H.bank = lerp(H.bank || 0, clamp(-angDiff(H.yaw, old) / Math.max(dt, .001) * .2, -.5, .5), Math.min(1, dt * 4)); H.tilt = lerp(H.tilt || 0, -H.vy * .025, Math.min(1, dt * 4)); if (play && k.Mouse0) rideFire();
}
function rideFire() { if ((H.fire || 0) > 0 || !rider()) return; H.fire = .65; const p = rider(), kind = rideKind(), m = p.M.mouth.getWorldPosition(new T.Vector3()), t = aim(48, .5), [fx, fz] = ptrDir(); let dx = fx, dy = clamp(-cam.pitch * .9 + .05, -1.1, .3), dz = fz; if (t) { dx = t.x - m.x; dy = t.y + (t.fy || 0) + t.h * .45 - m.y; dz = t.z - m.z; } const L = Math.hypot(dx, dy, dz) || 1, v = 40; p.breath = 1; shoot({ x: m.x, y: m.y, z: m.z, vx: dx / L * v, vy: dy / L * v, vz: dz / L * v, c: kind === 'unicorn' ? '#ffb8f0' : kind === 'griffin' ? '#cfefff' : '#ff8a2a', dmg: kind === 'dragon' ? 48 : 42, fire: kind === 'dragon' ? 1 : 0, blast: kind === 'dragon' ? 3.2 : 2.2, s: kind === 'dragon' ? .55 : .35, life: 2 }); kind === 'dragon' ? SFX.fire() : SFX.frost(); }
function seatRider(g) { const up = H.mk === 'sky' && S.pets.sky ? SKYK[S.pets.sky.kind].back : 3.35 * dragonSize() - .62; g.position.set(H.x, H.y + up, H.z); g.rotation.set(H.tilt || 0, H.yaw, H.bank || 0, 'YXZ'); }

// ---------- things to press E on ----------
function petNear(t) {
  const P = S.pets, dH = o => dist2(o.x, o.z, H.x, H.z); if (H.swim) return;
  if (!P.wolf && S.inv.meat > 0) for (const f of foes) if (Object.hasOwn(COATS, f.type)) t(f, dH(f), 6.5, 'tame', `Give the ${COATS[f.type][0].toLowerCase()} some meat (${f.fed || 0} of 3)`, -4);
  if (!P.wolf && !(S.inv.meat > 0)) for (const f of foes) if (Object.hasOwn(COATS, f.type)) t(f, dH(f), 6.5, 'tame', 'This wolf looks hungry. Bring it 3 meat', -4);
  if (!P.egg && !P.dragon) t(NEST, dH(NEST), 3, 'nest', 'Take the dragon egg', -2);
  if (P.egg === 1 && fireNear(H.x, H.z, 5.5)) t({ x: H.x + Math.sin(H.yaw) * 1.3, z: H.z + Math.cos(H.yaw) * 1.3, box: [0, .1, .1] }, 2, 3, 'warm', 'Put the egg by the fire', 0);
  if (P.egg && P.egg !== 1 && !fireNear(P.egg.x, P.egg.z, 7)) t({ ...P.egg, box: [0, .9, .5] }, dH(P.egg), 2.4, 'lift', 'Pick up the egg. It needs a fire', -1);
  const d = pets.dragon, w = pets.wolf; if (d) { d.box = [.1, 3.4 * dragonSize(), 2.6 * dragonSize()]; if (age() === 3) t(d, dH(d), 4.2, 'ride', 'Ride ' + petName('dragon'), .4); else if (hungry() && S.inv.meat > 0) t(d, dH(d), 3, 'feed', `Feed ${petName('dragon')} (${P.dragon.fed} of ${GROWN})`, -.8); else t(d, dH(d), 2, 'stroke', 'Stroke ' + petName('dragon'), 3); } const y = pets.sky; if (y && y.M.g.visible) { y.box = [.1, 2, 1]; if (Math.abs(y.y - H.y) < 3) if (SKYK[P.sky.kind].back) t(y, dH(y), 3.2, 'ride', 'Ride ' + petName('sky'), .3); else t(y, dH(y), 2, 'stroke', 'Stroke ' + petName('sky'), 3); } if (w) { w.box = [.1, 1.3, .7]; t(w, dH(w), 2, 'stroke', 'Stroke ' + petName('wolf'), 3); }
}
function petUse(k, o) {
  if (k === 'tame') { if (o.dead) return true; if (!(S.inv.meat > 0)) { toast('Hesta sells meat at the market stall. Goblins drop it too'); SFX.no(); return true; } S.inv.meat--; o.fed = (o.fed || 0) + 1; o.calmT = 9; o.hp = o.d.hp; hearts(o.x, o.y + 1.6, o.z); SFX.pick(); if (o.fed < 3) { toast(o.fed === 1 ? 'It sniffs the meat and eats it' : 'Its tail is wagging. One more!'); return true; } S.pets.wolf = { kind: o.type, name: '', stay: null }; const { x, z } = o; dropFoe(o, 400); spawnPet('wolf', x, z); hearts(x, groundAt(x, z) + 1.5, z); SFX.big(); banner('You tamed a wolf!', 'Press P to give your wolf a name'); save(); return true; }
  if (k === 'nest') { startJob('pick', o.x, o.z, () => { S.pets.egg = 1; layEgg(); SFX.good(); banner('A dragon egg!', 'Put it by a fire to hatch it'); save(); }); return true; }
  if (k === 'warm') { startJob('pick', o.x, o.z, () => { S.pets.egg = { x: o.x, z: o.z, t: 0 }; layEgg(); toast('The egg is getting warm. Come back in 2 minutes'); SFX.good(); save(); }); return true; }
  if (k === 'lift') { S.pets.egg = 1; layEgg(); save(); return true; } if (k === 'ride') { mount(o.who); return true; } if (k === 'feed') { feedDragon(); return true; }
  if (k === 'stroke') { hearts(o.x, o.y + (o.who !== 'dragon' ? 1.5 : 3.4 * dragonSize()), o.z); SFX.pick(); return true; } return false;
}
function feedDragon() { const d = S.pets.dragon, p = pets.dragon; if (!hungry()) return toast(cap(petName('dragon')) + ' is full. Try again soon'); if (!(S.inv.meat > 0)) return toast('You need meat. Goblins drop it, and Hesta sells it'); const was = age(); S.inv.meat--; d.fed++; d.at = S.played; if (p) hearts(p.x, p.y + 3.4 * dragonSize(), p.z); SFX.pick(); if (age() > was) { SFX.big(); banner(cap(petName('dragon')) + (age() === 3 ? ' is fully grown!' : ' is getting big'), age() === 3 ? 'You can ride now. Walk up and press E' : `${GROWN - d.fed} more meals until you can ride`); } save(); }

// ---------- the pets screen ----------
const PANELS_PETS = () => {
  const P = S.pets, w = P.wolf, d = P.dragon, e = P.egg, card = (k, title, info, btns) => `<section class="pet"><h3>${title}</h3><label>Name<input type="text" data-petname="${k}" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Pick a name" value="${esc(P[k].name)}"></label><p>${info}</p><div class="act">${btns}<button data-pet="${k}:stay">${P[k].stay ? 'Follow me' : 'Wait here'}</button>${k === 'wolf' ? '<button data-pet="wolf:free">Set free</button>' : ''}</div></section>`;
  const how = (t, x) => `<section class="pet"><h3>${t}</h3><p>${x}</p></section>`;
  return ['Pets', `<div class="petlist">${w ? card('wolf', COATS[w.kind][0], 'Fights beside you and comes with you on boats. Monsters cannot hurt it.', '') : how('A wolf', `Wolves can be tamed. Go near one and give it <b>3 meat</b>. You have ${S.inv.meat || 0}. Goblins drop meat, and Hesta sells it.`)}${d ? card('dragon', ['', 'Baby dragon', 'Young dragon', 'Dragon'][age()], age() === 3 ? 'Fully grown. Walk up and press E to ride.' : `Fed <b>${d.fed} of ${GROWN}</b> times. When it is full grown you can ride it. ${hungry() ? 'It is hungry now!' : 'It is full for now.'} You have ${S.inv.meat || 0} meat.`, age() === 3 ? '' : `<button data-pet="dragon:feed" class="${hungry() && S.inv.meat ? 'go' : ''}" ${hungry() && S.inv.meat ? '' : 'disabled'}>Feed 1 meat</button>`) : how('A dragon', !e ? 'There is a nest somewhere high up in <b>Emberreach</b>, the fire land to the east. Find the egg.' : e === 1 ? 'You have an egg! Stand by a fire and press E to put it down.' : e.t >= 1 ? 'Your egg is hatching. Go back to it!' : fireNear(e.x, e.z, 7) ? `Your egg is warming by the fire. <b>${Math.floor(e.t * 100)}%</b> ready.` : 'Your egg is cold. It needs a fire next to it.')}${PETS_SKY()}</div>`];
};
function petButton(v) { const [k, a] = v.split(':'), p = pets[k]; if (!S.pets[k]) return; if (a === 'feed') feedDragon(); if (a === 'stay') { if (H.ride && k === (H.mk || 'dragon')) return toast('Get off first'); S.pets[k].stay = S.pets[k].stay || !p ? null : [+p.x.toFixed(1), +p.z.toFixed(1)]; } if (a.startsWith('swap_')) swapSky(a.slice(5)); if (a === 'free') { puff(p.x, p.y + 1, p.z, '#ffffff', 12, 2, 3); delete S.pets.wolf; spawnPet('wolf'); toast('Your wolf runs off happily'); } refresh(); save(); }
