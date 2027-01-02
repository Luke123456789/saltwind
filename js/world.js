// Saltwind: The Forgotten Land: terrain, sea, sky and things that grow.
const T = THREE;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const dist2 = (a, b, c, d) => Math.hypot(a - c, b - d);
const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j), hash2(i + 1, j), u), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), u), v); }
const fbm = (x, y) => (noise(x, y) * 8 + noise(x * 2.1 + 9, y * 2.1) * 4 + noise(x * 4.3, y * 4.3 + 5) * 2 + noise(x * 8.7, y * 8.7)) / 15;

const LANDS = [
  { id: 'green', name: 'Greenhollow', sub: 'Meadows, oakwoods and home', x: 0, z: 0, r: 125, amp: 15, map: '#6fae45' },
  { id: 'frost', name: 'Frostfell', sub: 'Snow, pines and old ice', x: 60, z: -400, r: 120, amp: 32, map: '#dfeaf2' },
  { id: 'murk', name: 'Murkmire', sub: 'Glowing caps in black water', x: -400, z: 60, r: 115, amp: 7, map: '#4d6b5a' },
  { id: 'sun', name: 'Sunspire', sub: 'Dunes over a buried city', x: -70, z: 410, r: 125, amp: 14, map: '#e9c069' },
  { id: 'ember', name: 'Emberreach', sub: 'The mountain that breathes', x: 415, z: 90, r: 130, amp: 6, map: '#6b4a4c' },
  { id: 'i1', name: "Gull's Rest", islet: 1, biome: 'green', x: 205, z: -190, r: 26, amp: 4, map: '#7fb655' },
  { id: 'i2', name: 'The Broken Tooth', islet: 1, biome: 'frost', x: -215, z: -235, r: 30, amp: 12, map: '#cfdde6' },
  { id: 'i3', name: "Smuggler's Cay", islet: 1, biome: 'sun', x: 190, z: 270, r: 28, amp: 3, map: '#efd07f' },
  { id: 'i4', name: 'Lantern Rock', islet: 1, biome: 'murk', x: -260, z: 270, r: 27, amp: 5, map: '#5c7a62' },
  { id: 'home', name: 'Your island', sub: 'Nobody here but you. Farm it, build on it, call it home', own: 1, biome: 'green', x: -195, z: 165, r: 76, amp: 3, map: '#8cc95a' },
];
for (const l of LANDS) l.biome = l.biome || l.id;
const landById = Object.fromEntries(LANDS.map(l => [l.id, l]));
// Levelled ground: x, z, radius, height
const FLATS = [
  [0, 28, 26, 4.6], [-46, -52, 9, null], [60, -345, 11, 5], [96, -432, 14, null], [30, -442, 9, null],
  [-352, 70, 11, 4], [-440, 28, 14, null], [-425, 108, 9, null],
  [-70, 348, 11, 4.5], [-95, 432, 20, 7], [-24, 440, 9, null],
  [340, 104, 11, 4.5], [395, 172, 9, null], [62, -48, 12, null], [-195, 165, 46, 3.6],
];
function rawHeight(x, z) {
  let h = -9;
  for (const l of LANDS) {
    const d = dist2(x, z, l.x, l.z); if (d > l.r * 1.6) continue;
    const e = 1 - d / (l.r * (.8 + .4 * fbm(x * .013 + l.x, z * .013 + l.z)));
    let v = e < 0 ? e * 26 : 6 * (1 - Math.exp(-3.4 * e)) + l.amp * smooth(.1, .6, e) * Math.max(-.12, fbm(x * .022 + 50 + l.z, z * .022) - .33) * 1.6;
    if (l.id === 'ember' && e > 0) v += d > 40 ? 24 * smooth(98, 40, d) : lerp(15, 24, smooth(25, 40, d));
    if (l.id === 'murk' && e > .12) v = lerp(v, Math.max(.0, v - 4.6 + 6 * noise(x * .05, z * .05)), smooth(.12, .3, e));
    if (l.id === 'sun' && e > .1) v += Math.sin((x + z * .6) * .09 + fbm(x * .02, z * .02) * 6) * 1.3 * smooth(.1, .4, e);
    if (v > h) h = v;
  }
  return Math.max(h, -9);
}
for (const f of FLATS) if (f[3] === null) f[3] = Math.max(2, rawHeight(f[0], f[1]));
function shaped(x, z) {
  let h = rawHeight(x, z);
  for (const f of FLATS) { const d = dist2(x, z, f[0], f[1]); if (d < f[2] * 1.7) h = lerp(f[3], h, smooth(f[2], f[2] * 1.7, d)); }
  return h;
}
// Each land samples the shape onto a grid; the mesh and the feet both read that grid.
for (const l of LANDS) {
  l.size = l.r * 2.7; l.n = l.islet ? 30 : l.own ? 72 : 116; l.cell = l.size / l.n; l.x0 = l.x - l.size / 2; l.z0 = l.z - l.size / 2;
  l.grid = new Float32Array((l.n + 1) ** 2);
  for (let j = 0; j <= l.n; j++) for (let i = 0; i <= l.n; i++) l.grid[j * (l.n + 1) + i] = shaped(l.x0 + i * l.cell, l.z0 + j * l.cell);
}
function gridH(l, x, z) {
  const u = (x - l.x0) / l.cell, v = (z - l.z0) / l.cell; if (u < 0 || v < 0 || u >= l.n || v >= l.n) return -9;
  const i = u | 0, j = v | 0, fx = u - i, fz = v - j, w = l.n + 1, g = l.grid, a = g[j * w + i], d = g[j * w + i + 1], b = g[(j + 1) * w + i], c = g[(j + 1) * w + i + 1];
  return fx + fz <= 1 ? a + (d - a) * fx + (b - a) * fz : c + (b - c) * (1 - fx) + (d - c) * (1 - fz);
}
function groundAt(x, z) { let h = -9; for (const l of LANDS) if (Math.abs(x - l.x) < l.size / 2 && Math.abs(z - l.z) < l.size / 2) h = Math.max(h, gridH(l, x, z)); return h; }
function landAt(x, z) { let best = null, bd = 1.15; for (const l of LANDS) { const d = dist2(x, z, l.x, l.z) / l.r; if (d < bd) { bd = d; best = l; } } return best; }
const slopeAt = (x, z) => Math.hypot(groundAt(x + 1.2, z) - groundAt(x - 1.2, z), groundAt(x, z + 1.2) - groundAt(x, z - 1.2)) / 2.4;
const WXS = { sea: 0 }; // how stormy the sea is, 0 to 1. Waves stay small close to land
const waveY = (x, z, t) => (Math.sin(x * .07 + t * .9) * .16 + Math.sin(z * .09 - t * 1.1 + x * .03) * .14) * (WXS.sea > .01 ? 1 + 3.2 * WXS.sea * smooth(-1.2, -4, groundAt(x, z)) : 1);

