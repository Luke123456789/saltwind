// Bosses, pirates and ghosts grow with the player. Ordinary monsters never do.
// GROW: how strong a player each one was first made for: [weapon, armour]. 1 is a brand new hero.
const GROW = { greyjaw: [1, 1], pirate: [1.5, 1.4], ghost: [1.7, 1.5], captain: [1.8, 1.5], serpent: [1.8, 1.4], jarl: [1.9, 1.6], mother: [1.9, 1.6], colossus: [3, 2.2], dragon: [4.4, 2.8], shade: [4.4, 3], nerith: [5, 3] };
// The best gear you OWN counts, so taking your sword off does not make a boss weaker.
function heroMight() {
  let hit = 0, cut = 0, sh = 0; for (const k in WEAPONS) if (S.own[k]) { const w = WEAPONS[k]; hit = Math.max(hit, w.dmg * (w.n ? 2.2 : 1) * Math.min(1.4, .5 / (w.time || .5)) * (1 + .2 * (S.up[k] || 0))); }
  for (const k in ARMOURS) if (S.own['a_' + k]) cut = Math.max(cut, ARMOURS[k].cut + .04 * (S.up['a_' + k] || 0)); for (const k in SHIELDS) if (S.own['s_' + k]) sh = Math.max(sh, SHIELDS[k].cut);
  return [Math.max(1, hit / 12) * (1 + .03 * S.spells.length + (S.pets.wolf ? .1 : 0) + (S.pets.dragon ? .15 : 0)), maxHp() / 100 / (1 - Math.min(.8, cut + sh * .6))];
}
// 0: as they were. 1: a new move. 2: another one. Good gear and lands that have joined both count.
const heroRank = () => { const s = heroMight()[0] + joined() * .6; return s >= 7 ? 2 : s >= 3.6 ? 1 : 0; };
// Level with you to begin with, then a little ahead for every land that joins (up to a quarter).
function toughen(t) {
  const b = FOES[t], g = GROW[t], k = diff(), base = t === 'nerith' ? k[3] : b.hp * k[4]; if (!g) return { ...b, hp: Math.round(base), pow: 1, rank: 0 };
  const [a, d] = heroMight(), n = joined(), pow = Math.max(1, (d / g[1]) ** .9) * (1 + .03 * n); return { ...b, hp: Math.round(base * Math.max(1, a / g[0]) * (1 + .05 * n)), dmg: b.dmg * pow, pow, rank: Math.max(b.minRank || 0, heroRank()) };
}
const foePow = t => toughen(t).pow, lootMul = r => 1 + .5 * (r || 0);
function setDiff(k) { if (!Object.hasOwn(DIFFS, k)) return; S.diff = k; for (const f of foes) grow(f); }
function grow(f) { const part = f.hp / f.d.hp; f.d = toughen(f.type); f.hp = Math.max(1, Math.round(part * f.d.hp)); if (f.max) f.max = f.d.hp; }

