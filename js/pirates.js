// Pirate ships that hunt you, Captain Blackfin, and the ghost ship that only sails at night.
// A ship is: sail (on patrol), hunt (after you), stuck (sails shot away), held (you are fighting on deck), sink, or gone.
const BIG = 3, DECK_Y = .63 * BIG + .1, WIDE = BIG / 2.1; // everything on deck is measured from these
const SHIPS = [
  { id: 'p1', name: 'Pirate ship', cx: 215, cz: -40, r: 38, hp: 150, crew: ['pirate', 'pirate', 'pirate'], sail: '#1c1a22', hull: '#5a4a44', sp: 9 },
  { id: 'p2', name: 'Pirate ship', cx: 25, cz: -212, r: 36, hp: 150, crew: ['pirate', 'pirate', 'pirate'], sail: '#1c1a22', hull: '#5a4a44', sp: 9 },
  { id: 'p3', name: 'Pirate ship', cx: -205, cz: -60, r: 36, hp: 150, crew: ['pirate', 'pirate', 'pirate'], sail: '#1c1a22', hull: '#5a4a44', sp: 9 },
  { id: 'cap', name: 'The Black Gull', cx: 95, cz: 235, r: 36, hp: 320, crew: ['captain', 'pirate', 'pirate'], sail: '#7d1420', hull: '#3a3038', sp: 10, two: 1 },
  { id: 'ghost', name: 'The Lost Lantern', cx: -330, cz: -150, r: 42, hp: 240, crew: ['ghost', 'ghost', 'ghost', 'ghost'], sail: '#8fd8cc', hull: '#8fd8cc', sp: 8, ghost: 1 },
];
Object.assign(FOES, {
  pirate: { name: 'Pirate', hp: 62, dmg: 12, spd: 4, rng: 2, aggro: 40, wind: .6, r: .5, drop: { coin: 12 } }, ghost: { name: 'Lost sailor', hp: 70, dmg: 14, spd: 3.4, rng: 2, aggro: 40, wind: .75, r: .5, drop: { coin: 8 } },
  captain: { name: 'Captain Blackfin', champ: 1, scale: 1.3, hp: 420, dmg: 22, spd: 4.4, rng: 2.8, aggro: 40, wind: .7, r: .8, drop: { coin: 150 } },
});
const see = (g, op) => g.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = op; if (m.material.emissive) m.material.emissive.set('#2f8f80'); m.castShadow = false; });
function sailor(look, blade, big) {
  const P = person(look), c = blade; P.armR.add(at(mesh([[cyl(.035, .035, .2, 6), '#5b3d28', 0, 0, 0], [torus(.09, .02, 8), '#e8bd4e', 0, .06, 0], [box, c, 0, .45, 0, 0, 0, 0, .1, .66, .03], [box, c, .06, .85, 0, 0, 0, -.45, .1, .32, .03]]), 0, -.6, .1)); P.armR.children.at(-1).rotation.x = 1.35; if (big) P.g.scale.setScalar(1.05);
  return { g: grp(P.g), anim(t, sp, a) { posePerson(P, t, sp, a); } };
}
MODELS.pirate = () => { const c = ['#a8323c', '#2f6f9f', '#e0a83a'][Math.random() * 3 | 0]; return sailor({ skin: ['#e8b48c', '#96623f', '#c98d62'][Math.random() * 3 | 0], tunic: '#e9e0cc', trim: c, sleeve: '#e9e0cc', legs: '#2c2a38', boots: '#2a2020', hair: c, beard: Math.random() < .5 ? '#3a2a20' : 0, extra: [[ico, c, 0, .3, -.3, 0, 0, 0, .07, .06, .1], [cyl(.05, .05, .02, 7), '#17151c', .09, .22, .245, PI / 2]] }, '#cfd6de'); };
MODELS.captain = () => sailor({ skin: '#d39a74', tunic: '#7d1420', trim: '#e8bd4e', legs: '#1f1c28', boots: '#17131a', hair: '#1c1a20', beard: '#1c1a20', cape: '#1c1a22', extra: [[cyl(.36, .4, .07, 9), '#17151c', 0, .42, -.02], [cyl(.2, .26, .2, 8), '#17151c', 0, .54, -.02], [box, '#e8bd4e', 0, .45, .3, -.2, 0, 0, .5, .05, .1], [octa, '#ffffff', 0, .55, .25, 0, 0, 0, .07, .08, .04], [cyl(.055, .055, .02, 7), '#17151c', -.09, .22, .245, PI / 2]] }, '#f2f5f8', 1);
MODELS.ghost = () => { const M = sailor({ skin: '#c8fff0', tunic: '#7fc9bd', legs: '#5fa89c', hair: '#dffff6', beard: '#dffff6', belt: '#5fa89c', boots: '#5fa89c' }, '#eafffa'); see(M.g, .62); return M; };

