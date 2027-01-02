// Everything that is drawn as a character, boat, building or landmark. Models face +z.
const grp = (...c) => { const g = new T.Group(); c.forEach(o => g.add(o)); return g; };
const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
const PI = Math.PI, sphere = (r, a = 8, b = 6) => new T.SphereGeometry(r, a, b);
// A limb from one point to another, so that joints always meet.
const rod = (a, b, r1, r2, col, n = 6) => { const d = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length() || .01; return [cyl(r2, r1, L * 1.04, n).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), col]; };
// Flat skin, seen from both sides: points in threes.
const skinG = t => { const P = []; for (const [a, b, c] of t) P.push(...a, ...b, ...c, ...a, ...c, ...b); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map(() => 1), 3)); return g; };

const ballG = sphere(1, 6, 4); // a small round part, cheap to draw
function person(o) {
  const skin = o.skin || '#e8b48c', body = mesh(o.bones ? ribCage(o) : [[cyl(.455, .475, .05, 8), '#' + _c.set(o.tunic || '#888888').multiplyScalar(.72).getHexString(), 0, .56, 0, 0, 0, 0, 1, 1, .8], [cyl(.155, .2, .07, 8), o.trim || o.tunic, 0, 1.455, 0],
    [cyl(.27, .36, .72, 8), o.tunic, 0, 1.1, 0, 0, 0, 0, 1, 1, .78], [cyl(.37, .37, .1, 8), o.belt || '#5b3d28', 0, .82, 0, 0, 0, 0, 1, 1, .8], [box, '#f2cc5a', 0, .82, .3, 0, 0, 0, .13, .11, .04],
    [cyl(.38, .46, .26, 8), o.tunic, 0, .67, 0, 0, 0, 0, 1, 1, .8], [cyl(.1, .12, .14), skin, 0, 1.5, 0], [ico, o.trim || o.tunic, -.31, 1.38, 0, 0, 0, 0, .15, .12, .16], [ico, o.trim || o.tunic, .31, 1.38, 0, 0, 0, 0, .15, .12, .16]]);
  const head = mesh([[sphere(.25), skin, 0, .2, 0, 0, 0, 0, .92, 1.05, .95], [box, '#2b2230', -.09, .22, .225, 0, 0, 0, .05, .075, .03], [box, '#2b2230', .09, .22, .225, 0, 0, 0, .05, .075, .03], ...(o.bones ? [[box, '#2b2230', 0, .145, .24, 0, 0, PI / 4, .045, .045, .03], [box, skin, 0, 0, .1, 0, 0, 0, .24, .1, .2]] : [[cone(.04, .1, 4), skin, 0, .155, .255, 1.4], ...(o.ears ? [] : [1, -1].map(s => [ico, skin, .235 * s, .19, .01, 0, 0, 0, .04, .06, .045]))]),
    ...(o.hood ? [[sphere(.31), o.hood, 0, .25, -.05, -.15, 0, 0, 1, 1.05, .92], [cone(.2, .4, 7), o.hood, 0, .5, -.18, -.9]] : o.bald || o.bones ? [] : [[sphere(.275), o.hair || '#6b3f24', 0, .28, -.05, -.25, 0, 0, 1, .92, .95], [ico, o.hair || '#6b3f24', .1, .405, .15, 0, 0, -.3, .14, .07, .1], [ico, o.hair || '#6b3f24', -.1, .4, .15, 0, 0, .35, .14, .075, .1]]),
    ...(o.beard ? [[cone(.17, .4, 6), o.beard, 0, -.02, .15, PI + .2]] : []), ...(o.ears ? [[cone(.08, .34, 4), skin, -.3, .24, 0, 0, 0, 1.3], [cone(.08, .34, 4), skin, .3, .24, 0, 0, 0, -1.3]] : []), ...(o.extra || [])]);
  if (o.hood) { const f = mesh([[sphere(.235), skin, 0, .2, .075, 0, 0, 0, .9, 1, .9], [box, '#2b2230', -.09, .22, .285, 0, 0, 0, .05, .075, .03], [box, '#2b2230', .09, .22, .285, 0, 0, 0, .05, .075, .03]]); head.add(f); }
  const arm = s => mesh(o.bones ? [[ico, skin, 0, 0, 0, 0, 0, 0, .075], [cyl(.035, .03, .3, 5), skin, 0, -.17, 0], [ico, skin, 0, -.33, 0, 0, 0, 0, .05], [cyl(.03, .025, .24, 5), skin, 0, -.46, 0], [box, skin, 0, -.62, 0, 0, 0, 0, .05, .12, .09]] : [[ballG, o.sleeve || o.tunic, 0, -.02, 0, 0, 0, 0, .11, .11, .115], [cyl(.1, .1, .06, 6), o.sleeve || o.tunic, 0, -.33, 0],[cyl(.095, .08, .34, 6), o.sleeve || o.tunic, 0, -.17, 0], [cyl(.07, .06, .28, 6), skin, 0, -.44, 0], [ballG, o.glove || skin, 0, -.61, .01, 0, 0, 0, .062, .09, .075], [ico, o.glove || skin, 0, -.57, .08, .5, 0, 0, .028, .055, .028]]);
  const leg = () => mesh(o.bones ? [[cyl(.045, .035, .34, 5), skin, 0, -.16, 0], [ico, skin, 0, -.33, .01, 0, 0, 0, .06], [cyl(.035, .03, .26, 5), skin, 0, -.45, 0], [box, skin, 0, -.6, .07, 0, 0, 0, .1, .07, .26]] : [[cyl(.125, .1, .4, 6), o.legs || '#4a4152', 0, -.18, 0], [cyl(.1, .1, .28, 6), o.boots || '#4f3524', 0, -.46, 0], [cyl(.118, .112, .06, 6), o.boots || '#4f3524', 0, -.335, 0], [box, o.boots || '#4f3524', 0, -.59, .02, 0, 0, 0, .18, .1, .22], [ballG, o.boots || '#4f3524', 0, -.585, .13, 0, 0, 0, .092, .07, .11]]);
  const armL = grp(arm()), armR = grp(arm()), legL = grp(leg()), legR = grp(leg());
  at(armL, .36, 1.4, 0); at(armR, -.36, 1.4, 0); at(legL, .14, .64, 0); at(legR, -.14, .64, 0); at(head, 0, 1.54, 0);
  const upper = grp(body, head, armL, armR), g = grp(upper, legL, legR), P = { g, upper, body, head, armL, armR, legL, legR };
  if (o.cape) {
    const c = new T.PlaneGeometry(.72, 1.12, 10, 5).translate(0, -.56, 0), a = c.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / .36, v = -a.getY(i) / 1.12; a.setXYZ(i, a.getX(i) * (1 + v * .4 - (1 - v) * .06), a.getY(i) - Math.abs(u) * .05 * v, u * u * (.17 - v * .07) + Math.cos(u * 7.8) * .045 * smooth(.08, .9, v)); } c.computeVertexNormals(); // it hangs round the shoulders, in folds
    P.capeMat = new T.MeshLambertMaterial({ color: o.cape, side: T.DoubleSide, flatShading: true }); P.cape = new T.Mesh(c, P.capeMat); P.cape.castShadow = true; at(P.cape, 0, 1.46, -.3); upper.add(P.cape);
  }
  if (o.s) g.scale.setScalar(o.s);
  return P;
}
// Bones, for skeletons: a spine, ribs and hips.
const ribCage = o => { const b = o.skin; return [[cyl(.045, .05, .86, 6), b, 0, 1.08, -.05], [cyl(.05, .05, .14, 6), b, 0, 1.5, -.02], ...[0, 1, 2, 3].map(i => [torus([.2, .225, .215, .18][i], .026, 12), b, 0, 1.36 - i * .11, .02, PI / 2 + .18, 0, 0, 1.15, .78, 1]), [box, b, 0, 1.2, .18, .12, 0, 0, .06, .36, .035], rod([-.33, 1.4, 0], [.33, 1.4, 0], .032, .032, b, 5), [ico1, b, 0, .72, 0, 0, 0, 0, .2, .1, .13], [ico, b, -.14, .76, 0, 0, 0, .5, .09, .13, .1], [ico, b, .14, .76, 0, 0, 0, -.5, .09, .13, .1], [cyl(.17, .2, .07, 8), o.belt, 0, .82, 0, 0, 0, 0, 1, 1, .8], ...(o.cape ? [[ico, o.trim, -.34, 1.42, 0, 0, 0, 0, .15, .1, .16], [ico, o.trim, .34, 1.42, 0, 0, 0, 0, .15, .1, .16], [cyl(.25, .36, .34, 8), o.tunic, 0, .64, 0, 0, 0, 0, 1, 1, .7]] : [])]; };
// sp: 0 standing, 1 running. atk: 0..1 through a swing, or -1.
function posePerson(P, t, sp, atk = -1, mode = '') {
  const sw = Math.sin(t * 10.5) * .85 * sp, idle = Math.sin(t * 1.8) * .03;
  P.legL.rotation.x = sw; P.legR.rotation.x = -sw; P.armL.rotation.set(-sw * .8 + idle, 0, .12); P.armR.rotation.set(sw * .8 - idle, 0, -.12);
  P.upper.position.y = Math.abs(Math.cos(t * 10.5)) * .06 * sp; P.upper.rotation.set(sp * .1, 0, 0); P.head.rotation.x = -sp * .06 + idle;
  if (P.cape) P.cape.rotation.x = .17 + sp * .75 + Math.sin(t * 7) * .08 * (.3 + sp);
  if (mode === 'air') { P.legL.rotation.x = -.7; P.legR.rotation.x = .4; P.armL.rotation.z = .9; P.armR.rotation.z = -.9; }
  if (mode === 'swim') { P.upper.rotation.x = .9; P.armL.rotation.x = -1.6 + Math.sin(t * 5); P.armR.rotation.x = -1.6 - Math.sin(t * 5); P.legL.rotation.x = .9 + Math.sin(t * 8) * .4; P.legR.rotation.x = .9 - Math.sin(t * 8) * .4; }
  if (mode === 'sit') { P.legL.rotation.x = P.legR.rotation.x = -1.35; const r = Math.sin(t * 3) * .3 * sp; P.armL.rotation.x = P.armR.rotation.x = -.9 + r; P.upper.rotation.x = r * .4; P.upper.position.y = 0; }
  if (atk >= 0) { const k = atk < .3 ? lerp(-.4, -2.7, atk / .3) : lerp(-2.7, .3, smooth(.3, .62, atk)); P.armR.rotation.set(k, 0, atk < .3 ? -.5 : lerp(-.5, .55, smooth(.3, .62, atk))); P.upper.rotation.y = atk < .3 ? .45 * atk / .3 : lerp(.45, -.5, smooth(.3, .62, atk)) * (1 - smooth(.7, 1, atk)); }
  if (mode === 'cast') { P.armL.rotation.set(-1.6, 0, -.1); }
}
const SWORDS = [['#a8a294', '#6d5138', .72], ['#d5dee6', '#7a3f3a', .86], ['#8fe0ff', '#2f5f8f', .95], ['#ffb347', '#6b1f2a', 1.05]];
function sword(t) {
  const [bl, h, L] = SWORDS[t], m = mesh([[cyl(.035, .035, .24, 6), h, 0, 0, 0], [ico, '#e2b84c', 0, -.14, 0, 0, 0, 0, .06], [box, '#e2b84c', 0, .13, 0, 0, 0, 0, .3, .05, .08], [box, bl, 0, .13 + L / 2, 0, 0, 0, 0, .1, L, .03], [cone(.071, .18, 4), bl, 0, .13 + L + .09, 0, 0, PI / 4, 0, 1, 1, .4]]);
  if (t > 1) m.add(mesh([[box, t === 2 ? '#d8f6ff' : '#fff0a0', 0, .13 + L / 2, 0, 0, 0, 0, .035, L * .92, .045]], glowMat));
  m.rotation.x = PI / 2 - .15; m.position.set(0, -.6, .04); return m;
}
const legsSet = (n, geo, spots) => spots.map(([x, y, z]) => at(new T.Mesh(geo, litMat), x, y, z));

