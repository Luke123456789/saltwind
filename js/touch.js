// Playing on a phone or tablet: a stick for the left thumb, looking for the right thumb, buttons, and tapping on things.
const stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, gaze = { id: null }; let padMode = '';
const upright = () => touch && innerHeight > innerWidth && innerWidth < 600 && document.activeElement?.tagName !== 'INPUT';

// Words written for a keyboard, said again for thumbs.
const SAY = [[/Look around to aim, click to fire, E to let go/, 'Drag to aim, or use the stick. Press Fire, and tap Let go to stop'], [/W to sail, A and D to steer, click to fire, E to let go/, 'Push the stick up to go, and sideways to steer. Press Fire for the cannons'], [/W A S D to move[^]*$/, 'Left thumb moves, right thumb looks. Tap things to use them'], [/^W to (sail|row), A and D to steer, E to step ashore/, 'Push the stick up to go, and sideways to steer'], [/Click to place, R to turn[^]*$/, 'Tap where you want it, then press Place'], [/Space to go up, Shift to go down, click to breathe fire, E to get off/, 'Use the Up, Down and Fire buttons'], [/Space goes up, Shift goes down/, 'Use the Up and Down buttons'], [/Click to fire your cannons/, 'Press Fire to use your cannons'], [/Click to fire at pirates/, 'Press Fire to use them'], [/Press Esc, then Change how I look/, 'Open the Menu, then Change how I look'], [/Press P to/, 'Open Menu, then Pets, to'], [/Hold the attack button, then let go/g, 'Tap Big hit'], [/hold your attack for a special move/, 'tap Big hit for a special move'], [/ ?\(press T\)/, ' (on the Map screen)'], [/Press T to (look at this map again|open it)/, 'You can $1 from the Map screen'.replace('$1', 'open it')], [/(Get close and |Walk up and |by a fire and )press E/i, '$1tap the button'], [/Walk up and press E to/, 'Walk up and tap the button to'], [/press E/gi, 'tap the button'], [/Aim, click, and/, 'Aim, press Fire, and'], [/Press (\d) to cast\./, 'Tap it at the bottom to cast.'], [/Click something to put it on/, 'Tap something to put it on'], [/Choose which key casts each spell/, 'Choose which box each spell goes in']];
const say = t => { if (!touch || !t) return padSay(t); for (const [a, b] of SAY) t = t.replace(a, b); return t; };