function skullSail(c, ink) { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const q = cv.getContext('2d'); q.fillStyle = c; q.fillRect(0, 0, 128, 128); q.strokeStyle = ink; q.lineWidth = 9; q.lineCap = 'round'; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(64 - 34 * s, 92); q.lineTo(64 + 34 * s, 112); q.stroke(); } q.fillStyle = ink; q.beginPath(); q.arc(64, 50, 27, 0, 7); q.fill(); q.fillRect(50, 66, 28, 20); q.fillStyle = c; for (const x of [53, 75]) { q.beginPath(); q.arc(x, 51, 7.5, 0, 7); q.fill(); } q.beginPath(); q.moveTo(64, 59); q.lineTo(59, 68); q.lineTo(69, 68); q.fill(); for (const x of [57, 64, 71]) q.fillRect(x - 1, 76, 2.5, 10); const t = new T.CanvasTexture(cv); t.colorSpace = T.SRGBColorSpace; return t; }
const gunModel = () => mesh([[cyl(.1, .13, .8, 7), '#2b2d35', 0, .14, .12, PI / 2 - .08], [cyl(.13, .13, .08, 7), '#4b4f59', 0, .17, .5, PI / 2 - .08], [box, '#6b4a36', 0, 0, 0, 0, 0, 0, .3, .16, .5]]);
for (const s of SHIPS) {
  const B = s.B = boatModel('ship'), tx = skullSail(s.sail, s.ghost ? '#eafffa' : '#f4eedd'); B.g.traverse(m => { if (!m.isMesh) return; m.material = m.material.clone(); if (m.material.map) { m.material.map = m.material.emissiveMap = tx; m.material.emissive.set('#777777'); } else m.material.color.set(s.hull).multiplyScalar(1.5); });
  B.g.add(mesh([...Array.from({ length: 9 }, (_, i) => [box, i % 2 ? '#8a6242' : '#7a5538', -.0, .6, -2.45 + i * .6, 0, 0, 0, 1.95 - Math.abs(i - 4) * .09, .06, .58])])); for (const q of [1, -1]) for (const z of [-1.4, 0, 1.4]) { const m = gunModel(); m.position.set(q * .92, .68, z); m.rotation.y = q * PI / 2; m.scale.setScalar(.7); B.g.add(m); }
  s.chest = mesh([[box, '#8a5630', 0, .12, 0, 0, 0, 0, .5, .26, .34], [cyl(.17, .17, .5, 8), '#a0683a', 0, .25, 0, 0, 0, PI / 2], [box, '#e8bd4e', 0, .2, .18, 0, 0, 0, .1, .14, .04]]); at(s.chest, 0, .63, -2.4); B.g.add(s.chest);
  if (s.ghost) { see(B.g, .55); const l = mesh([[ico, '#9ffff0', 0, 0, 0, 0, 0, 0, .16]], glowMat); at(l, 0, 1.6, -4.2); B.g.add(l); addFlame(B.g, 0, 1.45, -4.2, .01); }
  B.g.scale.setScalar(BIG); scene.add(B.g); s.bar = { d: { name: s.name, hp: s.hp }, hp: s.hp }; s.plat = { x: 0, z: 0, ry: 0, hw: 1.95 * WIDE, hd: 5.6 * WIDE, y: DECK_Y };
  let ok = 0; for (let t = 0; t < 60 && !ok; t++) { ok = 1; for (let i = 0; i < 24; i++) { const a = i * PI / 12, h = groundAt(s.cx + Math.sin(a) * s.r, s.cz + Math.cos(a) * s.r); if (h > -4) { ok = 0; s.cx -= Math.sin(a) * 1.5; s.cz -= Math.cos(a) * 1.5; s.r = Math.max(16, s.r - .4); } } }
}
function resetShip(s) { if (s.foes) for (const f of s.foes) if (!f.dead) dropFoe(f, 1e9); s.foes = null; const i = platforms.indexOf(s.plat); if (i >= 0) platforms.splice(i, 1); if (bossNow === s.bar) bossNow = null; if (H.deck === s) H.deck = null; const a = Math.random() * 6.28; Object.assign(s, { state: s.ghost ? 'gone' : 'sail', a, x: s.cx + Math.sin(a) * s.r, z: s.cz + Math.cos(a) * s.r, ry: a + PI / 2, v: 0, cd: 3, wait: 0, away: 0, sink: 0, looted: 0, fade: 0, taken: {}, down: {}, key: 0, woke: 0, alarm: 0, time: undefined, seen: 0, asked: 0 }); s.bar.hp = s.hp; s.chest.visible = true; s.B.sail.visible = true; }
function resetPirates() { closeHold(); H.deck = null; SHIPS.forEach(resetShip); SHIPS.forEach(s => s.B.g.visible = s.state !== 'gone'); }
const inShip = (s, x, z, w = 0) => { const dx = x - s.x, dz = z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry); return Math.abs(dx * c - dz * n) < 2.6 * WIDE + w && Math.abs(dx * n + dz * c) < 8.6 * WIDE + w; };
const onShip = (s, a, b) => [s.x + a * Math.cos(s.ry) + b * Math.sin(s.ry), s.z - a * Math.sin(s.ry) + b * Math.cos(s.ry)];
const footing = (f, x, z) => { if (!f.deck) return groundAt(x, z); if (f.deck.hold) return f.deck.y; const s = f.deck, dx = x - s.x, dz = z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry); return Math.abs(dx * c - dz * n) < 1.8 * WIDE && Math.abs(dx * n + dz * c) < 5.4 * WIDE ? DECK_Y : -9; };
function keepOnDeck(f) { if (f.deck.hold) return f.deck.clamp(f); const s = f.deck, dx = f.x - s.x, dz = f.z - s.z, c = Math.cos(s.ry), n = Math.sin(s.ry); [f.x, f.z] = onShip(s, clamp(dx * c - dz * n, -1.75 * WIDE, 1.75 * WIDE), clamp(dx * n + dz * c, -5.3 * WIDE, 5.3 * WIDE)); }

