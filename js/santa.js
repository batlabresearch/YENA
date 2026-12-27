// Santa in a sleigh pulled by Rudolph. Every 30 seconds they fly across the sky, once to the right and once to the left.
import { THREE, Pile, Kit, cut, surf, strip, kept, dim, grains, lamplit, detail, rnd, pick } from './build.js';
import { make, sprig } from './goods.js';
import { banner, BANNER } from './sign.js';
import { clock } from './lights.js';

const PI = Math.PI, RED = 0xd42a1e, DEEP = 0x7a0f14, LACQUER = 0xa81420, WHITE = 0xffffff, WOOL = 0xfffaf0, GOLD = 0xf6b73c, SKIN = 0xf7c6a0, ROSY = 0xf0826a, FUR = 0xa8683a, BACK = 0x7a4524, CREAM = 0xf0d5ae, HORN = 0xd9b98a, DARK = 0x2a1a14, LEATHER = 0x8e2418, MITT = 0x1f7a48;
const EVERY = 30, FIRST = 4, LONG = 10.5, MID = 1.6, SPAN = 6.8;      // seconds, and the middle and length of the whole team in its own units
const SIDE = [[-1.55, .55], [-1.95, 1.55], [-1.75, 2.02], [-1.4, 1.75], [-1.1, 1.12], [-.2, .98], [.45, 1.2], [.8, 1.72], [1.15, 1.62], [1.12, 1], [.75, .45], [-.3, .3], [-1.1, .32]];

/* ---------- soft shapes ---------- */
const many = n => Math.max(1, Math.round(n * detail.k ** 1.6)), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** A skin over a row of ovals: [x, y, z, half its height, half its width]. side: the direction of the width. bump(angle, t) makes folds. at(angle, t): the place and the direction outwards there. */
function loft(row, { n = 26, seg = 40, side = [0, 0, 1], bump = null } = {}) {
  const line = new THREE.CatmullRomCurve3(row.map(r => new THREE.Vector3(r[0], r[1], r[2]))), size = new THREE.CatmullRomCurve3(row.map(r => new THREE.Vector3(r[3], r[4] ?? r[3], 0))), B = new THREE.Vector3(...side), P = new THREE.Vector3(), S = new THREE.Vector3(), T = new THREE.Vector3(), Z = new THREE.Vector3(), A = new THREE.Vector3(); n = Math.max(9, Math.round(n * detail.k)); seg = Math.max(8, Math.round(seg * detail.k));
  const point = (a, t) => { t = Math.min(1, Math.max(0, t)); line.getPoint(t, P); size.getPoint(t, S); line.getTangent(t, T); Z.copy(B).addScaledVector(T, -B.dot(T)).normalize(); A.crossVectors(Z, T); const k = bump ? bump(a, t) : 1, u = Math.cos(a) * Math.max(0, S.x) * k, w = Math.sin(a) * Math.max(0, S.y) * k; return [P.x + A.x * u + Z.x * w, P.y + A.y * u + Z.y * w, P.z + A.z * u + Z.z * w]; };
  const at = (a, t) => { const p = point(a, t), q = point(a + .04, t), r = point(a, Math.min(1, t + .012)), l = point(a, Math.max(0, t - .012)), u = q.map((v, i) => v - p[i]), w = r.map((v, i) => v - l[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; line.getPoint(t, P); const s = m[0] * (p[0] - P.x) + m[1] * (p[1] - P.y) + m[2] * (p[2] - P.z) < 0 ? -1 : 1, h = Math.hypot(...m) || 1, g = Math.hypot(...w) || 1; return { p, n: m.map(v => v * s / h), w: w.map(v => v / g) }; };
  const geo = surf(n, seg, (u, v, i) => point(i % n / n * PI * 2, v)); if (bump) { const c = []; for (let j = 0; j <= seg; j++) for (let i = 0; i <= n; i++) { const q = Math.min(1.12, Math.max(.55, .98 + (bump(i % n / n * PI * 2, j / seg) - 1) * 6)); c.push(q, q, q); } geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }      // folds are darker inside
  return { geo, at };
}
/** One lock of hair: bent, pointed, lit like the skin below it, so that thousands of them look soft. */
const lock = () => kept('lock', () => { const g = new THREE.BufferGeometry(), p = [], c = [], ix = []; for (const [y, r, x, k] of [[0, .3, 0, .74], [.55, .22, .06, .95]]) for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; p.push(Math.cos(a) * r + x, y, Math.sin(a) * r); c.push(k, k, k); } p.push(.26, 1, 0); c.push(1.16, 1.16, 1.16); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; ix.push(i, i + 3, j, j, i + 3, j + 3, i + 3, 6, j + 3); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g; });
const Y = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Matrix4(), X = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler();
/** A lock at p that points along d; it takes the light of a skin that looks along n. */
function hair(pile, color, p, d, n, len, thick) {
  D.set(...d).normalize(); N.set(...n).normalize(); X.crossVectors(D, N); if (X.lengthSq() < 1e-4) X.set(1, 0, 0); X.normalize(); N.crossVectors(X, D).normalize(); M.makeBasis(N, D, X.negate()); E.setFromRotationMatrix(M); const from = pile.v; pile.add(lock(), color, p, { r: [E.x, E.y, E.z], s: [thick, len, thick] });
  N.set(...n).normalize().transformDirection(pile.at); for (let k = from; k < pile.v; k++) { pile.N[k * 3] = N.x; pile.N[k * 3 + 1] = N.y; pile.N[k * 3 + 2] = N.z; }
}
/** Short fur all over a skin. tone(place): its color. flow: how flat it lies, along the skin. */
function furry(pile, skin, count, tone, { len = .1, thick = .034, flow = 1.6, from = 0, to = 1, back = -1, skip = null } = {}) { for (let i = 0, n = many(count); i < n; i++) { const t = from + (to - from) * ((i * .754878) % 1), a = i * 2.399963, { p, n: q, w } = skin.at(a, t); if (skip?.(p, t, a % (PI * 2))) continue; const k = flow * rnd(.7, 1.2); hair(pile, tone(p, rnd(.82, 1.16)), p, q.map((v, j) => v + w[j] * back * k + rnd(-.22, .22)), q, (len.call ? len(p) : len) * rnd(.7, 1.3), thick * rnd(.8, 1.25)); } }
/** A thick white edge of wool along a line. */
function trim(k, points, r, count, { closed = true, color = WOOL } = {}) {
  const line = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), P = new THREE.Vector3(), T = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(); k.matte.cord(points, r * .72, dim(color, .74), { closed, n: 9, seg: points.length * 5 });
  for (let i = 0, n = many(count); i < n; i++) { const t = (i + rnd(.8)) / n; line.getPoint(t % 1, P); line.getTangent(t % 1, T); A.copy(Math.abs(T.y) < .8 ? Y : X.set(1, 0, 0)).cross(T).normalize(); B.crossVectors(T, A); const a = i * 2.399963, q = [0, 1, 2].map(j => A.getComponent(j) * Math.cos(a) + B.getComponent(j) * Math.sin(a)); hair(k.matte, dim(color, rnd(.74, 1.08)), [P.x + q[0] * r * .5, P.y + q[1] * r * .5, P.z + q[2] * r * .5], q.map(v => v * .8 + rnd(-.75, .75)), q, r * rnd(.55, .85), r * .62); }
}
const pompom = (k, r, at, count, color = WOOL) => { k.matte.ball(r * .8, dim(color, .88), at, { n: 14 }); for (let i = 0, n = many(count); i < n; i++) { const y = 1 - (i + .5) / n * 2, a = i * 2.399963, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q]; hair(k.matte, dim(color, rnd(.88, 1.06)), at.map((v, j) => v + d[j] * r * .6), d.map(v => v + rnd(-.4, .4)), d, r * rnd(.5, .75), r * .3); } };
/** A curl that gets thinner to its tip. */
const curl = (pile, points, r, color, n = 6) => pile.cord(points, t => r * (1 - t * .82) * (.62 + .38 * Math.min(1, t * 5)), color, { n, seg: 12 });
const circle = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * PI * 2, i));
/** A round bell with a slit. */
function bell(k, r, at) { const g = k.gloss; g.ball(r, GOLD, at, { n: 16 }); g.ring(r * 1.01, r * .1, dim(GOLD, .75), at, { r: [PI / 2, 0, 0], n: 20 }); g.box(r * .9, r * .13, r * .1, DARK, [at[0], at[1] - r * .45, at[2] + r * .87], { r: [.45, 0, 0] }); for (const s of [-1, 1]) g.ball(r * .15, DARK, [at[0] + s * r * .45, at[1] - r * .4, at[2] + r * .8], { n: 7 }); g.ring(r * .3, r * .09, GOLD, [at[0], at[1] + r * 1.15, at[2]], { n: 12 }); }
const spiral = (x, y, z, R, turns, way, start) => Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = start + way * t * turns * PI * 2, r = R * (1 - t * .86); return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; });

