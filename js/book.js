// The adventure book: one goal to do next with a small clue, clues about hidden things, and everything you have found so far.
// S.book = { go: the goal you picked, prize: how many page prizes you have taken }
const hasF = k => !!S.flags[k], bagHas = (o, s = 1) => Object.entries(o).every(([k, n]) => (S.inv[k] || 0) >= n * s);
const GOALS = [ // id, what to do, a small clue, when it is done, when it makes sense to show it
  ['tools', 'Get an axe and a pickaxe', 'Somebody by the water has old ones to give away.', () => !needTools()],
  ['boat', 'Get your first boat', 'Tobin has a rowing boat with a hole in it.', () => boats.some(b => !b.show) || hasF('sailed')],
  ['home', 'Find your own island', 'Tobin says it is green, empty, and to the south-west.', () => hasF('land_home')],
  ['mine', 'Go down the old mine', 'It is on your own island. Look for a wooden wheel on tall legs.', () => hasF('saw_mine')],
  ['wolf', 'Make friends with a wolf', 'Wolves love meat. Hesta sells it.', () => !!S.pets.wolf],
  ['green', 'Win over Greenhollow', 'Talk to Maren. Open Lands to see what the village needs.', () => hasF('j_green')],
  ['crit', 'Find a magic creature', 'Something is crying on a beach in Greenhollow.', () => CIDS.some(critOwn)],
  ['cave', 'Beat a cave boss', 'There is a cave in the west of Greenhollow. Take torches.', () => CAVEBOSS.some(b => hasF('x_' + b))],
  ['level', 'Finish a secret level', 'Listen for a tiny tune, then look for a very little door.', () => lvDone() > 0],
  ['lands', 'See all five lands', 'North is ice, west is bog, south is sand, and east is on fire.', () => REALMS.every(r => hasF('land_' + r.id))],
  ['pirate', 'Beat a pirate ship', 'You need cannons first. Aim ahead of her, not at her.', () => SHIPS.some(s => hasF('ship_' + s.id))],
  ['ship', 'Build your giant ship', 'There is a table with plans on a beach on your island.', () => bigReady()],
  ['trip', 'Go on a treasure trip', 'Ask the first mate on your giant ship.', () => (S.trips || 0) > 0, () => bigReady()],
  ['town', 'Change a whole village', 'When a land has joined you, look for a glowing post near its leader.', () => VIDS.some(id => S.town && S.town[id])],
  ['spider', 'Beat the Crystal Queen', 'Fix the mine cart. It is on the lift screen, when your lift goes to the bottom.', () => hasF('x_crystalqueen'), () => hasF('saw_mine')],
  ['egg', 'Hatch a dragon', 'High up on the burning island there is a nest.', () => !!S.pets.dragon],
  ['five', 'Win over all five lands', 'Every leader needs something. Open Lands to see.', () => joined() === 5],
  ['unite', 'Bring everyone together', 'Go back to Maren.', () => hasF('united'), () => joined() === 5],
  ['gate', 'Go through the strange gate', 'An old stone ring in Greenhollow is missing its stones.', () => hasF('x_shadowme')],
  ['wyrm', 'Beat the First Dragon', 'It sleeps past the shadow realm.', () => hasF('x_wyrmking'), () => hasF('x_shadowme')],
  ['myth', 'Make your own one-of-a-kind weapon', 'The First Dragon guards a hot forge.', () => !!S.myth, () => hasF('x_wyrmking')],
  ['sky', 'Visit the sky islands', 'Past the dragon realm, or on the back of a strong dragon.', () => hasF('sky')],
  ['six', 'Find all six magic creatures', 'Your Pets screen has a clue for each one.', () => CIDS.every(critOwn)],
  ['lv6', 'Finish every secret level', 'One in each land, and one very high up.', () => lvDone() === LEVELS.length],
  ['chests', 'Find every hidden chest', 'The clues below will help.', () => CHESTS.every(c => hasF(c.id))],
];
function cleanBook() { const b = S.book, o = { go: '', prize: 0, t: 0, at: '' }; if (b && typeof b === 'object') { if (GOALS.some(g => g[0] === b.go)) o.go = b.go; o.prize = clamp(b.prize | 0, 0, BPRIZE.length); if (GOALS.some(g => g[0] === b.at) && Number.isFinite(b.t)) { o.at = b.at; o.t = clamp(b.t, 0, S.played); } } S.book = o; S.trips = Number.isFinite(S.trips) ? clamp(S.trips | 0, 0, 1e6) : 0; }
const goalsLeft = () => GOALS.filter(g => !g[3]() && (!g[4] || g[4]())), goalNow = () => { const L = goalsLeft(); return S.book && L.find(g => g[0] === S.book.go) || L[0] || null; };