// ---------- geometry helpers: many coloured parts baked into one mesh ----------
const WIND = { value: 0 }, HIDE = { value: 0 }; // HIDE: leaves nearer than this, in front of the hero, fade away
const litMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
const glowMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const swayMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
swayMat.onBeforeCompile = s => {
  s.uniforms.uT = WIND;
  s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  #ifdef USE_INSTANCING
  float ph = instanceMatrix[3].x * .15 + instanceMatrix[3].z * .11; float am = max(0., position.y) * .025;
  transformed.x += sin(uT * 1.6 + ph) * am; transformed.z += cos(uT * 1.2 + ph) * am * .6;
  #endif`);
  s.uniforms.uHide = HIDE;
  s.fragmentShader = 'uniform float uHide;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  float away = length(vViewPosition.xy) - vViewPosition.z * .12;
  if (vViewPosition.z < uHide && away < 2.4 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.98, 78.23))) * 43758.5) > smoothstep(1.5, 2.4, away) + smoothstep(uHide - .8, uHide, vViewPosition.z)) discard;`);
};
const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _c = new T.Color(), _s2 = new T.Color();
// part: [geometry, colour, x,y,z, rx,ry,rz, sx,sy,sz]
function bake(parts) {
  const P = [], C = [], N = [];
  for (const [geo, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(_m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)));
    g.computeVertexNormals(); _c.set(col);
    const a = g.attributes.position.array, n = g.attributes.normal.array;
    for (let i = 0; i < a.length; i++) { P.push(a[i]); N.push(n[i]); }
    for (let i = 0; i < a.length / 3; i++) C.push(_c.r, _c.g, _c.b);
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); o.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return o;
}
const box = new T.BoxGeometry(1, 1, 1), ico = new T.IcosahedronGeometry(1, 0), ico1 = new T.IcosahedronGeometry(1, 1), octa = new T.OctahedronGeometry(1, 0);
// A ball with an uneven, natural shape: for leaves and stones.
const lump = (seed, k = .2, from = ico1) => { const g = from.clone(), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = 1 - k * .55 + k * hash2(Math.round(x * 50) * 7 + seed * 131, Math.round(y * 50) * 13 + Math.round(z * 50) * 29); a.setXYZ(i, x * q, y * q, z * q); } return g; };
const lumps = [1, 2, 3, 4, 5].map(i => lump(i)), stone = [6, 7, 8].map(i => lump(i, .36)), chip = [1, 2, 3].map(i => lump(i, .2, ico)); // chips: fewer sides, for the small parts
// A palm leaf: it goes up, then hangs down, with a fold along the middle.
const frond = (() => { const P = [], n = 4, at2 = (k, s) => { const w = .5 * Math.sin(Math.PI * Math.min(1, .1 + k * .9)) * (1 - k * .2); return [s * w, .7 * k - 1.6 * k * k - Math.abs(s) * w * .3, k * 2.2]; }; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = at2(i / n, 0), b = at2((i + 1) / n, 0), c = at2((i + .12) / n, s), d = at2(Math.min(1, (i + .95) / n), s); P.push(...(s > 0 ? [...a, ...c, ...b, ...b, ...c, ...d] : [...a, ...b, ...c, ...b, ...d, ...c])); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map(() => 1), 3)); return g; })();
const cyl = (a, b, h, n = 7) => new T.CylinderGeometry(a, b, h, n), cone = (r, h, n = 7) => new T.ConeGeometry(r, h, n), torus = (r, t, a = 16) => new T.TorusGeometry(r, t, 5, a);
function mesh(parts, mat = litMat) { const m = new T.Mesh(bake(parts), mat); m.castShadow = mat !== glowMat; m.receiveShadow = mat !== glowMat; return m; }

// ---------- scene ----------
const scene = new T.Scene(); scene.fog = new T.Fog(0xa9d3e0, 90, 520);
const hemi = new T.HemisphereLight(0xcfeaff, 0x6a7a4a, 1.2), sun = new T.DirectionalLight(0xfff0cf, 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 10, far: 260 });
scene.add(hemi, sun, sun.target);

const PAL = {
  green: { sand: '#e8d59a', low: '#7fbf4a', high: '#5a9c3e', rock: '#8f8a7e', top: '#9ec766' },
  frost: { sand: '#c3cfd4', low: '#eef5fa', high: '#dbe8f2', rock: '#7d8da0', top: '#ffffff' },
  murk: { sand: '#7c7a5a', low: '#5c7a4e', high: '#466349', rock: '#54605c', top: '#6f8a55' },
  sun: { sand: '#f0d690', low: '#eac878', high: '#dfae5c', rock: '#b9774a', top: '#f3d891' },
  ember: { sand: '#4a4047', low: '#5d4b4d', high: '#463a40', rock: '#332c33', top: '#6e3f38' },
};
for (const k in PAL) for (const c in PAL[k]) PAL[k][c] = new T.Color(PAL[k][c]);
const landMat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
landMat.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 sand; varying vec3 vSand, vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSand = sand; vW = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
  varying vec3 vSand, vW; float lh(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
  float ln(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(lh(i), lh(i + vec2(1,0)), f.x), mix(lh(i + vec2(0,1)), lh(i + vec2(1,1)), f.x), f.y); }`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  if(vW.y < 2.6){ float wob = ln(vW.xz*.4), e = vW.y - 1.1 - ln(vW.xz*.06)*.5 - (wob - .5)*.7 - (ln(vW.xz*1.9) - .5)*.16; vec3 sd = vSand*(.95 + .09*wob);
  sd *= mix(.80, 1., smoothstep(.16, .52, vW.y + (wob - .5)*.25)); sd *= 1. - .10*smoothstep(-.22, 0., e);
  diffuseColor.rgb = mix(sd, diffuseColor.rgb, smoothstep(0., clamp(length(vViewPosition)*.0022, .006, .2), e)); }
  float pd = length(vW.xz - vec2(0., 28.)); if(pd < 12.){ pd += (ln(vW.xz*.7) - .5)*3.; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.597, .445, .195), .7*(1. - smoothstep(8.8, 9.3, pd))); }`);
};
for (const l of LANDS) {
  const w = l.n + 1, P = [], C = [], D2 = [], p = PAL[l.biome], col = new T.Color(), cs = new T.Color();
  const tri = (i1, j1, i2, j2, i3, j3) => {
    const a = [[i1, j1], [i2, j2], [i3, j3]].map(([i, j]) => [l.x0 + i * l.cell, l.grid[j * w + i], l.z0 + j * l.cell]);
    const y = (a[0][1] + a[1][1] + a[2][1]) / 3; if (y < -8.6) return;
    const ux = a[1][0] - a[0][0], uy = a[1][1] - a[0][1], uz = a[1][2] - a[0][2], vx = a[2][0] - a[0][0], vy = a[2][1] - a[0][1], vz = a[2][2] - a[0][2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, up = ny / Math.hypot(nx, ny, nz), n = noise(a[0][0] * .06, a[0][2] * .06);
    cs.copy(p.sand); col.copy(p.low).lerp(p.high, n).lerp(p.top, smooth(8, 18, y) * .8);
    if (up < .84 && y > .8) { const k = smooth(.84, .72, up); col.lerp(p.rock, k); cs.lerp(p.rock, k); }
    col.offsetHSL(0, 0, (hash2(i1 * 3 + i2, j1 * 5 + j3) - .5) * .035);
    for (const q of a) { P.push(...q); C.push(col.r, col.g, col.b); D2.push(cs.r, cs.g, cs.b); }
  };
  for (let j = 0; j < l.n; j++) for (let i = 0; i < l.n; i++) { tri(i, j, i, j + 1, i + 1, j); tri(i, j + 1, i + 1, j + 1, i + 1, j); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('sand', new T.Float32BufferAttribute(D2, 3)); g.computeVertexNormals();
  const m = new T.Mesh(g, landMat); m.receiveShadow = true; scene.add(m);
}

// ---------- sea ----------
const HT = 512, HSPAN = 1440, hdata = new Uint8Array(HT * HT * 4);
for (let j = 0; j < HT; j++) for (let i = 0; i < HT; i++) { const h = groundAt((i + .5) / HT * HSPAN - HSPAN / 2, (j + .5) / HT * HSPAN - HSPAN / 2), k = (j * HT + i) * 4; hdata[k] = clamp((h + 9) / 12, 0, 1) * 255; hdata[k + 3] = 255; }
const htex = new T.DataTexture(hdata, HT, HT); htex.minFilter = htex.magFilter = T.LinearFilter; htex.needsUpdate = true;
const seaU = { uT: WIND, hmap: { value: htex }, sunDir: { value: new T.Vector3(0, 1, 0) }, light: { value: 1 }, fogC: { value: scene.fog.color }, fogR: { value: new T.Vector2(90, 520) }, storm: { value: 0 }, sunC: { value: new T.Color() }, boat: { value: new T.Vector4(0, 0, 0, 1) }, boatS: { value: new T.Vector2() } };
// Small squares near you for the waves. Far out, where the mist hides it, a few big ones are enough.
const seaG = new T.PlaneGeometry(1144, 1144, 88, 88).rotateX(-Math.PI / 2); { const a = seaG.attributes.position, out = v => Math.abs(v) > 571 ? Math.sign(v) * 1300 : Math.abs(v) > 558 ? Math.sign(v) * 800 : v; for (let i = 0; i < a.count; i++) a.setXYZ(i, out(a.getX(i)), 0, out(a.getZ(i))); }
const sea = new T.Mesh(seaG, new T.ShaderMaterial({
  uniforms: seaU, transparent: true,
  vertexShader: `uniform float uT, storm; uniform sampler2D hmap; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.); float d = 9.; vec2 uv = p.xz/${HSPAN}. + .5; if(storm>.01&&uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.) d = 9. - texture2D(hmap, uv).r*12.;
    p.y += (sin(p.x*.07+uT*.9)*.16 + sin(p.z*.09-uT*1.1+p.x*.03)*.14) * (1. + 3.2*storm*smoothstep(1.2, 4., d)); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
  fragmentShader: `uniform float uT, light; uniform sampler2D hmap; uniform vec3 sunDir, fogC, sunC; uniform vec2 fogR, boatS; uniform vec4 boat; varying vec3 w;
    float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5); }
    float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
    void main(){
      if(boatS.x > 0.){ vec2 q = w.xz - boat.xy; q = vec2(q.x*boat.w - q.y*boat.z, q.x*boat.z + q.y*boat.w); float z = q.y/boatS.x; if(abs(z) < .5){ float hw = z < -.25 ? mix(.62, .95, (z + .5)*4.) : z < .05 ? mix(.95, 1., (z + .25)/.3) : z < .3 ? mix(1., .72, (z - .05)*4.) : mix(.72, .06, (z - .3)*5.); if(abs(q.x) < boatS.y*.487*hw) discard; } } // no water inside the boat
      float far = distance(cameraPosition, w), f = smoothstep(fogR.x, fogR.y, far); if(f > .995){ gl_FragColor = vec4(fogC, 1.);
      #include <colorspace_fragment>
      return; }
      vec2 uv = w.xz/${HSPAN}. + .5; float d = 9.;
      if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.) d = 9. - texture2D(hmap, uv).r*12.;
      float a = n2(w.xz*.35 + uT*.35), b = n2(w.xz*.35 - uT*.28 + 40.);
      vec3 n = normalize(vec3((a-.5)*.55 + (n2(w.xz*1.1+uT*.7)-.5)*.3, 1., (b-.5)*.55 + (n2(w.xz*1.1-uT*.6+9.)-.5)*.3));
      if(far < 32.) n = normalize(n + smoothstep(32., 8., far)*.9*vec3(n2(w.xz*2.7 + uT*.9) - .5, 0., n2(w.xz*2.7 - uT*.8 + 17.) - .5)*.34);
      vec3 v = normalize(cameraPosition - w); float fr = pow(1. - max(dot(v, n), 0.), 3.);
      vec3 c = mix(vec3(.20,.62,.58), vec3(.035,.30,.42), smoothstep(0.,4.5,d)); c = mix(c, vec3(.018,.185,.32), smoothstep(4.,9.,d));
      c *= .35 + .75*light; c = mix(c, fogC, fr*.55);
      float sp = pow(max(dot(reflect(-sunDir, n), v), 0.), 160.); c += sunC * sp * .4;
      float foam = 0.; if(d < 2.3 || far < 130.){ float lace = n2(w.xz*2.3 + a*2.5 + b) * .8 + b*.2, in1 = d + (a - .5)*.35, sw = .5 + .5*sin(uT*.8 + b*2.5);
      foam = smoothstep(.20 + .16*sw, .02, in1) * smoothstep(.16, .5, lace + .22); foam = max(foam, smoothstep(.13, .0, abs(in1 - .62 - .22*sw)) * smoothstep(.40, .62, lace) * .8); foam = max(foam, smoothstep(.16, .0, abs(in1 - 1.35 - .3*sw)) * smoothstep(.50, .70, lace) * .5);
      foam = max(foam, smoothstep(.62,.80, n2(w.xz*vec2(.30,.62)+uT*.2)*(.45 + .75*a)) * smoothstep(.38,.62,lace) * smoothstep(1.,3.,d) * .30 * smoothstep(130., 90., far)); }
      c = mix(c, vec3(.96,1.,.98)*(.3+.75*light), foam);
      float al = mix(.5, .96, smoothstep(0.,3.5,d)); al = max(al, foam*.9);
      gl_FragColor = vec4(mix(c, fogC, f), max(al, f));
      #include <colorspace_fragment>
    }`,
})); scene.add(sea);