/* ---------- the sleigh ---------- */
const edge = (k = 1, c = [-.36, .98]) => { const l = new THREE.CatmullRomCurve3(SIDE.map(([x, y]) => new THREE.Vector3(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, 0)), true); return l.getSpacedPoints(64).slice(0, 64).map(p => [p.x, p.y]); };
function sleigh(k, glow) {
  const g = k.gloss, m = k.matte, paint = (c, v) => c.multiplyScalar(.6 + .5 * smooth(.2, 1.7, v.y)); k.coat.add(cut(SIDE, { depth: 1.36, bevel: .05 }), LACQUER, [0, 0, -.68], { tint: paint });
  const line = edge(1.02), inner = edge(.84, [-.4, .84]);
  for (const s of [-1, 1]) {
    g.cord(line.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y, s * .73]), .052, GOLD, { closed: true, n: 8, seg: 120 });
    // runners that end in a curl, on turned legs
    g.cord([[-2.18, .3, s * .62], [-2.3, .12, s * .62], [-2.12, -.04, s * .62], [-1.5, -.1, s * .62], [-.3, -.12, s * .62], [.8, -.1, s * .62], [1.36, .02, s * .62], [1.7, .32, s * .62], [1.72, .66, s * .62], [1.5, .82, s * .62], [1.32, .7, s * .62], [1.36, .54, s * .62], [1.46, .56, s * .62]], .062, GOLD, { n: 9, seg: 90 });
    g.cord([[-1.9, -.13, s * .62], [-.3, -.18, s * .62], [1, -.155, s * .62]], .03, 0xdfe8f5, { n: 6, seg: 14 });
    for (const x of [-1.2, -.3, .6]) { g.cord([[x - .16, -.1, s * .62], [x - .06, .1, s * .62], [x + .08, .2, s * .64], [x + .02, .42, s * .66]], .042, GOLD, { n: 8, seg: 16 }); g.cord([[x + .18, -.1, s * .62], [x + .1, .08, s * .62], [x + .02, .16, s * .63]], .03, GOLD, { n: 7, seg: 10 }); g.ball(.065, GOLD, [x + .02, .17, s * .64], { n: 12 }); g.ball(.06, dim(GOLD, 1.1), [x, -.08, s * .62], { n: 10 }); }
  }
  // the side that can be seen: painted gold leaves, pearls and a snow star
  const z = .742; g.cord(inner.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y, z]), .013, GOLD, { closed: true, n: 5, seg: 110 }); inner.forEach(([x, y], i) => { if (i % 2) g.ball(.022, 0xfff0c8, [x, y, z + .006], { n: 8 }); });
  for (const [x, y, R, turns, way, a] of [[-1.38, 1.22, .24, 1.5, -1, -1.2], [-1.12, .66, .17, 1.4, 1, 2.6], [.72, 1.14, .24, 1.5, 1, 4.2], [.5, .7, .15, 1.4, -1, .5]]) { g.cord(spiral(x, y, z, R, turns, way, a), t => .026 * (1 - t * .45), GOLD, { n: 6, seg: 44 }); g.ball(.036, dim(GOLD, 1.15), [x, y, z + .01], { n: 10 }); for (let i = 0; i < 4; i++) { const b = a + way * (.5 + i * .75), r = R * (1.02 - i * .1); m.ball(.055, 0x2f9a58, [x + Math.cos(b) * (r + .045), y + Math.sin(b) * (r + .045), z], { n: 8, s: [1.25, .5, .3], r: [0, 0, b + way * .9] }); } }
  const c = [-.3, .67]; g.ring(.225, .018, GOLD, [...c, z], { n: 36 }); g.ball(.215, DEEP, [...c, z - .012], { n: 26, s: [1, 1, .12] }); for (let i = 0; i < 6; i++) { const a = i * PI / 3 + PI / 6, u = [Math.cos(a), Math.sin(a)]; g.bar(.013, WHITE, [...c, z + .022], [c[0] + u[0] * .175, c[1] + u[1] * .175, z + .022], { n: 6 }); for (const r of [.085, .13]) for (const s of [-1, 1]) g.bar(.01, WHITE, [c[0] + u[0] * r, c[1] + u[1] * r, z + .022], [c[0] + u[0] * (r + .035) - s * u[1] * .035, c[1] + u[1] * (r + .035) + s * u[0] * .035, z + .022], { n: 5 }); g.ball(.017, WHITE, [c[0] + u[0] * .18, c[1] + u[1] * .18, z + .022], { n: 7 }); }
  // a garland of fir with berries and lights along the upper edge
  const top = [[-1.72, 1.98], [-1.42, 1.72], [-1.2, 1.32], [-.95, 1.08], [-.55, .99], [-.15, 1.0], [.2, 1.08], [.48, 1.27], [.66, 1.56], [.86, 1.74]], rope = new THREE.CatmullRomCurve3(top.map(([x, y], i) => new THREE.Vector3(x, y - (i % 2) * .05, .77))); m.cord(top.map(([x, y], i) => [x, y - (i % 2) * .05, .76]), .035, 0x174a2a, { n: 6, seg: 40 }); const lit = [0xffd27a, 0xff6a4a, 0x7fe08a, 0x6fc0ff];
  for (let i = 0, n = many(64); i < n; i++) { const p = rope.getPoint((i + .5) / n), a = i * 2.4; m.add(sprig(), pick([0x1f7a42, 0x2b8f50, 0x17663a]), [p.x, p.y, p.z], { r: [.9 + Math.sin(a) * .5, 0, a], s: .62 }); } for (let i = 0; i < 9; i++) { const p = rope.getPoint((i + .5) / 9); if (i % 2) k.put(make.holly, p.x, p.y, p.z + .09, { s: .62, rz: i }); else { g.ball(.045, dim(lit[i / 2 % 4], 2.2), [p.x, p.y - .03, p.z + .1], { n: 10 }); glow(lit[i / 2 % 4], .42, [p.x, p.y - .03, p.z + .16]); } }
  k.put(make.bow, .92, 1.7, .84, { s: .5, rz: .1 }, 0xe8342a); bell(k, .075, [.92, 1.52, .87]);
  // a lantern on a hook behind
  g.cord([[-1.82, 1.9, .3], [-2.02, 2.2, .3], [-2.24, 2.3, .3], [-2.36, 2.18, .3]], .03, GOLD, { n: 7, seg: 18 }); k.put(make.lantern, -2.36, 1.68, .3, { s: .82 }); g.ball(.055, [3, 2, .8], [-2.36, 1.82, .3], { n: 8, s: [.8, 1.5, .8] }); glow(0xffb45a, 1.5, [-2.36, 1.82, .42]);
}

