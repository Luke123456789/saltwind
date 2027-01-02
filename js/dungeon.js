// The Shifting Deep: a dungeon that is different every single time. Every floor is drawn by the game from pieces:
// a start, traps, rooms of monsters, a puzzle that opens the door, a secret room behind a strange wall, a guardian, and stairs down.
// It uses the same letters as the caves. New ones: w swinging blade, Z the stairs down. Secret walls are in def.secrets.
const DTHEMES = [
  { name: 'The Old Cellars', rock: ['#6b6258', '#564e46'], amb: .5, tint: '#ffe0b8', foes: ['spiderling', 'goblin', 'bat'], boss: 'dg0' },
  { name: 'The Bone Halls', rock: ['#6f6660', '#59504b'], amb: .46, tint: '#ffe8d0', foes: ['skeleton', 'bat', 'skeleton'], boss: 'dg1' },
  { name: 'The Frozen Halls', rock: ['#6d8aa8', '#557089'], amb: .58, tint: '#cfe9ff', foes: ['fwolf', 'crablet', 'bat'], boss: 'dg2', deco: 'crystal' },
  { name: 'The Slimy Garden', rock: ['#4a5e58', '#38494a'], amb: .6, tint: '#a8f0d8', foes: ['toadling', 'spore', 'bat'], boss: 'dg3', deco: 'shroom' },
  { name: 'The Fire Pits', rock: ['#6e4034', '#532f28'], amb: .55, tint: '#ffb98a', foes: ['imp', 'skeleton', 'imp'], boss: 'dg4' },
  { name: 'The Sunken Tomb', rock: ['#a8834f', '#8c6a3c'], amb: .55, tint: '#ffe2a8', foes: ['mummy', 'scorpion', 'mummy'], boss: 'dg5', deco: 'urn' },
];
Object.assign(FOES, {
  dg0: { name: 'Grubfang, Lord of the Cellar', model: 'goblin', champ: 1, scale: 2.1, o: FOES.goblin.o, hp: 500, dmg: 20, spd: 4.6, rng: 3.4, aggro: 15, wind: .75, r: 1.1, drop: {} }, dg1: { name: 'The Bone Champion', model: 'boneking', champ: 1, scale: 1.8, hp: 500, dmg: 20, spd: 4.2, rng: 3.6, aggro: 15, wind: .75, r: 1, drop: {} },
  dg2: { name: 'The Ice Guardian', model: 'crab', champ: 1, scale: 2.1, o: { c: '#a9c8e4', d: '#6f93b8', gem: '#e4f8ff' }, hp: 500, dmg: 20, spd: 3.6, rng: 4.2, aggro: 15, wind: .9, r: 1.8, drop: {} }, dg3: { name: 'The Great Gloop', model: 'toad', champ: 1, scale: 2.3, o: { c: '#8f5fb0', d: '#6a4088', y: '#e6c9f4' }, hp: 500, dmg: 20, spd: 3.7, rng: 4, aggro: 15, wind: .85, r: 1.8, drop: {} },
  dg4: { name: 'Cinder, the Pit Dragon', model: 'dragon', champ: 1, scale: .5, o: { c: '#b03a22', d: '#5c1c14', y: '#ff9a3a', w: '#d9602a' }, hp: 500, dmg: 20, spd: 3.9, rng: 5.4, aggro: 15, wind: .9, r: 1.9, drop: {} }, dg5: { name: 'The Forgotten King', model: 'pharaoh', champ: 1, scale: 1.8, hp: 500, dmg: 20, spd: 4, rng: 3.6, aggro: 15, wind: .8, r: 1, drop: {} },
});
Object.assign(MOVES, { dg0: [leap, fan(5, 1.1, '#c9a24a')], dg1: [leap, fan(7, 1.4, '#f4eedd', 11)], dg2: [spots(6, ['#bfe8ff', '#ffffff']), line(['#8fe3ff', '#ffffff'])], dg3: [leap, spots(7, ['#c98fe8', '#e6c9f4'])], dg4: [fan(7, 1.4, '#ff8a2a', 12, .45), line(FIRE)], dg5: [line(['#ffcf7a', '#ffe9a8']), spots(6, ['#ffd257', '#fff3b0'])] });