const MODELS = {
  jelly(o = {}) {
    const m = new T.Mesh(sphere(.62, 9, 6).scale(1, .85, 1), new T.MeshLambertMaterial({ color: o.c || '#59d6b0', flatShading: true, transparent: true, opacity: .8, emissive: o.e || '#0f5a48' })); m.castShadow = true;
    const f = mesh([[sphere(.09), '#16302c', -.2, .1, .52], [sphere(.09), '#16302c', .2, .1, .52], [box, '#16302c', 0, -.08, .56, 0, 0, 0, .16, .04, .06], [ico, '#f2fff9', 0, -.05, 0, 0, 0, 0, .2]]), b = grp(m, f), g = grp(b); b.position.y = .5;
    return { g, anim(t, sp, a) { const k = Math.sin(t * (4 + sp * 5)); b.scale.set(1 - k * .1, 1 + k * .14, 1 - k * .1); b.position.y = .5 + Math.max(0, k) * .4 * sp + (a >= 0 ? Math.sin(a * PI) * .5 : 0); } };
  },
  wolf(o = {}) {
    const c = o.c || '#77727a', d = o.d || '#4d4a55', body = mesh([[ico1, c, 0, .86, .3, .1, 0, 0, .31, .36, .46], [ico1, c, 0, .9, -.1, 0, 0, 0, .26, .27, .5], [ico1, c, 0, .88, -.46, 0, 0, 0, .27, .29, .32], rod([0, .95, .4], [0, 1.14, .68], .27, .19, c, 7), [ico1, d, 0, 1.06, .34, -.35, 0, 0, .25, .25, .42], [ico1, d, 0, 1.06, -.2, 0, 0, 0, .15, .13, .5], [ico1, '#' + _c.set(c).lerp(_s2.set('#ffffff'), .3).getHexString(), 0, .74, .4, .3, 0, 0, .2, .26, .26]]), tail = at(mesh([rod([0, 0, .05], [0, .02, -.3], .07, .12, d, 6), [cone(.13, .55, 6), d, 0, .03, -.54, -PI / 2]]), 0, .95, -.62),
      head = mesh([[ico1, c, 0, 0, 0, 0, 0, 0, .25, .23, .27], [cyl(.085, .15, .36, 6), c, 0, -.05, .33, PI / 2], [ico1, d, 0, .08, -.02, 0, 0, 0, .2, .18, .25], [ico, '#1f1c22', 0, -.01, .51, 0, 0, 0, .055, .045, .045], [cone(.09, .25, 4), d, -.15, .27, -.05], [cone(.09, .25, 4), d, .15, .27, -.05], [box, '#3a2b30', 0, -.12, .36, 0, 0, 0, .13, .03, .24], [cone(.02, .07, 4), '#f5f1e6', -.055, -.15, .44, PI], [cone(.02, .07, 4), '#f5f1e6', .055, -.15, .44, PI]]);
    head.add(mesh([[box, o.eye || '#ffd84d', -.12, .06, .22, 0, 0, 0, .06, .05, .06], [box, o.eye || '#ffd84d', .12, .06, .22, 0, 0, 0, .06, .05, .06]], glowMat)); at(head, 0, 1.12, .68);
    const L = bake([[ico1, c, 0, .04, 0, 0, 0, 0, .11, .2, .15], rod([0, -.04, .01], [0, -.3, -.06], .09, .058, c, 6), rod([0, -.3, -.06], [0, -.6, 0], .056, .045, d, 6), [ico1, d, 0, -.625, .045, 0, 0, 0, .07, .05, .1]]), l = legsSet(4, L, [[-.18, .68, .42], [.18, .68, .42], [-.18, .68, -.42], [.18, .68, -.42]]), b = grp(body, tail, head, ...l), g = grp(b);
    return { g, anim(t, sp, a, st = {}) { // st.ph: how far its feet have walked. st.rest: sitting down
      const ph = st.ph ?? t * 12, r = st.rest || 0; l.forEach((e, i) => { e.rotation.x = Math.sin(ph + (i % 3 ? PI : 0)) * .8 * Math.min(1, sp) + (i > 1 ? -1.15 : .42) * r; e.position.y = .68 + (i > 1 ? -.36 : .05) * r; e.position.z = (i > 1 ? -.42 : .42) + (i > 1 ? .12 : 0) * r; }); body.rotation.x = -.42 * r; body.position.y = -.1 * r; body.position.z = .32 * r; tail.position.y = .95 - .42 * r; tail.rotation.x = st.pet ? .5 - sp * .7 - .2 * r : -.5; tail.rotation.y = Math.sin(t * (st.happy ? 13 : 3)) * (st.happy ? .6 : .15);
      head.position.y = 1.12 + .13 * r; head.position.z = .68 - .17 * r; head.rotation.x = Math.sin(t * 2) * .06 + (a >= 0 ? -Math.sin(a * PI) * .6 : 0) - .1 * r; head.rotation.y = (st.look || 0) * .8; b.position.z = a >= 0 ? Math.sin(a * PI) * .7 : 0; b.position.y = Math.abs(Math.sin(ph)) * .07 * sp; } };
  },
  goblin(o = {}) {
    const P = person({ skin: o.skin || '#8fae4c', tunic: o.tunic || '#7d4b35', legs: '#4b3a2d', ears: 1, hair: '#33402a', s: .82 }); P.armR.add(at(mesh([[cyl(.05, .11, .75, 6), '#6b4c30', 0, .3, 0], [cone(.04, .14, 4), '#d9d4c4', .1, .5, 0, 0, 0, -1.5], [cone(.04, .14, 4), '#d9d4c4', -.1, .58, 0, 0, 0, 1.5]]), 0, -.6, .1)).children.at(-1).rotation.x = 1.4;
    return { g: grp(P.g), anim(t, sp, a) { posePerson(P, t, sp, a); } };
  },
  golem(o = {}) {
    const c = o.c || '#9fc4dc', d = o.d || '#6f97b8', gl = o.gl || '#dff8ff';
    const body = mesh([[stone[0], c, 0, 1.9, 0, 0, .3, 0, 1.08, 1, .82], [stone[1], d, 0, 1.08, 0, 0, 0, 0, .68, .55, .55], [stone[2], d, .78, 2.2, 0, 0, 0, 0, .42, .4, .42], [stone[1], d, -.78, 2.2, 0, 0, 1, 0, .42, .4, .42], [octa, d, .8, 2.5, -.1, 0, 0, -.5, .35, .6, .3], [octa, d, -.8, 2.5, -.1, 0, 0, .5, .35, .6, .3], [ico, c, 0, 2.75, .2, 0, 0, 0, .42, .38, .4]]);
    body.add(mesh([[box, gl, -.15, 2.8, .55, 0, 0, 0, .12, .08, .08], [box, gl, .15, 2.8, .55, 0, 0, 0, .12, .08, .08], [octa, gl, 0, 1.95, .68, 0, 0, 0, .18, .26, .12]], glowMat));
    const A = bake([[stone[2], d, 0, -.38, 0, 0, 0, 0, .32, .55, .32], [stone[0], c, 0, -1.12, .05, 0, 1, 0, .45, .58, .45], [stone[1], d, 0, -1.6, .12, 0, 2, 0, .34, .24, .34]]), Lg = bake([[ico, d, 0, -.3, 0, 0, 0, 0, .3, .45, .3], [box, c, 0, -.72, .08, 0, .2, 0, .5, .35, .62]]);
    const [aL, aR] = legsSet(2, A, [[.98, 2.15, 0], [-.98, 2.15, 0]]), [lL, lR] = legsSet(2, Lg, [[.36, .88, 0], [-.36, .88, 0]]), b = grp(body, aL, aR, lL, lR), g = grp(b); [aL, aR, lL, lR].forEach(m => m.castShadow = true);
    return { g, anim(t, sp, a) { const s = Math.sin(t * 5) * .5 * sp; lL.rotation.x = s; lR.rotation.x = -s; aL.rotation.x = -s; aR.rotation.x = s; b.rotation.z = Math.sin(t * 5) * .06 * sp; body.scale.y = 1 + Math.sin(t * 1.6) * .015; if (a >= 0) aL.rotation.x = aR.rotation.x = a < .6 ? -2.7 * smooth(0, .6, a) : lerp(-2.7, .4, smooth(.6, .8, a)); } };
  },
  wisp(o = {}) {
    const c = o.c || '#9ef5d8', core = mesh([[ico1, c, 0, 0, 0, 0, 0, 0, .3], [ico, '#ffffff', 0, 0, 0, 0, 0, 0, .16]], glowMat), veil = new T.Mesh(cone(.55, 1.5, 7), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .28, depthWrite: false })), bits = mesh([0, 1, 2, 3].map(i => [octa, c, Math.cos(i * 1.57) * .75, Math.sin(i) * .2, Math.sin(i * 1.57) * .75, 0, 0, 0, .09]), glowMat);
    core.add(mesh([[box, '#1d3b38', -.1, .04, .27, 0, 0, 0, .06, .12, .06], [box, '#1d3b38', .1, .04, .27, 0, 0, 0, .06, .12, .06]])); const b = grp(core, veil, bits), g = grp(b); veil.position.y = -.45; veil.rotation.x = PI;
    return { g, anim(t, sp, a) { b.position.y = 1.5 + Math.sin(t * 2) * .2; bits.rotation.y = t * 2.2; core.scale.setScalar(a >= 0 ? 1 + a * .8 : 1); veil.rotation.z = Math.sin(t * 3) * .15; } };
  },
  spore(o = {}) {
    const body = mesh([[cyl(.3, .42, .8, 8), '#dfe3c8', 0, .55, 0], [box, '#26302a', -.13, .68, .33, 0, 0, 0, .08, .12, .06], [box, '#26302a', .13, .68, .33, 0, 0, 0, .08, .12, .06], [box, '#26302a', 0, .48, .37, 0, 0, 0, .2, .05, .05]]), cap = mesh([[new T.SphereGeometry(.85, 10, 5, 0, 7, 0, 1.55), o.c || '#b65fc4', 0, 0, 0, 0, 0, 0, 1, .75, 1], [cyl(.8, .35, .14, 10), '#efe0ee', 0, -.05, 0]]), dots = mesh([[ico, '#f7d7ff', .35, .5, .3, 0, 0, 0, .13], [ico, '#f7d7ff', -.4, .45, .2, 0, 0, 0, .1], [ico, '#f7d7ff', .05, .62, -.2, 0, 0, 0, .14], [ico, '#f7d7ff', -.2, .3, .7, 0, 0, 0, .09]], glowMat);
    cap.add(dots); at(cap, 0, .95, 0); const f = bake([[ico, '#c9cfae', 0, 0, .06, 0, 0, 0, .17, .12, .24]]), l = legsSet(2, f, [[-.2, .1, 0], [.2, .1, 0]]), b = grp(body, cap), g = grp(b, ...l);
    return { g, anim(t, sp, a) { b.rotation.z = Math.sin(t * 9) * .12 * sp; l[0].position.z = Math.sin(t * 9) * .2 * sp; l[1].position.z = -l[0].position.z; const k = a >= 0 ? Math.sin(a * PI) : 0; cap.scale.set(1 + k * .25, 1 - k * .3 + Math.sin(t * 2) * .03, 1 + k * .25); } };
  },
  scorpion(o = {}) {
    const c = o.c || '#c9743e', d = o.d || '#8e4a2f', body = mesh([[ico1, c, 0, .5, 0, 0, 0, 0, .52, .27, .72], ...[0, 1, 2].map(i => [ico1, d, 0, .58 + (i === 1 ? .03 : 0), -.38 + i * .3, 0, 0, 0, .42 - Math.abs(i - 1) * .05, .2, .16]), [ico1, d, 0, .5, .58, 0, 0, 0, .36, .21, .32], [box, '#22181a', -.12, .62, .88, 0, 0, 0, .07, .07, .06], [box, '#22181a', .12, .62, .88, 0, 0, 0, .07, .07, .06]]);
    const tp2 = [[0, 0, .1], [0, .14, -.14], [0, .36, -.3], [0, .6, -.37], [0, .84, -.34], [0, 1.05, -.21], [0, 1.18, 0]], tail = mesh([...tp2.map((p, i) => [ico1, i % 2 ? c : d, ...p, i * .5, 0, 0, .225 - i * .013, .19 - i * .008, .2 - i * .008]), [ico1, c, 0, 1.17, .17, 0, 0, 0, .15, .14, .18], [cone(.085, .34, 6), '#f4d35a', 0, 1.1, .4, 2]]); at(tail, 0, .6, -.65);
    const claw = s => at(mesh([[cyl(.07, .07, .5, 5), d, 0, 0, .2, PI / 2], [ico, c, 0, 0, .58, 0, 0, 0, .19, .13, .26], [cone(.07, .3, 4), d, .08 * s, 0, .86, PI / 2], [cone(.05, .26, 4), d, -.08 * s, 0, .84, PI / 2]]), .42 * s, .42, .5), cL = claw(1), cR = claw(-1);
    const L = bake([[cyl(.045, .03, .6, 4), d, .26, .02, 0, 0, 0, 1.1], [cyl(.03, .02, .45, 4), d, .56, -.16, 0, 0, 0, .3]]), l = []; for (let i = 0; i < 3; i++) for (const s of [1, -1]) { const m = at(new T.Mesh(L, litMat), .4 * s, .42, .3 - i * .35); m.scale.x = s; m.scale.z = s; l.push(m); }
    return { g: grp(body, tail, cL, cR, ...l), anim(t, sp, a) { l.forEach((e, i) => e.rotation.y = Math.sin(t * 16 + i * 2) * .4 * sp); tail.rotation.x = Math.sin(t * 2) * .08 + (a >= 0 ? (a < .6 ? -a * .7 : lerp(-.4, 1.1, smooth(.6, .75, a))) : 0); cL.rotation.y = Math.sin(t * 3) * .15; cR.rotation.y = -cL.rotation.y; } };
  },
  imp(o = {}) {
    const body = mesh([[ico, o.c || '#d9482f', 0, 0, 0, 0, 0, 0, .36, .42, .32], [ico, o.c || '#e25a38', 0, .5, .04, 0, 0, 0, .29], [cone(.07, .32, 4), '#2c2028', -.17, .82, 0, 0, 0, .35], [cone(.07, .32, 4), '#2c2028', .17, .82, 0, 0, 0, -.35], ...[1, -1].flatMap(s => [rod([.14 * s, -.3, 0], [.18 * s, -.52, .1], .08, .055, '#a33526'), rod([.18 * s, -.52, .1], [.16 * s, -.72, .0], .055, .04, '#a33526'), [ico, '#a33526', .16 * s, -.74, .06, 0, 0, 0, .065, .04, .1], [ico1, '#c23f2a', .3 * s, .2, .02, 0, 0, 0, .1], rod([.3 * s, .2, .02], [.43 * s, -.03, .1], .065, .05, '#a33526'), rod([.43 * s, -.03, .1], [.36 * s, -.1, .33], .05, .04, '#a33526'), [ico, '#2c2028', .35 * s, -.1, .36, 0, 0, 0, .06]]), rod([0, .2, 0], [0, .36, .03], .16, .15, o.c || '#d9482f', 7), rod([0, -.3, -.2], [0, -.5, -.45], .05, .035, '#a33526'), rod([0, -.5, -.45], [0, -.36, -.68], .035, .025, '#a33526'), [cone(.07, .16, 4), '#2c2028', 0, -.28, -.74, -.7], [ico1, '#f0865a', 0, -.06, .1, 0, 0, 0, .25, .3, .25], [box, '#3a1014', 0, .41, .3, 0, 0, 0, .15, .025, .04]]);
    body.add(mesh([[box, '#ffe96b', -.1, .54, .27, 0, 0, 0, .08, .08, .05], [box, '#ffe96b', .1, .54, .27, 0, 0, 0, .08, .08, .05]], glowMat)); const w = new T.BufferGeometry(); w.setAttribute('position', new T.Float32BufferAttribute([0, .05, 0, .55, .62, -.05, .5, .05, 0, .55, .62, -.05, 1.15, .5, -.12, .5, .05, 0, 1.15, .5, -.12, .98, -.08, -.05, .5, .05, 0, .5, .05, 0, .55, -.3, 0, 0, .05, 0, .98, -.08, -.05, .78, .0, -.02, .5, .05, 0, .55, -.3, 0, .2, -.16, 0, 0, .05, 0], 3)); w.computeVertexNormals();
    const wm = new T.MeshLambertMaterial({ color: '#7a2430', side: T.DoubleSide, flatShading: true }), wL = at(new T.Mesh(w, wm), .15, .2, -.2), wR = at(new T.Mesh(w, wm), -.15, .2, -.2); wR.scale.x = -1; const b = grp(body, wL, wR);
    return { g: grp(b), anim(t, sp, a) { b.position.y = 1.5 + Math.sin(t * 3) * .15; wL.rotation.y = Math.sin(t * 16) * .6; wR.rotation.y = -wL.rotation.y; b.rotation.x = sp * .3 + (a >= 0 ? -.5 * Math.sin(a * PI) : 0); } };
  },
  dragon(o = {}) {
    const c = o.c || '#8e2434', d = o.d || '#5f1a2c', y = o.y || '#f0a63c', body = mesh([[ico1, c, 0, 2.2, 0, 0, 0, 0, 1.5, 1.35, 2.3], [ico1, y, 0, 1.75, .25, 0, 0, 0, 1.2, 1.1, 1.95], ...[0, 1, 2, 3, 4].map(i => [cone(.24, .8, 4), d, 0, 3.55 - Math.abs(i - 1.5) * .15, 1.4 - i * .7, -.3])]);
    const tail = []; let prev = null; for (let i = 0; i < 6; i++) { const s = 1 - i * .14, m = mesh([[cyl(.62 * s, .78 * s, 1.35, 7), i % 2 ? c : d, 0, 0, -.6, PI / 2 + PI], [cone(.18 * s, .55 * s, 4), d, 0, .75 * s, -.6, -.4], ...(i === 5 ? [[octa, y, 0, 0, -1.6, 0, 0, 0, .55, .12, .8]] : [])]); m.position.set(0, prev ? 0 : 2.1, prev ? -1.15 : -1.8); (prev || body).add(m); tail.push(m); prev = m; }
    const neck = []; prev = null; for (let i = 0; i < 4; i++) { const s = 1 - i * .1, m = mesh([[cyl(.52 * s, .66 * s, 1.15, 7), i % 2 ? d : c, 0, .5, 0], [cone(.16, .45, 4), d, 0, .55, -.62 * s, -1.2]]); m.position.set(0, prev ? 1 : 2.75, prev ? 0 : 1.7); (prev || body).add(m); neck.push(m); prev = m; }
    const head = mesh([[ico1, c, 0, .1, .2, 0, 0, 0, .68, .55, .8], [box, c, 0, .02, 1.15, .08, 0, 0, .72, .42, 1.1], [cone(.15, 1.1, 5), y, -.38, .75, -.35, -.9, 0, .2], [cone(.15, 1.1, 5), y, .38, .75, -.35, -.9, 0, -.2], [cone(.07, .22, 4), '#fff3d8', -.28, -.26, 1.5, PI], [cone(.07, .22, 4), '#fff3d8', .28, -.26, 1.5, PI], [cone(.1, .3, 4), d, -.2, .32, 1.55], [cone(.1, .3, 4), d, .2, .32, 1.55]]), jaw = mesh([[box, d, 0, -.08, .55, 0, 0, 0, .6, .18, 1.15]]);
    head.add(mesh([[box, '#fff06b', -.45, .28, .6, 0, .3, 0, .12, .18, .22], [box, '#fff06b', .45, .28, .6, 0, -.3, 0, .12, .18, .22]], glowMat)); at(jaw, 0, -.22, .5); head.add(jaw); at(head, 0, 1.05, 0); prev.add(head);
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute([0, 0, .9, 3, 1.3, .7, 0, 0, -1, 3, 1.3, .7, 3.1, .1, -2, 0, 0, -1, 3, 1.3, .7, 6.4, .9, -.6, 3.1, .1, -2, 6.4, .9, -.6, 5.6, 0, -2.5, 3.1, .1, -2], 3)); wg.computeVertexNormals();
    const wm = new T.MeshLambertMaterial({ color: o.w || '#c1503a', side: T.DoubleSide, flatShading: true }), wing = s => { const w = grp(new T.Mesh(wg, wm), mesh([[cyl(.09, .15, 3.3, 5), d, 1.5, .68, .8, 0, 0, -1.16], [cyl(.05, .09, 3.6, 5), d, 4.7, 1.1, .05, .0, .35, -1.68]])); w.children[0].castShadow = true; w.position.set(1.0 * s, 3, .5); w.scale.x = s; return w; }, wL = wing(1), wR = wing(-1);
    const L = bake([[ico, c, 0, -.3, 0, 0, 0, 0, .55, .85, .7], [cyl(.28, .22, 1.2, 6), d, 0, -1.2, .1], [box, d, 0, -1.85, .35, 0, 0, 0, .75, .3, 1], [cone(.1, .4, 4), '#fff3d8', -.22, -1.88, .95, PI / 2], [cone(.1, .4, 4), '#fff3d8', .22, -1.88, .95, PI / 2]]), l = legsSet(4, L, [[-1.1, 2, 1.1], [1.1, 2, 1.1], [-1.1, 2, -1.2], [1.1, 2, -1.2]]); l.forEach(m => m.castShadow = true);
    const b = grp(body, wL, wR, ...l), g = grp(b), mouth = new T.Object3D(); at(mouth, 0, 0, 1.8); head.add(mouth);
    return { g, mouth, anim(t, sp, a, st = {}) {
      const fly = st.fly || 0, w = Math.sin(t * (fly ? 7 : 1.6)) * (fly ? .7 : .08); const r = (st.rest || 0) * (1 - fly), ph = st.ph ?? t * 6; b.position.y = st.pet ? -1.15 * r + Math.sin(ph * 2) * .05 * sp * (1 - fly) : 0; wL.rotation.z = lerp(st.pet ? .02 : .75, .1, fly) + w; wR.rotation.z = -wL.rotation.z; wL.rotation.y = lerp(st.pet ? 1.32 : .7, 0, fly); wR.rotation.y = -wL.rotation.y;
      l.forEach((e, i) => e.rotation.x = Math.sin(ph + (i % 3 ? PI : 0)) * .45 * Math.min(1, sp) * (1 - fly) + fly * .8); tail.forEach((m, i) => { m.rotation.y = Math.sin(t * 1.5 - i * .6) * .18; m.rotation.x = -.09 + fly * .06; });
      const br = st.breath || 0; neck.forEach((m, i) => { m.rotation.x = [.55, .25, -.05, -.1][i] + r * [.5, .1, -.25, -.2][i] + br * .22 + Math.sin(t * 1.4 + i) * .04 + (a >= 0 ? Math.sin(a * PI) * .28 : 0); m.rotation.y = Math.sin(t * .9 + i) * .05 + (st.look || 0) * .28; }); head.rotation.x = -.55 - br * .3; jaw.rotation.x = br * .5 + (a >= 0 ? Math.sin(a * PI) * .6 : .05);
    } };
  },
  serpent() {
    const c = '#2f8a92', d = '#1f5a72', y = '#d7f0a0', segs = []; for (let i = 0; i < 20; i++) { const s = 1.22 * Math.pow(1 - i / 21, .8) + .06; segs.push(mesh([[ico1, i % 4 < 2 ? c : d, 0, 0, 0, 0, i * .7, 0, s, s, s * 1.1], ...(i % 3 === 1 ? [[cone(.35 * s, 1.1 * s, 4), y, 0, s * 1.2, 0, -.4]] : []), ...(i === 19 ? [[octa, y, 0, .1, -.7, 0, 0, 0, .6, .12, .8]] : [])])); }
    const neck = mesh([[cyl(.8, 1.15, 3, 8), c, 0, 1, 0, .15], [cyl(.65, .8, 1.6, 8), d, 0, 3, .35, .3], [cone(.4, 1.1, 4), y, 0, 2.2, -.9, -1]]), head = mesh([[ico1, c, 0, 0, .2, 0, 0, 0, .95, .75, 1.15], [box, c, 0, -.1, 1.2, 0, 0, 0, .9, .45, 1.1], [cone(.4, 1.5, 4), y, -.7, .5, -.3, -.7, 0, .8], [cone(.4, 1.5, 4), y, .7, .5, -.3, -.7, 0, -.8], [cone(.35, 1.4, 4), y, 0, .95, -.3, -.7], [cone(.08, .3, 4), '#ffffff', -.3, -.42, 1.55, PI], [cone(.08, .3, 4), '#ffffff', .3, -.42, 1.55, PI]]);
    head.add(mesh([[box, '#ffe15a', -.6, .22, .85, 0, .3, 0, .14, .2, .24], [box, '#ffe15a', .6, .22, .85, 0, -.3, 0, .14, .2, .24]], glowMat)); at(head, 0, 4.1, .8); const b = grp(neck, head, ...segs);
    return { g: grp(b), anim(t, sp, a) { segs.forEach((m, i) => { const k = smooth(0, 5, i); m.position.set(Math.sin(t * 1.4 + i * .36) * .8 * k, -1.1 + Math.sin(t * 2 - i * .36) * 1.05 * k, -.5 - i * .68); }); neck.rotation.x = Math.sin(t * 1.3) * .08; head.position.y = 4.1 + Math.sin(t * 1.3) * .2; head.position.z = .8 + (a >= 0 ? Math.sin(a * PI) * 1.8 : 0); b.position.y = Math.sin(t) * .3 - .4; } };
  },
};

