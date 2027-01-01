// The story, told plainly: an opening that says who the bad guy is and what your job is, eight chapters with big titles, and a guide that leads you step by step until you reach Frostfell.
// S.tale.ch = the last chapter title you have seen.
const clueN = () => CLUES.filter(c => S.flags['clue_' + c.id]).length;
const CHAPS = [ // title, what is going on, the picture behind it
  ['The Torn Map', 'Maren has half of an old map. It hides a secret about the Moon Queen.', () => vista('', HOLLOW.x, HOLLOW.z, 26, 10, .7, 17.5)],
  ['The Frozen North', 'There was once a sixth land! In icy Frostfell, somebody may remember it.', () => leadView('frost', '', 10)],
  ['The Whispering Bog', 'The sixth land cried for help, and nobody came. What did the other lands do next?', () => leadView('murk', '', 17)],
  ['The Buried City', 'The Moon Queen comes from the sixth land. In sandy Sunspire, old pictures show more.', () => leadView('sun', '', 9)],
  ['The Burning Land', 'One clue is left. In fiery Emberreach, somebody has been burning letters.', () => vista('', 415, 90, 62, 30, 4.2, 19, 8)],
  ['Friends Again', 'Now you know who the Moon Queen is. She loses her power when the five lands are friends.', () => vista('', 0, 28, 38, 13, 1.2, 8)],
  ['The Moon Queen', 'The sixth land has come back up from the sea. She is waiting for you.', () => mist('', 21.5)],
  ['The End', '', () => vista('', 0, 28, 34, 11, .4, 17.8)],
];
const chNow = () => { const F = S.flags; if (F.forgiven || F.banished) return 8; if (F.gloam) return 7; const i = CLUES.findIndex(c => !F['clue_' + c.id]); return i < 0 ? 6 : i + 1; };
const chShot = n => { const [t, s, v] = CHAPS[n - 1], g = taleNow(), end = S.flags.forgiven ? 'You made six lands friends again. Nobody is alone now.' : 'You stopped the Moon Queen. The five lands are safe.'; return { ...v(), t: g ? 'Your goal: ' + g.t : 'The world is still yours to play in.', dur: 25, card: `<div class="chT"><p>${n < 8 ? 'Chapter ' + n : 'You finished the story'}</p><h2>${t}</h2><span>${n < 8 ? s : end}</span></div>`, chime: 1 }; };
const QUEST = [['Find 5 clues', 'One is hidden in each land. They tell you who the Moon Queen really is.'], ['Make 5 lands friends', 'Help the people in each land, and beat the monster that guards it.'], ['Stop the Moon Queen', 'She loses her power when the five lands are friends again.']];
const questCard = () => `<div class="chT"><h2>Your quest</h2><ol>${QUEST.map(([a, b], i) => `<li><i>${i + 1}</i><b>${a}</b><span>${b}</span></li>`).join('')}</ol></div>`;
INTRO.splice(0, INTRO.length,
  { ...vista('Once, five lands were the best of friends. Boats sailed between them every day.', DOCK.x, DOCK.z, 34, 8, .1, 9), dur: 10 },
  { ...seeHer('Then the Moon Queen came. She told lies, and she made the lands hate each other.', HOLLOW.x + 3, HOLLOW.z + 3, .8), dur: 10 },
  { ...vista('She sent monsters to guard every land. Now all the doors are shut, and everyone is alone.', 415, 90, 62, 30, 4.2, 19, 8), dur: 10 },
  { ...mist('Nobody knows who she really is, or why she did it.'), dur: 10 },
  { ...vista('But you are different. You are not afraid to go and find out. Will you help us?', 0, 40, 26, 7, -.4, 8), dur: 10 },
  { ...vista('This is your quest. You can see it again in your Book.', 0, 28, 38, 13, 1.2, 8), dur: 40, card: questCard(), chime: 1 });

// The big words in the middle of a scene.
function showCard(s) { const e = $('chap'); e.hidden = !s || !s.card; if (s && s.card) { e.innerHTML = s.card; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; if (s.chime) [392, 523, 659, 784].forEach((f, i) => tone(f, 1.1, 'triangle', .09, 0, i * .16)); } }
const nextShot9 = nextShot; nextShot = function () { nextShot9(); showCard(shots2 && shots2[shotI]); }; const endScene9 = endScene; endScene = function () { endScene9(); showCard(null); };
onTapCard(); function onTapCard() { $('chap').addEventListener('click', () => { if (mode === 'scene' && shotT > .6) nextShot(); }); }