// ---------- drawing a floor ----------
const DUN = { n: 0, last: -1, seed: 0, guard: null, puz: '' }, DWIDE = 17;
function makeFloor(n, seed = Math.random() * 1e9) {
  const r = rng(seed | 0), ri = (a, b) => a + Math.floor(r() * (b - a + 1)), pick = L => L[Math.floor(r() * L.length)], M = [], darts = [], secrets = [], row = () => { M.push(Array(DWIDE).fill('#')); return M.length - 1; }; let cx = 8, rolled = 0, lastTrap = '';
  let ti = ri(0, DTHEMES.length - 1); if (ti === DUN.last) ti = (ti + 1) % DTHEMES.length; const th = DTHEMES[ti];
  const down = (k, ch = '.') => { for (let i = 0; i < k; i++) M[row()][cx] = typeof ch === 'string' ? ch : ch[i]; }, across = to => { const j = row(); for (let i = Math.min(cx, to); i <= Math.max(cx, to); i++) M[j][i] = '.'; cx = to; return j; }, farCol = () => cx < 8 ? ri(11, 14) : ri(2, 5);
  const trap = () => {
    const L = ['spike', 'blade', 'dart', 'fall'].concat(!rolled && n > 1 ? ['roll', 'roll'] : []).filter(t => t !== lastTrap), t = lastTrap = pick(L);
    if (t === 'spike') down(6, [...pick(['.xx.x.', '.x.xx.', '.xxx..'])]); if (t === 'blade') down(n > 3 ? 7 : 5, [...(n > 3 ? '.w.w.w.' : '.w.w.')]); if (t === 'fall') { down(1); down(ri(3, 5), 'f'); down(1); }
    if (t === 'dart') { down(1); const from = cx, to = farCol(), j = across(to); darts.push(from < to ? [to + 1, j, -1, 0] : [to - 1, j, 1, 0]); down(1); if (n > 4) { const k = across(from); darts.push(from > to ? [from + 1, k, -1, 0] : [from - 1, k, 1, 0]); down(1); } }
    if (t === 'roll') { rolled = 1; down(1); if (cx !== 2) across(2); const a = row(); [2, 4, 5, 7, 8, 10, 11].forEach(i => M[a][i] = '.'); const b = row(); for (let i = 2; i < 13; i++) M[b][i] = '.'; M[b][13] = 'T'; cx = 11; down(1); }
  };
  // an open room. Returns a way to put things down where nothing is yet, away from the way in and out
  const room = (w, h, holes = 0) => {
    const x0 = clamp(8 - (w >> 1), 1, 15), x1 = Math.min(15, x0 + w - 1); if (cx < x0 || cx > x1) across(clamp(cx, x0 + 1, x1 - 1)); const y0 = M.length, inX = cx; for (let j = 0; j < h; j++) { const q = row(); for (let i = x0; i <= x1; i++) M[q][i] = '.'; } const out = ri(x0 + 1, x1 - 1), used = new Set([inX + ',' + y0, inX + ',' + (y0 + 1), out + ',' + (y0 + h - 1), out + ',' + (y0 + h - 2)]);
    const free = (i, j, gap) => { for (const u of used) { const [a, b] = u.split(',').map(Number); if (Math.abs(a - i) <= gap && Math.abs(b - j) <= gap) return false; } return true; }, put = (ch, pad = 0, gap = 1) => { for (let t = 0; t < 160; t++) { const i = ri(x0 + pad, x1 - pad), j = ri(y0 + pad, y0 + h - 1 - pad); if (!free(i, j, t > 110 ? 0 : gap)) continue; M[j][i] = ch; used.add(i + ',' + j); return [i, j]; } return null; };
    for (let i = 0; i < holes; i++) put('#', 1, 1); cx = out; return { x0, x1, y0, h, put, inX };
  };
  const hideaway = R => { // a secret room at the side of this one
    const left = r() < .5, j = R.y0 + ri(1, R.h - 3), w = left ? R.x0 - 1 : R.x1 + 1, a = left ? w - 1 : w + 1, b = left ? w - 2 : w + 2; if (a < 1 || a > 15 || b < 1 || b > 15) return; for (const k of [0, 1]) { M[j + k][a] = '.'; M[j + k][b] = '.'; } M[j][b] = 'c'; if (M[j][left ? R.x0 : R.x1] === '#') M[j][left ? R.x0 : R.x1] = '.'; secrets.push({ i: w, j, in: left ? 1 : -1, cells: [[a, j], [b, j], [a, j + 1], [b, j + 1], [w, j]] });
  };
  row(); { const j = row(); M[j][cx] = 'S'; } down(2);
  if (n > 1) trap(); { const R = room(9, ri(5, 7), ri(1, 3)); hideaway(R); for (let i = 0; i < (n > 2 ? 2 : 1); i++) R.put('m', 1, 1); if (r() < .6) R.put('o', 0, 1); } trap();
  // the puzzle
  const puz = pick(['plates', 'fire', 'signs', 'key', 'fight']), order = [0, 1, 2, 3].map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]); let gateRow, tip, pr;
  if (puz === 'plates') { const R = room(9, 7); R.put('k', 2, 1); R.put('p', 2, 1); R.put('p', 1, 1); tip = 'Push the block onto one plate, and stand on the other'; } if (puz === 'fire') { const R = room(11, 6, 2); for (let i = 0; i < 3; i++) R.put('b', 0, 2); R.put('m', 1, 1); tip = 'Light all three braziers with your torch'; }
  if (puz === 'signs') { const R = room(13, 7), zc = R.inX < 8 ? R.x1 - 2 : R.x0 + 2; M[R.y0][zc] = 'z'; for (let i = 0; i < 4; i++) { let t = 0, a, b; do { a = ri(R.x0 + 1, R.x1 - 1); b = ri(R.y0 + 2, R.y0 + R.h - 2); } while ((M[b][a] !== '.' || [-1, 0, 1].some(u => [-1, 0, 1].some(v => M[b + v]?.[a + u] === 'n'))) && t++ < 90); M[b][a] = 'n'; } tip = 'Look at the four signs on the wall. Step on them in the same order'; }
  if (puz === 'key') { const R = room(11, 7, 1); for (let i = 0; i < 5; i++) R.put('h', 0, 1); R.put('m', 1, 1); tip = 'Search the big mushrooms for the key'; } if (puz === 'fight') { const R = room(11, 7, 3); pr = M.length; for (let i = 0; i < (n > 3 ? 3 : 2); i++) R.put('m', 1, 1); tip = 'Beat every monster to open the door'; }
  M[gateRow = row()][cx] = 'D'; down(1); if (n > 2) { trap(); const R = room(ri(7, 11), 5, 2); R.put('m', 1, 1); if (r() < .5) R.put('o', 0, 1); } else down(1); if (n > 5) trap();
  { down(1); const R = room(11, 9), c = 8; M[R.y0 + 4][c] = 'q'; M[R.y0 + 8][c - 2] = 'K'; M[R.y0 + 8][c + 2] = 'Z'; } row();
  return { id: 'dun', dun: n, name: 'Floor ' + n, sub: th.name, theme: ti, boss: th.boss, land: 'green', foes: th.foes, rock: th.rock, amb: th.amb, tint: th.tint, deco: th.deco, tip, puz, order, darts, secrets, gateRow, seed, map: M.map(a => a.join('')), loot: dunLoot(n), ox: DGATE.ox, oz: DGATE.oz, ry: DGATE.ry, x: DGATE.x, z: DGATE.z };
}
const dunLoot = n => { const o = { coin: 70 + 30 * Math.min(n, 20), moon: 1 + Math.min(6, n / 2 | 0) }; if (n % 2) o.crystal = 2 + Math.min(8, n); if (n % 3 === 0) o.diamond = 1 + Math.min(5, n / 3 | 0); if (n % 4 === 0) o.gbar = 2; if (n % 5 === 0) o.emerald = 2; return o; };
const vaultLoot = n => [{ coin: 120 + 25 * Math.min(n, 20) }, { diamond: 1 + Math.min(3, n / 4 | 0), coin: 40 }, { emerald: 1 + Math.min(3, n / 5 | 0), coin: 40 }, { drake: 3, coin: 50 }, { gbar: 2, coin: 50 }, { feather: 2, coin: 50 }][Math.random() * 6 | 0];