/* ---------- the sack and what looks out of it ---------- */
function teddy(k) {
  const m = k.matte, B = 0xb9783e, tone = (p, v) => dim(p[2] > .2 && p[1] < .52 && Math.abs(p[0]) < .11 ? 0xe9c998 : B, v), ball = (r, at, n, s = [1, 1, 1]) => { m.ball(r, dim(B, .8), at, { n: 14, s }); for (let i = 0, c = many(n); i < c; i++) { const y = 1 - (i + .5) / c * 2, a = i * 2.399963, q = Math.sqrt(1 - y * y), d = [Math.cos(a) * q, y, Math.sin(a) * q], p = at.map((v, j) => v + d[j] * r * s[j] * .94); hair(m, tone(p, rnd(.85, 1.12)), p, d.map(v => v + rnd(-.6, .6)), d, r * .24, r * .11); } };
  ball(.24, [0, .1, 0], 130); ball(.23, [0, .5, 0], 200, [1.06, .95, .95]); for (const s of [-1, 1]) { ball(.085, [s * .19, .69, 0], 46, [1, 1, .6]); m.ball(.05, 0xe9c998, [s * .19, .69, .045], { n: 10, s: [1, 1, .4] }); ball(.09, [s * .27, .24, .1], 46, [1, 1.5, 1]); k.gloss.ball(.03, DARK, [s * .085, .55, .205], { n: 10 }); k.gloss.ball(.009, dim(WHITE, 2), [s * .085 - .008, .562, .234], { n: 6 }); }
  m.ball(.1, 0xe9c998, [0, .45, .18], { n: 14, s: [1.1, .82, .7] }); k.gloss.ball(.036, DARK, [0, .49, .255], { n: 10, s: [1.25, .8, .7] }); m.cord([[-.045, .425, .245], [0, .405, .256], [.045, .425, .245]], .008, DARK, { n: 5, seg: 8 }); k.put(make.bow, 0, .3, .21, { s: .4 }, 0x2f86e0);
}
function sack(k) {
  const fold = (a, t) => 1 + .045 * Math.sin(a * 7 + 1) * smooth(.2, .7, t) * 1.7 + .09 * Math.sin(a * 11) * smooth(.62, .78, t) + .025 * Math.sin(a * 3 + t * 9), s = loft([[-1.24, .95, 0, .5, .52], [-1.26, 1.25, 0, .66, .62], [-1.28, 1.65, 0, .7, .66], [-1.28, 1.98, 0, .58, .57], [-1.26, 2.17, 0, .44, .46], [-1.26, 2.3, 0, .5, .52], [-1.26, 2.4, 0, .58, .59], [-1.26, 2.42, 0, .53, .54], [-1.26, 2.3, 0, .42, .43]], { n: 56, seg: 52, bump: fold });
  k.matte.add(s.geo, 0xb98a52, [0, 0, 0], { uv: [7, 7], tint: (c, v) => c.multiplyScalar(.72 + .34 * smooth(1.1, 2.3, v.y)) }); k.matte.ball(.44, 0x3a2414, [-1.26, 2.24, 0], { n: 16, s: [1, .25, 1] });
  for (const y of [2.13, 2.19]) k.gloss.cord(circle(26, a => [-1.26 + Math.cos(a) * .47, y + .012 * Math.sin(a * 13), Math.sin(a) * .49]), .03, 0xe2be74, { closed: true, n: 6, seg: 60 }); k.put(make.bow, -1.16, 2.16, .52, { s: .5 }, 0xe2be74);
  k.matte.add(cut([[-.14, -.15], [.15, -.13], [.13, .15], [-.15, .13]], { depth: .012, bevel: .008, smooth: false }), 0x2f7a5a, [-1.0, 1.6, .605], { r: [-.06, .42, .15] }); for (let i = 0; i < 12; i++) { const a = i % 3 * .1 - .1, q = i / 3 | 0, [x, y] = [[a, .15], [a, -.15], [.15, a], [-.15, a]][q]; k.matte.box(q < 2 ? .012 : .06, q < 2 ? .06 : .012, .02, CREAM, [-1.0 + x * .91 + .01, 1.6 + y, .628 - x * .41], { r: [-.06, .42, .15] }); }
  const put = (f, x, y, z, o, ...a) => k.put(f, x, y, z, o, ...a);
  put(make.gift, -1.58, 2.22, .02, { s: .5, ry: .3, rz: .26 }, 0x2f86e0, WHITE, { kind: 2 }); put(make.gift, -1.12, 2.28, -.24, { s: .52, ry: -.4, rz: -.12 }, 0xd8291e, GOLD, { kind: 1 }); put(make.gift, -1.6, 2.56, -.16, { s: .32, ry: .8, rz: .34 }, 0xffbf26, 0xd8291e, { kind: 1 });
  k.put(teddy, -1.26, 2.3, .26, { s: .8, ry: .22 }); k.put(make.cane, -.92, 2.2, .2, { s: .5, rz: -.24 }, 1); k.put(make.lolly, -1.72, 2.2, .3, { s: .62, rz: .38 }, 0xf06aa8); k.put(make.bauble, -.98, 2.38, .36, { s: .42 }, 0x22a565, GOLD, 2);
}