// Show a chapter title when a new one starts. If a scene is about to play, the title comes at the end of it.
let chT = 0; function stepChap(dt) {
  if (!tales || !S.tale) return; const n = chNow(); if (S.tale.ch === n || BEATS.some(([k, f]) => !S.tale.seen[k] && f()) || !calmNow()) { chT = 0; return; } chT += dt; if (chT < 1.1) return; chT = 0; S.tale.ch = n; save();
  if (NET.on) return banner(n < 8 ? 'Chapter ' + n : 'The End', n < 8 ? CHAPS[n - 1][0] : ''); const { x, z } = H; playScene([chShot(n)], '', () => { H.inv = Math.max(H.inv, 2); camAt.set(H.x, H.y + 1.75, H.z); if (!touch) lock(); });
}
const chEnd = L => { const n = chNow(); if (S.tale.ch === n || !tales) return L; S.tale.ch = n; return [...L, chShot(n)]; }; // called when a scene starts

// ---------- the guide at the start ----------
const GUIDE = ['maren', 'tools', 'clue_green', 'boat', 'sail_frost'], guideOn = () => !!S.tale && !['frost', 'murk', 'sun', 'ember'].some(k => S.flags['land_' + k]) && GUIDE.includes(taleNow()?.id);
let guT = 0, guId = '', guWas = false; function stepGuide(dt) {
  const e = $('guide'), g = taleG, on = tales && mode === 'play' && !panel && !building && !bossNow && !RAID.on && !H.cave && !H.siege && !!g && guideOn(); if (e.hidden === on) { e.hidden = !on; $('hud').classList.toggle('guided', on); }
  if (guWas && ['frost', 'murk', 'sun', 'ember'].some(k => S.flags['land_' + k]) && calmNow()) { guWas = false; toast('Now you can go anywhere you like. Your Book always shows the story. ', 'You know the way!'); } if (!on) return; guWas = true;
  if (g.id !== guId) { if (['tools', 'boat'].includes(guId) && GUIDE.indexOf(g.id) > GUIDE.indexOf(guId)) { banner('Well done!', 'Next: ' + g.t); [659, 880].forEach((f, i) => tone(f, .25, 'triangle', .12, 0, i * .12)); } guId = g.id; guT = 0; }
  const a = S.diff === 'hard' ? null : g.at, ar = $('guA'); if ((guT -= dt) <= 0) { guT = .25; const d = a ? Math.round(dist2(a[0], a[1], H.x, H.z)) : 0; $('guN').textContent = `Step ${GUIDE.indexOf(g.id) + 1} of ${GUIDE.length}` + (a && d > 4 ? `, ${d} steps away` : ''); $('guG').textContent = say(g.t); $('guW').textContent = say(g.why); ar.hidden = !a; }
  if (a) { const [fx, fz] = fwd(); ar.style.transform = `rotate(${-angDiff(Math.atan2(a[0] - H.x, a[1] - H.z), Math.atan2(fx, fz))}rad)`; }
}
const stepTale8 = stepTale; stepTale = function (dt) { stepTale8(dt); stepChap(dt); stepGuide(dt); };

// ---------- the book ----------
const QUESTHTML = () => { const p = talePart(), n = [clueN(), joined(), p > 2 ? 1 : 0], of = [5, 5, 1], c = chNow(), g = taleNow(); return `<section class="sixth tale"><h3>${c < 8 ? `Chapter ${c}: ${CHAPS[c - 1][0]}` : 'The story is finished!'}</h3>${g ? `<p class="big"><b>${esc(g.t)}</b></p><p>${esc(g.why)}${g.at && S.diff !== 'hard' ? ' Look for a <b>gold light</b> when you are near.' : ''}</p>` : ''}<h3>Your quest</h3><ul class="steps">${QUEST.map(([t], i) => `<li class="${n[i] >= of[i] ? 'ok' : ''}"><span>${i + 1}. ${t}</span><b>${n[i] >= of[i] ? 'Done' : of[i] > 1 ? `${n[i]} of ${of[i]}` : 'To do'}</b></li>`).join('')}</ul><div class="parts" style="margin-top:14px">${CHAPS.slice(0, 7).map(([t], i) => `<span class="${i + 1 < c ? 'ok' : i + 1 === c ? 'now' : ''}">${i + 1}. ${i + 1 <= c ? t : '???'}</span>`).join('')}</div><h3>The story so far</h3><ul class="steps">${taleSoFar().map(t => `<li><span>${t}</span></li>`).join('')}</ul><div class="act"><button data-act="intro">Watch the opening again</button></div></section>`; };
