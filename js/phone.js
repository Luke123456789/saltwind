// Made for phones: a menu with big buttons, holding to keep attacking, a Big hit button, moving the buttons, and a picture that suits the phone.

// ---------- menus ----------
const ICO = { // drawn with lines, 24 by 24
  bag: 'M6 8h12l1.5 12h-15zM9 8V6a3 3 0 0 1 6 0v2', craft: 'M4 9h13a4 4 0 0 0 3-2v5h-5l-1 3h2v4H7v-4h2l-1-3a5 5 0 0 1-4-3z', build: 'M3 11l9-7 9 7M6 9.5V20h12V9.5M10 20v-6h4v6', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', book: 'M12 6c-2-2-5-2-8-1.5V19c3-.5 6-.5 8 1.5 2-2 5-2 8-1.5V4.5C17 4 14 4 12 6zM12 6v14.5', spells: 'M12 2.5l2.2 6.8 6.8 2.2-6.8 2.2L12 20.5l-2.2-6.8L3 11.5l6.8-2.2z', pets: 'M12 12c-3 0-5.5 3-5.5 5.5 0 1.8 1.5 2.5 3 2.5h5c1.5 0 3-.7 3-2.5C17.5 15 15 12 12 12zM5 9.5v.1M9.5 5.5v.1M14.5 5.5v.1M19 9.5v.1', crew: 'M8.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2 20c0-4 3-6 6.5-6s6.5 2 6.5 6M15.5 4.300a3.5 3.5 0 0 1 0 6.5M17.5 14.300c2.5.6 4.5 2.5 4.5 5.700', lands: 'M5 21V3M5 4h13l-3 4.5 3 4.5H5', friends: 'M4 5h16v11h-8l-5 4v-4H4zM8 9.5h8M8 12.5h5', pause: 'M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1M15 5v4M9 10v4M17 15v4' };
const TILES = [['bag', 'Bag'], ['craft', 'Craft'], ['build', 'Build'], ['map', 'Map'], ['book', 'Book'], ['spells', 'Spells'], ['pets', 'Pets'], ['crew', 'Crew'], ['lands', 'Lands'], ['friends', 'Friends'], ['pause', 'Settings']];
PANELS.home = () => ['Menu', `<div class="home">${TILES.map(([k, n]) => `<button data-tab="${k}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>${n}</button>`).join('')}</div>`];
PANELS.move = () => ['', ''];
let buildPick = 'now', bagPick = 'gear';
const chipRow = (key, L, now) => `<div class="chips pick">${L.map(([k, n]) => `<button data-pick="${key}:${k}" class="${k === now ? 'go' : ''}">${n}</button>`).join('')}</div>`;
function phonePanel() {
  const B = $('body'), q = s => [...B.querySelectorAll(s)], tabs = $('tabs'); $('panel').classList.toggle('home', panel === 'home'); if (panel === 'home') { tabs.innerHTML = ''; return; } if (tabs.children.length) tabs.innerHTML = '<button data-tab="home" class="back">&lsaquo; Menu</button>'; if (panel === 'pause') $('pTitle').textContent = 'Settings';
  if (panel === 'build') { const H3 = [...B.children].filter(e => e.tagName === 'H3' && BCATS.includes(e.textContent)), list = h => h.nextElementSibling; if (buildPick === 'now') { const can = q('.it').filter(e => { const b = e.querySelector('[data-build]'); return b && !b.disabled; }); H3.forEach((h, i) => { const L = list(h); [...L.children].forEach(e => { if (!can.includes(e)) e.remove(); }); if (!L.children.length) { h.remove(); L.remove(); } }); if (!can.length) B.insertAdjacentHTML('beforeend', '<p>You need wood and stone first. Chop a tree, or tap a rock.</p>'); } else H3.forEach(h => { if (h.textContent !== buildPick) { list(h).remove(); } h.remove(); }); const p = B.querySelector('p'); if (p && buildPick !== 'Defence') p.remove(); B.insertAdjacentHTML('afterbegin', chipRow('build', [['now', 'I can build now'], ...BCATS.map(c => [c, c])], buildPick)); }
  if (panel === 'bag') { const cut = [...B.children].findIndex(e => e.tagName === 'H3' && e.textContent === 'In your bag'); if (cut > 0) { [...B.children].forEach((e, i) => { if ((i < cut) !== (bagPick === 'gear')) e.remove(); }); B.querySelector('h3')?.remove(); B.insertAdjacentHTML('afterbegin', chipRow('bag', [['gear', 'Your gear'], ['things', 'Things you have']], bagPick)); } }
  if (panel === 'pause') { const k = B.querySelector('.keys'); if (k) { B.append(k); k.insertAdjacentHTML('beforebegin', '<h3>How to play</h3>'); } const a = B.querySelector('.act'); if (a) { a.querySelectorAll('label[for]').forEach(l => { const i = l.nextElementSibling, w = document.createElement('span'); w.className = 'pair'; l.before(w); w.append(l, i); }); a.insertAdjacentHTML('afterbegin', '<button data-act="moveB" class="go">Move the buttons</button>'); } }
}
const refresh9 = refresh; refresh = function () { refresh9(); if (touch && panel) { const y = $('body').scrollTop; phonePanel(); $('body').scrollTop = y; } };
document.addEventListener('click', e => { const p = e.target.closest('[data-pick]'); if (p) { const [k, v] = p.dataset.pick.split(':'); if (k === 'build') buildPick = v; else bagPick = v; SFX.ui(); $('body').scrollTop = 0; refresh(); } if (e.target.closest('[data-act=moveB]')) startMove(); });

// ---------- fighting ----------
const canBig = () => !H.swim && !H.boat && !H.ride && !H.siege && !(H.roll > 0) && !H.job && !H.sit && H.atk < 0 && H.st >= 18 && !(H.bigT > 0) && !building;
function bigHit() { if (!canBig()) { if (H.st < 18) SFX.no(); return; } H.chg = 0; H.bigT = 1.3; H.calm = 0; specialMove(); }
const holdAttack9 = holdAttack; holdAttack = function (dt, down) { // on a phone, holding the button keeps hitting. Special moves have their own button
  H.bigT = Math.max(0, (H.bigT || 0) - dt); if (!touch) return holdAttack9(dt, down); H.held = H.chg = 0; if (!down) { H.chop = 0; return; } if (building || H.atk >= 0 || H.job || H.roll > 0 || W().mp && S.mp < W().mp) return; attack();
};
const attack8 = attack; attack = function () { // a step towards a monster that is just out of reach
  const was = H.atk; attack8(); if (!touch || H.siege || H.boat || H.ride || was >= 0 || H.atk !== 0 || W().kind) return; const t = H.aim; if (!t || t.dead) return; const dx = t.x - H.x, dz = t.z - H.z, d = Math.hypot(dx, dz), gap = d - (W().reach || 2.7) * .75 - t.d.r; if (gap <= 0) return;
  const g = Math.min(gap, 2.6), ux = dx / d, uz = dz / d; for (let i = .5; i <= g + .5; i += .5) { const h = surfaceAt(H.x + ux * i, H.z + uz * i, H.y + .6); if (h < H.y - 1.2 || h > H.y + 1 || h < .2) return; } H.kx += ux * g * 7; H.kz += uz * g * 7;
};

// ---------- moving the buttons ----------
// Kept on this phone as a part of the screen size, so it still fits if the size changes.
let btnAt = {}; try { const d = JSON.parse(keepT('spots') || '{}'); for (const k of ['p0', 'p1', 'p2', 'p3', 'p4', 'pj']) if (Array.isArray(d[k]) && d[k].every(Number.isFinite)) btnAt[k] = [clamp(d[k][0], -1, 1), clamp(d[k][1], -1, 1)]; } catch (e) { }
function putSpots() { const r = document.documentElement.style; for (const k of ['p0', 'p1', 'p2', 'p3', 'p4', 'pj']) { const [x, y] = btnAt[k] || [0, 0]; r.setProperty('--' + k + 'x', x * innerWidth / btnSize() + 'px'); r.setProperty('--' + k + 'y', y * innerHeight / btnSize() + 'px'); r.setProperty('--' + k + 'X', x * innerWidth + 'px'); r.setProperty('--' + k + 'Y', y * innerHeight + 'px'); } }
putSpots(); addEventListener('resize', putSpots);
let moving = null; // which finger has which button
function startMove() { if (panel) closePanel(false); panel = 'move'; letGo(); $('mvBar').hidden = false; document.body.classList.add('moving'); drawMove(); }
function drawMove() { putSpots(); $('pad').className = 'walk'; $('pad').innerHTML = [...PADS.walk.map((q, i) => q && [q[0], 'p' + i, q[2]]).filter(Boolean), ['Chop', 'pj']].map(([t, k, big]) => `<button class="pb ${k}${big ? ' big' : ''}" data-move="${k}">${t}</button>`).join(''); }
function endMove(back) { moving = null; $('mvBar').hidden = true; document.body.classList.remove('moving'); padMode = ''; if (panel === 'move') { panel = null; if (back) openPanel('pause'); } }
$('pad').addEventListener('pointerdown', e => { const b = panel === 'move' && e.target.closest('[data-move]'); if (!b || moving) return; e.preventDefault(); const r = b.getBoundingClientRect(), k = b.dataset.move; moving = { id: e.pointerId, k, x: e.clientX, y: e.clientY, r, at: btnAt[k] || [0, 0] }; b.classList.add('held'); });
addEventListener('pointermove', e => { const m = moving; if (!m || e.pointerId !== m.id) return; const dx = clamp(e.clientX - m.x, 4 - m.r.left, innerWidth - 4 - m.r.right), dy = clamp(e.clientY - m.y, 4 - m.r.top, innerHeight - 4 - m.r.bottom); btnAt[m.k] = [m.at[0] + dx / innerWidth, m.at[1] + dy / innerHeight]; putSpots(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (!moving || e.pointerId !== moving.id) return; moving = null; $('pad').querySelectorAll('.held').forEach(b => b.classList.remove('held')); keepT('spots', JSON.stringify(btnAt)); buzz(12); });
onTap($('mvDone'), () => endMove()); onTap($('mvBack'), () => { btnAt = {}; keepT('spots', '{}'); drawMove(); });
const stepTouch9 = stepTouch; stepTouch = function () {
  if (!$('mvBar').hidden && (panel !== 'move' || mode !== 'play' || !touch)) endMove(); stepTouch9(); if (!touch || panel || mode !== 'play') return; const b = $('pad').querySelector('[data-pad=big]'); if (b) b.classList.toggle('dim', !(H.st >= 18 && !(H.bigT > 0)));
};

// ---------- a picture that suits the phone ----------
// Slow? Turn the sharpness down. If that does not help, the sharpness was not the problem, so put it back and draw shadows less often instead.
const TUNE = { from: 0, ms: 0, up: 0, good: 0, cap: 9, stuck: false, wait: 0 };
const pxTop = () => Math.min(devicePixelRatio || 1, touch ? 2 : 1.75, TUNE.cap);
function tune(ms) {
  if (ms > 250 || mode !== 'play' || panel) return; const Q = TUNE, set = v => { px = v; size(); }; if (Q.wait-- > 0) return; Q.wait = 0;
  if (Q.up) { const was = Q.up; Q.up = 0; if (ms > 20.5) { Q.cap = was; set(was); Q.good = 0; return; } keepT('px', px.toFixed(2)); }
  if (ms > 27) { Q.good = 0; if (!Q.stuck && px > .75) { if (!Q.from) { Q.from = px; Q.ms = ms; } set(Math.max(.75, px * .82)); return; } if (!Q.stuck && Q.from && ms > Q.ms * .9) { Q.stuck = true; set(Q.from); } Q.from = 0; if (R.shadowMap.type !== T.BasicShadowMap) plainShadows(); else if (R.shadowMap.autoUpdate) R.shadowMap.autoUpdate = false; return; }
  if (Q.from) { Q.from = 0; keepT('px', px.toFixed(2)); } if (ms < 18.5 && !Q.stuck && px < pxTop() - .04) { if (++Q.good >= 5) { Q.good = 0; Q.up = px; set(Math.min(pxTop(), px * 1.12)); } } else Q.good = 0;
}
function plainShadows() { R.shadowMap.type = T.BasicShadowMap; sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } litMat.needsUpdate = landMat.needsUpdate = true; }
{ const p = +keepT('px'); if (touch && p >= .75 && p <= 2) { px = Math.min(p, pxTop()); size(); } }