/* ---------- Santa ---------- */
const TURN = .62, FRONT = .2;      // he looks out of the picture a little, so that his face can be seen
function santa(k) {
  const m = k.matte, g = k.gloss, crease = (a, t) => 1 + .018 * Math.sin(a * 6 + t * 9) + .03 * Math.sin(t * 40 + Math.sin(a * 2 + 1) * 2.4) * smooth(.42, .8, t) + .012 * Math.sin(a * 13 + t * 5), body = loft([[-.02, .8, 0, .5, .5], [0, 1.05, 0, .64, .6], [.05, 1.38, 0, .7, .67], [.05, 1.7, 0, .62, .62], [0, 1.96, 0, .48, .54], [-.02, 2.14, 0, .33, .42], [0, 2.26, 0, .18, .2]], { n: 40, seg: 44, bump: crease });
  m.add(body.geo, RED, [0, 0, 0], { uv: [5, 5], tint: (c, v) => c.multiplyScalar(.74 + .32 * smooth(1, 2.1, v.y)) }); const out = (y, d, r) => { let a = 0, b = 1; for (let i = 0; i < 16; i++) { const t = (a + b) / 2; if (body.at(PI / 2 + FRONT + d, t).p[1] < y) a = t; else b = t; } const { p, n } = body.at(PI / 2 + FRONT + d, a); return p.map((v, j) => v + n[j] * r); };
  // the belt with its buckle, the white edge of the coat, buttons, the collar
  const strap = kept('belt', () => surf(44, 6, (u, v, i) => { const a = i % 44 / 44 * PI * 2, b = (v - .5) * 2, r = .705 + .022 * (1 - b * b); return [.05 + Math.cos(a) * r, 1.4 + b * .085, Math.sin(a) * r * .965]; })); m.add(strap, 0x2a1f1b, [0, 0, 0]); for (const y of [1.335, 1.465]) g.cord(circle(30, a => [.05 + Math.cos(a) * .713, y, Math.sin(a) * .688]), .009, 0x5a4436, { closed: true, n: 5, seg: 60 });
  const b = [.05 + Math.sin(FRONT) * .72, 1.4, Math.cos(FRONT) * .715]; k.put(q => { for (const [x, y, w, h] of [[0, .1, .28, .035], [0, -.1, .28, .035], [-.125, 0, .035, .2], [.125, 0, .035, .2]]) q.gloss.box(w, h, .05, GOLD, [x, y, 0]); for (const x of [-1, 1]) for (const y of [-1, 1]) q.gloss.ball(.03, GOLD, [x * .125, y * .1, .01], { n: 9 }); q.gloss.box(.14, .022, .035, dim(GOLD, 1.15), [-.05, 0, .022]); for (const x of [.24, .33]) q.gloss.ball(.014, GOLD, [x, 0, -.055], { n: 7 }); }, ...b, { ry: FRONT });
  trim(k, [2.1, 1.96, 1.8, 1.64, 1.51].map(y => out(y, 0, .02)), .085, 260, { closed: false }); trim(k, [1.28, 1.14, 1.0].map(y => out(y, 0, .02)), .085, 130, { closed: false }); for (const y of [1.98, 1.76, 1.57]) { const p = out(y, .24, .025); g.ball(.042, GOLD, p, { n: 12, s: [1, 1, .7] }); g.ring(.04, .008, dim(GOLD, .8), p, { r: [0, FRONT + .2, 0], n: 14 }); }
  trim(k, circle(12, a => [Math.cos(a) * .37 - .01, 2.13 + .03 * Math.sin(a), Math.sin(a) * .41]), .1, 260);
  // the arm that holds the reins
  const arm = loft([[.12, 1.98, .3, .06], [.2, 1.94, .36, .18], [.42, 1.8, .42, .19], [.62, 1.68, .36, .175], [.82, 1.72, .22, .15], [.88, 1.74, .16, .14]], { n: 24, seg: 32, bump: (a, t) => 1 + .05 * Math.sin(t * 40 + Math.sin(a) * 1.5) * smooth(.2, .5, t) }); m.add(arm.geo, RED, [0, 0, 0], { uv: [3, 5], tint: (c, v) => c.multiplyScalar(.82 + .18 * smooth(1.6, 1.9, v.y)) }); trim(k, circle(9, a => [.87 + Math.cos(a) * .05, 1.735 + Math.sin(a) * .15, .17 + Math.cos(a) * .135]), .07, 130); k.put(mitten, .95, 1.76, .09, { s: .9, ry: 1.1, rz: -1.35 });
  // a warm blanket with a pattern over his knees
  const plaid = (u, v) => { const a = (u * 9) % 1, b = (v * 7) % 1, x = a < .3, y = b < .3; return x && y ? 0xf3e2bd : x || y ? 0x1f6a44 : Math.abs(a - .65) < .06 || Math.abs(b - .65) < .06 ? GOLD : 0xb3261e; }; m.add(surf(44, 34, (u, v) => { const x = .3 + u * .78, q = v * 1.62, z = -.62 + Math.min(1.36, q), low = Math.max(0, q - 1.3), knee = .16 * Math.exp(-(((z - .3) / .2) ** 2)) + .16 * Math.exp(-(((z + .24) / .2) ** 2)); return [x + .02 * Math.sin(v * 20), 1.36 + knee * Math.sin(u * PI) - .1 * u + (x > .62 ? (x - .62) * .72 : 0) - low * 1.2 + .012 * Math.sin(u * 30), z + (low ? .05 + .02 * Math.sin(u * 22) : 0)]; }, { color: plaid, face: [0, 1, .4] }), WHITE, [0, 0, 0]);
}
/** A knitted mitten; it stands on its cuff. */
function mitten(k) { const m = k.matte, h = loft([[0, -.05, 0, .1], [0, .02, 0, .115, .1], [0, .12, 0, .14, .1], [0, .25, 0, .135, .09], [0, .34, 0, .09, .07], [0, .38, 0, .01]], { n: 20, seg: 26, bump: (a, t) => 1 + .02 * Math.cos(a * 16) }); m.add(h.geo, MITT, [0, 0, 0], { uv: [3, 3] }); const t = loft([[-.06, .08, .02, .03], [-.13, .13, .03, .056], [-.17, .22, .03, .05], [-.17, .27, .03, .008]], { n: 14, seg: 14 }); m.add(t.geo, MITT, [0, 0, 0], { uv: [2, 2] }); for (const y of [.1, .13]) m.cord(circle(14, a => [Math.cos(a) * .145, y + .012 * Math.sin(a * 7), Math.sin(a) * .106]), .009, WOOL, { closed: true, n: 5, seg: 42 }); for (let i = 0; i < 3; i++) m.box(.012, .1, .012, WOOL, [0, .22, .094], { r: [0, 0, i * PI / 3] }); }
/** The arm that waves; the shoulder is at 0, 0, 0. */
function waving(k) { const a = loft([[.1, -.06, -.1, .1], [0, 0, 0, .19], [-.16, .1, .12, .19], [-.32, .28, .2, .175], [-.42, .47, .23, .15], [-.44, .53, .235, .14]], { n: 24, seg: 32, bump: (a, t) => 1 + .05 * Math.sin(t * 38 + Math.sin(a) * 1.5) * smooth(.2, .5, t) }); k.matte.add(a.geo, RED, [0, 0, 0], { uv: [3, 5] }); trim(k, circle(9, a => [-.445 + Math.cos(a) * .15, .54 + Math.cos(a) * .06, .235 + Math.sin(a) * .15]), .07, 140); k.put(mitten, -.47, .62, .24, { s: 1.12, rz: .18, ry: .25 }); }