// ---------- boats ----------
function boatModel(kind) {
  const ship = kind === 'ship', sail = kind !== 'row', L = ship ? 8.4 : sail ? 5.6 : 3.6, W = ship ? 2.5 : sail ? 2 : 1.35, w1 = ship ? '#35507f' : sail ? '#b4543c' : '#a87443', w2 = sail ? '#f0dfb5' : '#8a5c35';
  // Hull ribs from stern to bow: half width, keel depth, rim height
  const R = [[-.5, .62, .28, .62], [-.25, .95, .42, .5], [.05, 1, .45, .48], [.3, .72, .4, .58], [.5, .06, .05, .92]].map(([z, w, k, r]) => [[-w * W / 2, r, z * L], [-w * W * .36, -k * .55, z * L], [w * W * .36, -k * .55, z * L], [w * W / 2, r, z * L]]);
  const P = [], C = [], quad = (a, b, c, d, col) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); _c.set(col); for (let i = 0; i < 6; i++) C.push(_c.r, _c.g, _c.b); };
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) quad(R[i][k], R[i][k + 1], R[i + 1][k + 1], R[i + 1][k], k === 1 ? w2 : w1);
  quad(R[0][3], R[0][2], R[0][1], R[0][0], w2);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const hull = new T.Mesh(g, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })); hull.castShadow = true;
  const G = grp(hull), B = { g: G }; const mid = R.map(q => { const a = q[1], b = q[0], k = (.11 - a[1]) / (b[1] - a[1]); return [lerp(a[0], b[0], k) * .985, a[2]]; }), floor = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const [a, z0] = mid[i], [b, z1] = mid[i + 1], k0 = j / 2.5 - 1, k1 = (j + 1) / 2.5 - 1; floor.push([skinG([[[a * k0, .11, z0], [b * k0, .11, z1], [b * k1, .11, z1]], [[a * k0, .11, z0], [b * k1, .11, z1], [a * k1, .11, z0]]]), j % 2 ? '#7a5231' : '#85603a']); } const rim = [0, 1, 2, 3].flatMap(i => [0, 3].map(k => rod(R[i][k], R[i + 1][k], ship ? .07 : .05, ship ? .07 : .05, sail ? '#c79a62' : '#8a5c35', 5))); rim.push(rod(R[0][0], R[0][3], .05, .05, sail ? '#c79a62' : '#8a5c35', 5));
  G.add(mesh([...floor, ...rim, [box, '#c79a62', 0, .34, -.25, 0, 0, 0, W * .92, .07, .42], [box, '#c79a62', 0, .36, L * .22, 0, 0, 0, W * .8, .07, .36]]));
  if (sail) {
    G.add(mesh([[cyl(.07, .1, 5, 6), '#8a5c35', 0, 2.6, .7], [cyl(.05, .05, 2.9, 5), '#8a5c35', 0, 4.4, .72, 0, 0, PI / 2], [cyl(.05, .05, 2.5, 5), '#8a5c35', 0, 1.6, .72, 0, 0, PI / 2], [cone(.2, .7, 5), '#e8bd4e', 0, 1.1, L * .5 + .1, .7], [cyl(.04, .04, 1, 5), '#8a5c35', 0, .75, -L * .5]]));
    const s = new T.PlaneGeometry(2.6, 2.8, 5, 4), a = s.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setZ(i, (1 - (x / 1.3) ** 2) * (1 - (y / 1.6) ** 2) * .75); } s.computeVertexNormals();
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128; const q = cv.getContext('2d'); q.fillStyle = '#fff5dc'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#d6503f'; for (let i = 0; i < 4; i++) q.fillRect(i * 36 + 2, 0, 16, 128); q.fillStyle = '#ffd257'; q.beginPath(); q.arc(64, 60, 25, 0, 7); q.fill(); q.strokeStyle = '#ffd257'; q.lineWidth = 5; for (let i = 0; i < 12; i++) { const n = i * PI / 6; q.beginPath(); q.moveTo(64 + Math.cos(n) * 30, 60 + Math.sin(n) * 30); q.lineTo(64 + Math.cos(n) * 40, 60 + Math.sin(n) * 40); q.stroke(); }
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; B.sail = at(new T.Mesh(s, new T.MeshLambertMaterial({ map: tx, side: T.DoubleSide, emissive: 0x4a3a28, emissiveMap: tx })), 0, 3, .78); B.sail.castShadow = true; if (ship) { B.sail.scale.set(1.3, 1.12, 1); G.add(mesh([[cyl(.12, .3, 1.7, 6), '#35507f', 0, 1.5, L * .5 + .1, .35], [ico, '#35507f', 0, 2.4, L * .5 + .5, 0, 0, 0, .3, .28, .5], [cone(.07, .4, 4), '#ffd257', .16, 2.7, L * .5 + .25, -.7], [cone(.07, .4, 4), '#ffd257', -.16, 2.7, L * .5 + .25, -.7], [cone(.3, 1.4, 5), '#35507f', 0, 1.2, -L * .5 - .2, -.5], ...[-2, -1, 0, 1, 2].flatMap(i => [1, -1].map(q => [cyl(.33, .33, .08, 8), i % 2 ? '#ffd257' : '#d6503f', q * W * .5, .62, i * .95 - .3, 0, 0, PI / 2]))])); } G.add(B.sail);
    B.flag = at(mesh([[box, '#ffd257', 0, 0, -.35, 0, 0, 0, .03, .3, .7]]), 0, 5.15, .7); G.add(B.flag);
  } else { const oar = bake([[cyl(.035, .035, 1.9, 5), '#c79a62', .75, 0, 0, 0, 0, PI / 2], [box, '#c79a62', 1.75, 0, 0, 0, 0, 0, .5, .04, .2]]); B.oars = [1, -1].map(s => { const m = at(new T.Mesh(oar, litMat), .6 * s, .55, .3); m.scale.x = s; m.castShadow = true; G.add(m); return m; }); }
  return B;
}