// ---------- clues ----------
// A clue says which part of which land, and never the exact place.
function whereIs(x, z) { const l = landAt(x, z) || LANDS.reduce((a, b) => dist2(a.x, a.z, x, z) < dist2(b.x, b.z, x, z) ? a : b), dx = (x - l.x) / l.r, dz = (z - l.z) / l.r, h = groundAt(x, z), side = Math.hypot(dx, dz) < .22 ? 'near the middle' : 'in the ' + [Math.abs(dz) > .2 ? dz < 0 ? 'north' : 'south' : '', Math.abs(dx) > .2 ? dx < 0 ? 'west' : 'east' : ''].filter(Boolean).join('-'); return { l, text: `${side}${h > 16 ? ', high up' : h < 1.6 ? ', close to the water' : ''}` }; }
function cluesNow() { const L = [], add = (kind, x, z, what) => { const w = whereIs(x, z); if (!w.l.islet && !hasF('land_' + w.l.id) && !w.l.own) return; L.push({ d: dist2(x, z, H.x, H.z), t: w.l.islet && !hasF('land_' + w.l.id) ? `${what} on a small island you have not found yet.` : `${what} in <b>${w.l.name}</b>, ${w.text}.` }); };
  for (const c of CHESTS) if (!hasF(c.id) && (c.id !== 'c16' || RUIN.open)) add('chest', c.x, c.z, 'A hidden chest'); for (const l of LEVELS) if (!lvS(l.id).done && l.land !== 'sky') add('door', l.x, l.z, 'A very little door'); for (const c of CAVES) if (!hasF('x_' + c.boss)) add('cave', c.x, c.z, hasF('saw_' + c.id) ? 'A cave boss you have not beaten' : 'A dark cave'); for (const id in CW) if (critWild(id) && id !== 'whale') add('crit', CW[id].x, CW[id].z, 'A magic creature');
  L.sort((a, b) => a.d - b.d); const seen = {}; return L.filter(c => { const k = c.t.split(' in ')[0]; seen[k] = (seen[k] || 0) + 1; return seen[k] < 3; }).slice(0, 4); }

// ---------- what you have found ----------
const PAGES = () => { const n = (L, f) => [L.filter(f).length, L.length], isl = LANDS.filter(l => l.islet); return [
  ['Lands and islands', ...n([...REALMS.map(r => landById[r.id]), landById.home, ...isl], l => hasF('land_' + l.id))], ['Lands that joined you', joined(), 5], ['Hidden chests', ...n(CHESTS, c => hasF(c.id))], ['Secret levels', ...n(LEVELS, l => lvS(l.id).done)], ['Cave bosses', ...n(CAVES, c => hasF('x_' + c.boss))], ['Big bosses', ...n([...CHAMPS.map(c => c[0]), 'captain', 'shadowme', 'wyrmking', 'crystalqueen'], b => hasF('x_' + b))],
  ['Boss weapons', bwN(), BWID.length], ['Magic creatures', ...n(CIDS, critOwn)], ['Bones in your mine', S.dig ? S.dig.f.reduce((a, f) => a + [0, 1, 2].filter(b => f.b >> b & 1).length, 0) : 0, DFL.length * BONEN], ['Choices you made', ...n([...FIDS, ...VIDS], id => fst(id) || S.town && S.town[id])], ['Kinds of things built', ...n(BUILDS, b => hasF('b_' + b.id))]]; };