// ---------- new moves ----------
const angTo = f => Math.atan2(H.x - f.x, H.z - f.z), floorY = f => f.d.sea ? 0 : f.deck ? f.y : null;
function mark(f, x, z, wait, c) { const y = floorY(f) ?? groundAt(x, z); tides.push({ x, z, y, t: wait, c, dmg: f.d.dmg * .9 }); ringFx(x, y + .15, z, 3.1, c[0], wait); netMark(x, z, y, wait, c, f.d.dmg * .9); }
const spots = (n, c) => f => { mark(f, H.x, H.z, 1.3, c); for (let i = 1; i < n; i++) { const a = i / (n - 1) * 6.28 + f.t, r = 5 + i % 2 * 2.5; mark(f, H.x + Math.sin(a) * r, H.z + Math.cos(a) * r, 1.3 + i * .12, c); } tone(180, 1.1, 'triangle', .15, 420); };
const line = c => f => { const a = angTo(f); for (let i = 1; i < 8; i++) mark(f, f.x + Math.sin(a) * (2 + i * 3.4), f.z + Math.cos(a) * (2 + i * 3.4), .8 + i * .16, c); tone(160, 1.2, 'triangle', .15, 380); };
const fan = (n, arc, c, v = 12, s = .36) => f => { const a0 = angTo(f), y = (floorY(f) ?? f.y) + 1.7, D = dist2(H.x, H.z, f.x, f.z); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * arc / (n - 1 || 1); shoot({ x: f.x + Math.sin(a) * f.d.r, y, z: f.z + Math.cos(a) * f.d.r, vx: Math.sin(a) * v, vz: Math.cos(a) * v, vy: (H.y + 1 - y) / Math.max(.4, D / v), c, dmg: f.d.dmg * .7, foe: 1, s, life: 2.6 }); } SFX.fire(); };
const leap = f => { const D = dist2(H.x, H.z, f.x, f.z), a = angTo(f), far = Math.min(D, 15), x = f.x + Math.sin(a) * far, z = f.z + Math.cos(a) * far; if (footing(f, x, z) < .35) return; f.leap = { x0: f.x, z0: f.z, x, z, t: 0 }; f.yaw = a; ringFx(x, footing(f, x, z) + .15, z, 3.2, '#ff8a5a', 1.15); tone(240, .6, 'sawtooth', .12, 500); };
const call = (type, n) => f => { if (foes.filter(q => q.brood && !q.dead).length >= n) return leap(f); for (let i = 0; i < n; i++) { const x = f.x + (i ? 3.5 : -3.5), z = f.z + 2, q = makeFoe({ type, x, z, wait: 1e9 }); q.brood = 1; q.st = 'chase'; puff(x, q.y + 1, z, '#ffffff', 14, 3, 3, 1, .7); } SFX.roar(); };
const blink = f => { const c = '#8fffe8'; puff(f.x, f.y + 1, f.z, c, 16, 2, 3, 1, .7); const a = Math.random() * 6.28; f.x = H.x + Math.sin(a) * 1.9; f.z = H.z + Math.cos(a) * 1.9; if (f.deck) keepOnDeck(f); f.yaw = angTo(f); f.cd = .7; puff(f.x, f.y + 1, f.z, c, 16, 2, 3, 1, .7); tone(700, .4, 'sine', .12, 1200); };
const ICE = ['#a9efff', '#ffffff'], BOG = ['#8fd65a', '#c9f59a'], SAND = ['#ffcf7a', '#a86f3f'], SEA = ['#6fe0ff', '#ffffff'], FIRE = ['#ff8a3a', '#ffd257'], BOMB = ['#ff8a3a', '#2b2b33'], GLM = ['#ff8fd0', '#d9b8ff'];
const MOVES = { // [move at rank 1, move at rank 2]
  greyjaw: [leap, call('wolf', 2)], jarl: [line(ICE), fan(7, 1.5, '#a9efff')], mother: [spots(6, BOG), fan(9, 2.4, '#b8f07a', 9)], colossus: [spots(8, SAND), line(SAND)], serpent: [spots(5, SEA), fan(7, 1.3, '#6fe0ff', 16, .5)],
  dragon: [spots(8, FIRE), fan(11, 2.2, '#ff8a2a', 14, .5)], captain: [leap, spots(5, BOMB)], pirate: [fan(1, 0, '#d9e2ea', 15, .2), fan(3, .5, '#d9e2ea', 15, .2)], ghost: [blink, fan(3, .7, '#8fffe8', 10)], shade: [fan(1, 0, '#c9a4ff', 11, .3), blink], nerith: [fan(16, 5.9, '#d9b8ff', 9, .4), line(GLM)] };
// Returns true while it is in the air, so that its normal steps wait.
function newMoves(f, dt) {
  const L = f.leap; if (L) {
    if (f.frz > 0) f.leap = null; else { L.t += dt / 1.15; const k = smooth(.3, 1, L.t); f.x = lerp(L.x0, L.x, k); f.z = lerp(L.z0, L.z, k); if (f.deck) keepOnDeck(f); f.y = footing(f, f.x, f.z); const up = Math.sin(k * PI) * 3.2, g = f.M.g; g.position.set(f.x, f.y + up, f.z); g.rotation.y = f.yaw; f.M.anim(f.t += dt, 0, -1); f.al.visible = L.t < .3;
      if (L.t >= 1) { f.leap = null; f.cd = .9; ringFx(f.x, f.y, f.z, 3.2, '#ffb58a', .4); puff(f.x, f.y + .3, f.z, '#d8c9a8', 18, 6, 3); SFX.boom(); if (mode === 'play' && dist2(f.x, f.z, H.x, H.z) < 3.1 && H.y - f.y < 2) hurtMe(f.d.dmg * 1.1, f.x, f.z); } return true; } }
  const m = MOVES[f.type], r = f.d.rank; if (!m || !r || mode !== 'play' || f.frz > 0) return false; const D = dist2(H.x, H.z, f.x, f.z), on = f.type === 'dragon' ? f.dst === 'ground' && !(f.br > 0) : f.type === 'nerith' ? f.awake : f.st === 'chase'; if (!on || f.calmT > 0) { f.mt = undefined; return false; }
  if (f.mt === undefined) { f.mt = 2.5 + Math.random() * 2.5; if (f.d.champ && !f.told) { f.told = 1; toast(f.d.name + (r > 1 ? ' has grown much stronger, like you' : ' has grown stronger, like you')); } }
  f.mt -= dt; if (f.mt > 0 || f.atk >= 0 || D > (f.d.sea ? 40 : 30)) return false; f.mt = (f.d.champ ? 6.5 : 7.5) - r + Math.random() * 2; f.mi = (f.mi || 0) + 1; m[r > 1 ? f.mi % 2 : 0](f); return !!f.leap;
}
let growT = 0;
function stepGrow(dt) { growT -= dt; if (growT > 0) return; growT = 1; for (const f of foes) if (GROW[f.type] && f.hp >= f.d.hp) grow(f); }