// ---------- the new pieces ----------
const caveExtraD = caveExtra; caveExtra = function (k, i, j, x, z, y, put, g) {
  caveExtraD(k, i, j, x, z, y, put, g); if (k === 'S') { CAVE.blades = []; CAVE.walls = []; CAVE.stairs = null; }
  if (k === 'w') { put([[box, '#4a3a2c', -1.7, 1.9, 0, 0, 0, 0, .22, 3.8, .3], [box, '#4a3a2c', 1.7, 1.9, 0, 0, 0, 0, .22, 3.8, .3], [box, '#4a3a2c', 0, 3.75, 0, 0, 0, 0, 3.7, .26, .34]]); const m = mesh([[cyl(.05, .05, 2.5, 6), '#5b5f6b', 0, -1.25, 0], [cyl(.95, .95, .09, 14, 1), '#c3c9d2', 0, -2.6, 0, PI / 2, 0, 0, 1, 1, .62], [box, '#8a2a2a', 0, -2.15, 0, 0, 0, 0, .34, .34, .16]]); m.position.set(x, y + 3.65, z); g.add(m); CAVE.blades.push({ x, z, m, o: j * 1.1, was: 0 }); }
  if (k === 'Z') { put([[box, '#15121a', 0, .02, 0, 0, 0, 0, 2.9, .06, 2.9], ...[0, 1, 2, 3].map(q => [box, q % 2 ? '#8f8a9c' : '#77728a', 0, .28 - q * .07, 1.1 - q * .6, 0, 0, 0, 2.5, .12, .55]), ...[-1.45, 1.45].map(q => [box, '#5b5668', q, .3, 0, 0, 0, 0, .2, .6, 3])]); const l = put([[cone(.35, .7, 4), '#ffd257', 0, 2, 0, PI]], glowMat); l.visible = false; CAVE.stairs = { x, z, l, box: [.1, 1.4, 1.4] }; }
};
function openSecret(w) { if (w.open) return; w.open = 1; CAVE.grid[w.j][w.i] = '.'; buildRock(); CAVE.g.remove(w.m); SFX.boom(); SFX.good(); const [x, z] = midOf(w.i, w.j); puff(x, CAVE.y + 1.4, z, ['#8f8a80', '#ffd257'], 44, 5, 4, 1.8, 1.1); if (!calm) cam.shake = .3; banner('A secret room!', ''); S.dun.sec++; }

