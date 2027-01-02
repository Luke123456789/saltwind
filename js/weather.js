// Real weather: rain, thunderstorms, fog, snow and sandstorms. It comes from the day and the time, so friends who play together see the same.
const WKINDS = {
  clear: {}, rain: { name: 'Rain', rain: .6, dark: .6, fog: .45, wind: .3, sea: .25, wet: 1 }, storm: { name: 'Thunderstorm', rain: 1, dark: 1, fog: .6, wind: 1, sea: 1, bolts: 1, wet: 1 }, fog: { name: 'Fog', fog: 1, dark: .3 },
  snow: { name: 'Snow', snow: .55, dark: .3, fog: .5, wind: .15 }, blizz: { name: 'Snowstorm', snow: 1, dark: .5, fog: .88, wind: 1, sea: .5 }, sand: { name: 'Sandstorm', sand: 1, dark: .2, fog: .9, wind: 1 },
};
// How often each one comes, in every land and out at sea.
const WODDS = { green: [['clear', 55], ['rain', 21], ['fog', 10], ['storm', 14]], frost: [['clear', 45], ['snow', 35], ['blizz', 20]], murk: [['clear', 38], ['rain', 26], ['fog', 24], ['storm', 12]], sun: [['clear', 72], ['sand', 22], ['storm', 6]], ember: [['clear', 66], ['storm', 22], ['fog', 12]], sea: [['clear', 48], ['rain', 14], ['fog', 10], ['storm', 28]] };
const WX = { k: 'clear', rain: 0, snow: 0, sand: 0, fog: 0, dark: 0, wind: 0, wet: 0, flash: 0, boltT: 5, strikes: [], told: '', force: null, on: keepT('wx') !== '0', fx: 1 };
const wxSlot = () => Math.floor((S.day * 24 + S.hour) / 4), wxLand = () => { const l = landAt(H.x, H.z); return l && WODDS[l.biome] && groundAt(H.x, H.z) > -2.5 ? l.biome : 'sea'; };
function wxNow() {
  if (WX.force) return WX.force; if (!WX.on || S.day * 24 + S.hour < 15) return 'clear'; const land = wxLand(), L = WODDS[land]; let r = hash2(wxSlot() * 7.31 + 3, Object.keys(WODDS).indexOf(land) * 13.7 + 1) * 100; for (const [k, n] of L) if ((r -= n) < 0) return k; return 'clear';
}
const wxOut = () => (mode === 'play' || mode === 'down') && !H.cave && !H.hold && !inSky(); // out in the open air