// ---------- cannons ----------
function fireBall(x, y, z, tx, ty, tz, o) { const d = Math.max(3, Math.hypot(tx - x, tz - z)), v = 30, t = d / v; shoot({ x, y, z, vx: (tx - x) / d * v, vz: (tz - z) / d * v, vy: (ty - y) / t + 6 * t, grav: 12, c: '#2b2b33', s: .3, life: 4, ball: 1, ...o }); puff(x, y, z, ['#e9e6df', '#b8b4ac'], 10, 2, 1.5, 1.4, .8, -.4); SFX.boom(); }
function hitShip(sh) { for (const s of SHIPS) if (['sail', 'hunt', 'stuck'].includes(s.state) && sh.y < 10 && inShip(s, sh.x, sh.z, .3)) { s.kick = 1; const n = Math.round(sh.dmg); if (s.state !== 'stuck') { s.bar.hp -= n; s.state = 'hunt'; floatText(sh.x, 5, sh.z, n); if (s.bar.hp <= 0) { s.bar.hp = 0; s.state = 'stuck'; s.v = 0; s.B.sail.visible = false; SFX.big(); puff(s.x, 5, s.z, ['#2b2b33', s.sail, '#ff8a2a'], 40, 6, 5, 2, 1.2); toast('Her sails are gone! Get close and press E to jump aboard'); } } puff(sh.x, sh.y, sh.z, ['#8a6242', '#ff9a3a'], 12, 4, 4, 1, .7); SFX.hit(); return true; } return false; }
// Too small for cannons, or no cannons yet? Then you shoot your own bow, staff or pistol from the boat.
const boatGuns = b => b.k === 'big' || b.k === 'kraken' || b.k !== 'row' && !!S.own.cannon;
const boatShot = () => W().kind ? S.weapon : Object.keys(WEAPONS).filter(k => WEAPONS[k].kind && S.own[k]).sort((a, b) => WEAPONS[b].dmg - WEAPONS[a].dmg)[0] || null;
function shootFromBoat() {
  const k = boatShot(); if (!k) { H.fire = 1.5; return toast('To shoot from a boat, make a Hunting bow at a forge: 8 wood, 3 hide and 1 copper bar' + (H.boat.k === 'row' ? '' : '. Or make ship cannons')); }
  const was = S.weapon, yaw = H.yaw; S.weapon = k; H.fire = (W().time || .46) * 1.25; H.aim = aim(38, .45); H.calm = 0; loose(); S.weapon = was; H.yaw = yaw; H.cast = .25;
}
function fireCannons() {
  const b = H.boat; if (!b || (H.fire || 0) > 0) return; if (!boatGuns(b)) return shootFromBoat();
  H.fire = 1.1; const [fx, fz] = ptrDir(), a = Math.atan2(fx, fz); let t = null, bs = .55; for (const s of SHIPS) { if (s.state !== 'hunt' && s.state !== 'sail') continue; const d = dist2(s.x, s.z, b.x, b.z), e = Math.abs(angDiff(Math.atan2(s.x - b.x, s.z - b.z), a)); if (d < 62 && e < bs) { bs = e; t = [s.x + Math.sin(s.ry) * s.v * d / 30, 1.8, s.z + Math.cos(s.ry) * s.v * d / 30]; } }
  if (!t) { const f = aim(50, .45); t = f ? [f.x, f.y + f.h * .4, f.z] : [b.x + fx * 38, 0, b.z + fz * 38]; } for (const q of b.k === 'ship' ? [-1, 0, 1] : [-.5, .5]) fireBall(b.x + fx * 1.6 + Math.sin(b.ry) * q * 1.4, H.y + 1.1, b.z + fz * 1.6 + Math.cos(b.ry) * q * 1.4, t[0] + Math.sin(b.ry) * q * 1.6, t[1], t[2] + Math.cos(b.ry) * q * 1.6, { dmg: b.k === 'ship' ? 22 : 20, blast: 1.6 }); kickBoat(b, -fx, -fz, .5); cam.shake = calm ? 0 : .25;
}