/** His head, looking to the front; its middle is at 0, 0, 0. wind: the direction in which the cap falls. */
function face(k) {
  const m = k.matte, g = k.gloss; m.ball(.39, SKIN, [0, 0, 0], { n: 34, s: [1, 1.02, .96], tint: (c, v) => { const q = Math.max(0, 1 - Math.hypot(Math.abs(v.x) - .52, v.y + .06, v.z - .82) / .42); c.lerp(new THREE.Color(ROSY), q * .75); } });
  g.ball(.088, 0xf2957a, [0, -.015, .41], { n: 20, s: [1.08, .95, .95] }); for (const s of [-1, 1]) {
    m.ball(.045, 0xf0a080, [s * .066, -.035, .395], { n: 12 }); m.ball(.075, SKIN, [s * .385, -.01, .02], { n: 14, s: [.5, 1.1, .8] }); m.ball(.04, ROSY, [s * .41, -.01, .035], { n: 10, s: [.4, 1.1, .8] });
    // the eyes: white, blue, black, two lights, a lid with lashes and small laughing lines
    g.ball(.07, WHITE, [s * .145, .085, .322], { n: 18, s: [.95, 1.05, .62] }); g.ball(.043, 0x3a86d0, [s * .135, .085, .351], { n: 16, s: [1, 1.05, .5] }); g.ball(.025, 0x0c0a10, [s * .133, .085, .368], { n: 12, s: [1, 1.05, .4] }); m.ball(.0115, [3, 3, 3], [s * .133 - .014, .103, .377], { n: 7 }); m.ball(.006, [2, 2, 2], [s * .133 + .012, .07, .378], { n: 6 });
    m.cord([[s * .075, .085, .372], [s * .1, .128, .378], [s * .15, .148, .364], [s * .205, .115, .325]], .017, dim(SKIN, .86), { n: 7, seg: 14 }); m.cord([[s * .08, .075, .372], [s * .145, .022, .366], [s * .2, .06, .33]], .012, dim(SKIN, .84), { n: 6, seg: 12 }); for (let i = 0; i < 3; i++) m.cord([[s * .225, .075 - i * .03, .312 - i * .004], [s * .27, .09 - i * .045, .27]], .005, 0xd98f6c, { n: 4, seg: 4 });
    for (let i = 0; i < 15; i++) { const t = i / 14; curl(m, [[s * (.06 + t * .17), .185 + .04 * Math.sin(t * PI), .36 - t * .07], [s * (.1 + t * .18), .215 + .045 * Math.sin(t * PI), .375 - t * .08], [s * (.14 + t * .18), .2 + .03 * Math.sin(t * PI), .36 - t * .09]], .02, dim(WOOL, .9 + (i % 3) * .07), 5); }
    g.ring(.1, .0095, GOLD, [s * .125, .05, .405], { r: [0, s * .22, 0], n: 32 }); g.cord([[s * .22, .06, .38], [s * .33, .07, .24], [s * .4, .06, .04]], .009, GOLD, { n: 6, seg: 12 });
  }
  g.cord([[-.03, .058, .425], [0, .078, .44], [.03, .058, .425]], .0095, GOLD, { n: 6, seg: 8 }); m.ball(.075, 0x5a1712, [0, -.155, .345], { n: 14, s: [1.15, .65, .5] }); m.ball(.05, 0xd9604f, [0, -.185, .365], { n: 12, s: [1.2, .5, .7] });
  // the beard: curl beside curl, in rows from the cheeks to the chest
  m.ball(.33, dim(WOOL, .8), [0, -.25, .1], { n: 20, s: [1.08, .9, .85] }); m.ball(.24, dim(WOOL, .8), [0, -.48, .2], { n: 16, s: [1, 1, .7] });
  for (let j = 0; j < 6; j++) { const n = many(26 - j * 2); for (let i = 0; i < n; i++) { const a = ((i + (j % 2) / 2) / (n - 1) - .5) * (3.5 - j * .28), w = 1 - Math.abs(a) / 2.3, y = -.05 - j * .085 - .1 * Math.cos(a) * (j ? 1 : 1.35), r = .355 - j * .012, x = Math.sin(a), z = Math.cos(a), l = (.16 + .16 * w) * rnd(.85, 1.15), s = i % 2 ? 1 : -1, o = .045 + .03 * w; curl(m, [[x * r, y, z * r * .95 + .02], [x * (r + o), y - l * .35, z * (r + o) + .04], [x * (r + o * .8) + s * .035, y - l * .72, z * (r + o * .8) + .05], [x * (r + o * .3) - s * .015, y - l, z * (r + o) + .05], [x * (r + o * .3) - s * .035, y - l * .86, z * (r + o * 1.7) + .05]], .043, dim(WOOL, rnd(.84, 1.06)), 6); } }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8; curl(m, [[s * .015, -.085 - t * .035, .425 - t * .02], [s * (.1 + t * .02), -.075 - t * .07, .455 - t * .02], [s * (.2 + t * .02), -.11 - t * .07, .42 - t * .03], [s * (.3 - t * .05), -.1 - t * .08, .34], [s * (.335 - t * .05), -.05 - t * .08, .32]], .04, dim(WOOL, .92 + (i % 3) * .06), 6); }
  for (const s of [-1, 1]) for (let i = 0; i < many(16); i++) { const a = s * (1.45 + (i % 8) * .22), y = .16 - (i >> 3) * .17; curl(m, [[Math.sin(a) * .38, y, Math.cos(a) * .37], [Math.sin(a) * .44, y - .1, Math.cos(a) * .42], [Math.sin(a) * .42, y - .22, Math.cos(a) * .4], [Math.sin(a) * .46, y - .27, Math.cos(a) * .45]], .05, dim(WOOL, rnd(.84, 1.02)), 6); }
}
function cap(k) {
  const m = k.matte, c = loft([[0, .2, 0, .385, .39], [-.02, .36, 0, .37, .37], [-.08, .54, 0, .3, .3], [-.2, .74, .01, .22, .215], [-.4, .9, .03, .16, .16], [-.62, .95, .06, .115, .115], [-.82, .9, .09, .08, .08], [-.94, .8, .1, .05, .05]], { n: 40, seg: 60, bump: (a, t) => 1 + .045 * Math.sin(t * 46 + Math.sin(a * 2 + 1) * 1.8) * smooth(.14, .4, t) + .025 * Math.sin(a * 6 + t * 10) }); m.add(c.geo, RED, [0, 0, 0], { uv: [5, 6], tint: (q, v) => q.multiplyScalar(.8 + .24 * smooth(.2, .8, v.y)) });
  trim(k, circle(16, a => [Math.cos(a) * .39, .235 + .05 * Math.cos(a) * -1 + .012 * Math.sin(a * 3), Math.sin(a) * .39]), .105, 420); pompom(k, .15, [-.99, .74, .1], 230); k.put(make.holly, .2, .32, .44, { s: .8, ry: .45, rz: .3 });
}