// ---------- player buildings ----------
const wood = '#b98a56', dark = '#7f5836', stoneC = '#a7a39a', thatch = '#d9a441';
const planks = (w, h, y, z = 0, x0 = 0, n = Math.round(w / .8)) => Array.from({ length: n }, (_, i) => [box, i % 2 ? wood : '#c59863', x0 - w / 2 + (i + .5) * w / n, y, z, 0, 0, 0, w / n - .03, h, .16]);
const roofParts = (w, d, h, y, col, over = .4) => { const a = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2) + over; return [[box, col, -w / 4 - .1, y + h / 2 - .06, 0, 0, 0, a, L, .18, d + over], [box, col, w / 4 + .1, y + h / 2 - .06, 0, 0, 0, -a, L, .18, d + over], [box, dark, 0, y + h + .12, 0, 0, 0, 0, .3, .16, d + over + .1]]; };
const gable = (w, h, y, z, col) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); return [new T.ExtrudeGeometry(s, { depth: .14, bevelEnabled: false }), col, 0, y, z - .07]; };
const wallCols = w => Array.from({ length: 7 }, (_, i) => [(i - 3) * w / 7, 0, .34]);
const ring = (hw, hd, gap) => { const o = []; for (let i = -hw; i <= hw + .01; i += .8) { if (!gap || Math.abs(i) > gap) o.push([i, hd, .5]); o.push([i, -hd, .5]); } for (let i = -hd; i <= hd + .01; i += .8) o.push([hw, i, .5], [-hw, i, .5]); return o; };
const BUILDS = [
  { id: 'fire', name: 'Campfire', cost: { wood: 3, stone: 2 }, note: 'Heals you nearby and scares off small monsters', flame: [0, .6, 0], cols: [[0, 0, .6]], parts: [...Array.from({ length: 7 }, (_, i) => [ico, stoneC, Math.cos(i * .9) * .62, .1, Math.sin(i * .9) * .62, i, 0, 0, .2, .16, .2]), [cyl(.09, .09, 1, 5), dark, 0, .2, 0, 1.3, .4], [cyl(.09, .09, 1, 5), dark, 0, .22, 0, 1.3, 2.4]], glow: 'flame' },
  { id: 'torch', name: 'Torch', cost: { wood: 2 }, note: 'Light for the dark', flame: [0, 1.95, 0], fs: .5, cols: [], parts: [[cyl(.06, .08, 1.8, 5), dark, 0, .9, 0], [cyl(.14, .08, .22, 6), '#4a4a52', 0, 1.8, 0]], glow: 'flame' },
  { id: 'floor', name: 'Floor', cost: { wood: 3 }, note: 'Levels bumpy ground. Snaps to a grid', snap: 1, plat: [2, 2], cols: [], parts: [...Array.from({ length: 5 }, (_, i) => [box, i % 2 ? wood : '#c59863', -1.6 + i * .8, -.09, 0, 0, 0, 0, .77, .18, 4]), ...[[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].map(([x, z]) => [cyl(.14, .14, 3, 5), dark, x, -1.6, z])] },
  { id: 'wall', name: 'Wall', cost: { wood: 4 }, note: 'Snaps to a grid', snap: 1, cols: wallCols(4), parts: [...planks(4, 2.9, 1.45), [box, dark, 0, .15, 0, 0, 0, 0, 4.1, .2, .24], [box, dark, 0, 2.9, 0, 0, 0, 0, 4.1, .2, .24]] },
  { id: 'door', name: 'Doorway', cost: { wood: 4 }, note: 'A wall you can walk through', snap: 1, cols: [[-1.7, 0, .3], [-1.15, 0, .3], [1.15, 0, .3], [1.7, 0, .3]], parts: [...planks(1.15, 2.9, 1.45, 0, -1.43, 2), ...planks(1.15, 2.9, 1.45, 0, 1.43, 2), [box, wood, 0, 2.62, 0, 0, 0, 0, 1.75, .5, .16], [box, dark, 0, 2.9, 0, 0, 0, 0, 4.1, .2, .24], [box, dark, -.86, 1.2, 0, 0, 0, 0, .14, 2.4, .26], [box, dark, .86, 1.2, 0, 0, 0, 0, .14, 2.4, .26]] },
  { id: 'roof', name: 'Roof', cost: { wood: 5 }, note: 'Sits on top of walls', snap: 1, lift: 2.95, cols: [], parts: [...roofParts(4, 4, 1.7, 0, thatch), gable(3.9, 1.65, 0, 1.95, wood), gable(3.9, 1.65, 0, -1.95, wood)] },
  { id: 'fence', name: 'Fence', cost: { wood: 2 }, note: 'Keeps wolves off the cabbages', snap: 1, cols: wallCols(4), parts: [[box, wood, 0, .85, 0, 0, 0, 0, 4, .12, .08], [box, wood, 0, .45, 0, 0, 0, 0, 4, .12, .08], ...[-1.9, -.65, .65, 1.9].map(x => [cyl(.08, .09, 1.2, 5), dark, x, .55, 0])] },
  { id: 'forge', name: 'Forge', cost: { stone: 10, wood: 4 }, note: 'Stand beside it to make weapons and armour', flame: [-.35, 1.0, .35], fs: .55, cols: [[-.4, 0, .9], [.9, .4, .5]], parts: [[box, stoneC, -.4, .5, 0, 0, 0, 0, 1.6, 1, 1.4], [box, '#8a867d', -.4, 1.6, -.3, 0, 0, 0, 1.3, 1.4, .8], [box, '#77736b', -.4, 2.7, -.3, 0, 0, 0, .7, 1.2, .6], [cyl(.25, .3, .5), dark, 1, .25, .4], [box, '#4b4f59', 1, .62, .4, 0, 0, 0, .75, .25, .34], [cone(.15, .4, 5), '#4b4f59', 1.5, .64, .4, 0, 0, -PI / 2]], glow: 'flame' },
  { id: 'garden', name: 'Herb garden', cost: { wood: 3, herb: 2 }, note: 'Grows 3 heartleaf every two minutes', cols: [], parts: [[box, '#5f4330', 0, .12, 0, 0, 0, 0, 3, .24, 2], ...[[0, 1.02, 3.1, .1], [0, -1.02, 3.1, .1]].map(([x, z, w, d]) => [box, wood, x, .18, z, 0, 0, 0, w, .36, d]), [box, wood, 1.52, .18, 0, 0, 0, 0, .1, .36, 2.1], [box, wood, -1.52, .18, 0, 0, 0, 0, .1, .36, 2.1], ...Array.from({ length: 8 }, (_, i) => [cone(.2, .45, 5), i % 2 ? '#5fb558' : '#4b9d4d', -1.1 + (i % 4) * .73, .45, i < 4 ? .45 : -.45])] },
  { id: 'banner', name: 'Banner', cost: { wood: 2, hide: 1 }, note: 'Your colours, flying', cols: [], parts: [[cyl(.06, .08, 4.2, 6), dark, 0, 2.1, 0], [ico, '#ffd257', 0, 4.3, 0, 0, 0, 0, .14], [box, '#d6503f', .55, 3.2, 0, 0, 0, 0, 1, 1.6, .05], [cone(.5, .6, 4), '#d6503f', .55, 2.15, 0, PI, PI / 4, 0, 1, 1, .1], [octa, '#ffd257', .55, 3.3, .04, 0, 0, 0, .28, .36, .05]] },
  { id: 'cottage', name: 'Cottage', cost: { wood: 25, stone: 15 }, note: 'A proper home you can walk into, with a bed, a fire and a storage chest', cols: ring(2.4, 2.4), parts: [[box, stoneC, 0, .1, 0, 0, 0, 0, 5.4, 1, 5.2], [box, '#f3e3c3', 0, 1.9, 0, 0, 0, 0, 5, 2.8, 4.8], ...[[-2.5, 2.4], [2.5, 2.4], [-2.5, -2.4], [2.5, -2.4]].map(([x, z]) => [box, dark, x, 1.9, z, 0, 0, 0, .28, 2.9, .28]), [box, dark, 0, 3.25, 2.42, 0, 0, 0, 5, .22, .14], gable(5, 2.4, 3.3, 2.35, '#f3e3c3'), gable(5, 2.4, 3.3, -2.35, '#f3e3c3'), ...roofParts(5.2, 5.2, 2.6, 3.2, '#c4553d', .7), [box, '#5d3b26', 0, 1.55, 2.44, 0, 0, 0, 1.15, 2.1, .12], [box, '#ffd257', .38, 1.5, 2.52, 0, 0, 0, .1, .1, .1], [box, '#8a867d', 1.6, 5, -1, 0, 0, 0, .8, 2.6, .8]], glowParts: [[box, '#ffdf8a', -1.65, 2, 2.42, 0, 0, 0, .8, .8, .1], [box, '#ffdf8a', 1.65, 2, 2.42, 0, 0, 0, .8, .8, .1]] },
  { id: 'tower', name: 'Watchtower', cost: { wood: 20, stone: 25 }, note: 'A landmark they can see from the sea', flame: [0, 10.3, 0], fs: 1.3, cols: [[0, 0, 2.1]], parts: [[cyl(1.7, 2.1, 8, 8), stoneC, 0, 4, 0], [cyl(2.2, 1.7, .8, 8), '#8a867d', 0, 8.3, 0], ...Array.from({ length: 8 }, (_, i) => [box, stoneC, Math.cos(i * PI / 4) * 1.95, 9, Math.sin(i * PI / 4) * 1.95, 0, -i * PI / 4, 0, .4, .7, .8]), [box, '#5d3b26', 0, 1.1, 1.98, -.05, 0, 0, 1, 2, .2], [box, '#ffdf8a', 0, 5, 1.85, -.05, 0, 0, .4, .9, .12], [cyl(.5, .3, .8, 6), '#4a4a52', 0, 9.3, 0]], glow: 'flame' },
];
const buildById = Object.fromEntries(BUILDS.map(b => [b.id, b]));
const flameGeo = bake([[cone(.34, 1.05, 6), '#ff8a2a', 0, .35, 0], [cone(.22, .7, 6), '#ffc83d', .03, .25, .05, 0, 1], [cone(.12, .42, 5), '#fff3b0', 0, .15, .1]]);
const flames = [];
function addFlame(parent, x, y, z, s = 1) { const m = at(new T.Mesh(flameGeo, glowMat), x, y, z); m.scale.setScalar(s); m.userData.s = s; parent.add(m); flames.push(m); return m; }
for (const b of BUILDS) b.geo = bake(b.parts);
function buildModel(b) { const m = new T.Mesh(b.geo, litMat); m.castShadow = m.receiveShadow = true; const g = grp(m); if (b.glowParts) g.add(mesh(b.glowParts, glowMat)); if (b.flame) addFlame(g, ...b.flame, b.fs || 1); return g; }

// ---------- landmarks ----------
const place = (o, x, z, ry = 0, dy = 0) => { o.position.set(x, groundAt(x, z) + dy, z); o.rotation.y = ry; scene.add(o); return o; };
const platforms = []; // walkable tops: x,z,ry,hw,hd,y
const colsAt = (list, x, z, ry, owner) => list.map(([a, b, r]) => addSolid(x + a * Math.cos(ry) + b * Math.sin(ry), z - a * Math.sin(ry) + b * Math.cos(ry), r, owner));
// Village
const cot = buildById.cottage;
// (the houses here are made in houses.js)
place(buildModel(buildById.forge), 15, 32, -1.6); colsAt(buildById.forge.cols, 15, 32, -1.6, 0);
const FORGES = [[15, 32]];
place(mesh([[cyl(1.3, 1.4, .9, 10), stoneC, 0, .45, 0], [cyl(1.05, 1.05, .1, 10), '#3aa8b0', 0, .88, 0], [cyl(.08, .08, 2.2, 5), dark, -1.1, 1.4, 0], [cyl(.08, .08, 2.2, 5), dark, 1.1, 1.4, 0], ...roofParts(2.8, 1.8, .9, 2.4, '#c4553d', .3).map(p => p)]), 0, 28); addSolid(0, 28, 1.4, 0);
// Stall
place(mesh([[box, wood, 0, .5, 0, 0, 0, 0, 3, 1, 1.1], [cyl(.06, .06, 2.6, 5), dark, -1.45, 1.3, .6], [cyl(.06, .06, 2.6, 5), dark, 1.45, 1.3, .6], [cyl(.06, .06, 2.9, 5), dark, -1.45, 1.45, -.6], [cyl(.06, .06, 2.9, 5), dark, 1.45, 1.45, -.6], ...[0, 1, 2, 3, 4].map(i => [box, i % 2 ? '#fff5dc' : '#2f9c95', -1.3 + i * .65, 2.75, 0, .2, 0, 0, .65, .08, 1.9]), [ico, '#e5533f', -.8, 1.12, .1, 0, 0, 0, .16], [ico, '#7bbd55', -.3, 1.12, 0, 0, 0, 0, .17], [cyl(.1, .13, .35, 6), '#6fd0f5', .4, 1.17, 0], [cyl(.1, .13, .35, 6), '#ff6f7d', .8, 1.17, .1]]), 8, 38, -2.6); colsAt([[-1, 0, .7], [0, 0, .7], [1, 0, .7]], 8, 38, -2.6, 0);
for (const [x, z] of [[-4, 22], [5, 24], [-5, 34], [4.5, 46], [-3.5, 52]]) place(buildModel(buildById.torch), x, z);
// Dock: runs out from the shore south of the village
let shoreZ = 50; while (groundAt(0, shoreZ) > .55 && shoreZ < 160) shoreZ += .5;
const DOCK = { x: 0, z: shoreZ + 7, len: 22, y: 1.05 };
{ const n = 22, p = []; for (let i = 0; i < n; i++) p.push([box, i % 2 ? wood : '#c59863', 0, 0, -DOCK.len / 2 + i + .5, 0, 0, 0, 3 + (i * 7 % 3) * .1, .16, .94]); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) p.push([cyl(.16, .18, 5.5, 6), dark, 1.6 * s, -2, -DOCK.len / 2 + 2 + i * 4.7]); p.push([box, wood, 1, .5, 9.6, 0, .3, 0, .8, .8, .8], [cyl(.35, .35, .9, 8), dark, -1, .5, 9.5]); const m = mesh(p); at(m, DOCK.x, DOCK.y - .08, DOCK.z); scene.add(m); platforms.push({ x: DOCK.x, z: DOCK.z, ry: 0, hw: 1.6, hd: DOCK.len / 2, y: DOCK.y }); const f = buildModel(buildById.torch); at(f, 1.3, DOCK.y, DOCK.z + 7); scene.add(f); }

