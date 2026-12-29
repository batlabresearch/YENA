// One ID for all five apps. Everything stays on this device: the apps and this page share the same address, so they can read the same storage.
const KEY = 'helper-kids';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const drop = k => { try { localStorage.removeItem(k); } catch { /* nothing was saved */ } };

/** What each app saves: the list of its players, the things of one player (base + k), and the games that have a stage for every age. */
export const APPS = {
  dino: { name: 'Dino Park', url: '../Dino/', color: '#17261c', list: 'dino-helper-players', base: 'dino-helper-v1', stages: ['stones', 'dig', 'eggs', 'dinner', 'maker', 'talk'], pics: { tyrannosaurus: '티라노사우루스', triceratops: '트리케라톱스', stegosaurus: '스테고사우루스', brachiosaurus: '브라키오사우루스', ankylosaurus: '안킬로사우루스', spinosaurus: '스피노사우루스', velociraptor: '벨로키랍토르', parasaurolophus: '파라사우롤로푸스', pachycephalosaurus: '파키케팔로사우루스' } },
  planet: { name: 'Planet Helper', url: '../planet-helper/', color: '#0b1d29', list: 'planet-helper-players', base: 'planet-helper-v1', stages: ['launch', 'bath', 'post', 'workshop', 'talk'], pics: { mercury: '수성', venus: '금성', earth: '지구', mars: '화성', jupiter: '목성', saturn: '토성', uranus: '천왕성', neptune: '해왕성' } },
  rainbow: { name: 'Rainbow World', url: '../rainbow/', color: '#5fa8e6', list: 'rainbow-helper-players', base: 'rainbow-helper-v1', stages: ['blocks', 'beads', 'hide', 'mix', 'train', 'song', 'stack', 'pop', 'talk'], pics: { red: '빨강', orange: '주황', yellow: '노랑', green: '초록', blue: '파랑', indigo: '남색', purple: '보라' } },
  // no stages for every age in this one yet
  ocean: { name: 'Ocean World', url: '../ocean/', color: '#1b87b0', list: 'ocean-helper-players', base: 'ocean-helper-v1', stages: null, pics: { clown: '흰동가리', tang: '남양쥐돔', parrot: '비늘돔', butterfly: '나비고기', seahorse: '해마', snail: '소라', lobster: '바닷가재', dolphin: '돌고래', turtle: '바다거북' } },
  forest: { name: 'Forest World', url: '../forest/', color: '#5f9a48', list: 'forest-helper-players', base: 'forest-helper-v1', stages: ['nuts', 'nest', 'heart', 'map', 'gift'], pics: { squirrel: '다람쥐', bird: '파랑새', hedgehog: '고슴도치', bee: '꿀벌', acorn: '도토리', mushroom: '버섯' } },
};
export const PICS = Object.assign({}, ...Object.values(APPS).map(a => a.pics)), MOST = 8;
export const clean = t => t.replace(/\s+/g, ' ').trim();
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase(), code = () => '.' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const playersOf = a => { const l = read(APPS[a].list); return { list: (Array.isArray(l?.list) ? l.list : []).filter(p => typeof p?.k === 'string' && typeof p.name === 'string'), last: l?.last ?? '' }; };

/** {id, name, pic, age: 1 = three years ... 5 = seven, 0 = different from game to game, app: {dino: k, ...}, card: the app that was played last} */
export let kids = [], me = null;
const keep = () => write(KEY, { v: 1, list: kids, last: me?.id ?? '' });

/** Reads the IDs. Players that were made inside an app come along: the same name is the same child, so stars and cards go on. */
export function load() {
  const o = read(KEY); kids = (Array.isArray(o?.list) ? o.list : []).filter(k => typeof k?.id === 'string' && typeof k.name === 'string').map(k => ({ age: 1, ...k, pic: PICS[k.pic] ? k.pic : 'tyrannosaurus', app: { ...k.app } }));
  for (const a in APPS) {
    const { list } = playersOf(a); for (const k of kids) if (k.app[a] !== undefined && !list.some(p => p.k === k.app[a])) delete k.app[a];
    for (const p of list) {
      if (kids.some(k => k.app[a] === p.k)) continue; let k = kids.find(q => q.app[a] === undefined && same(q.name, p.name));
      if (!k) { const s = Object.values(read(APPS[a].base + p.k)?.stage ?? {}); k = { id: code(), name: p.name, pic: PICS[p.pic] ? p.pic : Object.keys(APPS[a].pics)[0], age: !s.length ? 1 : s.every(n => n === s[0]) ? s[0] : 0, app: {} }; kids.push(k); }
      k.app[a] = p.k;
    }
  }
  me = kids.find(k => k.id === o?.last) ?? null; keep(); return kids;
}
export function choose(k) { me = k; keep(); }
export const taken = (name, not) => kids.find(k => k !== not && same(k.name, name));
/** Two IDs that were made in different apps can become one. */
export const apart = (k, q) => k !== q && !!Object.keys(q.app).length && !!Object.keys(k.app).length && !Object.keys(q.app).some(a => k.app[a] !== undefined);
export function join(k, q) { Object.assign(k.app, q.app); kids.splice(kids.indexOf(q), 1); if (me === q) me = k; keep(); }
export function add(name, pic, age) { const k = { id: code(), name: clean(name), pic, age, app: {} }; kids.push(k); choose(k); return k; }

