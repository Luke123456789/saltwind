// Reading the story out loud. It uses the voices that are already in the computer or phone, so there is nothing to download.
// The word being read lights up, which makes it easier to follow.
const VOX = { ok: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window, on: keepT('voice') !== '0', all: [], n: 0, L: [] };
const pickVoices = () => { if (!VOX.ok) return; const en = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)), gb = en.filter(v => /GB/i.test(v.lang)); VOX.all = gb.length ? [...gb, ...en.filter(v => !gb.includes(v))] : en; };
if (VOX.ok) { pickVoices(); speechSynthesis.addEventListener?.('voiceschanged', pickVoices); }
const SHE = /female|woman|girl|susan|hazel|libby|maisie|sonia|kate|serena|martha|fiona|moira|tessa|karen|samantha|victoria|zira|jenny|aria|stephanie/i, HE = /\bmale|\bman\b|george|ryan|thomas|daniel|arthur|oliver|alex|david|mark|guy|fred|gordon|rishi/i;
// Who sounds how: [she or he, how high, how fast]
const SOUNDS = [[/moon queen/i, [1, .55, .86]], [/nerith/i, [1, .95, .9]], [/maren/i, [1, .85, .93]], [/kings and queens|five lands/i, [0, .9, .95]], [/serpent|dragon|jarl|colossus|bone king|sand king|shadow/i, [0, .3, .84]], [/skitter|crystal queen|mother/i, [1, .5, .88]], [/blackfin|greyjaw|croak|gemback|inkheart/i, [0, .55, .92]]];
const soundOf = who => (SOUNDS.find(s => s[0].test(who || '')) || [0, [1, .9, .95]])[1];
const voiceFor = she => { const like = VOX.all.filter(v => (she ? SHE : HE).test(v.name) && !(she ? /\bmale/i : SHE).test(v.name)), L = like.length ? like : VOX.all; return L.find(v => v.localService) || L[0] || null; };
// Whole words in capitals would be spelled out, letter by letter. The length must not change, or the wrong word lights up.
const easySay = t => t.replace(/\b[A-Z]{2,}\b/g, w => w[0] + w.slice(1).toLowerCase()).replace(/[“”"]/g, ' ');
function hushVoice() { VOX.n++; if (VOX.ok && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); }
function wordSpans(e, t) { e.textContent = ''; VOX.L = []; for (const m of t.matchAll(/\S+|\s+/g)) { if (/\s/.test(m[0])) { e.append(m[0]); continue; } const s = document.createElement('span'); s.textContent = m[0]; e.append(s); VOX.L.push([m.index, s]); } }
function sayOut(t, who) {
  hushVoice(); if (!VOX.ok || !VOX.on || !S.sound) return; const me = VOX.n, [she, pitch, rate] = soundOf(who), u = new SpeechSynthesisUtterance(easySay(t)), v = voiceFor(she); if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB'; u.pitch = pitch; u.rate = rate; u.volume = 1;
  const light = i => { if (VOX.n !== me) return; for (let k = 0; k < VOX.L.length; k++) VOX.L[k][1].className = k === i ? 'now' : ''; }; u.onboundary = e => { if (e.name && e.name !== 'word') return; let i = -1; for (let k = 0; k < VOX.L.length; k++) if (VOX.L[k][0] <= e.charIndex) i = k; light(i); }; u.onend = u.onerror = () => light(-1);
  VOX.last = u; try { speechSynthesis.speak(u); speechSynthesis.resume(); } catch (e) { }
}
function setVoice(on) { VOX.on = on; keepT('voice', on ? 1 : 0); drawVoiceB(); if (!on) hushVoice(); else if (shots2 && shots2[shotI]) sayOut(shots2[shotI].t, $('sceneWho').textContent || sceneName()); }
const sceneName = () => { const s = shots2 && shots2[shotI]; return s && s.who || sceneWho || ''; };
function drawVoiceB() { const b = $('sceneVoice'); b.hidden = !VOX.ok; b.textContent = VOX.on ? 'Voice on' : 'Voice off'; b.setAttribute('aria-pressed', VOX.on); }
$('sceneVoice').addEventListener('click', () => { if (!S.sound && !VOX.on) S.sound = true; setVoice(!VOX.on); });
document.addEventListener('click', e => { if (e.target.closest('[data-act=voice]')) { setVoice(!VOX.on); if (VOX.on) sayOut('Hello! I will read the story to you.', 'Maren'); refresh(); } });
const voiceHtml = () => VOX.ok ? `<button data-act="voice">Story voice is ${VOX.on ? 'on' : 'off'}</button>` : '';
const nextShot7 = nextShot; nextShot = function () { hushVoice(); nextShot7(); const s = shots2 && shots2[shotI]; if (!s) return; drawVoiceB(); if (!s.t) return; wordSpans($('sceneText'), s.t); sayOut(s.t, $('sceneWho').textContent || sceneName()); };
const endScene7 = endScene; endScene = function () { hushVoice(); endScene7(); };
addEventListener('pagehide', hushVoice); document.addEventListener('visibilitychange', () => { if (document.hidden) hushVoice(); });