const bookPart = () => { const P = PAGES(); return P.reduce((a, p) => a + Math.min(1, p[1] / p[2]), 0) / P.length; };
const BPRIZE = [[.15, { coin: 100, hpot: 3 }], [.3, { coin: 250, map: 1 }], [.5, { coin: 500, diamond: 2 }], [.7, { coin: 900, moon: 6 }], [.9, { coin: 1500, diamond: 6 }], [1, { coin: 5000 }]];
const bar2 = (n, of) => `<i class="bk"><u style="width:${Math.round(Math.min(1, n / of) * 100)}%"></u></i>`;
const PANELS_BOOK = () => {
  const g = goalNow(), L = goalsLeft().filter(x => x !== g).slice(0, 3), C = cluesNow(), pt = bookPart(), nx = BPRIZE[S.book.prize], can = nx && pt >= nx[0];
  return ['Book', `${BADGEHTML()}${TALEHTML()}${rivHtml()}${FAVHTML()}${g ? `<section class="sixth"><h3>Something else to do</h3><p class="big"><b>${g[1]}</b></p><p>Clue: ${g[2]}</p></section>${L.length ? `<p>Or pick one of these:</p><div class="chips">${L.map(x => `<button data-goal="${x[0]}">${x[1]}</button>`).join('')}</div>` : ''}` : '<section class="sixth"><h3>You did it all!</h3><p class="big">Every goal in the book is done. You are a true hero of Saltwind.</p></section>'}
  <h3>Things still hidden</h3>${C.length ? `<ul class="steps">${C.map(c => `<li><span>${c.t}</span></li>`).join('')}</ul>` : '<p>Nothing left to find in the lands you have seen. Sail somewhere new!</p>'}
  ${BOSSHTML()}<h3>Your book is ${Math.floor(pt * 100)}% full</h3>${bar2(pt, 1)}${nx ? `<div class="act"><button data-goal="prize" class="${can ? 'go' : ''}" ${can ? '' : 'disabled'}>${can ? 'Take your prize!' : `Next prize at ${Math.round(nx[0] * 100)}%`}</button></div>` : '<p>You have won every prize.</p>'}
  <div class="bkp">${PAGES().map(([t, n, of]) => `<div class="${n >= of ? 'ok' : ''}"><span>${t}</span><b>${n >= of ? 'All ' + of : n + ' of ' + of}</b>${bar2(n, of)}</div>`).join('')}</div>`]; };
document.addEventListener('click', e => { const b = e.target.closest('[data-goal]'); if (!b || panel !== 'book') return; const k = b.dataset.goal; if (k === 'prize') { const p = BPRIZE[S.book.prize]; if (!p || bookPart() < p[0]) return SFX.no(); S.book.prize++; for (const i in p[1]) give(i, p[1][i]); SFX.big(); toast(S.book.prize === BPRIZE.length ? 'You filled the whole book!' : 'A prize for a great explorer'); } else if (GOALS.some(g => g[0] === k)) { S.book.go = k; SFX.good(); } refresh(); save(); });
let bookT = 2, bookWas = null; function stepBook(dt) { bookT -= dt; if (bookT > 0 || !S.book || mode !== 'play') return; bookT = 1.5; const g = goalNow(), id = g ? g[0] : ''; if (bookWas && bookWas !== id && !panel) { const w = GOALS.find(x => x[0] === bookWas); if (w && w[3]()) { toast('Book: ' + w[1] + '. Done!'); tone(660, .12, 'sine', .1); tone(990, .22, 'sine', .1, 0, .1); } } bookWas = id; if (S.book.at !== id) { S.book.at = id; S.book.t = S.played; } const nx = BPRIZE[S.book.prize]; if (nx && !S.book.told && bookPart() >= nx[0]) { S.book.told = 1; toast('Your adventure book has a prize for you'); } if (nx && bookPart() < nx[0]) S.book.told = 0; }