/** Makes the child known to this app and lets it start with this child. */
export function enter(a) {
  const A = APPS[a], l = playersOf(a); let p = l.list.find(q => q.k === me.app[a]);
  if (!p) {
    // what was played before there were IDs belongs to the first one
    const old = a === 'planet' && !l.list.length && read(A.base)?.v === 1; p = { k: old ? '' : code(), name: me.name, pic: '' }; l.list.push(p); me.app[a] = p.k; keep();
    if (!old && A.stages && me.age) write(A.base + p.k, { v: 1, stage: Object.fromEntries(A.stages.map(s => [s, me.age])) });
  }
  p.name = me.name; p.face = me.pic; if (A.pics[me.pic]) p.pic = me.pic; else if (!A.pics[p.pic]) p.pic = Object.keys(A.pics).find(i => !l.list.some(q => q.pic === i)) ?? Object.keys(A.pics)[0];
  return write(A.list, { list: l.list, last: p.k });
}
export function change(k, name, pic, age) {
  k.name = clean(name); k.pic = pic;
  if (age && age !== k.age) { k.age = age; for (const a in APPS) { const A = APPS[a], o = A.stages && k.app[a] !== undefined && read(A.base + k.app[a]); if (o) { o.stage = Object.fromEntries(A.stages.map(s => [s, age])); o.tries = {}; write(A.base + k.app[a], o); } } }
  for (const a in APPS) { const l = playersOf(a), p = l.list.find(q => q.k === k.app[a]); if (p) { p.name = k.name; p.face = pic; if (APPS[a].pics[pic]) p.pic = pic; write(APPS[a].list, l); } } keep();
}
/* ---------- languages: read by js/lang.js of every app ---------- */
const LANG = 'helper-lang', LANGS = ['en', 'ko', 'zh'];
/** The languages the guide speaks; the same list as in js/lang.js of the apps. */
export const GUIDES = ['en', 'ko', 'zh'];
/** {say: the one language of all sentences, words: the languages of the names} */
export function langOf(k) { const o = k && read(LANG)?.[k.id], w = LANGS.filter(l => o?.words?.includes?.(l)); return { say: GUIDES.includes(o?.say) ? o.say : 'en', words: w.length ? w : [...LANGS] }; }
export function setLang(k, v) { const o = { ...read(LANG) }; if (v) o[k.id] = { say: v.say, words: LANGS.filter(l => v.words.includes(l)) }; else delete o[k.id]; write(LANG, o); }
/** Takes an ID away together with everything it has in the five apps. */
export function remove(k) {
  for (const a in APPS) { if (k.app[a] === undefined) continue; const l = playersOf(a); l.list = l.list.filter(p => p.k !== k.app[a]); if (l.last === k.app[a]) l.last = l.list[0]?.k ?? ''; write(APPS[a].list, l); drop(APPS[a].base + k.app[a]); }
  setLang(k, null); kids.splice(kids.indexOf(k), 1); if (me === k) me = null; keep();
}
/** What this child has done so far, in a few words for the parent. */
export function done(k) {
  const o = a => k.app[a] === undefined ? null : read(APPS[a].base + k.app[a]), d = o('dino'), p = o('planet'), r = o('rainbow'), s = o('ocean'), f = o('forest');
  return [d && `공룡 별 ${d.stars ?? 0}개`, p && `행성 별 ${p.stars ?? 0}개`, r && `무지개 ${r.visits ?? 0}일`, s && `바다 친구 ${s.pets?.length ?? 0}마리`, f && `숲 놀이 ${Object.values(f.done ?? {}).reduce((a, b) => a + b, 0)}번`].filter(Boolean).join(', ') || '아직 놀이 기록이 없습니다';
}
