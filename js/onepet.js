// Only one pet follows you at a time: the wolf, a dragon, a sky creature or a magic creature. The others are at home until you call them.
// S.pet1 is the one with you: 'wolf', 'dragon', 'sky', the name of a magic creature, or '' for nobody.
const BIGP = ['wolf', 'dragon', 'sky'], hasPet = k => BIGP.includes(k) ? !!S.pets[k] : Object.hasOwn(CRIT, k) && critOwn(k), pet1Name = k => BIGP.includes(k) ? petName(k) : critName(k); let petsLoading = 0;
function dropCrit(id) { if (crits[id]) { scene.remove(crits[id].M.g); delete crits[id]; } }
function bringPet(k) { // everyone else goes home first
  for (const q in pets) if (q !== k) { scene.remove(pets[q].M.g); delete pets[q]; } for (const q in crits) if (q !== k) dropCrit(q); S.pet1 = k; const big = BIGP.includes(k); S.crit.with = k && !big ? [k] : []; if (!k) return; const x = H.x - Math.sin(H.yaw) * 1.8, z = H.z - Math.cos(H.yaw) * 1.8;
  if (!big) { if (!crits[k]) spawnCrit(k, x, z); return; } if (!pets[k]) { S.pets[k].stay = null; spawnPet1(k, x, z); if (pets[k]) pets[k].y = H.y; }
}
const spawnPet1 = spawnPet; spawnPet = function (k, x, z) { spawnPet1(k, x, z); if (petsLoading) return; if (S.pets[k]) bringPet(k); else if (S.pet1 === k) S.pet1 = ''; }; // a new pet always comes with you
const loadPets1 = loadPets; loadPets = function () { petsLoading = 1; try { loadPets1(); } finally { petsLoading = 0; } };
function settlePets() { const L = [...BIGP.filter(k => S.pets[k] && !S.pets[k].stay), ...S.crit.with, ...BIGP], k = H.ride ? H.mk || 'dragon' : S.pet1 === '' || hasPet(S.pet1) ? S.pet1 : L.find(hasPet) || ''; bringPet(k); }
const petBtn = (k, extra = '') => S.pet1 === k ? `${extra}<button data-one="">Go home</button>` : `<button data-one="${k}" class="go">Come with me</button>`, withYou = k => S.pet1 === k ? ' (with you)' : '';
document.addEventListener('click', e => { const b = e.target.closest('[data-one]'); if (!b || panel !== 'pets') return; const k = b.dataset.one, was = S.pet1; if (H.ride) { toast('Get off first'); return SFX.no(); } if (k && !hasPet(k)) return; if (H.cave && (k === 'dragon' || k === 'sky')) { toast('It does not like caves. Go outside first'); return SFX.no(); } bringPet(k); if (was && was !== k) toast(cap(pet1Name(was)) + ' went home'); SFX[k ? 'good' : 'ui'](); refresh(); save(); });
