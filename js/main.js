// The market page: choose a child once, choose a card, play.
import { APPS, PICS, MOST, kids, me, load, choose, taken, apart, join, add, change, remove, enter, done, clean, langOf, setLang, GUIDES } from './kids.js';
import { holdButton } from './hold.js';
import { bell, pop, wake, lend, back } from './sfx.js';

const $ = s => document.querySelector(s), row = $('#row'), cards = [...row.children], order = cards.map(c => c.dataset.app), who = $('#who'), box = $('#app'), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`), face = p => `<img src="pics/face/${p}.webp" alt="">`, AGES = ['만 3세', '만 4세', '만 5세', '만 6세', '만 7세'];
const PLAY = '<svg viewBox="0 0 100 100"><path d="M30 16Q30 7 39 12L84 43Q92 50 84 57L39 88Q30 93 30 84Z" fill="#fff1d6"/></svg>', NEXT = '<svg viewBox="0 0 100 100"><path d="M34 14 70 50 34 86" fill="none" stroke="#1d2b36" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PLUS = '<svg viewBox="0 0 100 100"><path d="M50 12V88M12 50H88" stroke="#ff5b37" stroke-width="20" stroke-linecap="round"/></svg>', GEAR = '<svg viewBox="0 0 100 100"><g fill="#1D2B36"><circle cx="50" cy="50" r="27"/>' + [0, 45, 90, 135].map(a => `<rect x="42" y="10" width="16" height="80" rx="6" transform="rotate(${a} 50 50)"/>`).join('') + '</g><circle cx="50" cy="50" r="12" fill="#FFF1D6"/></svg>';

/* ---------- the market behind ---------- */
let scene = null;
import('./market.js').then(async m => { scene = await m.market($('#gl')); $('#gl').classList.add('on'); if (frame) scene.rest(true); }).catch(e => console.warn('no 3D background', e));      // without 3D the painted sky stays, and the cards work all the same
$('#flakes').innerHTML = Array.from({ length: 24 }, (_, i) => { const k = (i * .618) % 1, s = .6 + ((i * .37) % 1) * 1.7; return `<i style="--x:${(k * 104 - 2).toFixed(1)}%;--s:${s.toFixed(2)}vmin;--o:${(.45 + (i % 5) * .1).toFixed(2)};--t:${(17 - s * 3.4 + (i % 4)).toFixed(1)}s;--d:${(-i * 1.37).toFixed(1)}s;--a:${((i % 2 ? 1 : -1) * (2 + i % 4)).toFixed(1)}vw"></i>`; }).join('');
$('#gl').addEventListener('pointerdown', e => { wake(); pop(); scene?.launch(e.clientX, e.clientY, 1); });

/* ---------- the cards: all of them can always be seen: side by side on a wide screen, in rows of three on an upright one ---------- */
const N = cards.length; let at = 1, to = 1, speed = 0, turn = 0, last = 0, drag = null, wide = 0, high = 0, grid = false;
const mod = (n, m) => ((n % m) + m) % m, now = () => mod(Math.round(to), N), near = d => mod(d + 1, N) - 1, dots = $('#dots');
dots.innerHTML = order.map((a, i) => `<button data-i="${i}" aria-label="${APPS[a].name}"></button>`).join('');
cards.forEach(c => { c.querySelector('.go').innerHTML = PLAY; }); $('#prev').innerHTML = $('#next').innerHTML = NEXT;
function draw() {
  cards.forEach((c, i) => {
    const d = mod(i - at + N / 2, N) - N / 2, a = Math.abs(d), r = Math.floor(i / 3), x = grid ? i % 3 - (Math.min(3, N - r * 3) - 1) / 2 : i - (N - 1) / 2, y = grid ? (r - (Math.ceil(N / 3) - 1) / 2) * .97 * high : 0; c.style.transform = `translate3d(${(x * .97 * wide).toFixed(1)}px,${(y + Math.min(a, 1.5) * wide * .03).toFixed(1)}px,${(-Math.min(a, 1.5) * 60).toFixed(0)}px) rotateY(${(-Math.max(-1.5, Math.min(1.5, x * .6)) * 13).toFixed(2)}deg) scale(${(1 - Math.min(a, 1) * .16).toFixed(4)})`;
    c.style.zIndex = a < .5 ? 3 : 2;
  });
  scene?.turn(Math.sin((at - 1) * Math.PI * 2 / N) * .9);
}
const mark = () => { const n = now(); cards.forEach((c, i) => { c.classList.toggle('on', i === n); c.tabIndex = i === n ? 0 : -1; }); [...dots.children].forEach((b, i) => b.classList.toggle('on', i === n)); };
function run(t) {
  const dt = Math.min(.034, (t - last) / 1000 || .016); last = t; if (drag?.moved) { turn = 0; return; }
  speed += ((to - at) * 150 - speed * 21) * dt; at += speed * dt; if (still) at = to;
  if (Math.abs(to - at) < .0006 && Math.abs(speed) < .004) { at = to = mod(to, N); speed = 0; turn = 0; draw(); return; } draw(); turn = requestAnimationFrame(run);
}
const move = () => { mark(); if (!turn) { last = performance.now(); turn = requestAnimationFrame(run); } };
const step = n => { to = Math.round(to) + n; bell(n > 0 ? 1 : 0); move(); }, show = i => { const d = near(i - Math.round(to)); if (d) step(d); };
/** All the names get smaller together when the widest does not fit, for example because the phone is set to large letters. */
const names = () => { row.style.removeProperty('--fit'); const r = document.createRange(), k = Math.min(1, ...cards.map(c => { const b = c.querySelector('b'); r.selectNodeContents(b); return .9 * b.getBoundingClientRect().width / r.getBoundingClientRect().width; })); if (k < 1) row.style.setProperty('--fit', k.toFixed(3)); };
const size = () => { wide = cards[0].offsetWidth; high = cards[0].offsetHeight; grid = innerWidth <= innerHeight && innerWidth < wide * (.97 * (N - 1) + 1) + 32; $('#cards').classList.toggle('flat', !grid); $('#cards').classList.toggle('grid', grid); names(); draw(); if (frame) fit(); }; addEventListener('resize', size);
$('#prev').onclick = () => { wake(); step(-1); }; $('#next').onclick = () => { wake(); step(1); }; dots.onclick = e => { const b = e.target.closest('button'); if (b) { wake(); show(+b.dataset.i); } };
row.addEventListener('pointerdown', e => { if (drag || e.button) return; drag = { id: e.pointerId, x: e.clientX, from: at, moved: false, v: 0, px: e.clientX, pt: e.timeStamp }; });
addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id) return; const dx = e.clientX - drag.x;
  if (!drag.moved && Math.abs(dx) > 9) { drag.moved = true; drag.x = e.clientX; drag.from = at; speed = 0; try { row.setPointerCapture(e.pointerId); } catch { /* the finger is already up */ } return; }
  if (drag.moved) { at = drag.from + dx / (wide * .97); const dt = Math.max(1, e.timeStamp - drag.pt); drag.v = drag.v * .6 + (e.clientX - drag.px) / dt / wide * .4 * 1000; drag.px = e.clientX; drag.pt = e.timeStamp; draw(); }
});
let slid = 0;
const lift = e => { if (e.pointerId !== drag?.id) return; const d = drag; drag = null; if (!d.moved) return; slid = performance.now(); const v = e.timeStamp - d.pt > 90 ? 0 : d.v, was = Math.round(d.from), n = Math.max(was - 1, Math.min(was + 1, Math.round(at + Math.max(-.5, Math.min(.5, v * .22))))); if (n !== was) bell(n > was ? 1 : 0); to = n; speed = v; move(); };
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
row.addEventListener('click', e => { const c = e.target.closest('.card'); if (!c || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); if (performance.now() - slid < 80) return; wake(); const i = cards.indexOf(c), d = near(i - Math.round(to)); open(order[i], c); if (d) { to = Math.round(to) + d; move(); } });      // one press opens any of them; it is the middle one from then on
addEventListener('keydown', e => { if (frame || document.body.classList.contains('asking') || $('#parent').open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
const films = play => cards.forEach(c => { const v = c.querySelector('video'); if (play && !still) v.play().catch(() => { }); else v.pause(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && !frame) films(true); });

/* ---------- playing: the app fills the page, the address stays the same ---------- */
let frame = null, next = null, stale = false;
const fresh = () => { if (stale && !frame && !$('#parent').open && !document.querySelector('.join')) location.reload(); };
/** On a phone lying on its side the apps get the layout of a tablet, made smaller. */
function fit() { const w = innerWidth, h = innerHeight, k = h < 520 && w > h ? h / 600 : 1; Object.assign(frame.style, k < 1 ? { width: `${w / k}px`, height: '600px', transform: `scale(${k})` } : { width: '', height: '', transform: '' }); }
/** An app that was kept on this device before the market existed still has a login of its own. The new one is fetched first, as soon as this page opens. */
async function renew(a) {
  try {
    const url = new URL(APPS[a].url, location.href), reg = await navigator.serviceWorker?.getRegistration(url.href); if (!reg?.active || await caches.match(new URL('js/hub.js', url).href)) return;
    await reg.update(); const w = reg.installing ?? reg.waiting; if (w && w.state !== 'activated') await new Promise(ok => { const f = () => { if (w.state === 'activated' || w.state === 'redundant') ok(); }; w.addEventListener('statechange', f); f(); setTimeout(ok, 120000); });
  } catch { /* without internet the old one still works */ }
}
const ready = {}; for (const a of order) ready[a] = renew(a).then(() => { ready[a] = null; });
function open(a, from) {
  if (!me) { next = a; return ask(); } if (frame) return;
  const A = APPS[a], r = from?.getBoundingClientRect(); me.card = a; enter(a); bell(3); lend(); next = null;
  if (matchMedia('(pointer:coarse)').matches) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => { });      // asked for here, so that it lasts while apps change
  box.style.setProperty('--bg', A.color); box.style.setProperty('--px', `${r ? r.left + r.width / 2 : innerWidth / 2}px`); box.style.setProperty('--py', `${r ? r.top + r.height / 2 : innerHeight / 2}px`);
  frame = document.createElement('iframe'); frame.title = A.name; frame.allow = "fullscreen 'none'"; const f = frame; f.onload = () => {
    let there = false; try { there = !!f.contentDocument.querySelector('#start'); } catch { /* the page of the browser that says there is no internet */ } if (there) { f.classList.add('on'); f.focus(); return; }
    box.innerHTML = `<p lang="ko">인터넷에 연결되면 열 수 있습니다.<br>한 번 열어 둔 앱은 인터넷 없이도 열립니다.<button aria-label="돌아가기">${NEXT}</button></p>`; box.querySelector('button').onclick = leave;
  };
  box.hidden = false; box.className = 'in'; fit(); setTimeout(async () => {
    if (frame !== f) return; scene?.rest(true); films(false);
    if (ready[a]) { box.innerHTML = '<p lang="ko"><i></i>새 버전을 받고 있습니다</p>'; await ready[a]; if (frame !== f) return; } f.src = A.url; box.replaceChildren(f);
  }, still ? 0 : 480);
  history.pushState({ app: a }, '', '#' + a);
}
const leave = () => { if (history.state?.app) history.back(); else shut(); };
function shut() {
  if (!frame) return; frame = null; box.replaceChildren(); back(); box.className = 'out'; scene?.rest(false); load(); badge(); films(true); size(); setTimeout(() => { if (!frame) box.hidden = true; }, still ? 0 : 300); if (!me) ask(); fresh();
}
addEventListener('popstate', () => { if (!history.state?.app) shut(); else if (!frame) history.replaceState(null, '', location.pathname); });
addEventListener('message', e => { if (e.origin === location.origin && e.data === 'helper-market' && frame && e.source === frame.contentWindow) leave(); });

/* ---------- who is playing: once for all apps ---------- */
/** A long name gets smaller letters, so that nothing of it is cut off. */
const whole = () => document.querySelectorAll('#me b,.who b').forEach(b => { b.style.fontSize = ''; const k = b.clientWidth / b.scrollWidth; if (k < 1) b.style.fontSize = `${(parseFloat(getComputedStyle(b).fontSize) * k - .2).toFixed(1)}px`; });
addEventListener('resize', whole); document.fonts?.addEventListener('loadingdone', () => { whole(); names(); });
const badge = () => { const b = $('#me'); b.hidden = !me; if (me) b.innerHTML = `${face(me.pic)}<b>${esc(me.name)}</b>`; whole(); };
$('#me').onclick = () => { wake(); bell(0); next = null; ask(); };
const settle = k => { choose(k); badge(); if (!next && k.card) show(order.indexOf(k.card)); who.hidden = true; document.body.classList.remove('asking', 'new'); whole(); if (next) { const a = next; open(a, cards[order.indexOf(a)]); } };
function ask() {
  const n = kids.length, all = n + (n < MOST); document.body.classList.add('asking'); document.body.classList.toggle('new', !n); who.hidden = false;
  who.innerHTML = `<h1>${n ? 'Who is playing?' : 'Hello!'}</h1><div class="list ${all > 4 ? 'many' : ''} ${n ? '' : 'first'}" style="--n:${all > 5 ? Math.ceil(all / 2) : all}">${kids.map((k, i) => `<button class="who ${k === me ? 'last' : ''}" data-i="${i}"><span>${face(k.pic)}</span><b>${esc(k.name)}</b></button>`).join('')}${n < MOST ? `<button class="who plus" lang="ko" aria-label="${n ? '새 아이디 만들기. 1.5초 동안 누르세요' : '아이디 만들기'}"><span class="hold">${PLUS}</span><b>${n ? '새 아이디' : '아이디 만들기'}</b>${n ? '<small>꾹 누르기</small>' : ''}</button>` : ''}</div>`;
  whole(); who.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { wake(); bell(2); settle(kids[+b.dataset.i]); }; });
  const plus = who.querySelector('.plus'); if (!plus) return; if (!n) { plus.onclick = () => { wake(); bell(2); form(null, settle, ask); }; return; }
  const ring = plus.querySelector('.hold'); holdButton(ring, () => form(null, settle, ask)); plus.onkeydown = e => { if (e.key === 'Enter') form(null, settle, ask); };
}
const TONGUES = [['en', '영어'], ['ko', '한국어'], ['zh', '중국어']];
/** k: the ID to change, or null for a new one. */
function form(k, ok, back) {
  let pic = k?.pic ?? '', age = k ? k.age : 1; const lang = langOf(k); document.body.classList.add('asking'); who.hidden = false;
  who.innerHTML = `<div class="join" lang="ko"><h2>${k ? '아이디 고치기' : '아이디 만들기'}</h2><input maxlength="10" placeholder="이름이나 별명 (10자까지)" aria-label="아이디" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">
    <h3>내 그림 고르기</h3>${Object.values(APPS).map(a => `<div class="faces">${Object.entries(a.pics).map(([p, t]) => `<button type="button" data-p="${p}" aria-label="${t}">${face(p)}</button>`).join('')}</div>`).join('')}
    <h3>나이</h3><div class="ages">${AGES.map((t, i) => `<button type="button" data-a="${i + 1}">${t}</button>`).join('')}</div>
    <p>${k ? '나이를 바꾸면 공룡, 행성, 무지개, 숲 앱의 놀이 단계가 모두 그 나이로 바뀝니다.' : '공룡, 행성, 무지개, 바다, 숲 앱을 이 아이디 하나로 씁니다. 공룡, 행성, 무지개, 숲 놀이는 나이에 맞게 시작하고, 각 앱의 부모 화면에서 따로 바꿀 수 있습니다. 숲 놀이는 지금 만 3세와 만 4세 단계가 있고, 만 5세부터는 만 4세 놀이로 시작합니다.'}</p>
    <h3>설명 언어</h3><div class="ages three">${TONGUES.filter(([l]) => GUIDES.includes(l)).map(([l, t]) => `<button type="button" data-say="${l}">${t}</button>`).join('')}</div><p>놀이 방법과 이야기를 들려주는 언어입니다. 하나만 고릅니다. 한국어나 중국어를 처음 고르면 앱을 열 때 음성을 내려받으므로 인터넷이 필요합니다.</p>
    <h3>단어 읽기</h3><div class="ages three">${TONGUES.map(([l, t]) => `<button type="button" data-word="${l}">${t}</button>`).join('')}</div><p>공룡, 행성, 색, 바다와 숲 친구의 이름을 읽어 줄 언어입니다. 여러 개를 고르면 영어, 한국어, 중국어 순서로 읽습니다.</p>
    <p class="no" role="alert"></p><footer>${k || kids.length ? '<button type="button" class="stop">취소</button>' : ''}<button type="button" class="ok">${k ? '저장' : '시작하기'}</button></footer></div>`;
  const f = who.firstElementChild, name = f.querySelector('input'), no = f.querySelector('.no'); name.value = k?.name ?? '';
  const mark = () => { f.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === pic)); f.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.a === age)); f.querySelectorAll('[data-say]').forEach(b => b.setAttribute('aria-pressed', b.dataset.say === lang.say)); f.querySelectorAll('[data-word]').forEach(b => b.setAttribute('aria-pressed', lang.words.includes(b.dataset.word))); }, stop = t => { no.textContent = t; no.scrollIntoView({ block: 'nearest' }); };
  f.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; wake(); no.textContent = '';
    if (b.dataset.p) { pic = b.dataset.p; bell(1); mark(); } else if (b.dataset.a) { age = +b.dataset.a; bell(1); mark(); } else if (b.dataset.say) { lang.say = b.dataset.say; bell(1); mark(); } else if (b.dataset.word) { const w = b.dataset.word, l = lang.words.includes(w) ? lang.words.filter(q => q !== w) : [...lang.words, w]; if (!l.length) return stop('단어를 읽어 줄 언어를 적어도 하나 골라 주세요.'); lang.words = l; bell(1); mark(); } else if (b.className === 'stop') back();
    else { const n = clean(name.value); if (!n) { stop('이름을 써 주세요.'); return name.focus(); } const q = taken(n, k); if (q && !(k && apart(k, q))) { stop('이미 있는 이름입니다. 다른 이름을 써 주세요.'); return name.focus(); } if (!pic) return stop('그림을 하나 골라 주세요.'); bell(3); if (k) { if (q) join(k, q); change(k, n, pic, age); setLang(k, lang); ok(k); } else { const q = add(n, pic, age); setLang(q, lang); ok(q); } }
  };
  name.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) name.blur(); }; name.oninput = () => { no.textContent = ''; }; mark();
}

/* ---------- for parents ---------- */
const dlg = $('#parent'); let sure = null;
function parent() {
  dlg.innerHTML = `<h2>아이디 관리</h2>${kids.map((k, i) => `<div class="id ${sure === k ? 'sure' : ''}">${face(k.pic)}<b>${esc(k.name)}</b><small>${sure === k ? '다섯 앱에 저장된 별, 카드, 만든 것, 수족관 친구까지 모두 지워지고 되돌릴 수 없습니다.' : done(k)}</small><span>${sure === k ? `<button type="button" data-no>취소</button><button type="button" class="cut" data-yes="${i}">모두 지우기</button>` : `<button type="button" data-edit="${i}">고치기</button><button type="button" class="cut" data-cut="${i}">지우기</button>`}</span></div>`).join('')}
    <p>아이디 하나로 다섯 앱을 모두 씁니다. 기록은 이 기기에만 저장되고 다른 기기로 옮겨지지 않습니다. 브라우저의 사이트 데이터를 지우면 함께 사라집니다.</p>${kids.some(k => kids.some(q => apart(k, q))) ? '<p><strong>앱마다 다른 이름으로 만들었던 아이디는 이름을 같게 고치면 하나로 합쳐집니다.</strong></p>' : ''}<p>설명 언어와 단어 읽기 언어는 ‘고치기’에서 아이디마다 정하고, 다섯 앱에 모두 적용됩니다. 하루 사용 시간, 놀이 단계, 소리는 각 앱의 톱니바퀴에서 정합니다. Ocean World에는 아직 그 설정이 없고, Forest World에는 하루 사용 시간이 없습니다.</p><p class="by">사용한 자료: 행성과 별 사진은 Solar System Scope (CC BY 4.0), 크기를 줄이고 얼굴을 그려 사용. 글꼴은 Quicksand, Noto Sans KR (OFL). 3D는 three.js (MIT).</p>
    <footer>${kids.length < MOST ? '<button type="button" data-new>새 아이디 만들기</button>' : ''}<button type="button" class="ok" data-close>닫기</button></footer>`;
  if (!dlg.open) dlg.showModal();
}
const home = () => { who.hidden = true; document.body.classList.remove('asking', 'new'); badge(); if (!me) ask(); };
dlg.onclick = e => {
  if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); return; }
  const b = e.target.closest('button')?.dataset; if (!b) return; const back = () => { home(); parent(); };
  if (b.close !== undefined) dlg.close(); else if (b.new !== undefined) { dlg.close(); form(null, settle, back); } else if (b.edit) { dlg.close(); form(kids[+b.edit], back, back); } else if (b.cut) { sure = kids[+b.cut]; parent(); } else if (b.no !== undefined) { sure = null; parent(); } else if (b.yes) { remove(kids[+b.yes]); sure = null; badge(); if (kids.length) parent(); else dlg.close(); if (!me) ask(); }
};
dlg.onclose = () => { sure = null; };
const hint = $('#hint'); let hintT = 0; $('#gear').innerHTML = GEAR;
holdButton($('#gear'), () => { hint.classList.remove('on'); sure = null; next = null; parent(); }, () => { hint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(() => hint.classList.remove('on'), 3000); });
for (const t of ['contextmenu', 'gesturestart', 'dragstart']) document.addEventListener(t, e => e.preventDefault());

/* ---------- start ---------- */
load(); const wish = [location.hash.slice(1), kids.some(k => k.app.forest !== undefined) ? '' : 'forest', me?.card].map(a => order.indexOf(a)).find(i => i >= 0) ?? 1; at = to = wish; if (location.hash || history.state) history.replaceState(null, '', location.pathname);      // the card of the address, the newest app until somebody has opened it once, or the app this child played last
badge(); mark(); size(); films(true); if (!me) ask();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  const w = navigator.serviceWorker; if (w.controller) w.addEventListener('controllerchange', () => { stale = true; fresh(); });      // a newer market has been kept: show it now, not only the next time
  w.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { });
}