/* ---------- Rudolph ---------- */
const hide = (p, v = 1) => { const y = p[1]; return mix(dim(BACK, v), mix(dim(FUR, v * 1.08), dim(CREAM, v), smooth(1.12, .92, y)), smooth(1.86, 1.5, y)); };
function body(k) {
  const m = k.matte, b = loft([[1.98, 1.42, 0, .02], [2.06, 1.42, 0, .27, .24], [2.3, 1.4, 0, .47, .42], [2.68, 1.33, 0, .5, .44], [3.05, 1.3, 0, .49, .44], [3.4, 1.36, 0, .53, .45], [3.68, 1.52, 0, .47, .39], [3.86, 1.8, 0, .35, .31], [3.96, 2.1, 0, .29, .27], [4.04, 2.4, 0, .25, .25], [4.06, 2.5, 0, .02]], { n: 38, seg: 64 }); m.add(b.geo, WHITE, [0, 0, 0], { tint: (c, v) => { const q = hide([v.x, v.y, v.z], .84); c.setRGB(q[0], q[1], q[2]); } });
  const cover = (p, t, a) => t > .34 && t < .56 && Math.min(a, PI * 2 - a) < 1.8 + (a > 0 ? .02 : 0); furry(m, b, 4200, hide, { len: .092, thick: .04, from: .03, to: .97, skip: cover });
  // white wool on his chest, and his tail
  for (let i = 0, n = many(260); i < n; i++) { const a = PI + rnd(-1.05, 1.05), t = rnd(.55, .82), { p, n: q, w } = b.at(a, t); hair(m, dim(WOOL, rnd(.82, 1.04)), p, q.map((v, j) => v - w[j] * 1.3 + (j === 1 ? -.7 : rnd(-.3, .3))), q, rnd(.17, .28), .065); }
  const tail = loft([[2.1, 1.6, 0, .05], [1.96, 1.72, 0, .11], [1.84, 1.86, 0, .1], [1.78, 1.96, 0, .01]], { n: 12, seg: 14 }); m.add(tail.geo, WOOL, [0, 0, 0]); furry(m, tail, 170, (p, v) => dim(WOOL, v * .95), { len: .16, thick: .06, back: 1, flow: 1 });
  // a blanket with a golden edge and snow stars; its cloth follows his back
  const G = 30, H = 14, cloth = (u, v) => { const t = .325 + v * .2, a = (u - .5) * 3.7, { p, n } = b.at(a, t); return p.map((q, j) => q + n[j] * (.062 + .012 * Math.sin(u * 40 + v * 5))); }, inside = (u, v) => Math.min(u, 1 - u) < .07 || Math.min(v, 1 - v) < .1; m.add(surf(G * 2, H * 2, cloth, { color: (u, v) => inside(u, v) ? GOLD : Math.abs((u * 9 + v * 3) % 1 - .5) < .07 ? 0xe7473a : 0xb3221c, face: [0, 1, 1] }), WHITE, [0, 0, 0]);
  for (const e of [0, 1]) for (let i = 0; i <= many(18); i++) { const p = cloth(e, i / many(18)); m.cone(.024, .1, GOLD, [p[0], p[1] - .045, p[2]], { n: 5, r: [PI, 0, 0] }); } { const p = cloth(.8, .5), q = [Math.cos(.35), Math.sin(.35)]; for (let i = 0; i < 6; i++) { const a = i * PI / 3, d = [Math.cos(a) * .15, Math.sin(a) * .15]; k.gloss.bar(.014, WHITE, [p[0], p[1], p[2] + .03], [p[0] + d[0], p[1] + d[1], p[2] + .03 - d[1] * .25], { n: 6 }); k.gloss.ball(.022, GOLD, [p[0] + d[0], p[1] + d[1], p[2] + .03 - d[1] * .25], { n: 8 }); } }
  // the harness: a collar of red leather with bells, straps and reins
  const ring = (t, off, w, n = 26) => circle(n, a => { const { p, n: q } = b.at(a, t); return p.map((v, j) => v + q[j] * off); }); for (const [t, w] of [[.73, .062], [.545, .04]]) { k.gloss.cord(ring(t, .07), w, LEATHER, { closed: true, n: 8, seg: 60 }); ring(t, .07 + w * .8, 0, 22).forEach(p => k.gloss.ball(.018, GOLD, p, { n: 7 })); }
  for (let i = 0; i < 6; i++) { const { p, n: q } = b.at(PI + (i - 2.5) * -.42, .715); bell(k, .066, p.map((v, j) => v + q[j] * .16 - (j === 1 ? .04 : 0))); } k.put(make.bow, 3.98, 1.52, .3, { s: .55, ry: .8 }, 0x1f9a55);
  for (const s of [-1, 1]) { k.gloss.cord([[1.0, 1.77, .12 * s + .02], [1.9, 1.96, s * .42], [2.75, 1.78, s * .5], [3.5, 1.98, s * .42], [3.98, 2.3, s * .3]], .021, 0x6a2a18, { n: 6, seg: 30 }); k.gloss.cord([[1.62, .72, s * .62], [2.2, .98, s * .6], [2.98, 1.12, s * .53], [3.56, 1.34, s * .46]], .034, 0x7a3420, { n: 7, seg: 24 }); k.gloss.ring(.055, .014, GOLD, [2.98, 1.12, s * .55], { n: 16 }); }
}
/** His head, looking along x; the neck begins at 0, 0, 0. */
function head(k) {
  const m = k.matte, g = k.gloss, tone = (p, v = 1) => { const q = smooth(.42, .68, p[0]); return mix(mix(dim(BACK, v), dim(FUR, v * 1.1), smooth(.5, .28, p[1])), dim(CREAM, v), Math.max(q, smooth(.02, -.16, p[1]) * .9)); }, h = loft([[-.32, .16, 0, .02], [-.26, .16, 0, .24, .22], [-.02, .17, 0, .39, .36], [.24, .14, 0, .395, .37], [.46, .03, 0, .29, .28], [.68, -.03, 0, .235, .24], [.86, -.045, 0, .195, .21], [.96, -.05, 0, .1, .12], [.985, -.05, 0, .01]], { n: 36, seg: 50 });
  m.add(h.geo, WHITE, [0, 0, 0], { tint: (c, v) => { const q = tone([v.x, v.y, v.z], .86 + .14 * smooth(.6, .85, v.x)); c.setRGB(q[0], q[1], q[2]); } }); const clear = p => p[0] > .8 + rnd(.14) || (Math.abs(p[2]) > .1 && Math.hypot(p[0] - .4, p[1] - .22) < .13); furry(m, h, 1500, tone, { len: p => .08 * (1 - .62 * smooth(.4, .8, p[0])), thick: .034, from: .04, to: .95, skip: clear });
  // a crown of longer hair between the antlers
  for (let i = 0, n = many(90); i < n; i++) { const a = rnd(-.55, .55), { p, n: q } = h.at(a, rnd(.2, .5)); hair(m, dim(BACK, rnd(.85, 1.3)), p, [q[0] + rnd(.1, .9), q[1] + .5, q[2] + rnd(-.4, .4)], q, rnd(.14, .24), .05); }
  // the red nose, the mouth
  g.ball(.165, [.95, .008, .006], [.95, .075, 0], { n: 28, s: [.95, .92, 1.05] }); m.ball(.03, [3, 1.6, 1.4], [.99, .165, .085], { n: 9, s: [1, .7, 1] }); m.cord([[.8, -.12, .19], [.88, -.165, .14], [.94, -.175, 0], [.88, -.165, -.14], [.8, -.12, -.19]], .012, 0x5a2c1c, { n: 6, seg: 24 }); for (const s of [-1, 1]) m.cord([[.8, -.12, s * .19], [.74, -.075, s * .222], [.71, -.03, s * .235]], .011, 0x5a2c1c, { n: 5, seg: 8 });
  for (const s of [-1, 1]) {
    const e = [.395, .2, s * .3]; g.ball(.115, WHITE, e, { n: 24, s: [.8, 1.1, .62], r: [0, -s * .5, 0] }); g.ball(.083, 0x5a2f14, [e[0] + .03, e[1] - .005, e[2] + s * .034], { n: 20, s: [.75, 1.08, .55], r: [0, -s * .5, 0] }); g.ball(.055, 0x0c0808, [e[0] + .042, e[1] - .005, e[2] + s * .058], { n: 16, s: [.75, 1.08, .45], r: [0, -s * .5, 0] }); m.ball(.024, [3, 3, 3], [e[0] + .03, e[1] + .04, e[2] + s * .088], { n: 9 }); m.ball(.011, [2.2, 2.2, 2.2], [e[0] + .07, e[1] - .035, e[2] + s * .074], { n: 7 });
    m.cord([[e[0] - .115, e[1] - .02, e[2] + s * .0], [e[0] - .075, e[1] + .1, e[2] + s * .03], [e[0] + .02, e[1] + .142, e[2] + s * .03], [e[0] + .085, e[1] + .115, e[2] + s * .01]], .02, dim(BACK, .9), { n: 8, seg: 18 }); for (let i = 0; i < 4; i++) curl(g, [[e[0] - .07 + i * .035, e[1] + .115 + (i > 0 && i < 3 ? .012 : 0), e[2] + s * .045], [e[0] - .1 + i * .035, e[1] + .165, e[2] + s * .09], [e[0] - .125 + i * .03, e[1] + .195, e[2] + s * .1]], .012, DARK, 5);
    // ears, pink inside
    const ear = loft([[-.06, .3, s * .27, .05, .05], [-.12, .37, s * .4, .1, .045], [-.19, .42, s * .56, .115, .04], [-.26, .42, s * .7, .07, .03], [-.3, .4, s * .78, .01, .01]], { n: 18, seg: 22, side: [0, 1, 0] }), pale = loft([[-.08, .345, s * .32, .02, .01], [-.09, .4, s * .43, .055, .03], [-.14, .44, s * .56, .066, .028], [-.22, .435, s * .67, .03, .015]], { n: 12, seg: 14, side: [0, 1, 0] }); m.add(ear.geo, dim(FUR, .95), [0, 0, 0]); m.add(pale.geo, 0xf0b09a, [.035, .012, s * .012]); furry(m, ear, 130, (p, v) => dim(FUR, v), { len: .1, thick: .036, back: 1, flow: 2.2, from: .1 });
    // antlers with rings, and small lights wound around them
    const horn = (p, r) => m.cord(p, t => r * (1 - t * .62) * (1 + .05 * Math.sin(t * 60)), HORN, { n: 9, seg: 26, tint: (c, v) => c.multiplyScalar(.78 + .4 * smooth(.4, 1.5, v.y)) }), main = [[-.08, .46, s * .15], [-.2, .74, s * .25], [-.3, 1.0, s * .4], [-.22, 1.28, s * .5], [-.06, 1.5, s * .52]]; horn(main, .066); horn([[-.2, .72, s * .25], [-.02, .86, s * .32], [.1, 1.02, s * .33]], .045); horn([[-.3, 1.0, s * .4], [-.5, 1.14, s * .46], [-.6, 1.34, s * .47]], .046); horn([[-.25, 1.22, s * .48], [-.04, 1.24, s * .56], [.12, 1.36, s * .58]], .038); m.ring(.075, .03, dim(HORN, .8), [-.085, .47, s * .152], { r: [PI / 2 - s * .3, .3, 0], n: 16 });
    const way = new THREE.CatmullRomCurve3(main.map(p => new THREE.Vector3(...p))), wire = Array.from({ length: 34 }, (_, i) => { const p = way.getPoint(i / 33), a = i * .75; return [p.x + Math.cos(a) * .078, p.y, p.z + Math.sin(a) * .078]; }); m.cord(wire, .008, 0x1c5a34, { n: 4, seg: 70 }); for (let i = 2; i < 34; i += 5) g.ball(.03, dim([0xffd27a, 0xff5a4a, 0x6fe08a, 0x6fc0ff][(i / 5 | 0) % 4], 2), wire[i], { n: 9 });
  }
  // the bridle
  g.cord(circle(20, a => { const { p, n } = h.at(a, .62); return p.map((v, j) => v + n[j] * .03); }), .022, LEATHER, { closed: true, n: 6, seg: 44 }); for (const s of [-1, 1]) { g.cord([[.58, .06, s * .3], [.3, .0, s * .42], [.05, .02, s * .42], [-.16, .1, s * .32]], .02, LEATHER, { n: 6, seg: 18 }); g.ring(.05, .014, GOLD, [.58, .02, s * .31], { n: 16 }); g.ball(.028, GOLD, [.3, .0, s * .44], { n: 10 }); }
}
/** The upper and the lower part of a leg; front: the legs in front are straighter. */
const thigh = (k, front) => { const l = loft(front ? [[0, .2, 0, .02], [0, .14, 0, .2, .13], [0, -.05, 0, .19, .13], [.02, -.3, 0, .12, .1], [.03, -.52, 0, .09, .085], [.03, -.58, 0, .01]] : [[0, .24, 0, .02], [0, .16, 0, .27, .15], [.02, -.06, 0, .25, .15], [.07, -.28, 0, .15, .11], [.05, -.5, 0, .09, .085], [.04, -.56, 0, .01]], { n: 20, seg: 22 }); k.matte.add(l.geo, dim(FUR, .84), [0, 0, 0]); furry(k.matte, l, 260, (p, v) => dim(FUR, v * (.86 + .24 * smooth(-.6, .1, p[1]))), { len: .082, thick: .036, back: 1, from: .06 }); };
const shin = (k) => { const m = k.matte, l = loft([[0, .06, 0, .02], [0, .02, 0, .085, .08], [0, -.16, 0, .066, .062], [-.005, -.34, 0, .06, .058], [.01, -.44, 0, .08, .075], [.03, -.5, 0, .075, .075], [.03, -.52, 0, .01]], { n: 16, seg: 22 }); m.add(l.geo, dim(BACK, .95), [0, 0, 0]); furry(m, l, 130, (p, v) => mix(dim(BACK, v), dim(CREAM, v), smooth(-.3, -.46, p[1])), { len: .065, thick: .03, back: 1, from: .06, to: .9 }); for (const s of [-1, 1]) k.gloss.add(loft([[.0, -.47, s * .042, .05, .035], [.04, -.56, s * .046, .085, .044], [.07, -.62, s * .048, .1, .046], [.07, -.635, s * .048, .01, .01]], { n: 12, seg: 10 }).geo, 0x2a1d18, [0, 0, 0]); };