// ---------- what you see ----------
const WN1 = 1800, WB = new T.Vector3(32, 18, 32), wxU = { off: { value: new T.Vector3() }, cam: { value: new T.Vector3() }, box: { value: WB }, lean: { value: new T.Vector3(0, 1, 0) }, op: { value: 0 }, size: { value: 1 }, col: { value: new T.Color('#cfe6f5') }, uT: WIND };
const wxGeo = two => { const r = rng(77), P = [], E = []; for (let i = 0; i < WN1; i++) { const a = [r(), r(), r()]; if (two) { for (const [u, v] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]]) { P.push(...a); E.push(u, v); } } else { P.push(...a); E.push(0, 0); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('e', new T.Float32BufferAttribute(E, 2)); return g; };
const WXV = `uniform vec3 off; uniform vec3 cam; uniform vec3 box; uniform vec3 lean; uniform float size; uniform float uT; attribute vec2 e; varying float a; void main(){ vec3 p = mod(position*box + off - cam, box) - box*.5; a = smoothstep(.5, .36, abs(p.x)/box.x) * smoothstep(.5, .36, abs(p.z)/box.z); p += cam;`;
const rainM = new T.Mesh(wxGeo(1), new T.ShaderMaterial({ uniforms: wxU, transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: WXV + ` float D = distance(p, cam); vec3 q = cross(normalize(lean), normalize(p - cam)); p += lean * e.x + normalize(q) * e.y * size * D * .13; a *= smoothstep(1.5, 4., D); a *= 1. - e.x*.75; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: `uniform vec3 col; uniform float op; varying float a; void main(){ gl_FragColor = vec4(col, a*op); }` }));
const snowM = new T.Points(wxGeo(0), new T.ShaderMaterial({ uniforms: wxU, transparent: true, depthWrite: false, vertexShader: WXV + ` p.x += sin(uT*1.3 + position.y*40.)*.5; p.z += cos(uT*1.1 + position.x*40.)*.5; vec4 q = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = clamp(size*(.6 + position.y*.8) / -q.z, 1., 22.); }`, fragmentShader: `uniform vec3 col; uniform float op; varying float a; void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(col, smoothstep(.5, .3, d)*a*op); }` }));
for (const m of [rainM, snowM]) { m.frustumCulled = false; m.visible = false; m.renderOrder = 5; scene.add(m); }
const GREYD = new T.Color('#6d7f8c'), SANDC = new T.Color('#d9a860'), SNOWC = new T.Color('#dfe9f0'), _wc = new T.Color(), CLOUDY = new T.Color();
const setSky7 = setSky; setSky = function (hour, px, pz) {
  setSky7(hour, px, pz); const o = WX.fx = wxOut() ? 1 : 0, F = scene.fog, d = WX.dark * o, f = WX.fog * o; F.near = lerp(90, 2, Math.sqrt(f)); F.far = 520 * Math.pow(.1, f); seaU.fogR.value.set(F.near, F.far); if (d + f + WX.flash < .01) return;
  const day = clamp(sun.intensity / 2.5, .22, 1); _wc.copy(WX.sand > .2 ? SANDC : WX.snow > .2 ? SNOWC : GREYD).multiplyScalar(day * (1 - d * .35)); const m = clamp(Math.max(d * .9, f * .8), 0, .92); F.color.lerp(_wc, m); skyU.top.value.lerp(CLOUDY.copy(_wc).multiplyScalar(.82), m); sun.intensity *= 1 - d * .62; hemi.intensity *= 1 - d * .28; seaU.light.value *= 1 - d * .3; seaU.sunC.value.multiplyScalar(1 - Math.max(d, f) * .95); cloudMat.color.multiplyScalar(1 - d * .5); cloudMat.emissiveIntensity *= 1 - d * .55; skyU.night.value *= 1 - m;
  if (WX.flash > 0 && !calm) { hemi.intensity += WX.flash * 1.5; skyU.top.value.lerp(_wc.set('#dfe6ff'), WX.flash * .45); }
};

// ---------- what you hear ----------
let wxA = null; function wxSound() {
  if (!AC || !noiseBuf) return; if (!wxA || wxA.ac !== AC) { const mk = (type, f) => { const n = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); n.buffer = noiseBuf; n.loop = true; b.type = type; b.frequency.value = f; g.gain.value = 0; n.connect(b).connect(g).connect(master); n.start(); return { b, g }; }; wxA = { ac: AC, rain: mk('highpass', 1900), wind: mk('bandpass', 330) }; wxA.wind.b.Q.value = 1.6; }
  const o = WX.fx * (inside ? .35 : 1), t = AC.currentTime; wxA.rain.g.gain.setTargetAtTime(WX.rain * .085 * o, t, .3); wxA.wind.g.gain.setTargetAtTime((WX.wind * .2 + WX.sand * .1) * (1 + Math.sin(WIND.value * .7) * .4) * o, t, .3); wxA.wind.b.frequency.setTargetAtTime(330 + Math.sin(WIND.value * .5) * 130, t, .3);
}
function thunder(d) { later8(Math.min(2.4, d / 90), () => { const v = clamp(1 - d / 190, .25, 1); hiss(2.2, 190, .9 * v, 45, .4); tone(62, 1.7, 'sine', .4 * v, 28); if (d < 30) hiss(.25, 2600, .5, 500, .4); }); }
const late8 = []; function later8(t, f) { late8.push({ t, f }); }

// ---------- lightning ----------
function boltSpot() { // something to hit: a monster, a tree, near your boat, or just the ground
  const r = Math.random(), safe = (x, z) => !S.builds.some(b => dist2(b[1], b[2], x, z) < 9) && !CAMPS.some(c => dist2(c[0], c[1], x, z) < c[2] + 3), far = (o, a, b) => { const d = dist2(o.x, o.z, H.x, H.z); return d > a && d < b && safe(o.x, o.z); };
  if (r < .4) { const L = foes.filter(f => !f.dead && !f.net && !f.deck && !(f.calmT > 0) && !f.shield && far(f, 7, 48)); if (L.length) { const f = L[Math.random() * L.length | 0]; return { x: f.x, z: f.z, f }; } }
  if (r < .7) { const L = nodes.filter(n => !n.gone && n.hp > 0 && NODES[n.type].gives === 'wood' && far(n, 8, 44)); if (L.length) { const n = L[Math.random() * L.length | 0]; return { x: n.x, z: n.z, n }; } }
  for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, d = H.boat ? 5 + Math.random() * 30 : 9 + Math.random() * 42, x = H.x + Math.sin(a) * d, z = H.z + Math.cos(a) * d; if (safe(x, z)) return { x, z }; } return null;
}
function boltHit(s) {
  const { x, z } = s, y = Math.max(groundAt(x, z), 0), d = dist2(x, z, H.x, H.z), pal = NET.on && !NET.host; lightning(x, y, z); WX.flash = 1; thunder(d); puff(x, y + .3, z, ['#fff6a8', '#ffffff', '#9fd0ff'], 26, 6, 6, 1.1, .6); if (d < 60) ringFx(x, y + .1, z, 4, '#fff6a8', .35);
  if (s.n && !s.n.gone) { const n = s.n; n.hp = 0; setInst(n.im, n.i, n.x, n.y, n.z, n.ry, 0); fell(n, { x: x + Math.random() - .5, z: z + Math.random() - .5 }); n.gone = REGROW; if (n.sol) n.sol.on = false; for (let i = 0; i < 3; i++) puff(x, y + 1 + i, z, ['#ff8a2a', '#ffd257'], 9, 2, 3, 1.2, 1); if (d < 30 && once('boltTree')) toast('Lightning hit that tree!'); }
  if (!pal) for (const f of [...foes]) if (!f.dead && !f.net && !f.deck && !f.shield && dist2(f.x, f.z, x, z) < 3.4 + f.d.r) { f.frz = Math.max(f.frz, 1); withHit({ el: 'zap', brk: 1 }, () => hurtFoe(f, Math.max(45, f.d.hp * (f.d.champ ? .06 : .6)), 0, 0, '#fff6a8')); if (d < 40 && once('boltFoe')) toast('Lightning hit a monster! Lure them out in a storm'); }
  if (d < 2.7 && mode === 'play' && !H.ride && Math.abs(H.y - y) < 4) { H.inv = Math.min(H.inv, 0); hurtMe(maxHp() * .2); WX.zapped = 1; if (once('boltMe')) toast('Zap! When you see a yellow ring, move away'); }
}
function stepBolts(dt) {
  for (const q of [...late8]) if ((q.t -= dt) <= 0) { late8.splice(late8.indexOf(q), 1); q.f(); } WX.flash = Math.max(0, WX.flash - dt * 3.2);
  for (const s of [...WX.strikes]) { s.t -= dt; if (s.f && !s.f.dead) { s.x = s.f.x; s.z = s.f.z; } if (Math.random() < .5) puff(s.x, Math.max(groundAt(s.x, s.z), 0) + .3, s.z, '#fff6a8', 1, 1.6, 4, .5, .4, 0); if (s.t <= 0) { WX.strikes.splice(WX.strikes.indexOf(s), 1); if (wxOut()) boltHit(s); } }
  if (!WKINDS[WX.k].bolts || WX.dark < .5 || !wxOut() || mode !== 'play' || panel) return; if ((WX.boltT -= dt) > 0) return; WX.boltT = 4 + Math.random() * 6;
  if (CAMPS.some(c => dist2(c[0], c[1], H.x, H.z) < c[2] + 6) || Math.random() < .3) { const a = Math.random() * 6.28, d = 70 + Math.random() * 60; lightning(H.x + Math.sin(a) * d, 0, H.z + Math.cos(a) * d); WX.flash = .6; return thunder(d); }
  const s = boltSpot(); if (!s) return; s.t = 1.3; WX.strikes.push(s); ringFx(s.x, Math.max(groundAt(s.x, s.z), 0) + .1, s.z, 2.8, '#fff27a', 1.3); tone(1400, 1.2, 'sine', .03, 2400);
}

// ---------- monsters in the weather ----------
// [how hard they hit, how fast they go, how far they see]
const SANDY = ['scorpion', 'mummy', 'colossus', 'mum_golden'], BOGGY = ['spore', 'mother', 'toadling', 'jelly'], SPOOKY = ['wisp', 'shade', 'shadeling', 'ghost'];
function wxFoe(t) {
  const k = WX.k, far = k === 'fog' ? .6 : k === 'blizz' || k === 'sand' ? .75 : 1; if (k === 'clear') return null; if (WKINDS[k].snow && SHRUGS[t] === 'ice') return [1.3, 1.2, 1]; if (WKINDS[k].snow && SHRUGS[t] === 'fire') return [.8, .8, far]; if (WKINDS[k].wet && SHRUGS[t] === 'fire') return [.7, .85, far]; if (WKINDS[k].wet && BOGGY.includes(t)) return [1.25, 1.15, 1]; if (k === 'sand' && SANDY.includes(t)) return [1.25, 1.2, 1]; if (k === 'fog' && SPOOKY.includes(t)) return [1.25, 1.2, 1.2]; return far < 1 ? [1, 1, far] : null;
}
let wxFT = 0; function stepWxFoes(dt) { if ((wxFT -= dt) > 0) return; wxFT = .6; for (const f of foes) { if (f.net || f.mad !== undefined) continue; if (f.d !== f.wd) { f.d0 = f.d; f.wk = ''; } const k = f.deck || !wxOut() ? 'clear' : WX.k; if (f.wk === k) continue; f.wk = k; const m = k === 'clear' ? null : wxFoe(f.type); f.d = f.wd = m ? { ...f.d0, dmg: f.d0.dmg * m[0], spd: f.d0.spd * m[1], aggro: f.d0.champ ? f.d0.aggro : f.d0.aggro * m[2] } : f.d0; } }
const hurtFoe7 = hurtFoe; hurtFoe = function (f, n, kx, kz, c) { if (HIT.el === 'zap' && WKINDS[WX.k].wet && wxOut() && n < 1e5) { n *= 1.3; if (once('wetZap')) toast('Everything is wet, so lightning hits harder!'); } return hurtFoe7(f, n, kx, kz, c); };

// ---------- boats in a storm ----------
const rideWaves7 = rideWaves; rideWaves = function (b, dt) { rideWaves7(b, dt); const s = WXS.sea * (b.k === 'big' ? .3 : 1); if (s < .03 || b.by === undefined) return; const t = WIND.value, k = smooth(-1.2, -4, groundAt(b.x, b.z)); b.wx += Math.sin(t * 1.5 + b.t) * 1.9 * s * k * dt; b.wz += Math.sin(t * 1.15 + b.t * 2) * 2 * s * k * dt; if (H.boat === b && !calm && Math.random() < s * k * dt * 7) { const q = Math.random() < .5 ? 1 : -1, c = Math.cos(b.ry) * q * 1.4 + Math.sin(b.ry) * 2, e = -Math.sin(b.ry) * q * 1.4 + Math.cos(b.ry) * 2; puff(b.x + c, .5, b.z + e, ['#ffffff', '#dffaf6'], 12, 2.5, 5, 1.1, .8); if (Math.random() < .4) hiss(.6, 700, .2, 250, .4); } };

// ---------- every moment ----------
const WTIP = { rain: 'Rain! Fire monsters are weaker, and slime and mushroom monsters are stronger', storm: 'A thunderstorm! If you see a yellow ring, lightning is coming', fog: 'Fog. Monsters cannot see you from so far away', snow: 'Snow! Ice monsters are stronger now', blizz: 'A snowstorm! Ice monsters are fast and strong now', sand: 'A sandstorm! Sand monsters are stronger, but they cannot see far' };
function stepWeather(dt) {
  const k = S && mode !== 'title' && mode !== 'look' ? wxNow() : 'clear', W1 = WKINDS[k], out = wxOut(); if (k !== WX.k) { WX.k = k; if (k === 'storm') WX.boltT = 6; }
  const e = Math.min(1, dt / 4.5); for (const q of ['rain', 'snow', 'sand', 'fog', 'dark', 'wind', 'wet']) { const v = W1[q] || 0; WX[q] += (v - WX[q]) * e; if (Math.abs(v - WX[q]) < .004) WX[q] = v; }
  WXS.sea += ((W1.sea || 0) * (out ? H.boat ? 1 : .12 : 0) - WXS.sea) * Math.min(1, dt / 2.5); if (WXS.sea < .002) WXS.sea = 0; seaU.storm.value = WXS.sea;
  const wet = WX.rain > .03 && out && !inside, fl = Math.max(WX.snow, WX.sand) > .03 && out && !inside; rainM.visible = wet; snowM.visible = fl && !wet;
  if (wet || fl) { const w = WX.wind, v = wet ? [-5 * w - 1, -25, -2 * w] : WX.sand > WX.snow ? [-17, -1.5, -5] : [-9 * w - .6, -2.2 - 2 * w, -3 * w], o = wxU.off.value, B = WB; o.set(((o.x + v[0] * dt) % B.x + B.x) % B.x, ((o.y + v[1] * dt) % B.y + B.y) % B.y, ((o.z + v[2] * dt) % B.z + B.z) % B.z); wxU.lean.value.set(v[0], v[1], v[2]).multiplyScalar(-.034); const a = wet ? WX.rain : Math.max(WX.snow, WX.sand); wxU.op.value = wet ? .5 : WX.sand > WX.snow ? .75 : .95; wxU.size.value = wet ? .011 : (WX.sand > WX.snow ? 46 : 88) * innerHeight * px / 620; wxU.col.value.set(wet ? '#cfe6f5' : WX.sand > WX.snow ? '#e8bd78' : '#ffffff'); (wet ? rainM : snowM).geometry.setDrawRange(0, Math.round(WN1 * a * (touch ? .55 : 1)) * (wet ? 6 : 1)); }
  wxSound(); if (!S || mode === 'title') return; stepBolts(dt); if (mode !== 'play') return; stepWxFoes(dt);
  if (out && !panel && k !== 'clear' && WX.told !== k + wxSlot() && Math.max(WX.fog, WX.dark) > .15) { WX.told = k + wxSlot(); S.wxSeen = S.wxSeen && typeof S.wxSeen === 'object' ? S.wxSeen : {}; const first = !S.wxSeen[k]; S.wxSeen[k] = 1; if (k === 'storm' && H.boat) { banner('A storm is coming!', 'Hold on tight'); } else if (first) toast(WTIP[k]); }
}
const wetCam = () => { if (rainM.visible || snowM.visible) wxU.cam.value.copy(camera.position); };
const hud7 = hud; hud = function (dt) { hud7(dt); const n = wxOut() && WKINDS[WX.k].name, e = $('clockT'); if (n && !e.textContent.endsWith(n)) e.textContent = e.textContent.split(' · ')[0] + ' · ' + n; };
document.addEventListener('click', e => { if (e.target.closest('[data-act=wx]')) { WX.on = !WX.on; keepT('wx', WX.on ? 1 : 0); refresh(); } });
const wxHtml = () => `<button data-act="wx">Weather is ${WX.on ? 'on' : 'off'}</button>`;