// Shrines: each teaches a spell
const SHRINES = [
  { id: 's1', spell: 0, x: -46, z: -52, c: '#ff8a3a' }, { id: 's2', spell: 1, x: 30, z: -442, c: '#8fe3ff' }, { id: 's3', spell: 2, x: -425, z: 108, c: '#8ff0a0' },
  { id: 's4', spell: 3, x: -24, z: 440, c: '#fff06b' }, { id: 's5', spell: 4, x: 395, z: 172, c: '#ff5a6a' }];
for (const s of SHRINES) {
  const m = mesh([[cyl(2.6, 3, .4, 8), stoneC, 0, .1, 0], [cyl(1.7, 2, .4, 8), '#8a867d', 0, .45, 0], [cyl(.35, .5, 1.2, 6), stoneC, 0, 1.2, 0], ...Array.from({ length: 5 }, (_, i) => [box, i % 2 ? '#8a867d' : stoneC, Math.cos(i * 1.257) * 3.6, 1.3 + (i % 2) * .3, Math.sin(i * 1.257) * 3.6, 0, -i * 1.257, (i % 3 - 1) * .08, .5, 3.4, 1])]);
  s.orb = mesh([[octa, s.c, 0, 0, 0, 0, 0, 0, .42, .62, .42]], glowMat); s.orb.position.y = 2.6; const beam = new T.Mesh(cyl(.5, .9, 60, 8), new T.MeshBasicMaterial({ color: s.c, transparent: true, opacity: .16, depthWrite: false, fog: false, side: T.DoubleSide })); beam.position.y = 30; s.beam = beam; m.add(s.orb, beam); place(m, s.x, s.z); s.y = groundAt(s.x, s.z);
  colsAt([[0, 0, .6], ...Array.from({ length: 5 }, (_, i) => [Math.cos(i * 1.257) * 3.6, Math.sin(i * 1.257) * 3.6, .55])], s.x, s.z, 0, 0);
}
// Sunspire ruin: four braziers and a sealed vault
const RUIN = { x: -95, z: 432 }, BRAZIERS = [];
{ const st = '#e0b877', sd = '#c4935a', p = [];
  for (let i = 0; i < 10; i++) { const a = i * PI / 5, h = [6, 4, 6, 2.4, 6, 5, 1.6, 6, 3, 6][i]; p.push([cyl(.7, .8, h, 8), st, Math.cos(a) * 14, h / 2, Math.sin(a) * 14], [box, sd, Math.cos(a) * 14, .25, Math.sin(a) * 14, 0, -a, 0, 2, .5, 2]); if (h > 5) p.push([box, sd, Math.cos(a) * 14, h + .25, Math.sin(a) * 14, 0, -a, 0, 2, .5, 2]); addSolid(RUIN.x + Math.cos(a) * 14, RUIN.z + Math.sin(a) * 14, 1.05, 0); }
  p.push([box, st, 0, 1.6, -4, 0, 0, 0, 5, 3.2, 4], [box, sd, 0, 3.4, -4, 0, 0, 0, 5.8, .5, 4.8], [cone(3.4, 2, 4), st, 0, 4.6, -4, 0, PI / 4]); const m = mesh(p); place(m, RUIN.x, RUIN.z); colsAt([[-2, -5.4, .9], [0, -5.4, .9], [2, -5.4, .9], [-2, -4, .9], [0, -4, .9], [2, -4, .9], [-2, -2.8, .8], [2, -2.8, .8], [0, -2.8, .8]], RUIN.x, RUIN.z, 0, 0);
  m.add(mesh([[box, '#2b1d1a', 0, 1.3, -1.98, 0, 0, 0, 2.2, 2.6, .06]])); RUIN.door = at(mesh([[box, '#8e5a3a', 0, 1.3, 0, 0, 0, 0, 2.2, 2.6, .3], [octa, '#ffd257', 0, 1.5, .18, 0, 0, 0, .4, .4, .08]]), 0, 0, -1.95); m.add(RUIN.door);
  for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2, x = RUIN.x + Math.cos(a) * 9, z = RUIN.z + Math.sin(a) * 9, b = mesh([[cyl(.25, .4, 1.3, 6), sd, 0, .65, 0], [cyl(.7, .35, .5, 8), '#5a4a45', 0, 1.5, 0]]); place(b, x, z); addSolid(x, z, .6, 0); const f = addFlame(b, 0, 1.8, 0, 1.2); f.visible = false; BRAZIERS.push({ i, x, z, y: groundAt(x, z) + 1.6, f }); } }