// ---------- jumping aboard ----------
function jumpAboard(s) {
  const b = H.boat; if (!b) return; s.state = 'held'; s.v = 0; s.B.sail.visible = false; Object.assign(s.plat, { x: s.x, z: s.z, ry: s.ry, y: DECK_Y }); if (!platforms.includes(s.plat)) platforms.push(s.plat);
  const side = (b.x - s.x) * Math.cos(s.ry) - (b.z - s.z) * Math.sin(s.ry) > 0 ? 1 : -1;[b.x, b.z] = onShip(s, side * 4.7 * WIDE, .5); b.ry = s.ry; b.v = 0; H.boat = null; H.deck = s; H.lastBoat = b;[H.x, H.z] = onShip(s, side * 2.1, -.6); H.y = DECK_Y; H.vy = 0; H.yaw = s.ry; H.inv = 1; cam.yaw = s.ry + PI; s.away = 0;
  s.foes = s.crew.map((type, i) => { const [x, z] = onShip(s, (i % 2 ? 1.3 : -1.3), 3.4 + i * 1.3), f = makeFoe({ type, x, z, wait: 1e9 }); f.deck = s; f.y = DECK_Y; f.yaw = s.ry + PI; f.st = 'chase'; f.cd = 1 + i * .5; if (s.id === 'p2') { f.guard = { see: 0, sleep: i !== 1, walk: 1, z0: f.z, dir: 1, wait: 0 }; f.yaw = s.ry; } return f; }); s.alarm = 0; deckProps(s); SFX.roar(); banner(s.name, s.id === 'p2' ? 'They have not seen you. Walk softly to the hatch' : s.ghost ? 'The lost sailors turn to look at you' : s.id === 'p3' ? 'She is leaking badly. Get below, quickly' : 'Fight the crew, then take their treasure');
}
function shipLoot(s) {
  if (s.looted) return; s.looted = 1; s.chest.visible = false; const L = s.id === 'cap' ? { coin: 250, dbar: 2, gbar: 3, map: 2 } : s.ghost ? { coin: 120, crystal: 6, mbar: 2, map: 1 } : { coin: 90, [['ibar', 'kbar', 'gbar'][Math.random() * 3 | 0]]: 3, hpot: 2, meat: 3, ...(Math.random() < .6 ? { map: 1 } : {}) };
  for (const k in L) give(k, k === 'map' ? L[k] : Math.round(L[k] * lootMul(heroRank()))); const [x, z] = onShip(s, 0, -2.4 * BIG); puff(x, DECK_Y + .8, z, ['#ffd257', '#fff3b0'], 40, 3, 6, 1.1, 1.2); SFX.big(); S.flags['ship_' + s.id] = 1;
  if (s.ghost && !S.flags.bell) { S.flags.bell = 1; banner('An old village bell', 'Scratched on the side: Hollowmere, on the shore of Greenhollow'); } else banner('Pirate treasure!', 'There is more below deck'); save();
}
function shipNear() { if (!H.boat) return null; for (const s of SHIPS) if (['sail', 'hunt', 'stuck'].includes(s.state) && dist2(s.x, s.z, H.boat.x, H.boat.z) < (H.boat.k === 'big' ? 30 : 15)) return { k: 'grapple', o: s, text: 'Jump aboard' }; return null; }
function pirateNear(t) { const s = H.deck; if (s && !H.hold && s.state === 'held' && !s.looted && s.foes && s.foes.every(f => f.dead)) { const [x, z] = onShip(s, 0, -2.4 * BIG); t({ x, z, box: [DECK_Y, DECK_Y + .9, .7] }, dist2(x, z, H.x, H.z), 3, 'shiploot', 'Open the treasure chest', -4); } }
function shoreBoat(b) { // after a fall, bring the boat to the nearest shore
  const l = landAt(H.x, H.z) || LANDS[0], a = l.id === 'green' ? .16 : Math.atan2(H.x - l.x, H.z - l.z); let d = dist2(H.x, H.z, l.x, l.z); while (d < 220 && groundAt(l.x + Math.sin(a) * d, l.z + Math.cos(a) * d) > -1.7) d++; b.x = l.x + Math.sin(a) * (d + 2); b.z = l.z + Math.cos(a) * (d + 2); b.ry = a; b.v = 0; toast('Your boat drifted to the shore nearby');
}

