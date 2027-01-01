// The mouse. Normally it turns the view. Press Ctrl to free the pointer and click on things, and Ctrl again to go back.
const view = $('view');
const ptr = { x: 0, y: 0, on: false }; // where the free pointer is; on: over the world, not over a button
let touch = false; // playing with thumbs, see touch.js
let free = false, hover = null, holdNode = null, misses = 0, ever = false, canLock = true, wasLocked = false;
const locked = () => document.pointerLockElement === view;
function lock() { if (free || !canLock || !view.requestPointerLock || locked()) return; try { const p = view.requestPointerLock(); p && p.catch && p.catch(() => { }); } catch (e) { noLock(); } }
function unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
function noLock() { if (canLock) hint('Hold the mouse button and drag to look around, or use the arrow keys'); canLock = false; }
function setFree(on) { free = on; ptr.on = false; holdNode = null; keys.Mouse0 = 0; if (on) { unlock(); hint('The mouse is free. Click on things, or press Ctrl to look around again'); } else { lock(); hint('Move the mouse to look around'); } }
document.addEventListener('pointerlockerror', () => { if (!ever && ++misses > 1) noLock(); });
document.addEventListener('pointerlockchange', () => { const l = locked(); if (l) ever = true; $('dot').hidden = !l; if (wasLocked && !l && !free && !panel && mode === 'play') openPanel('pause'); wasLocked = l; });
const _ray = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3();

// Where the pointer touches the ground or sea. null when it is on the sky.
function ptrGround() {
  if (!ptr.on) return null;
  _ray.set(ptr.x / innerWidth * 2 - 1, 1 - ptr.y / innerHeight * 2, .5).unproject(camera).sub(camera.position).normalize();
  const c = camera.position; let last = 0;
  const under = d => c.y + _ray.y * d < Math.max(groundAt(c.x + _ray.x * d, c.z + _ray.z * d), 0);
  for (let d = .5; d < 140; d += .3 + d * .03) {
    if (under(d)) { let lo = last, hi = d; for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; under(m) ? hi = m : lo = m; } const x = c.x + _ray.x * hi, z = c.z + _ray.z * hi; return { x, z, y: Math.max(groundAt(x, z), 0) }; }
    last = d;
  }
  return null;
}
// The way the hero should swing, shoot or cast: towards the pointer.
function ptrDir() {
  const f = pickFoe(), g = f || ptrGround();
  if (g) { const dx = g.x - H.x, dz = g.z - H.z, d = Math.hypot(dx, dz); return d > .7 ? [dx / d, dz / d] : [Math.sin(H.yaw), Math.cos(H.yaw)]; }
  if (ptr.on) { const d = Math.hypot(_ray.x, _ray.z) || 1; return [_ray.x / d, _ray.z / d]; }
  return touch && !H.boat && !H.ride && !lookAim() ? facing() : fwd();
}
// On a phone, a sword swings the way you walk, but arrows, staffs and spells go the way you look.
const lookAim = () => !building && !!(W().kind || H.cast > 0 || H.breath > 0 || H.boat || H.ride);
// A spot on the ground for spells that land somewhere: the pointer, but no further than max.
function ptrSpot(max, usual) { const g = ptrGround(), [fx, fz] = ptrDir(), d = g ? Math.min(max, dist2(g.x, g.z, H.x, H.z)) : usual; return [H.x + fx * d, H.z + fz * d]; }