// The dragon's crater: lava pools
const LAVA = [[402, 78, 5], [430, 102, 4.4], [424, 72, 3.2], [398, 104, 3.6], [366, 40, 5], [462, 128, 4.5], [352, 140, 4]].map(([x, z, r]) => { const y = groundAt(x, z); return { x, z, r, y }; });
const lavaMat = new T.MeshBasicMaterial({ color: '#ff6a1f', toneMapped: false });
for (const l of LAVA) { const g = new T.CircleGeometry(l.r, 14).rotateX(-PI / 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, groundAt(l.x + a.getX(i), l.z + a.getZ(i)) + .16); scene.add(at(new T.Mesh(g, lavaMat), l.x, 0, l.z)); scene.add(at(mesh(Array.from({ length: 11 }, (_, i) => { const n = i * .571, x = Math.cos(n) * l.r, z = Math.sin(n) * l.r; return [ico, '#2c252b', x, groundAt(l.x + x, l.z + z) + .1, z, i, 0, 0, .8, .5, .8]; })), l.x, 0, l.z)); }
// Small camps where people live in the other lands
for (const [x, z, ry] of [[60, -345, .4], [-352, 70, 1.6], [-70, 348, 3], [340, 104, -1.5]]) { place(mesh([[cone(2.6, 3.2, 6), '#e6d3a8', 0, 1.6, 0], [cone(.9, 2, 3), '#6b4a36', 0, .95, 2.05, -.12, 0, 0, 1, 1, .4], [cyl(.05, .05, 1, 4), dark, 0, 3.4, 0]]), x - Math.sin(ry) * 4, z - Math.cos(ry) * 4, ry); addSolid(x - Math.sin(ry) * 4, z - Math.cos(ry) * 4, 2.2, 0); place(buildModel(buildById.fire), x + 3.4, z + 2.4); addSolid(x + 3.4, z + 2.4, .6, 0); }
const CAMPS = [[0, 28, 26], [60, -345, 13], [-352, 70, 13], [-70, 348, 13], [340, 104, 13]];