function stepPirates(dt) {
  H.fire = Math.max(0, (H.fire || 0) - (H.ride ? 0 : dt)); for (const b of boats) if (S.own.cannon && !b.guns && b.k !== 'row') { b.guns = 1; for (const q of [1, -1]) for (const z of b.k === 'ship' ? [-.9, .9] : [-.4]) { const m = gunModel(); m.position.set(q * (b.k === 'ship' ? 1 : .78), .55, z); m.rotation.y = q * PI / 2; b.B.g.add(m); } }
  if (H.deck && !H.hold && (H.boat || dist2(H.x, H.z, H.deck.x, H.deck.z) > 40)) H.deck = null;
  if (H.deck && !H.ride && !H.hold && H.y > H.deck.plat.y - .7 && H.y < H.deck.plat.y + .7 && H.deck.plat.y > 0) { const o = { deck: H.deck, x: H.x, z: H.z }; keepOnDeck(o); H.x = o.x; H.z = o.z; } // the rails
  for (const s of SHIPS) {
    const g = s.B.g, me = H.boat || (flagOn() ? FS : null) || (H.ride ? H : null), D = dist2(H.x, H.z, s.x, s.z);
    if (s.state === 'gone') { s.wait -= dt; if (s.wait <= 0 && (s.ghost ? nightness > .6 && D > 15 : D > 60)) { const w = s.wait; resetShip(s); s.wait = w; s.state = 'sail'; g.visible = true; } else continue; }
    if (s.ghost) { if (nightness < .4 && s.state !== 'held' && s.state !== 'sink') { s.fade -= dt * .5; if (s.fade <= 0) { resetShip(s); g.visible = false; continue; } } else s.fade = Math.min(1, s.fade + dt * .4); if (Math.random() < .2) puff(s.x + Math.random() * 8 - 4, 1, s.z + Math.random() * 8 - 4, '#9ffff0', 1, .5, 1.2, 1, 1.2, -.3); }
    if (s.state === 'sail' || s.state === 'hunt') {
      const danger = me && D < 75 && dist2(s.x, s.z, s.cx, s.cz) < 170; if (s.state === 'sail' && danger && mode === 'play') { s.state = 'hunt'; if (once('sawpirate')) banner(s.ghost ? 'A ghost ship!' : 'Pirates!', H.boat && H.boat.k === 'kraken' ? 'Ink them, or swim close and smash!' : S.own.cannon ? 'Click to fire your cannons' : 'Sail away, or get close and jump aboard'); else toast(s.name + ' is after you!'); SFX.roar(); }
      if (s.state === 'hunt' && (!me || D > 110 || dist2(s.x, s.z, s.cx, s.cz) > 200)) { s.state = 'sail'; }
      let want; if (s.state === 'hunt') { const to = Math.atan2(H.x - s.x, H.z - s.z), side = angDiff(to, s.ry) > 0 ? -1 : 1; want = D > 27 ? to : D > 15 ? to + side * PI / 2 : to + side * 2.2; } else { s.a = Math.atan2(s.x - s.cx, s.z - s.cz); const o = dist2(s.x, s.z, s.cx, s.cz) - s.r; want = s.a + PI / 2 + clamp(o * .05, -1, 1.2); }
      const bad = a => groundAt(s.x + Math.sin(a) * 18, s.z + Math.cos(a) * 18) > -2.2 || groundAt(s.x + Math.sin(a) * 10, s.z + Math.cos(a) * 10) > -2.2; for (let i = 0; i < 9 && bad(want); i++) want += (i % 2 ? 1 : -1) * (i + 1) * .4;
      s.turn = clamp(angDiff(want, s.ry), -.65, .65); s.ry += s.turn * dt * 1.1; s.v = lerp(s.v, s.sp * (s.state === 'hunt' ? 1 : .6), dt * .6); const nx = s.x + Math.sin(s.ry) * s.v * dt, nz = s.z + Math.cos(s.ry) * s.v * dt; if (groundAt(nx, nz) < -1.4) { s.x = nx; s.z = nz; } else s.v = 0;
      if (H.boat && H.boat.k !== 'big' && D < 7.2) { const a = Math.atan2(H.boat.x - s.x, H.boat.z - s.z), x = s.x + Math.sin(a) * 7.2, z = s.z + Math.cos(a) * 7.2; if (groundAt(x, z) < -.8) { H.boat.x = x; H.boat.z = z; } }
      if (s.state === 'hunt') { s.cd -= dt; if (s.cd < 0 && D < 48 && mode === 'play') { s.cd = s.two ? 2.8 : 3.4; const e = 1 + D * .055; for (let i = 0; i < (s.two ? 2 : 1); i++) { const [x, z] = onShip(s, (angDiff(Math.atan2(H.x - s.x, H.z - s.z), s.ry) > 0 ? 1 : -1) * 2 * WIDE, i * 3 - 1.5); fireBall(x, 2.6, z, H.x + (Math.random() - .5) * e * 2, H.y + .4, H.z + (Math.random() - .5) * e * 2, { foe: 1, dmg: (s.two ? 15 : 12) * foePow('pirate'), blast: 2, c: s.ghost ? '#8fffe8' : '#2b2b33' }); } } if (!bossNow || bossNow === s.bar) bossNow = s.bar; } else if (bossNow === s.bar) bossNow = null;
    } else if (bossNow === s.bar) bossNow = null;
    if (s.state === 'stuck') { if (Math.random() < .3) puff(s.x, 3, s.z, '#5a5560', 1, 1, 2.5, 2, 1.6, -.5); s.away = D > 90 ? s.away + dt : 0; if (s.away > 25) { resetShip(s); continue; } }
    if (s.state === 'held' && !H.hold) { if (s.away > 1.5 && s.looted + Object.keys(s.taken).length > 0 && S.hp > 0) { s.state = 'sink'; s.sink = 3; toast(s.name + ' is going down'); continue; } s.away = D > 13 || H.boat || S.hp <= 0 ? s.away + dt : 0; if (s.away > 14 || D > 60) { resetShip(s); s.state = s.ghost ? 'gone' : 'sail'; g.visible = !s.ghost; s.wait = s.ghost ? 60 : 0; if (S.hp > 0) toast('The ship got away'); continue; } }
    if (s.state === 'sink') { s.sink += dt; const k = smooth(8, 19, s.sink); s.plat.y = DECK_Y - k * 9; if (Math.random() < .5) puff(s.x + Math.random() * 6 - 3, 1.5, s.z + Math.random() * 6 - 3, s.ghost ? '#9ffff0' : ['#ff8a2a', '#5a5560'][Math.random() * 2 | 0], 1, 1, 3, 1.4, 1, -.4); if (s.sink > 19) { resetShip(s); s.state = 'gone'; s.wait = s.id === 'cap' ? 700 : s.ghost ? 500 : 280; g.visible = false; continue; } }
    const y = s.state === 'held' || s.state === 'sink' ? s.plat.y - .63 * BIG - .06 : waveY(s.x, s.z, WIND.value) + .1, still = s.state === 'held' || s.state === 'sink'; g.position.set(s.x, y, s.z); g.rotation.set(still ? 0 : Math.sin(WIND.value * .8 + s.cx) * .025, s.ry, still ? 0 : (s.kick = (s.kick || 0) * (1 - Math.min(1, dt * 1.2))) * Math.sin(WIND.value * 5) * .13 + Math.sin(WIND.value * .7 + s.cz) * .04 - (s.turn || 0) * .08, 'YXZ'); s.B.sail.scale.z = .5 + s.v / 14; s.B.flag.rotation.y = Math.sin(WIND.value * 5) * .3;
    if (s.v > 3 && Math.random() < .5) puff(s.x + Math.sin(s.ry) * 11, y + .3, s.z + Math.cos(s.ry) * 11, '#eafffb', 1, 2.5, 1.6, 1.2, .7, 5);
  }
}
SHIPS.forEach(resetShip); SHIPS.forEach(s => s.B.g.visible = s.state !== 'gone');