function halo(color, size, at, map) {
  if (!map) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); map = new THREE.CanvasTexture(c); }
  if (!size) return map; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); s.position.set(...at); return s;
}

/** place(x, y): the point of the scene behind this place of the screen (0 to 1). */
export function* team(place) {      // a pause after every part, so that the page stays alive
  const root = new THREE.Group(), all = new THREE.Group(), deer = new THREE.Group(), weave = grains(), soft = lamplit(0, { side: THREE.DoubleSide, normalMap: weave, normalScale: new THREE.Vector2(.55, .55), fog: false }), shiny = lamplit(1, { fog: false }), coat = lamplit(.3, { fog: false }), map = halo(), glows = []; yield;
  /** f builds one part, which then hangs in a group of its own. */
  const part = (to, at, f, ...a) => { const g = new THREE.Group(), glow = (color, size, p) => { const s = halo(color, size, p, map); g.add(s); glows.push([s, size, glows.length]); }, k = new Kit({ matte: new Pile(), gloss: new Pile(), coat: new Pile(), glass: new Pile() }, { put() { } }); k.high = true; k.soft = k.wood = k.snow = k.matte; k.place(0, 0, 0); f(k, ...a, glow); for (const [p, m] of [[k.matte, soft], [k.gloss, shiny], [k.coat, coat]]) if (p.v) g.add(p.mesh(m)); g.position.set(...at); to.add(g); return g; };
  all.position.set(-MID, -1.5, 0); root.add(all); root.visible = false; const seat = part(all, [0, 0, 0], (k, glow) => { sleigh(k, glow); }); yield; part(seat, [0, 0, 0], sack); yield; part(seat, [0, 0, 0], santa); all.add(deer); yield;
  const top = part(seat, [.02, 2.47, 0], cap), look = part(top, [.02, -.02, .03], face); look.rotation.y = TURN; yield; const arm = part(seat, [-.3, 1.9, .4], waving);
  part(deer, [0, 0, 0], body); yield; const mask = part(deer, [4.04, 2.32, 0], head), nose = halo(0xff3a22, 1.5, [1.0, .08, .12], map); mask.rotation.y = -.42; mask.add(nose); nose.material.depthTest = false; nose.material.opacity = .72;
  yield; const legs = [[3.5, .24, 0, 1], [3.46, -.24, .5, 1], [2.36, .25, 2.5, 0], [2.32, -.25, 3, 0]].map(([x, z, phase, front]) => { const g = part(deer, [x, 1.12, z], thigh, front), low = part(g, [.035, -.5, 0], shin); return [g, low, phase, front]; });

  // the banner that the sleigh pulls: a golden pole on two cords
  yield; const flag = banner(null, clock), HANG = [-3.35, 1.05, 0]; part(all, HANG, k => { k.gloss.cord([[0, -.72, 0], [0, .72, 0]], .045, GOLD, { n: 8, seg: 6 }); for (const s of [-1, 1]) { k.gloss.ball(.085, GOLD, [0, s * .74, 0], { n: 12 }); k.gloss.cord([[0, s * .6, 0], [.75, s * .3 - .08, 0], [1.45, .06, 0]], .022, 0xe2be74, { n: 5, seg: 14 }); } }); flag.root.position.set(...HANG); all.add(flag.root);

  // gold dust behind the sleigh
  const N = 110, dust = Array.from({ length: N }, () => ({ age: 9, v: [0, 0, 0] })), geo = new THREE.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const mat = new THREE.PointsMaterial({ map, size: .5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), trail = new THREE.Points(geo, mat); trail.frustumCulled = false; trail.visible = false; const group = new THREE.Group(); group.add(root, trail);

  let t = 0, dir = 1, scale = 1, long = .4, low = .3, next = 0, left = 0; const a = new THREE.Vector3(), b = new THREE.Vector3();
  const path = (u, out) => { const x = -long * .62 + u * (1 + long * (1.24 + BANNER / SPAN + .1));      // on until the end of the banner has gone
     return place(dir > 0 ? x : 1 - x, low - .135 * Math.sin(u * PI) + .008 * Math.sin(u * 26), out); };
  return {
    group, get flying() { return root.visible; },
    /** w, h: the screen; units: how wide the screen is at the place where they fly. */
    size(w, h, units) { const px = Math.min(w * .56, h * .42); long = px / w; low = w < h ? .335 : .3; scale = long * units / SPAN; mat.size = scale * .62; },
    update(dt) {
      t += dt; const n = Math.floor((t - FIRST) / EVERY), u = (t - FIRST - n * EVERY) / LONG, on = n >= 0 && u < 1; dir = n % 2 ? -1 : 1; flag.turn(dir < 0);
      if (on) {
        path(u, a); path(Math.min(1, u + .01), b); root.position.copy(a); root.scale.set(dir * scale, scale, scale); root.rotation.z = Math.atan2(b.y - a.y, Math.abs(b.x - a.x) + 1e-6) * .8 * dir;
        for (const [g, low, f, front] of legs) { g.rotation.z = Math.sin(t * 9 + f) * .6 + (front ? .2 : .05); low.rotation.z = -.35 - .55 * (1 + Math.sin(t * 9 + f + 1.4)); }
        flag.update(t); deer.position.y = Math.sin(t * 9) * .07; mask.rotation.z = Math.sin(t * 9 + 1) * .05; seat.rotation.z = Math.sin(t * 4.5) * .018; arm.rotation.z = Math.sin(t * 6) * .3 - .06; top.rotation.z = Math.sin(t * 3) * .05; look.rotation.x = Math.sin(t * 3 + 1) * .04; nose.scale.setScalar(1.45 + .3 * Math.sin(t * 5)); for (const [s, size, i] of glows) s.scale.setScalar(size * (.86 + .14 * Math.sin(t * 4 + i * 1.7)));
        for (left += dt * 34; left > 1; left--) { const d = dust[next++ % N], back = 1.6 + Math.random() * 1.9; d.age = 0; d.life = 1.3 + Math.random() * 1.3; d.x = a.x - dir * scale * back; d.y = a.y + scale * (Math.random() * 1.3 - 1.4); d.z = a.z + scale * (Math.random() - .5); d.v = [(Math.random() - .5) * scale * .8, -scale * (.35 + Math.random() * .7)]; d.c = Math.random(); }
      }
      root.visible = on; let some = false;
      dust.forEach((d, i) => { d.age += dt; const k = 1 - d.age / (d.life ?? 1); if (k <= 0) { C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 0; return; } some = true; d.x += d.v[0] * dt; d.y += d.v[1] * dt; P[i * 3] = d.x; P[i * 3 + 1] = d.y; P[i * 3 + 2] = d.z; const q = k * (.65 + .35 * Math.sin(t * 14 + i)); C[i * 3] = q; C[i * 3 + 1] = q * (.42 + .3 * d.c); C[i * 3 + 2] = q * (.06 + .2 * d.c); });
      trail.visible = some; geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = some;
    },
  };
}
