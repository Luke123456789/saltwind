// Making your hero: how they look and what they are called.
const LOOKS = {
  skin: { pale: '#f6d3b8', light: '#e8b48c', tan: '#d1986a', olive: '#b98a58', brown: '#96623f', deep: '#6b432f', dark: '#4a2e22', green: '#79b356', teal: '#45b3a4', blue: '#5b93dd', purple: '#9a72d0', pink: '#ee8fb6', red: '#cf5348', grey: '#a3adb8', gold: '#ebc04e' },
  hair: { short: 'Short', long: 'Long', spiky: 'Spiky', ponytail: 'Ponytail', braids: 'Braids', curly: 'Curly', bun: 'Bun', mohawk: 'Mohawk', bald: 'Bald' },
  hairC: { black: '#241c20', dark: '#4a2c1c', brown: '#8a4a26', ginger: '#c4602a', blond: '#e3b95c', white: '#ece8e4', red: '#c42f3c', pink: '#f07fb4', purple: '#7d4bc0', blue: '#3479d8', green: '#46a552', teal: '#2fb3a5' },
  eyes: { brown: '#5a3420', blue: '#2f7fd6', green: '#3a9a4a', grey: '#74808c', gold: '#e0a020', purple: '#8a4fd0', red: '#d0302c', black: '#1c1820' },
  beard: { none: 'None', tache: 'Moustache', goatee: 'Goatee', short: 'Short beard', long: 'Long beard' },
  ears: { round: 'Round', elf: 'Pointy elf ears' },
};
const EXTRAS = { glasses: 'Glasses', patch: 'Eyepatch', scar: 'Scar' };
const SIZES = { tall: ['Height', .85, 1.15], wide: ['Width', .85, 1.25] };
const LOOK0 = { name: '', skin: 'light', hair: 'short', hairC: 'brown', eyes: 'brown', beard: 'none', ears: 'round', glasses: 0, patch: 0, scar: 0, tall: 1, wide: 1 };
const cleanName = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 16);
function cleanLook(l) { // a save file can hold anything, so only keep what the game knows
  const o = { ...LOOK0 }; if (!l || typeof l !== 'object') return o; o.name = cleanName(l.name);
  for (const k in LOOKS) if (Object.hasOwn(LOOKS[k], l[k])) o[k] = l[k]; for (const k in EXTRAS) o[k] = l[k] ? 1 : 0; for (const k in SIZES) if (Number.isFinite(l[k])) o[k] = clamp(l[k], SIZES[k][1], SIZES[k][2]); return o;
}
const myName = () => S.look ? S.look.name : '';