// ---------- sky ----------
const skyU = { top: { value: new T.Color() }, hor: { value: scene.fog.color }, sunDir: seaU.sunDir, night: { value: 0 }, sunC: seaU.sunC };
const sky = new T.Mesh(new T.SphereGeometry(1100, 32, 20), new T.ShaderMaterial({
  uniforms: skyU, side: T.BackSide, depthWrite: false,
  vertexShader: `varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunC; uniform float night; varying vec3 d;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(12.98,78.23,37.71)))*43758.5); }
    void main(){ vec3 n = normalize(d); vec3 c = mix(hor, top, pow(clamp(n.y*1.35,0.,1.), .62));
      float s = dot(n, sunDir); c += sunC*(smoothstep(.9985,.9992,s) + pow(max(s,0.),60.)*.28);
      float m = dot(n, normalize(vec3(-sunDir.x, max(.35,-sunDir.y), -sunDir.z))); c += night*vec3(.95,.97,1.)*(smoothstep(.9988,.9993,m)+pow(max(m,0.),200.)*.25);
      vec3 q = floor(n*170.); float st = step(.9972, h3(q)); c += night*st*smoothstep(.05,.4,n.y)*h3(q+3.)*.9;
      gl_FragColor = vec4(c,1.);
      #include <colorspace_fragment>
    }`,
})); sky.renderOrder = -1; sky.frustumCulled = false; scene.add(sky);
const cloudMat = new T.MeshLambertMaterial({ color: 0xffffff, fog: false, emissive: 0xa9bccd, emissiveIntensity: .6 });
// Grass and flowers under a building are pushed out of sight, and put back if it is taken down.
const COVER = [], FARS = []; // FARS: [what, how far away it can still be seen]
// Things too far away to see are not drawn.
let farT = 0, farX = 0, farZ = 0; function stepFar(dt) { const c = camera.position; if ((farT -= dt) > 0 && Math.abs(c.x - farX) + Math.abs(c.z - farZ) < 12) return; farT = .25; farX = c.x; farZ = c.z; const f = scene.fog.far; for (const [im, d] of FARS) { const s = im.boundingSphere; im.visible = Math.hypot(s.center.x - c.x, s.center.z - c.z) - s.radius < Math.min(d, f); } }
function mow(x, z, r, hit) { const cut = []; for (const im of COVER) { const c = im.boundingSphere; if (!c || Math.hypot(c.center.x - x, c.center.z - z) > c.radius + r) continue; const a = im.instanceMatrix.array; let n = 0; for (let i = 0; i < im.count; i++) { const q = i * 16; if (a[q + 13] > -40 && Math.abs(a[q + 12] - x) < r && Math.abs(a[q + 14] - z) < r && hit(a[q + 12], a[q + 14])) { a[q + 13] -= 90; cut.push([im, i]); n++; } } if (n) im.instanceMatrix.needsUpdate = true; } return cut; }
function unmow(cut) { for (const [im, i] of cut || []) { im.instanceMatrix.array[i * 16 + 13] += 90; im.instanceMatrix.needsUpdate = true; } }
const clouds = new T.InstancedMesh(new T.SphereGeometry(1, 8, 5), cloudMat, 162); clouds.frustumCulled = false; scene.add(clouds);
{ const r = rng(5); let k = 0; for (let c = 0; c < 18; c++) { const x = (r() - .5) * 1700, z = (r() - .5) * 1700, y = 120 + r() * 60; for (let p = 0; p < 9; p++) { const u = (p - 4) / 4, top = 1 - u * u * .72, s = (13 + r() * 8) * (.45 + top * .75), h = s * .62; _m.compose(_p.set(x + u * 44 + (r() - .5) * 8, y + h * .55, z + (r() - .5) * 20), _q.identity(), _s.set(s * 1.25, h, s)); clouds.setMatrixAt(k++, _m); } } }

