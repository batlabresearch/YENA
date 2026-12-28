// Small sounds, made on the spot: sleigh-bell notes for the cards and a soft pop for the fireworks.
let ac = null;
/** Making it takes a moment, so it is made while nothing else happens; it stays silent until the first touch. */
(window.requestIdleCallback ?? (f => setTimeout(f, 1500)))(() => { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); } catch { /* fine without sound */ } });
let awake = false, stage = null;
/** iPhone: the sound is heard even when the switch at the side is on silent. */
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* only newer iPhones have it */ }
/** Has to be called by a touch: only then the browser allows sound. */
export function wake() { awake = true; try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch { /* fine without sound */ } }
// a call or a locked screen stops the sound on an iPhone: every touch that finds it stopped starts it again
for (const t of ['touchend', 'click']) addEventListener(t, () => { if (awake && ac && ac.state !== 'running') wake(); }, { capture: true, passive: true });
/** The sound of the app that opens next. iPhone and iPad let only a touch start it, and the app is not there yet when its card is touched: so it is started here, and js/hub.js of the app takes it from window.helperSound. */
export function lend() { back(); try { stage = new (window.AudioContext || window.webkitAudioContext)(); stage.resume().catch(() => { }); const s = stage.createBufferSource(); s.buffer = stage.createBuffer(1, 1, 22050); s.connect(stage.destination); s.start(); } catch { stage = null; } }
/** The app is closed: whatever it was still playing ends. */
export function back() { try { stage?.close().catch(() => { }); } catch { /* closed already */ } stage = null; }
window.helperSound = () => stage;
const note = (f, t, v = .12, len = .7) => [[1, 1], [2.76, .34], [5.4, .14]].forEach(([k, a]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.frequency.value = f * k; g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(v * a, s + .006); g.gain.exponentialRampToValueAtTime(.0004, s + len / Math.sqrt(k)); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + len); });
/** 0 and 1: a card goes by. 2: hello. 3: here we go. */
export function bell(n) { if (!ac || !awake) return; [[[784, 0]], [[988, 0]], [[784, 0], [1175, .09]], [[784, 0], [988, .08], [1175, .16], [1568, .26]]][n].forEach(([f, t]) => note(f, t)); }
export function pop() {
  if (!ac || !awake) return; const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate), d = b.getChannelData(0), f = ac.createBiquadFilter(), g = ac.createGain();
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t + .1); f.frequency.exponentialRampToValueAtTime(160, t + .5); g.gain.setValueAtTime(0, t); g.gain.setValueAtTime(.22, t + .1); g.gain.exponentialRampToValueAtTime(.001, t + .5); n.connect(f).connect(g).connect(ac.destination); n.start(t);
  [1568, 1976, 2349].forEach((q, i) => note(q, .16 + i * .06, .025, .3));
}