// How far the pointer is from an upright thing on the screen. Under 1 means it is on it.
function ptrOff(x, z, y0, y1, r) {
  _a.set(x, y0, z); const D = _a.distanceTo(camera.position); _a.project(camera); _b.set(x, y1, z).project(camera); if (_a.z > 1 || _b.z > 1) return 9;
  const ax = (_a.x + 1) / 2 * innerWidth, ay = (1 - _a.y) / 2 * innerHeight, bx = (_b.x + 1) / 2 * innerWidth, by = (1 - _b.y) / 2 * innerHeight, vx = bx - ax, vy = by - ay;
  const t = clamp(((ptr.x - ax) * vx + (ptr.y - ay) * vy) / (vx * vx + vy * vy || 1), 0, 1);
  return Math.hypot(ptr.x - ax - vx * t, ptr.y - ay - vy * t) / Math.max(16, r * innerHeight / (2 * Math.tan(camera.fov * PI / 360) * D));
}
function pickFoe(range = 45) { if (!ptr.on) return null; let best = null, bd = 1e9; for (const f of foes) { if (f.dead) continue; const d = dist2(f.x, f.z, H.x, H.z); if (d > range + f.d.r || d > bd) continue; const y = f.y + (f.fy || 0); if (ptrOff(f.x, f.z, y + f.h * .15, y + f.h * .85, Math.max(.6, f.d.r)) < 1) { best = f; bd = d; } } return best; }
function boxOf({ k, o }) {
  if (k === 'tame') return [o.x, o.z, .3, 1.2, .8]; if (k === 'grapple') return [o.x, o.z, 0, 4, 4]; if (o.box) return [o.x, o.z, ...o.box];
  if (k === 'talk') return [o.x, o.z, 0, 1.9, .6]; if (k === 'board') return [o.x, o.z, .2, 1.4, o.k === 'row' ? 1.6 : 2.6];
  if (k === 'chest') return [o.x, o.z, .1, .8, .8]; if (k === 'shrine') return [o.x, o.z, .3, 3, 1.1];
  if (k === 'node') { const d = NODES[o.type]; return d.gives === 'wood' ? [o.x, o.z, .3, 4.5 * o.s, .9] : [o.x, o.z, .1, d.hp > 1 ? 1.1 * o.s : .5, d.hp > 1 ? 1 : .5]; }
  if (k === 'tend') return [o.ax, o.az, .2, 1.1, .9]; if (Array.isArray(o)) return [o[0], o[1], .2, 1.8, 1.3];
  if (!o.b || !o.e) return Number.isFinite(o.x) && !o.hold ? [o.x, o.z, .2, 2, 1] : [1e4, 1e4, 0, 1, 1]; if (o.b.id === 'cottage') return [o.e[1], o.e[2], .5, 3, 3]; return [o.e[1], o.e[2], .1, 1.4, 1.3];
}
// The thing in reach that the pointer is on.
function pickReach() { if (!ptr.on || H.boat) return null; let best = null, bs = 1; for (const q of reach) { const [x, z, y0, y1, r] = boxOf(q), g = q.k === 'node' ? q.o.y : Math.max(surfaceAt(x, z), 0), s = ptrOff(x, z, g + y0, g + y1, r); if (s < bs) { bs = s; best = q; } } return best; }
function pickFarFriend() { if (!ptr.on) return null; return folk.find(n => { const g = surfaceAt(n.x, n.z); return dist2(n.x, n.z, H.x, H.z) < 25 && ptrOff(n.x, n.z, g, g + 1.9, .6) < 1; }) || null; }

let cursorNow = '';
function stepMouse() {
  if (!free) ptr.on = false;
  hover = building ? null : pickReach(); const foe = building ? null : pickFoe(); if (foe) hover = null; if (hover) near = hover;
  const c = foe ? 'crosshair' : hover ? 'pointer' : 'default'; if (c !== cursorNow) view.style.cursor = cursorNow = c;
  if (holdNode) { if (holdNode.gone || !reach.some(q => q.o === holdNode)) holdNode = null; else gather(holdNode); }
}
const look = (dx, dy) => { const k = .0024 * S.sens; cam.yaw -= dx * k; cam.pitch = clamp(cam.pitch + dy * k, -.5, 1.25); };
document.addEventListener('mousemove', e => {
  if (touch) return; if (free) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = e.target === view; return; }
  if (mode !== 'play' || panel) return; if (locked()) look(clamp(e.movementX, -220, 220), clamp(e.movementY, -220, 220)); else if (e.buttons) look(e.movementX * 1.6, e.movementY * 1.6);
});
view.addEventListener('mousedown', e => { if (touch) return;
  startAudio(); if (mode !== 'play' || panel) return; view.focus();
  if (!free) { const l = locked(); if (!l) { lock(); if (canLock) return; } if (e.button === 2) { if (l) cast(H.last ?? S.slots[0]); return; } if (building) return placeBuild(); keys.Mouse0 = l; return attack(); }
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true;
  if (e.button === 2) return cast(H.last ?? S.slots[0]); if (e.button === 1) return; if (building) return placeBuild();
  const q = pickFoe() ? null : pickReach();
  if (q) { near = q; if (q.k === 'node') holdNode = q.o; return interact(); }
  if (!pickFoe()) { const n = pickFarFriend(); if (n) return hint(`Walk closer to talk to ${n.name}`); }
  keys.Mouse0 = 1; attack();
});
addEventListener('mouseup', () => { keys.Mouse0 = 0; holdNode = null; }); view.addEventListener('contextmenu', e => e.preventDefault());
view.addEventListener('wheel', e => { if (mode === 'play') cam.dist = clamp(cam.dist + Math.sign(e.deltaY) * .7, 3.5, 15); }, { passive: true });

// Things on the screen that can be clicked: the message, the spells and potions, and the little map.
const press = (id, f) => $(id).addEventListener('pointerdown', e => { e.preventDefault(); if (e.button || mode !== 'play' || panel) return; startAudio(); ptr.on = false; f(e); });
press('prompt', () => near && !building && interact());
press('belt', e => { const s = e.target.closest('.slot'); if (!s) return; if (s.id === 'slh') drink('hpot'); else if (s.id === 'slm') drink('mpot'); else cast(S.slots[+s.id.slice(2)]); });
press('mini', () => openPanel('map'));

// Ctrl + W closes a browser tab and a page cannot stop that, so make the browser ask first.
addEventListener('beforeunload', e => { if (mode === 'title') return; save(); if (touch) return; e.preventDefault(); e.returnValue = ''; });