const SKY = [ // hour, top, horizon, sun colour, sun power, ambient
  [0, '#0d1b3d', '#24406b', '#8fb2ff', .75, .75], [5, '#16284f', '#40557f', '#8fb2ff', .75, .75], [6.6, '#4a7ab5', '#ffb98a', '#ffc58a', 1.5, 1.0], [9, '#2f86c9', '#b5dcE6', '#fff0cf', 2.5, 1.35],
  [15, '#2b80c6', '#b9dfe4', '#fff0cf', 2.5, 1.35], [18.2, '#4d6db0', '#ffa36b', '#ffb070', 1.7, 1.05], [20, '#182a55', '#4a5583', '#8fb2ff', .75, .78], [24, '#0d1b3d', '#24406b', '#8fb2ff', .75, .75],
].map(([h, a, b, c, p, q]) => [h, new T.Color(a), new T.Color(b), new T.Color(c), p, q]);
let nightness = 0;
let skyLift = 0; // how high you are, when you are on the sky islands
function setSky(hour, px, pz) {
  let i = 0; while (SKY[i + 1][0] < hour) i++; const A = SKY[i], B = SKY[i + 1], t = clamp((hour - A[0]) / (B[0] - A[0]), 0, 1);
  skyU.top.value.lerpColors(A[1], B[1], t); scene.fog.color.lerpColors(A[2], B[2], t); sun.color.lerpColors(A[3], B[3], t); sun.intensity = lerp(A[4], B[4], t); hemi.intensity = lerp(A[5], B[5], t);
  nightness = hour < 12 ? smooth(6.4, 5, hour) : smooth(18.6, 20, hour); skyU.night.value = nightness;
  const a = (hour - 6) / 12 * Math.PI, day = hour > 5.8 && hour < 18.9, d = seaU.sunDir.value.set(Math.cos(a) * .9, Math.sin(a), .42).normalize();
  seaU.sunC.value.copy(sun.color).multiplyScalar(1 - nightness * .8); seaU.light.value = clamp(sun.intensity / 2.5, .28, 1);
  const L = day ? d : _p.set(-d.x, Math.max(.45, -d.y), -d.z).normalize(), ly = Math.max(L.y, .3);
  // Snap the shadow camera so that edges do not shimmer.
  const sx = Math.round(px / 2) * 2, sz = Math.round(pz / 2) * 2, sy = skyLift || Math.max(0, groundAt(sx, sz));
  sun.target.position.set(sx, sy, sz); sun.position.set(sx + L.x * 120, sy + ly * 120, sz + L.z * 120);
  cloudMat.color.setScalar(lerp(1, .45, nightness)); cloudMat.emissiveIntensity = lerp(.6, .12, nightness);
}