// ---------- the way in ----------
const DGATE = (() => { const p = clearSpot('green', -58, -42, 3.6), ry = Math.atan2(0 - p.x, 28 - p.z), a = '#5f5a68', b = '#4b4656', g = grp(mesh([[ico1, b, 0, 1.6, -1.5, .2, .3, 0, 3, 2.4, 1.8], [ico1, a, -2.1, .9, -.5, 1, 0, 0, 1.2, 1.5, 1.2], [ico1, a, 2.1, .9, -.5, 0, 1, 0, 1.2, 1.5, 1.2], [ico1, '#e9e2cf', 0, 2.9, .3, 0, 0, 0, 1.5, 1.25, 1.1], [box, '#e9e2cf', 0, 1.9, .55, 0, 0, 0, 1.9, .5, .8], [ico, '#2b2230', -.55, 2.85, 1.15, 0, 0, 0, .36, .42, .3], [ico, '#2b2230', .55, 2.85, 1.15, 0, 0, 0, .36, .42, .3], [cone(.16, .34, 3), '#2b2230', 0, 2.4, 1.32], ...[-.7, -.35, 0, .35, .7].map(x => [box, '#fffaf0', x, 1.58, .85, 0, 0, 0, .24, .32, .16]), [box, '#07060a', 0, .8, .25, 0, 0, 0, 2, 1.7, 1.2]]), mesh([[ico, '#c9a4ff', -.55, 2.85, 1.34, 0, 0, 0, .13], [ico, '#c9a4ff', .55, 2.85, 1.34, 0, 0, 0, .13]], glowMat)); addFlame(g, -1.8, 1.6, 1.3, .4); addFlame(g, 1.8, 1.6, 1.3, .4); place(g, p.x, p.z, ry, -.15); for (const [q, w, r] of [[-2, -.5, 1.3], [2, -.5, 1.3], [0, -1.4, 1.8]]) addSolid(...turn(p.x, p.z, ry, q, w), r, 0); const [ox, oz] = turn(p.x, p.z, ry, 0, 3.6), [dx, dz] = turn(p.x, p.z, ry, 0, 1.4); return { x: p.x, z: p.z, ox, oz, dx, dz, ry, box: [.2, 3, 1.3] }; })();
function cleanDun() { const d = S.dun && typeof S.dun === 'object' ? S.dun : {}; S.dun = { best: clamp(d.best | 0, 0, 999), sec: clamp(d.sec | 0, 0, 1e5) }; }
const dunStarts = () => { const L = [1]; for (let n = 4; n <= S.dun.best && L.length < 7; n += 3) L.push(n); return S.dun.best > 22 ? [1, ...Array.from({ length: 6 }, (_, i) => 1 + 3 * ((S.dun.best - 1) / 3 - 5 + i | 0)).filter(v => v > 1)] : L; };
PANELS.dun = () => ['The Shifting Deep', `<p class="big">Nobody has ever seen the same floor twice. The walls move every time.</p><p>Watch for traps, solve the puzzle to open the door, and beat the guardian. The deeper you go, the better the treasure.</p><p><b>Look for a wall with glowing scratches.</b> There is a secret room behind it.</p>${S.dun.best ? `<p>The deepest you have been is <b>floor ${S.dun.best}</b>. You have found <b>${S.dun.sec}</b> secret rooms.</p>` : ''}<div class="act">${dunStarts().map((n, i, L) => `<button data-dun="${n}" class="${i === L.length - 1 ? 'go' : ''}">${n === 1 ? 'Start at floor 1' : 'Floor ' + n}</button>`).join('')}</div>`];
document.addEventListener('click', e => { const b = e.target.closest('[data-dun]'); if (!b || panel !== 'dun') return; const n = +b.dataset.dun; closePanel(); if (dunStarts().includes(n)) goFloor(n); });
function goFloor(n, seed) {
  if (NET.on) return toast('The walls only move for one player. Leave your friend first'); for (const k in S.flags) if (k.startsWith('cv_dun')) delete S.flags[k]; if (S.caves) delete S.caves.dun; const d = makeFloor(n, seed); DUN.n = n; DUN.last = d.theme; DUN.guard = null; enterCave(d); S.dun.best = Math.max(S.dun.best, n);
  let ci = 0; for (const o of CAVE.chests) if (!o.boss) { o.id = 'cv_dun_v' + ci++; o.loot = vaultLoot(n); o.lid.rotation.x = 0; } else o.lid.rotation.x = 0;
  for (const s of d.secrets) { const [x, z] = midOf(s.i, s.j), px = x + s.in * CELL * .5, m = mesh([[-.5, 1.5, .3], [0, 1.1, -.2], [.45, 1.6, .15]].map(([b, h, t]) => [box, '#d9b8ff', 0, 1.5, b, t, 0, 0, .05, h * .75, .06]), glowMat); m.position.set(px + s.in * .32, CAVE.y, z); CAVE.g.add(m); CAVE.walls.push({ ...s, m, x: px, z, box: [.3, 2.4, 1.1] }); }
  const a = heroMight()[0], soft = 1 - cutAll(); for (const f of CAVE.foes) { const g = f.d.champ; f.d = { ...f.d, hp: Math.round(24 * a * (g ? Math.min(22, 7 + n * 1.1) : Math.min(2.6, .85 + n * .09))), dmg: maxHp() * (g ? Math.min(.2, .09 + n * .008) : Math.min(.15, .055 + n * .006)) / soft, pow: 1 }; f.hp = f.d.hp; if (g) { f.rush = 1; f.downed = guardDown; DUN.guard = f; } }
  DUN.room = CAVE.foes.filter(f => d.puz === 'fight' && !f.d.champ && cellAt(f.x, f.z)[1] < d.gateRow && cellAt(f.x, f.z)[1] > d.gateRow - 9); DUN.block = bodies.filter(b => b.deck === CAVE && b.m > 100).map(b => ({ b, x: b.p.x, z: b.p.z, t: 0 })); if (!(S.buffs.torch > 0)) { S.buffs.torch = 240; CAVE.was = true; } later(3.5, () => { if (H.cave === d) hint(d.tip); }); save();
}
function guardDown(f) {
  const x = f.x, z = f.z; puff(x, f.y + f.h * .4, z, ['#ffffff', '#ffe9a8', '#c9a4ff'], 50, 8, 6, 2, 1); SFX.big(); dropFoe(f, 1e9); corpse(f, 0, 0); if (bossNow === f) bossNow = null; for (const q of [...foes]) if (q.brood) dropFoe(q, 1e9); S.hp = Math.min(maxHp(), S.hp + maxHp() * .35); banner('The guardian is beaten!', 'Open the chest, then go down the stairs'); if (!CAVE.open) openGate(); save();
}

