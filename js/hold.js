/** A button for parents: keep the finger on it for 1.5 seconds. The ring starts at once and fills fast, then slowly, so that even a short tap shows that one has to go on pressing.
 *  short(): the finger was lifted too early. The ring itself is drawn by common.css, from --fill. */
export function holdButton(b, fn, short) {
  const MS = 1500, full = t => .55 * (1 - Math.exp(-12 * t)) + .45 * t; let timer = 0, from = 0, now = 0, turn = 0;
  const show = v => { now = v; b.style.setProperty('--fill', `${(v * 100).toFixed(1)}%`); b.classList.toggle('gauge', v > 0); };
  const fill = () => { if (!timer) return; show(Math.min(1, full((performance.now() - from) / MS))); turn = requestAnimationFrame(fill); };
  const drain = () => { cancelAnimationFrame(turn); const t0 = performance.now(), v = now, down = () => { if (timer) return; const k = Math.min(1, (performance.now() - t0) / 420); show(v * (1 - k * k)); if (k < 1) turn = requestAnimationFrame(down); }; down(); };
  // The page that opens lies under the finger that is still down: the click that comes when it is lifted belongs to the button, not to the new page (a click beside a dialog closes it).
  const lifted = () => { const eat = e => { e.stopPropagation(); e.preventDefault(); }, up = () => setTimeout(() => removeEventListener('click', eat, true), 80); addEventListener('click', eat, { capture: true, once: true }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, up, { capture: true, once: true }); };
  const stop = () => { const early = !!timer; clearTimeout(timer); timer = 0; b.classList.remove('held'); return early; };
  b.onpointerdown = () => { stop(); cancelAnimationFrame(turn); b.classList.add('held'); from = performance.now(); timer = setTimeout(() => { stop(); cancelAnimationFrame(turn); show(0); lifted(); fn(); }, MS); show(.06); fill(); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (stop()) { drain(); short?.(); } };
  b.onkeydown = e => { if (e.key === 'Enter') fn(); };
}