function headParts(L, helmet) {
  const skin = LOOKS.skin[L.skin], h = LOOKS.hairC[L.hairC], eye = LOOKS.eyes[L.eyes], dark = '#' + _c.set(skin).multiplyScalar(.62).getHexString(), out = [[sphere(.25, 12, 9), skin, 0, .2, 0, 0, 0, 0, .92, 1.05, .95], [cone(.038, .1, 5), skin, 0, .155, .255, 1.4], [box, dark, 0, .062, .213, .3, 0, 0, .1, .016, .02]];
  for (const s of [1, -1]) out.push([box, '#ffffff', .09 * s, .215, .218, 0, .3 * s, 0, .082, .082, .02], [box, eye, .088 * s, .213, .228, 0, .3 * s, 0, .052, .07, .02], [box, '#15121a', .088 * s, .213, .236, 0, .3 * s, 0, .024, .04, .014], [box, L.hair === 'bald' && L.beard === 'none' ? dark : h, .09 * s, .29, .218, -.2, .3 * s, .1 * s, .095, .02, .025]);
  for (const s of [1, -1]) out.push(L.ears === 'elf' ? [cone(.062, .34, 4), skin, .34 * s, .27, -.02, 0, 0, -1.05 * s, 1, 1, .6] : [ico, skin, .245 * s, .19, .01, 0, 0, 0, .04, .06, .045]);
  const style = helmet && !['long', 'braids', 'ponytail', 'bald'].includes(L.hair) ? 'short' : L.hair, cap = [sphere(.275, 10, 8), h, 0, .28, -.05, -.25, 0, 0, 1, .92, .95], tuft = [[ico1, h, .1, .41, .145, 0, 0, -.3, .14, .07, .1], [ico1, h, -.09, .405, .15, 0, 0, .35, .14, .075, .1], [ico1, h, .02, .46, -.05, 0, 0, 0, .2, .1, .2]];
  if (style === 'mohawk') { out.push([sphere(.256, 10, 8), dark, 0, .23, -.02, -.25, 0, 0, .93, 1.02, .95]); for (let i = 0; i < 6; i++) { const a = .75 - i * .48; out.push([cone(.075, .3, 4), h, 0, .2 + Math.cos(a) * .36, -.02 + Math.sin(a) * .34, a, 0, 0, .6, 1, 1.25]); } }
  else if (style !== 'bald') out.push(cap);
  if (style === 'short') out.push(...tuft);
  if (style === 'long') out.push(...tuft, [ico1, h, 0, .08, -.17, 0, 0, 0, .27, .3, .14], [ico1, h, 0, -.2, -.23, .1, 0, 0, .23, .24, .1], ...[1, -1].map(s => [ico1, h, .235 * s, .02, -.02, 0, 0, .08 * s, .06, .27, .11]));
  if (style === 'spiky') for (const [x, y, z, rx, rz] of [[0, .58, .06, .3, 0], [.13, .54, .05, .35, -.55], [-.13, .54, .05, .35, .55], [.07, .57, -.1, -.35, -.2], [-.07, .57, -.1, -.35, .2], [.23, .43, -.06, -.1, -1.05], [-.23, .43, -.06, -.1, 1.05], [0, .47, -.26, -1, 0], [.15, .38, -.26, -1.2, -.5], [-.15, .38, -.26, -1.2, .5], [0, .5, .19, .95, 0]]) out.push([cone(.085, .27, 5), h, x, y, z, rx, 0, rz]);
  if (style === 'ponytail') out.push(...tuft, [ico, '#d6503f', 0, .4, -.32, 0, 0, 0, .06], [ico1, h, 0, .34, -.41, .5, 0, 0, .09, .13, .1], [cone(.095, .52, 6), h, 0, .08, -.45, PI - .12]);
  if (style === 'braids') out.push(...tuft, ...[1, -1].flatMap(s => [[ico, h, .25 * s, .1, .02, 0, 0, 0, .075], [ico, h, .27 * s, -.01, .05, 0, 1, 0, .07], [ico, h, .275 * s, -.12, .09, 0, 2, 0, .064], [ico, '#d6503f', .275 * s, -.2, .115, 0, 0, 0, .04], [cone(.05, .12, 5), h, .275 * s, -.27, .13, PI - .2]]));
  if (style === 'curly') for (let i = 0; i < 22; i++) { const y = 1 - i / 21 * 1.12, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .35 && y < .62) continue; out.push([ico, h, x * .26, .27 + y * .25, -.04 + z * .25, i, i * 2, 0, .115]); }
  if (style === 'bun') out.push(...tuft, [ico1, h, 0, .57, -.15, 0, 0, 0, .13, .12, .13], [torus(.075, .025, 8), '#d6503f', 0, .49, -.13, PI / 2 - .2]);
  const band = (from, len) => [new T.SphereGeometry(.262, 10, 5, 0, PI, from, len), h, 0, .2, .004, 0, 0, 0, .95, 1.05, .98], tache = [1, -1].map(s => [ico, h, .05 * s, .098, .232, 0, 0, -.35 * s, .065, .024, .03]);
  if (L.beard !== 'none') out.push(...(L.beard === 'goatee' ? [] : tache)); if (L.beard === 'goatee') out.push([cone(.065, .17, 5), h, 0, -.04, .19, PI + .15]); if (L.beard === 'short' || L.beard === 'long') out.push(band(2.12, .9)); if (L.beard === 'long') out.push([cone(.17, .42, 6), h, 0, -.12, .15, PI + .12, 0, 0, 1, 1, .7]);
  if (L.glasses) out.push(...[1, -1].flatMap(s => [[torus(.066, .011, 12), '#2b2230', .092 * s, .213, .255, 0, .15 * s], [box, '#2b2230', .2 * s, .22, .15, 0, .28 * s, 0, .016, .016, .21]]), [box, '#2b2230', 0, .222, .264, 0, 0, 0, .05, .014, .014]);
  if (L.patch) out.push([cyl(.066, .066, .02, 8), '#1d1a22', .09, .213, .246, PI / 2, 0, -.3], [torus(.256, .012, 18), '#1d1a22', 0, .235, 0, PI / 2, .22, 0, .95, 1, 1]);
  if (L.scar) out.push([box, '#b8433f', -.105, .2, .24, 0, -.35, .28, .014, .2, .012], [box, '#b8433f', -.12, .15, .232, 0, -.4, 1.4, .012, .05, .012], [box, '#b8433f', -.095, .255, .232, 0, -.3, 1.5, .012, .05, .012]);
  return out;
}
let lookKey = '';
function applyLook() {
  const L = cleanLook(S.look), choosing = mode === 'look', helmet = !choosing && pinned.some(([p]) => p === 'head'), key = JSON.stringify([L, helmet]);
  for (const [p, m] of pinned) if (p === 'head') m.visible = !choosing; if (key === lookKey) return; lookKey = key;
  const swap = (m, geo) => { m.geometry.dispose(); m.geometry = geo; }, P = person({ tunic: '#2f8f83', trim: '#e8bd4e', legs: '#5a4a3a', skin: LOOKS.skin[L.skin] });
  swap(hero.head, bake(headParts(L, helmet))); swap(hero.body, P.body.geometry); swap(hero.armL.children[0], P.armL.children[0].geometry); swap(hero.armR.children[0], P.armR.children[0].geometry);
  hero.g.scale.set(L.wide, L.tall, L.wide); hero.head.scale.set(L.tall / L.wide, 1, L.tall / L.wide);
}