// ---------- things that grow ----------
const trunk = '#7a5a3c';
const oreNode = (gives, verb, r1, r2, a, b) => ({ gives, n: 2, hp: 4, r: .95, verb, geo: bake([[stone[1], r1, 0, .5, 0, 0, 1, 0, .98, .98, .92], [chip[1], r2, -.75, .25, .4, 0, 0, 0, .65, .55, .62], [octa, a, .5, .95, .55, .3, .4, 0, .32], [octa, b, -.2, 1.35, .5, 0, 1, 1, .28], [octa, a, .7, .5, -.4, 1, 0, 0, .3], [octa, b, -.65, .8, -.3, 1, 1, 0, .27], [octa, a, .05, .55, .95, 0, 1, 0, .22]]) });
const NODES = {
  oak: { gives: 'wood', n: 2, hp: 3, r: .55, verb: 'Chop oak', sway: 1, geo: bake([[cyl(.22, .4, 2.6), trunk, 0, 1.3, 0], [cyl(.1, .16, 1.3), trunk, .55, 2.5, 0, 0, 0, -.8], [cyl(.08, .13, 1.2), trunk, -.5, 2.5, .2, .3, 0, .8], [cone(.62, .6, 7), trunk, 0, .22, 0], [lumps[0], '#4b8c3d', 0, 3.95, 0, .3, 0, 0, 1.75, 1.4, 1.75], [chip[0], '#5da045', 1.15, 3.5, .4, 0, 1, 0, 1.15, 1, 1.15], [lumps[2], '#74b450', -.6, 4.75, -.3, 0, 2, .3, 1.2, 1, 1.2], [chip[1], '#549741', -1.05, 3.45, .6, 1, 0, 0, 1.1, .95, 1.05], [chip[2], '#67a84a', .25, 3.55, -1.05, 0, 0, 1, 1.05]]) },
  birch: { gives: 'wood', n: 2, hp: 3, r: .4, verb: 'Chop birch', sway: 1, geo: bake([[cyl(.14, .22, 3.6), '#e8e3d6', 0, 1.8, 0], [box, '#4d4a45', .1, 1.2, .1, 0, 0, 0, .16, .08, .2], [box, '#4d4a45', -.08, 2.1, .08, 0, 0, 0, .16, .07, .2], [box, '#4d4a45', .02, 2.8, .13, 0, 0, 0, .12, .05, .1], [lumps[1], '#a9c24d', 0, 4.35, 0, 0, 0, 0, 1.05, 1.55, 1.05], [chip[0], '#c5d25e', .48, 3.6, .3, 0, 1, 0, .8, .85, .8], [chip[1], '#b6cb56', -.45, 3.75, -.25, 0, 2, 0, .75, .9, .75]]) },
  pine: { gives: 'wood', n: 2, hp: 3, r: .5, verb: 'Chop pine', sway: 1, geo: bake([[cyl(.18, .32, 2.8), '#5f4636', 0, 1.4, 0], [cone(1.8, 1.7, 10), '#2b6356', 0, 2.75, 0, .04, .3, .05], [cone(1.5, 1.7, 10), '#2f6b5c', 0, 3.65, 0, -.04, 0, .03], [cone(1.2, 1.6, 9), '#387a66', 0, 4.55, 0, .03, .5, -.04], [cone(.9, 1.5, 9), '#438a70', 0, 5.4, 0, 0, 1], [cone(.6, 1.3, 8), '#4a947a', 0, 6.2, 0], [cone(1.08, 1.02, 10), '#f4fafd', 0, 4.06, 0, -.04, 0, .03], [cone(.82, 1.1, 9), '#f4fafd', 0, 4.87, 0, .03, .5, -.04], [cone(.56, .94, 9), '#f4fafd', 0, 5.75, 0, 0, 1], [cone(.44, .96, 8), '#ffffff', 0, 6.44, 0]]) },
  bogtree: { gives: 'wood', n: 2, hp: 3, r: .6, verb: 'Chop bogwood', sway: 1, geo: bake([[cyl(.2, .55, 3.4, 6), '#4a4238', 0, 1.7, 0, .12], [cyl(.06, .16, 2), '#4a4238', .7, 3.3, 0, 0, 0, -.9], [cyl(.06, .16, 2), '#4a4238', -.6, 3.5, .3, .5, 0, .8], [cone(.8, .8, 6), '#4a4238', 0, .25, 0], [lumps[0], '#5d7f45', 1.2, 4, 0, 0, 0, 0, 1.3, .55, 1.2], [chip[0], '#4d6f45', -1.1, 4.2, .6, 0, 1, 0, 1.4, .55, 1.3], [lumps[2], '#6b8c4c', 0, 4.7, -.3, 0, 2, 0, 1.4, .55, 1.3], [cone(.14, 1.4, 4), '#7d9a58', 1.5, 3.2, .3, Math.PI], [cone(.14, 1.7, 4), '#7d9a58', -1.4, 3.3, .7, Math.PI]]) },
  palm: { gives: 'wood', n: 2, hp: 3, r: .4, verb: 'Chop palm', sway: 1, geo: bake([[cyl(.2, .3, 2), '#a57c4b', .1, 1, 0, 0, 0, -.1], [cyl(.16, .2, 2.2), '#b48a56', .42, 2.95, 0, 0, 0, -.18], ...[.5, 1, 1.5, 2].map((y, i) => [cyl(.27 - i * .025, .24 - i * .02, .09), '#8a6238', .05 + y * .1, y, 0, 0, 0, -.1]), ...Array.from({ length: 9 }, (_, i) => [frond, ['#6da648', '#58923f', '#7db552'][i % 3], .62, 3.95 + (i % 3) * .06, 0, 0, i * .7, 0, .95 + i % 2 * .16]), [ico, '#8a5b34', .75, 3.75, .2, 0, 0, 0, .2], [ico, '#8a5b34', .5, 3.7, -.2, 0, 0, 0, .2]]) },
  charred: { gives: 'wood', n: 2, hp: 3, r: .45, verb: 'Chop charred tree', geo: bake([[cyl(.12, .4, 3.6, 5), '#29242a', 0, 1.8, 0, .08, 0, .1], [cyl(.04, .13, 1.8, 4), '#29242a', .6, 2.9, 0, 0, 0, -.9], [cyl(.04, .12, 1.5, 4), '#352d33', -.6, 2.4, .2, .3, 0, 1], [cyl(.03, .1, 1.3, 4), '#352d33', -.2, 3.7, -.3, -.6, 0, .3]]) },
  rock: { gives: 'stone', n: 2, hp: 3, r: .95, verb: 'Quarry stone', geo: bake([[stone[0], '#918d84', 0, .42, 0, 0, .3, 0, 1.2, .92, 1.05], [chip[0], '#7f7c75', .85, .2, .4, 0, 1, 0, .6, .5, .55], [chip[1], '#a39f94', -.68, .16, .6, 0, 2, 0, .46, .36, .42], [chip[2], '#7d9460', -.1, .93, -.1, 0, 0, 0, .62, .2, .5]]) },
  ore: { gives: 'iron', n: 2, hp: 4, r: .95, verb: 'Mine iron', geo: bake([[stone[1], '#5f6470', 0, .5, 0, 0, 1, 0, .98, .98, .92], [chip[1], '#4d525e', -.75, .25, .4, 0, 0, 0, .65, .55, .62], [octa, '#d98a52', .5, .9, .55, .3, .4, 0, .3], [octa, '#eba06a', -.2, 1.25, .5, 0, 1, 1, .26], [octa, '#d98a52', .7, .5, -.4, 1, 0, 0, .28], [octa, '#eba06a', -.65, .8, -.3, 1, 1, 0, .24]]) },
  copper: oreNode('copper', 'Mine copper', '#7a6a5e', '#5f5249', '#e08a52', '#4fb59a'), frostite: oreNode('frostite', 'Mine frost ore', '#8ea6bd', '#6f88a3', '#d9f6ff', '#7fc4ff'), bogsilver: oreNode('bogsilver', 'Mine bogsilver', '#46534c', '#36423c', '#cfe6dc', '#8fd0b0'),
  sungold: oreNode('sungold', 'Mine sungold', '#b98455', '#98673f', '#ffd84d', '#fff0a0'), drake: oreNode('drake', 'Mine dragon ore', '#2c262d', '#1f1a20', '#e0364a', '#ff7a5a'),
  herb: { gives: 'herb', n: 1, hp: 1, r: 0, verb: 'Pick heartleaf', sway: 1, geo: bake([...[0, 1, 2, 3, 4].map(i => [cone(.13, .7, 4), '#4fae5a', Math.cos(i * 1.26) * .2, .32, Math.sin(i * 1.26) * .2, Math.sin(i * 1.26) * .6, 0, -Math.cos(i * 1.26) * .6]), [ico, '#ff6f7d', 0, .78, 0, 0, 0, 0, .15], [ico, '#ff8f97', .24, .62, .1, 0, 0, 0, .11], [ico, '#ff8f97', -.18, .6, -.16, 0, 0, 0, .11]]) },
  mush: { gives: 'cap', n: 1, hp: 1, r: 0, verb: 'Pick glowcap', geo: bake([[cyl(.08, .13, .5, 6), '#d8e6cf', 0, .25, 0], [new T.SphereGeometry(.34, 8, 4, 0, 7, 0, 1.6), '#4fe0c8', 0, .42, 0], [cyl(.05, .08, .3, 6), '#d8e6cf', .35, .15, .15], [new T.SphereGeometry(.2, 7, 4, 0, 7, 0, 1.6), '#7ff0d6', .35, .26, .15]]) },
  crystal: { gives: 'crystal', n: 1, hp: 4, r: .8, verb: 'Mine sky crystal', geo: bake([[ico, '#6f7f92', 0, .15, 0, 0, 0, 0, .9, .4, .9], [octa, '#8fe3ff', 0, 1, 0, 0, .4, 0, .4, 1.3, .4], [octa, '#b9f0ff', .5, .7, .1, 0, 0, -.5, .28, .9, .28], [octa, '#6fd0f5', -.45, .6, .25, .3, 0, .5, .26, .8, .26]]) },
  ember: { gives: 'ember', n: 1, hp: 4, r: .8, verb: 'Mine emberglass', geo: bake([[ico, '#2c262d', 0, .2, 0, 0, 0, 0, .95, .5, .95], [octa, '#ff7a3a', 0, .9, 0, .1, .4, 0, .36, 1.1, .36], [octa, '#ffb04a', .45, .6, .2, 0, 0, -.6, .24, .75, .24], [octa, '#ff5a3a', -.4, .55, -.2, -.3, 0, .6, .24, .7, .24]]) },
};
for (const k of ['mush', 'crystal', 'ember']) NODES[k].mat = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, emissive: { mush: 0x1b8f80, crystal: 0x2a6f95, ember: 0xa03212 }[k], emissiveIntensity: .75 });
const SCATTER = {
  green: { oak: 125, birch: 60, rock: 34, ore: 12, herb: 38, mush: 6, copper: 20 }, frost: { pine: 130, rock: 32, ore: 20, crystal: 14, herb: 10, frostite: 18 },
  murk: { bogtree: 95, mush: 60, herb: 26, rock: 16, ore: 8, bogsilver: 18 }, sun: { palm: 48, rock: 34, ore: 18, crystal: 12, herb: 14, sungold: 18 }, ember: { charred: 60, ember: 26, ore: 26, rock: 28, drake: 18 },
};
const nodes = [], solid = new Map(); // solid: spatial hash of circles you cannot walk through
const cellKey = (x, z) => Math.floor(x / 8) * 1000 + Math.floor(z / 8);
function addSolid(x, z, r, owner) { const o = { x, z, r, owner, on: true }, k = cellKey(x, z); (solid.get(k) || solid.set(k, []).get(k)).push(o); return o; }
function dropSolid(o) { const a = solid.get(cellKey(o.x, o.z)), i = a ? a.indexOf(o) : -1; if (i >= 0) a.splice(i, 1); }
function eachSolid(x, z, f) { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const a = solid.get(cellKey(x + i * 8, z + j * 8)); if (a) for (const o of a) if (o.on) f(o); } }
const setInst = (im, i, x, y, z, ry, s) => { im.setMatrixAt(i, _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s))); im.instanceMatrix.needsUpdate = true; };
const keepClear = (x, z, pad = 0) => FLATS.some(f => dist2(x, z, f[0], f[1]) < f[2] + pad) || (Math.abs(x) < 5 && z > 28 && z < 130) || dist2(x, z, 415, 90) < 44;
LANDS.forEach((l, li) => {
  const r = rng(100 + li * 17), big = SCATTER[l.biome], q = l.islet ? .07 : l.own ? .24 : 1;
  for (const type in big) {
    const d = NODES[type], want = Math.max(l.islet ? 2 : 1, Math.round(big[type] * q)), im = new T.InstancedMesh(d.geo, d.mat || (d.sway ? swayMat : litMat), want);
    im.castShadow = d.hp > 1; im.receiveShadow = true; let k = 0;
    for (let tries = 0; k < want && tries < want * 40; tries++) {
      const a = r() * 6.283, rr = Math.sqrt(r()) * l.r * 1.05, x = l.x + Math.cos(a) * rr, z = l.z + Math.sin(a) * rr, y = groundAt(x, z);
      if (y < (type === 'palm' ? 1 : type === 'bogtree' ? .3 : 1.4) || slopeAt(x, z) > (d.gives === 'wood' ? .55 : .8) || keepClear(x, z, d.hp > 1 ? 2 : -3)) continue;
      if (d.gives === 'wood' && noise(x * .035 + li * 9, z * .035) < .42) continue;
      if (d.r && nodes.some(n => n.li === li && Math.abs(n.x - x) < 2.6 && Math.abs(n.z - z) < 2.6)) continue;
      const s = d.hp > 1 ? .85 + r() * .5 : 1 + r() * .3, n = { id: nodes.length, type, li, x, y: y - .08, z, s, ry: r() * 6.28, hp: d.hp, im, i: k, gone: 0 };
      if (d.r) n.sol = addSolid(x, z, d.r * s, n);
      setInst(im, k++, x, n.y, z, n.ry, s); nodes.push(n);
    }
    im.count = k; im.computeBoundingSphere(); scene.add(im); FARS.push([im, d.hp > 1 ? 520 : 190]);
  }
  // Ground cover: only for looks
  const cover = { green: ['#8ccb52', 1700, '#ffe27a'], frost: ['#c9d9e4', 260, '#9fc3dd'], murk: ['#7d9a4e', 1000, '#c08bd8'], sun: ['#c9b163', 380, '#e88f5a'], ember: ['#7a4a40', 240, '#ff8a4a'] }[l.biome];
  const tuft = bake([...[0, 1, 2].map(i => [cone(.07, .5 + i * .09, 3), cover[0], Math.cos(i * 2.1) * .13, .24, Math.sin(i * 2.1) * .13, Math.sin(i * 2) * .3, 0, Math.cos(i * 2) * .3])]);
  const flower = bake([[cyl(.02, .02, .4, 3), '#6aa444', 0, .2, 0], [ico, cover[2], 0, .43, 0, 0, 0, 0, .1, .07, .1]]);
  for (const [g, c] of [[tuft, cover[1]], [flower, cover[1] / 5 | 0]]) {
    const want = Math.max(20, c * (l.islet ? .06 : l.own ? .4 : 1) | 0), spot = new Map(); let k = 0; // kept in squares, so that only the grass near you is drawn
    for (let t = 0; k < want && t < want * 6; t++) { const a = r() * 6.283, rr = Math.sqrt(r()) * l.r, x = l.x + Math.cos(a) * rr, z = l.z + Math.sin(a) * rr, y = groundAt(x, z); if (y < 1.5 || slopeAt(x, z) > .7 || (l.id === 'green' && dist2(x, z, 0, 28) < 11) || (l.id === 'ember' && dist2(x, z, l.x, l.z) < 42)) continue; k++; const q = Math.floor(x / 48) + ',' + Math.floor(z / 48); (spot.get(q) || spot.set(q, []).get(q)).push([x, y - .03, z, r() * 6.28, .8 + r() * .9]); }
    for (const L of spot.values()) { const im = new T.InstancedMesh(g, swayMat, L.length); im.receiveShadow = true; L.forEach((p, i) => setInst(im, i, ...p)); im.computeBoundingSphere(); COVER.push(im); FARS.push([im, 105]); scene.add(im); }
  }
});