// ---------- things to use, and every moment ----------
const caveNearD = caveNear; caveNear = function (t) { if (!H.cave) t(DGATE, dist2(DGATE.dx, DGATE.dz, H.x, H.z), 3, 'dunin', 'Go into the Shifting Deep', -1.5); caveNearD(t); if (!H.cave || !H.cave.dun) return; for (const w of CAVE.walls) if (!w.open) t(w, dist2(w.x, w.z, H.x, H.z), 2.1, 'secret', 'Push the strange wall', -1); const s = CAVE.stairs; if (s && bossGone()) t(s, dist2(s.x, s.z, H.x, H.z), 2.6, 'dundown', `Go down to floor ${H.cave.dun + 1}`, -1); };
const caveUseD = caveUse; caveUse = function (k, o) { if (k === 'dunin') { openPanel('dun'); return true; } if (k === 'secret') { openSecret(o); return true; } if (k === 'dundown') { const n = H.cave.dun + 1; $('fade').className = 'on'; $('fadeText').textContent = ''; goFloor(n); setTimeout(() => $('fade').className = '', 250); return true; } return caveUseD(k, o); };
const stepExtraD = stepExtra; stepExtra = function (dt, ci, cj) {
  stepExtraD(dt, ci, cj); if (!H.cave || !H.cave.dun) return; const live = mode === 'play' && S.hp > 0;
  for (const b of CAVE.blades) { const a = Math.sin(CAVE.t * 2.3 + b.o) * 1.2; b.m.rotation.z = a; const bx = b.x + Math.sin(a) * 2.6, by = CAVE.y + 3.65 - Math.cos(a) * 3.2; if (Math.sign(a) !== b.was) { b.was = Math.sign(a); if (dist2(b.x, b.z, H.x, H.z) < 11) hiss(.28, 900, .13, 2200); } if (live && Math.abs(H.z - b.z) < .7 && Math.abs(H.x - bx) < 1.05 && by < H.y + 1.5) hurtMe(maxHp() * .12 / (1 - cutAll()), bx, b.z - .4); }
  for (const w of CAVE.walls) if (!w.open) { for (const [i, j] of w.cells) CAVE.seen.delete(i + ',' + j); w.m.scale.setScalar(1 + Math.sin(CAVE.t * 3) * .05); if (Math.random() < .03 && dist2(w.x, w.z, H.x, H.z) < 12) puff(w.x, CAVE.y + 1.3, w.z, '#d9b8ff', 1, .4, .8, .6, .9, -.2); }
  if (CAVE.stairs) { const on = bossGone(), l = CAVE.stairs.l; l.visible = on; l.position.y = CAVE.y + Math.sin(CAVE.t * 4) * .15; } if (!CAVE.open && DUN.room.length && DUN.room.every(f => f.dead)) openGate();
  for (const o of DUN.block) { const b = o.b, [i, j] = cellAt(b.p.x, b.p.z), on = CAVE.plates.some(p => Math.abs(b.p.x - p.x) < 1.3 && Math.abs(b.p.z - p.z) < 1.3), stuck = !on && !CAVE.open && dist2(b.p.x, b.p.z, o.x, o.z) > 2 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => rockAt(i + u, j + v)); o.t = stuck ? o.t + dt : 0; if (o.t > 7) { o.t = 0; puff(b.p.x, CAVE.y + .8, b.p.z, '#d9b8ff', 20, 3, 3, 1, .8); Object.assign(b.p, { x: o.x, y: CAVE.y + .78, z: o.z }); b.v.set(0, 0, 0); b.w.set(0, 0, 0); b.q.set(0, 0, 0, 1); b.asleep = false; puff(o.x, CAVE.y + .8, o.z, '#d9b8ff', 20, 3, 3, 1, .8); toast('The block moved back by magic'); } }
};