const key = (code, down) => dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true }));
const PADS = { // [label, what it does, size]
  walk: [['Sword', 'hit', 1], ['Jump', 'Space'], ['Dodge', 'KeyQ'], null, ['Big hit', 'big']], boat: [['Fire', 'hit', 1]], kraken: [['Hit', 'hit', 1], null, ['Spin', 'big']], bow: [['Shoot', 'hit', 1]], row: [['No bow yet', 'hit', 1]], siege: [['Fire', 'hit', 1]], cart: [['Jump', 'Space', 1]], ride: [['Fire', 'hit', 1], ['Up', 'Space'], ['Down', 'ShiftLeft']], build: [['Place', 'place', 1], ['Turn', 'KeyR'], ['Stop', 'KeyB'], ['Take down', 'KeyX']],
};
const PAD_WORDS = { bow: 'Bow', staff: 'Staff' };
function drawPad() { const m = RD.on ? 'cart' : building ? 'build' : H.siege ? 'siege' : H.ride ? 'ride' : H.boat ? (H.boat.k === 'kraken' ? 'kraken' : boatGuns(H.boat) ? 'boat' : boatShot() ? 'bow' : 'row') : 'walk', word = m === 'walk' ? PAD_WORDS[W().kind] || 'Sword' : '', id = m + word; if (id === padMode) return; padMode = id; letGo(); keys.ShiftLeft = 0; $('pad').className = m; $('pad').innerHTML = PADS[m].map((q, i) => { if (!q) return ''; const [t, a, big] = q; return `<button class="pb${big ? ' big' : ''} p${i}" data-pad="${a}">${big && word ? word : t}</button>`; }).join(''); }
const held = new Map(); // finger id: what it is holding
function letGo(id) { for (const [k, a] of [...held]) if (id === undefined || k === id) { held.delete(k); if (a === 'hit') keys.Mouse0 = 0; else if (a !== 'place' && a !== 'big') key(a, false); } }
$('pad').addEventListener('pointerdown', e => { const b = e.target.closest('[data-pad]'); if (!b) return; e.preventDefault(); if (mode !== 'play' || panel) return; startAudio(); const a = b.dataset.pad; held.set(e.pointerId, a); if (a === 'hit') Object.assign(fireF, { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }); if (a !== 'place') ptr.on = false; if (a === 'big') bigHit(); else if (a === 'hit') { keys.Mouse0 = 1; attack(); } else if (a === 'place') placeBuild(); else key(a, true); });
// Keep your thumb on the fire button and slide it to aim.
const fireF = { id: null, x: 0, y: 0, far: 0 }; let aimT = 0;
addEventListener('pointermove', e => { if (e.pointerId !== fireF.id || held.get(e.pointerId) !== 'hit' || mode !== 'play' || panel) return; const dx = e.clientX - fireF.x, dy = e.clientY - fireF.y; fireF.far += Math.hypot(dx, dy); fireF.x = e.clientX; fireF.y = e.clientY; if (fireF.far > 8) look(dx * 2.4, dy * 1.9); });
const steadyAim = () => W().kind && (aimT > 0 || gaze.id !== null); // the view stays still while you aim
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => letGo(e.pointerId));
// Some phones leave out the click after a drag, so these buttons listen to the finger itself. The late click, if it comes, is thrown away.
let tapAt = -1e4; addEventListener('click', e => { if (e.isTrusted && performance.now() - tapAt < 400) { tapAt = -1e4; e.stopPropagation(); e.preventDefault(); } }, true);
function onTap(el, f) { let id = null; el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') id = e.pointerId; }); el.addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; const r = el.getBoundingClientRect(); if (e.clientX < r.left - 8 || e.clientX > r.right + 8 || e.clientY < r.top - 8 || e.clientY > r.bottom + 8) return; tapAt = performance.now(); f(); }); el.addEventListener('click', f); }
onTap($('menuB'), () => { if (mode === 'play' && !panel) openPanel('home'); });

// Fingers on the world itself.
function tapWorld(x, y) {
  if (mode !== 'play' || panel) return; ptr.x = x; ptr.y = y; ptr.on = true; if (H.siege) { ptr.on = false; return; } if (building) return; // the see-through building moves there
  if (H.boat || H.ride) { if (H.ride || boatGuns(H.boat) || boatShot()) attack(); ptr.on = false; return; }
  const f = pickFoe(), q = f ? null : pickReach(); if (f) attack(); else if (q) { near = q; interact(); } else { const n = pickFarFriend(); if (n) hint(`Walk closer to talk to ${n.name}`); } ptr.on = false;
}
view.addEventListener('touchstart', e => {
  setTouch(true); e.preventDefault(); if (mode === 'play') startAudio();
  for (const t of e.changedTouches) { if (stick.id === null && t.clientX < innerWidth * .42 && t.clientY > innerHeight * .3 && mode === 'play') { Object.assign(stick, { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0, t: performance.now(), far: 0 }); const s = $('stick'); s.style.left = t.clientX + 'px'; s.style.top = t.clientY + 'px'; s.classList.add('on'); } else if (gaze.id === null) Object.assign(gaze, { id: t.identifier, x: t.clientX, y: t.clientY, sx: t.clientX, sy: t.clientY, t: performance.now(), far: 0 }); }
}, { passive: false });
view.addEventListener('touchmove', e => {
  e.preventDefault(); for (const t of e.changedTouches) {
    if (t.identifier === stick.id) { let x = t.clientX - stick.x, y = t.clientY - stick.y; const d = Math.hypot(x, y), R = 52; stick.far = Math.max(stick.far, d); if (d > R) { x *= R / d; y *= R / d; } stick.dx = d > 9 ? x / R : 0; stick.dy = d > 9 ? y / R : 0; $('knob').style.transform = `translate(${x}px,${y}px)`; }
    if (t.identifier === gaze.id) { const dx = t.clientX - gaze.x, dy = t.clientY - gaze.y; gaze.x = t.clientX; gaze.y = t.clientY; gaze.far = Math.max(gaze.far, Math.hypot(t.clientX - gaze.sx, t.clientY - gaze.sy)); if (mode === 'look') H.yaw += dx * .011; else if (mode === 'play' && !panel && gaze.far > 9) look(dx * 3, dy * 2.4); }
  }
}, { passive: false });
const lift = e => { for (const t of e.changedTouches) { const s = t.identifier === stick.id ? stick : t.identifier === gaze.id ? gaze : null; if (!s) continue; s.id = null; if (e.type === 'touchend' && s.far < 11 && performance.now() - s.t < 350) tapWorld(t.clientX, t.clientY); if (s === stick) dropStick(); } };
view.addEventListener('touchend', lift); view.addEventListener('touchcancel', lift);
function dropStick() { stick.id = null; stick.dx = stick.dy = 0; $('stick').classList.remove('on'); $('knob').style.transform = ''; const s = $('stick'); s.style.left = s.style.top = ''; }

// Every frame. Running happens when the stick is pushed right to the edge.
function stepTouch() {
  if (!touch) return; const up = upright(); if ($('turn').hidden === up) { $('turn').hidden = !up; if (up) { dropStick(); letGo(); gaze.id = null; } }
  if (panel || mode !== 'play') { if (stick.dx || stick.dy) dropStick(); if (held.size) letGo(); gaze.id = mode === 'look' ? gaze.id : null; return; }
  aimT = keys.Mouse0 || gaze.id !== null || H.atk >= 0 ? 2.5 : Math.max(0, aimT - 1 / 60); const dot = !RD.on && !building && !H.siege && !!(H.boat ? boatGuns(H.boat) || boatShot() : H.ride || W().kind), dt = $('dot'); if (dt.hidden === dot) dt.hidden = !dot; if (dot) dt.classList.toggle('on', !!aim(H.boat ? 50 : H.ride ? 48 : 34, .45));
  drawPad(); if (!H.ride) keys.ShiftLeft = Math.hypot(stick.dx, stick.dy) > .94 ? 1 : 0; if (building && (stick.dx || stick.dy)) ptr.on = false;
}
function setTouch(on) {
  if (touch === on) return; touch = on; document.body.classList.toggle('touch', on); free = on; ptr.on = false; padMode = ''; $('playNote').textContent = on ? 'Turn your phone sideways to play. Your game saves by itself.' + homeTip() : 'Play with a keyboard and mouse, or on a phone. Your game saves by itself.';
  if (on) { unlock(); px = Math.min(px, 1.25); size(); if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } } } else { dropStick(); letGo(); $('turn').hidden = true; $('dot').hidden = true; }
}
function fillScreen() { if (!touch) return; const d = document.documentElement; try { const p = d.requestFullscreen && !document.fullscreenElement && d.requestFullscreen({ navigationUI: 'hide' }); p && p.then(() => screen.orientation?.lock?.('landscape').catch(() => { })).catch(() => { }); } catch (e) { } }
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') setTouch(true); else if (e.pointerType === 'mouse' && touch && !matchMedia('(pointer:coarse)').matches) setTouch(false); }, true);
addEventListener('pagehide', () => save()); for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
const TOUCH_KEYS = [['Left thumb', 'Move. Push to the edge to run'], ['Right thumb', 'Drag to look around'], ['Tap', 'Use people, trees, chests and boats'], ['Tap a monster', 'Fight it'], ['Sword', 'Swing. Hold it to keep hitting'], ['Big hit', 'A special move. It uses your yellow bar'], ['Bow or staff', 'Shoots at the dot. Slide your thumb on the button to aim'], ['Bottom boxes', 'Tap to cast a spell or drink a potion'], ['Little map', 'Tap to open the big map'], ['Menu', 'Bag, crafting, building, pets and more']];
// How big the buttons are, and buzzing. Both are kept on this phone, not in the saved game.
const keepT = (k, v) => { try { if (v !== undefined) localStorage.setItem('saltwind_' + k, v); return localStorage.getItem('saltwind_' + k); } catch (e) { return null; } };
const btnSize = () => clamp(+keepT('btn') || (Math.min(innerWidth, innerHeight) > 620 ? 1.3 : 1), .8, Math.min(1.6, innerWidth / 600)), setBtn = v => { if (v) keepT('btn', v); document.documentElement.style.setProperty('--bk', btnSize()); }; setBtn(); addEventListener('resize', () => setBtn());
let buzzOn = keepT('buzz') !== '0'; const buzz = n => { if (touch && buzzOn && navigator.vibrate) try { navigator.vibrate(n); } catch (e) { } };
for (const [k, n] of [['hurt', 45], ['boom', 30], ['hit', 12], ['big', [20, 40, 20]], ['chop', 15], ['mine', 15]]) { const f = SFX[k]; if (f) SFX[k] = function (...a) { buzz(n); return f.apply(SFX, a); }; }
document.addEventListener('click', e => { if (e.target.closest('[data-act=buzz]')) { buzzOn = !buzzOn; keepT('buzz', buzzOn ? 1 : 0); buzz(40); refresh(); } });
// iPhones only play full screen from the home screen, so say how.
const homeTip = () => /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.standalone ? ' To hide the address bar, tap Full screen.' : '';
function startTouch() { setTouch(matchMedia('(hover:none) and (pointer:coarse)').matches); if (!touch) $('playNote').textContent = 'Play with a keyboard and mouse, or on a phone. Your game saves by itself.'; }