// ---------- the screen for choosing ----------
let lookNew = false, lookBack = null, lookYaw = 0;
function openLook(first) {
  if (H.boat || H.swim || H.ride || H.sit) return toast('Go ashore first, then change your look'); if (building) stopBuild(); if (panel) closePanel(false);
  lookNew = first; lookBack = first ? null : S.look && { ...S.look }; mode = 'look'; unlock(); for (const k in keys) keys[k] = 0; H.job = null; H.atk = -1; H.sp = 0; S.look = cleanLook(S.look); dress();
  let best = 0, bs = -1; for (let i = 0; i < 12; i++) { const a = H.yaw + i * PI / 6, clear = [1, 2, 3, 4, 5].findIndex(q => { const x = H.x + Math.sin(a) * q, z = H.z + Math.cos(a) * q; return camBlocked(x, H.y + 1.5, z) || groundAt(x, z) > H.y + 1; }), c = clear < 0 ? 9 : clear; if (c > bs) { bs = c; best = a; } } lookYaw = best; H.yaw = best + .25;
  $('hud').hidden = true; $('look').hidden = false; drawLook(); $('look').scrollTop = 0; $('lkName').value = S.look.name;
}
function closeLook(keep) {
  if (mode !== 'look') return; S.look = keep || !lookBack ? cleanLook({ ...S.look, name: $('lkName').value }) : lookBack; mode = 'play'; $('look').hidden = true; $('hud').hidden = false; dress(); clock = 0; cam.now = cam.d = 0; $('view').focus(); lock(); save(); SFX.good();
  if (lookNew) { banner('Greenhollow', S.look.name ? `Welcome, ${S.look.name}. Five lands to unite, in your own time` : 'Five lands to unite, in your own time'); hint('W A S D to move, mouse to look, click to swing, E to gather or talk. Press Ctrl to free the mouse'); }
}
function drawLook() {
  const L = S.look, dots = k => `<div class="dots">${Object.entries(LOOKS[k]).map(([id, c]) => `<button data-k="${k}" data-v="${id}" aria-pressed="${L[k] === id}" aria-label="${id}" title="${id}" style="background:${c}"></button>`).join('')}</div>`, words = k => `<div class="chips">${Object.entries(LOOKS[k]).map(([id, t]) => `<button data-k="${k}" data-v="${id}" aria-pressed="${L[k] === id}" class="${L[k] === id ? 'go' : ''}">${t}</button>`).join('')}</div>`;
  $('lkBody').innerHTML = `${lookNew ? '<h3>How hard should the game be?</h3>' + diffHtml() : ''}<h3>Skin</h3>${dots('skin')}<h3>Hair</h3>${words('hair')}${dots('hairC')}<h3>Eyes</h3>${dots('eyes')}<h3>Beard</h3>${words('beard')}<h3>Ears</h3>${words('ears')}<h3>Extras</h3><div class="chips">${Object.entries(EXTRAS).map(([k, t]) => `<button data-x="${k}" aria-pressed="${!!L[k]}" class="${L[k] ? 'go' : ''}">${t}</button>`).join('')}</div><h3>Body</h3>${Object.entries(SIZES).map(([k, [t, a, b]]) => `<label class="size"><span>${t}</span><input type="range" data-s="${k}" min="${a}" max="${b}" step="0.01" value="${L[k]}"></label>`).join('')}`;
  $('lkDone').textContent = lookNew ? 'Start my adventure' : 'Done'; $('lkBack').hidden = lookNew || !lookBack;
}
$('look').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, L = S.look; SFX.ui();
  if (b.id === 'lkDone') return closeLook(true); if (b.id === 'lkBack') return closeLook(false);
  if (b.id === 'lkRandom') { const any = o => { const k = Object.keys(o); return k[Math.random() * k.length | 0]; }; for (const k in LOOKS) L[k] = any(LOOKS[k]); if (Math.random() < .5) L.beard = 'none'; for (const k in EXTRAS) L[k] = Math.random() < .2 ? 1 : 0; for (const k in SIZES) L[k] = +(SIZES[k][1] + Math.random() * (SIZES[k][2] - SIZES[k][1])).toFixed(2); }
  if (d.k) L[d.k] = d.v; if (d.x) L[d.x] = L[d.x] ? 0 : 1; const q = d.k ? `[data-k="${d.k}"][data-v="${d.v}"]` : d.x ? `[data-x="${d.x}"]` : ''; applyLook(); drawLook(); if (q) $('look').querySelector(q).focus({ preventScroll: true });
});
$('look').addEventListener('input', e => { if (e.target.dataset.s) { S.look[e.target.dataset.s] = +e.target.value; applyLook(); } if (e.target.id === 'lkName') S.look.name = cleanName(e.target.value); });
$('lkName').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
document.addEventListener('mousemove', e => { if (mode === 'look' && e.buttons && e.target === view) H.yaw += e.movementX * .011; }); // drag to turn round
function lookCam() { // stand in front of the hero, who is beside the panel
  const side = innerWidth > 720 || innerWidth > innerHeight * 1.2, fy = Math.sin(lookYaw), fz = Math.cos(lookYaw), d = side ? 3.1 : 4.4, vw = 2 * Math.tan(camera.fov * PI / 360) * d * camera.aspect, off = side ? vw * Math.min(.5, 230 / innerWidth) : 0, rx = fz, rz = -fy, down = side ? 0 : -1.05;
  const x = H.x + fy * d + rx * off, z = H.z + fz * d + rz * off, y = Math.max(H.y + 1.5, groundAt(x, z) + .5); camera.position.set(x, y, z); camera.lookAt(H.x + rx * off, H.y + 1.12 + down, H.z + rz * off); HIDE.value = 0;
}
function lookSun() { const a = lookYaw + .55, t = sun.target.position; sun.position.set(t.x + Math.sin(a) * 90, t.y + 75, t.z + Math.cos(a) * 90); } // light from the front, so colours look right

// ---------- villagers who know your name ----------
const GREET = { maren: 'Ah, {n}. Come and sit.', tobin: '{n}! Mind the wet paint.', hesta: 'Welcome, {n}!', ysolde: '{n}, is it? Come in from the cold.', pell: 'Shhh, {n}.', idris: 'Greetings, {n}.', kaal: '{n}. Good.' };
const greet = n => myName() && GREET[n.id] ? GREET[n.id].replace('{n}', () => myName()) + ' ' : '';
const thank = t => myName() ? `${myName()}! ${t}` : t;