// Chests, tucked away
const CHESTS = [['c1', 62, -48], ['c2', -70, 25], ['c3', 205, -190], ['c4', 210, -196], ['c5', -215, -235], ['c6', 190, 270], ['c7', -260, 270], ['c8', 20, -420], ['c9', 118, -385], ['c10', -455, 95], ['c11', -385, -5], ['c12', -20, 385], ['c13', -140, 440], ['c14', 445, 150], ['c15', 415, 118], ['c16', -95, 430.9]].map(([id, x, z]) => ({ id, x, z }));
for (const c of CHESTS) {
  if (c.id !== 'c16') { let t = 0; while ((groundAt(c.x, c.z) < 1 || slopeAt(c.x, c.z) > .7) && t++ < 200) { const l = landAt(c.x, c.z) || LANDS[0]; c.x += (l.x - c.x) * .03; c.z += (l.z - c.z) * .03; } }
  const base = mesh([[box, '#8a5630', 0, .3, 0, 0, 0, 0, 1.1, .6, .75], [box, '#e8bd4e', -.4, .3, 0, 0, 0, 0, .1, .63, .78], [box, '#e8bd4e', .4, .3, 0, 0, 0, 0, .1, .63, .78]]), lid = mesh([[cyl(.38, .38, 1.1, 8), '#a0683a', 0, 0, .37, 0, 0, PI / 2], [box, '#e8bd4e', 0, .02, .76, 0, 0, 0, .2, .26, .08]]); at(lid, 0, .58, -.37); c.lid = lid; c.g = place(grp(base, lid), c.x, c.z, hash2(c.x | 0, c.z | 0) * 6); if (c.id === 'c16') c.g.rotation.y = 0;
}
// The hero's statue, raised in the village when you become a legend
const statue = (() => { const P = person({ skin: '#e2b84c', tunic: '#d6a83c', hair: '#c4952e', cape: '#c4952e', legs: '#c4952e', boots: '#b5862a', belt: '#b5862a', glove: '#e2b84c' }); posePerson(P, 0, 0); P.armR.rotation.set(-2.9, 0, -.2); P.armR.add(sword(3)); P.g.scale.setScalar(1.7); P.g.position.y = 1.9; const g = grp(P.g, mesh([[cyl(1.3, 1.6, 1.4, 8), stoneC, 0, .7, 0], [cyl(1.1, 1.2, .5, 8), '#8a867d', 0, 1.65, 0]])); place(g, -7, 27, .8); g.visible = false; return g; })();
