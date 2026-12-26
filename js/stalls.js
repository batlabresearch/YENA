// The wooden stalls of the market: carved wood, thick snow, lamps, full shelves and somebody who sells.
import { THREE, kept, surf, tube, puff, snowSlab, drift, dim, detail, rnd, pick } from './build.js';
import { make, heart, sprig, SWEET } from './goods.js';

const PI = Math.PI, WHITE = 0xffffff, SNOW = 0xeef4ff, CREAM = 0xfff1d8, GOLD = 0xf0b13c, RED = 0xd8291e, SKIN = 0xf3c39c;
const W = 4.6, D = 2.8, EAVE = 2.95, RIDGE = 4.2, ZR = -.05, ZF = 2.02, ZB = -1.85, TOP = 1.17, FRONT = D / 2 - .12;

/* ---------- what the stalls sell ---------- */
/** sign: on the roof; hang: under the beam; table: on the counter, from left to right; shelf: on the wall behind. */
const GOODS = {
  candy: {
    hat: 0xe0342a, coat: 0x2f7f5a, sign: k => { k.put(make.cane, -.62, 0, 0, { s: .92 }, 1, RED, 0x22a565); k.put(make.cane, .62, 0, 0, { s: .92 }, -1, RED, 0x22a565); k.put(make.lolly, 0, 0, .1, { s: 1.45 }, 0xff5f9a, WHITE, .74); },
    hang: (k, i) => i % 2 ? k.put(make.cane, -.1, -.52, 0, { s: .32, rz: .1 }, 1, SWEET[i % 5]) : k.put(make.bauble, 0, -.36, 0, { s: .72 }, SWEET[i % 5], WHITE, 1 + i / 2 % 4),
    table: [k => k.put(make.crate, 0, 0, .1, {}, .86, .5, q => q.gloss.ball(.062, pick(SWEET), [0, .03, 0], { n: 9 }), 7, 4), k => k.put(make.jar, 0, 0, -.05, { s: 1.15 }, SWEET[0], WHITE, 0x22a565), k => { k.under(.8, .5); k.wood.box(.62, .12, .22, 0xb57a42, [0, .06, 0]); [[-.24, .52, SWEET[4], .03], [-.08, .72, SWEET[2], -.03], [.09, .56, SWEET[1], .04], [.25, .74, SWEET[3], 0]].forEach(([x, h, c, z]) => k.put(make.lolly, x, .1, z, { s: .42, rz: x * -.25 }, c, WHITE, h)); }, k => k.put(make.jar, 0, 0, .02, { s: 1.05 }, SWEET[1], SWEET[4], SWEET[3]), k => k.put(make.crate, 0, 0, .1, {}, .86, .5, (q, i, j) => make.wrap(q, SWEET[(i + j * 2) % 5]), 4, 4)],
    shelf: [k => make.jar(k, SWEET[2], WHITE, RED), k => make.jar(k, SWEET[4], WHITE, SWEET[3]), k => { k.put(make.mug, 0, 0, 0, { s: .62 }, WHITE, { d: RED, top: null }); for (const [x, a] of [[-.06, .25], [.02, 0], [.08, -.2]]) k.put(make.cane, x, .1, 0, { s: .3, rz: a }, 1); }, k => make.jar(k, SWEET[1], SWEET[0], 0x22a565), k => k.put(make.gift, 0, 0, 0, { s: .34 }, SWEET[4], WHITE, { kind: 2 }), k => make.jar(k, SWEET[3], WHITE, SWEET[4])],
  },
  cocoa: {
    hat: 0x1f8a83, coat: 0x9a3b2c, sign: k => k.put(make.mug, -.1, .02, 0, { s: 2.3 }, 0xd2281e, { big: true }),
    hang: (k, i) => i % 2 ? k.put(make.mug, -.04, -.34, 0, { s: .5, rz: -.12 }, SWEET[i % 5], { top: null }) : k.put(make.star, 0, -.36, 0, { s: .24 }, i % 4 ? 0xfff0d0 : GOLD),
    table: [k => { k.put(make.mug, -.22, 0, .1, { s: .72, ry: -.3 }, SWEET[0], { top: 'mallow' }); k.put(make.mug, .2, 0, -.12, { s: .72, ry: -.5 }, SWEET[1], { d: RED }); }, k => k.put(make.pot, 0, 0, -.1, { s: .78 }), k => { k.put(make.stand, 0, 0, 0, { s: .82 }); for (let i = 0; i < 5; i++) k.put(make.cookie, Math.cos(i * 1.26) * .19, .25, Math.sin(i * 1.26) * .19, { s: .13, rx: -PI / 2, rz: i }); k.put(make.cookie, 0, .32, .02, { s: .14, rx: -1.1 }); }, k => { k.put(make.mug, -.24, 0, .12, { s: .72, ry: -.3 }, SWEET[2]); k.put(make.mug, .2, 0, -.1, { s: .72, ry: -.2 }, SWEET[3], { top: 'mallow' }); }, k => { k.put(make.mug, 0, 0, .12, { s: .72, ry: -.3 }, SWEET[4]); k.put(make.board, .52, 0, .02, { s: 1.1, ry: -.2 }, 1); }],
    shelf: [k => make.jar(k, 0x6a3517, 0x8a4a22, RED), k => k.put(make.mug, 0, 0, 0, { s: .62, ry: -.4 }, SWEET[3], { top: null }), k => make.jar(k, WHITE, 0xffd3df, SWEET[4]), k => k.put(make.mug, 0, 0, 0, { s: .62, ry: -.4 }, SWEET[2], { top: null }), k => k.put(make.pot, 0, 0, 0, { s: .42 }), k => k.put(make.mug, 0, 0, 0, { s: .62, ry: -.4 }, SWEET[1], { d: RED, top: null })],
  },
  star: {
    hat: 0xe0a020, coat: 0x34589c, sign: k => { k.wood.rod(.05, .5, 0x6b3c20, [0, .1, 0]); k.put(make.star, 0, 1.12, 0, { s: 1.12 }, GOLD, true); },
    hang: (k, i) => i % 2 ? k.put(make.star, 0, -.36, 0, { s: .27 }, SWEET[(i * 2) % 5]) : k.put(make.bauble, 0, -.36, 0, { s: .74 }, SWEET[(i + 2) % 5], GOLD, 1 + (i / 2 + 1) % 4),
    table: [k => { k.put(make.gift, 0, 0, 0, { s: .42, ry: .2 }, SWEET[3], WHITE, { kind: 1 }); k.put(make.gift, .02, .42, 0, { s: .28, ry: -.3 }, SWEET[1], RED, { kind: 2, h: .6 }); }, k => k.put(make.globe, 0, 0, 0, { s: .9 }, RED), k => { k.put(make.nutcracker, -.16, 0, 0, { s: .62, ry: .1 }, RED); k.put(make.nutcracker, .16, 0, .04, { s: .58, ry: -.1 }, 0x2f62c0); }, k => k.put(make.crate, 0, 0, .1, {}, .8, .5, (q, i, j) => q.put(make.bauble, 0, .05, 0, { s: .24, rz: .5 }, SWEET[(i + j) % 5], GOLD, (i + j) % 5), 5, 3), k => { k.put(make.candle, -.14, 0, 0, {}, RED, .34); k.put(make.candle, .1, 0, .08, {}, CREAM, .22); k.put(make.globe, .44, 0, -.02, { s: .72 }, 0x1f7a48); }],
    shelf: [k => k.put(make.gift, 0, 0, 0, { s: .34, ry: .2 }, SWEET[0], GOLD, { kind: 2 }), k => k.put(make.nutcracker, 0, 0, 0, { s: .42 }, 0x1f7a48), k => k.put(make.globe, 0, 0, 0, { s: .62 }, 0x2f62c0), k => k.put(make.candle, 0, 0, 0, { s: .8 }, RED), k => k.put(make.gift, 0, 0, 0, { s: .32, ry: -.2 }, SWEET[2], WHITE, { kind: 3 }), k => k.put(make.star, 0, .2, 0, { s: .22 }, GOLD)],
  },
  bread: {
    hat: 0xd03a2e, coat: 0x4a6a3a, sign: k => k.put(make.man, 0, .06, 0, { s: .92 }, true),
    hang: (k, i) => i % 2 ? k.put(make.pretzel, 0, -.3, 0, { s: .56 }) : k.put(make.heart, 0, -.36, 0, { s: .5 }, SWEET[i % 5]),
    table: [k => { k.put(make.crate, 0, 0, .1, {}, .86, .5, (q, i, j) => q.put(make.cookie, 0, .05, 0, { s: .125, rx: -PI / 2 + .35 }), 4, 2); }, k => { k.put(make.waffle, -.13, 0, -.06, { s: .82, ry: .16, rx: -.12 }, 1); k.put(make.waffle, .2, 0, .1, { s: .72, ry: -.12, rx: -.2 }, 0); }, k => { k.put(make.stand, 0, 0, 0, { s: .9 }); for (let i = 0; i < 4; i++) k.put(make.donut, Math.cos(i * PI / 2 + .5) * .19, .25, Math.sin(i * PI / 2 + .5) * .19, { s: .72 }, [SWEET[4], 0x5a2c14, WHITE, SWEET[1]][i]); k.put(make.donut, 0, .35, 0, { s: .72 }, RED); }, k => { k.put(make.waffle, 0, 0, 0, { s: .82, ry: -.1, rx: -.12 }, 1); k.put(make.man, .42, .02, .06, { s: .22, rx: -.15 }); }, k => { k.put(make.loaf, -.05, 0, .12, { ry: .2 }); k.put(make.loaf, .1, 0, -.14, { ry: -.3 }); k.put(make.loaf, .03, .19, 0, { ry: .6 }); }],
    shelf: [k => k.put(make.loaf, 0, 0, 0, { s: .85 }), k => k.put(make.man, 0, .03, -.02, { s: .2, rx: -.12 }), k => { k.put(make.donut, 0, 0, 0, { s: .9 }, SWEET[4]); k.put(make.donut, .02, .11, 0, { s: .9, ry: 1 }, 0x5a2c14); }, k => k.put(make.waffle, 0, 0, 0, { s: .6, rx: -.15 }, 0), k => make.jar(k, 0xb06a34, 0xd9a05c, RED), k => k.put(make.pretzel, 0, .2, 0, { s: .5, rx: -.15 })],
  },
};

/* ---------- the seller ---------- */
/** A gnome with a knitted hat, a long beard, an apron and mittens. */
export function gnome(k, hat, coat, wave = 1) {
  const m = k.matte, g = k.gloss; m.turn([[.47, 0], [.45, .3], [.36, .7], [.24, .95], [.12, 1.02]], coat, [0, 0, 0], { n: 26 }); m.add(kept('apron', () => surf(16, 8, (u, v) => { const a = (u - .5) * (1.5 - v * .5), r = .478 - v * .16 - (v > .5 ? (v - .5) * .06 : 0); return [Math.sin(a) * r, .04 + v * .68, Math.cos(a) * r]; }, { face: [0, 0, 1] })), CREAM, [0, 0, 0]); m.add(heart(), RED, [0, .32, .43], { s: .17, r: [-.2, 0, 0] });
  // arms: one hand on the counter, the other one waves
  for (const d of [-1, 1]) { const up = d === wave, e = up ? [[d * .24, .82, .02], [d * .46, .78, .12], [d * .62, .96, .2], [d * .64, 1.16, .22]] : [[d * .24, .82, .02], [d * .42, .62, .14], [d * .44, .5, .36], [d * .34, .47, .52]], h = e[3]; m.cord(e, t => .115 - t * .02, coat, { n: 12, seg: 14 }); const q = e[2]; m.ring(.1, .035, CREAM, [h[0], h[1] - (up ? .06 : 0), h[2] - (up ? 0 : .05)], { r: up ? [PI / 2, 0, 0] : [.2, 0, 0], n: 16 }); m.ball(.105, hat, [h[0], h[1] + (up ? .09 : 0), h[2] + (up ? 0 : .06)], { n: 14, s: up ? [.9, 1.2, .7] : [.95, .7, 1.2] }); m.ball(.045, hat, [h[0] - d * .09, h[1] + (up ? .06 : .02), h[2] + (up ? .02 : .06)], { n: 9, s: [.9, 1.5, .9], r: [0, 0, d * .7] }); }
  // the head
  m.ball(.31, SKIN, [0, 1.12, 0], { n: 24 }); for (const d of [-1, 1]) { m.ball(.075, SKIN, [d * .31, 1.1, 0], { n: 10, s: [.6, 1.1, .9] }); m.ball(.075, 0xee8f78, [d * .17, 1.07, .245], { n: 12, s: [1, .72, .4] }); g.ball(.043, 0x20161a, [d * .105, 1.185, .275], { n: 12, s: [1, 1.2, .7] }); g.ball(.013, WHITE, [d * .105 - .012, 1.203, .305], { n: 6 }); m.cord([[d * .045, 1.255, .285], [d * .11, 1.29, .275], [d * .18, 1.255, .255]], t => .026 - .014 * t, ICE, { n: 6, seg: 8 }); m.cord([[0, 1.03, .32], [d * .11, .99, .32], [d * .22, 1.03, .27], [d * .3, 1.12, .2]], t => .062 * (1 - t) + .012, ICE, { n: 8, seg: 12 }); }
  g.ball(.082, 0xf0a07e, [0, 1.1, .33], { n: 14 }); m.add(kept('beard', () => surf(46, 14, (u, v) => { const a = (u - .5) * 2.9, w = Math.cos(v * PI * .5) ** .8, wave = .022 * Math.sin(u * 46 + v * 5) * (1 - v * .3), r = (.3 + .06 * Math.sin(v * PI)) * w + wave; return [Math.sin(a) * r, 1.1 - v * .72 - (.5 - Math.abs(u - .5)) * .12 * (1 - v), Math.cos(a) * (r * .82 + .02) + .02 + .1 * Math.sin(v * PI)]; }, { face: [0, 0, 1] })), ICE, [0, 0, .02]);
  // a knitted hat that hangs over to one side
  const c = [[0, 1.3, -.02], [.01, 1.55, -.04], [.09, 1.78, -.03], [.26, 1.88, .02], [.42, 1.78, .06], [.47, 1.6, .08]]; m.add(tube(c, t => .315 * (1 - t) ** .75 + .035 + .012 * Math.sin(t * 60), { n: 22, seg: 34 }), hat, [0, 0, 0], { s: [-wave, 1, 1] }); for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; m.ball(.045, ICE, [Math.sin(a) * .315, 1.31, Math.cos(a) * .315 - .01], { n: 8, s: [.95, 2, .95] }); } for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; m.box(.03, .05, .012, ICE, [Math.sin(a) * .292, 1.47 + (i % 2) * .05, Math.cos(a) * .292 - .03], { r: [0, a, .78] }); } for (let i = 0; i < 16; i++) { const y = 1 - 2 * (i + .5) / 16, r = Math.sqrt(1 - y * y), a = i * 2.4; m.ball(.05, ICE, [-wave * .475 + Math.cos(a) * r * .06, 1.56 + y * .06, .09 + Math.sin(a) * r * .06], { n: 6 }); }
}
const ICE = 0xfdfaf4;

/* ---------- the stall ---------- */
/** at: [x, z, turn, size]; fine: 1 for a stall in front, less for one further back. */
export function* stall(k, [x, z, turn, s], theme, { wall = 0x8a5230, cloth = RED, bulbs = [0xffc36b], fine = 1 } = {}) {
  const t = GOODS[theme], { wood: b, soft, matte: m, gloss: g } = k, DARK = 0x6b3c20, LIGHT = 0xd29a5e, other = cloth === RED ? 0x1f7a48 : RED; k.place(x, 0, z, turn, s);
  // walls, posts with feet and heads, braces, counter with panels
  b.box(W, EAVE, .12, wall, [0, EAVE / 2, -D / 2], { up: true }); const gable = tri();
  for (const d of [-1, 1]) {
    const px = d * (W / 2 - .04), pz = D / 2 + .02; b.box(.1, EAVE, D * .62, wall, [d * W / 2, EAVE / 2, -D * .19], { up: true }); b.box(.1, 1.1, D * .4, wall, [d * W / 2, .55, D * .3], { up: true }); b.add(gable, wall, [d * W / 2 - .05, EAVE - .02, 0]);
    b.box(.17, EAVE, .17, DARK, [px, EAVE / 2, pz], { up: true, off: rnd() }); b.box(.25, .16, .25, dim(DARK, .85), [px, .08, pz]); for (const [y, w] of [[1.32, .22], [EAVE - .34, .22], [EAVE - .27, .26]]) b.box(w, .06, w, LIGHT, [px, y, pz]); for (const e of [-1, 1]) b.box(.09, .03, .09, DARK, [px, 1.4, pz]);
    b.add(brace(), DARK, [px - d * .08, EAVE - .28, pz], { s: [-d, 1, 1] }); for (let i = 0; i < 2; i++) { b.box(.05, .08, D * .4, DARK, [d * (W / 2 + .05), .14 + i * .86, D * .3]); } b.box(.05, 1.02, .07, DARK, [d * (W / 2 + .06), .56, D * .3], { r: [.75, 0, 0] });
    // a red ribbon winds around the post
    m.add(kept('ribbon', () => tube(Array.from({ length: 34 }, (_, i) => { const a = i / 33 * PI * 6; return [Math.sin(a) * .125, i / 33 * 1.12, Math.cos(a) * .125]; }), .026, { n: 5, seg: 90 })), cloth, [px, 1.42, pz]);
  }
  b.box(W, 1.06, .1, wall, [0, .53, D / 2 - .02], { up: true }); for (const [y, h] of [[.1, .16], [1, .12]]) b.box(W - .1, h, .06, DARK, [0, y, D / 2 + .05], { off: rnd() }); for (let i = 0; i < 5; i++) b.box(.11, .84, .06, DARK, [(i - 2) * (W - .28) / 4, .56, D / 2 + .05], { up: true, off: rnd() });
  for (let i = 0; i < 4; i++) { const cx = (i - 1.5) * (W - .28) / 4, w = (W - .28) / 4 - .13; for (const e of [-1, 1]) b.box(Math.hypot(w, .74), .055, .035, LIGHT, [cx, .56, D / 2 + .045 + e * .004], { r: [0, 0, e * Math.atan2(.74, w)], off: rnd() }); m.add(heart(), cloth, [cx, .56, D / 2 + .05], { s: [.3, .3, .32] }); for (const [u, v] of [[-.32, 0], [.32, 0], [0, .27], [0, -.25]]) g.ball(.026, GOLD, [cx + u, .56 + v, D / 2 + .05], { n: 7 }); }
  b.box(W + .34, .09, .88, 0xc68a54, [0, 1.125, FRONT], { off: .3 }); b.box(W + .42, .035, .94, LIGHT, [0, 1.09, FRONT]); b.box(W + .1, .2, .16, DARK, [0, EAVE - .12, D / 2 + .02]);
  // a runner of lace over the edge of the counter
  m.add(kept('lace', () => surf(138, 4, (u, v) => { const q = u * 23, f = q - Math.floor(q), d = .1 + .06 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); return [(u - .5) * (W + .2), -v * d, .012 * Math.sin(u * 72) * v]; }, { face: [0, 0, 1] })), CREAM, [0, 1.105, FRONT + .482]); for (let i = 0; i < 23; i++) m.ball(.018, cloth, [(i + .5 - 11.5) * (W + .2) / 23, 1.015, FRONT + .488], { n: 6, s: [1, 1, .4] });
  yield;
  // the room behind: boards that take the light of two lamps
  const lamps = [-1.15, 1.15].map(q => new THREE.Vector3(q, 2.5, .3).applyMatrix4(k.at)), shade = (px, py, pz) => { let f = 0; for (const l of lamps) { const d = ((px - l.x) ** 2 + (py - l.y) ** 2 + (pz - l.z) ** 2) / (s * s); f += 1 / (1 + d * .85); } return Math.min(1.3, .3 + f * .98); }; m.shade = g.shade = shade;
  for (let i = 0; i < 15; i++) m.box(W / 15 - .016, 1.9, .03, dim(0xc98448, rnd(.82, 1.12)), [(i - 7) * W / 15, 2.05, -D / 2 + .085]); m.box(W - .1, 1.9, .01, 0x3a1c0c, [0, 2.05, -D / 2 + .065]); for (const d of [-1, 1]) for (let i = 0; i < 6; i++) m.box(.03, 1.9, .27, dim(0xb8743c, rnd(.82, 1.1)), [d * (W / 2 - .07), 2.05, -1.2 + i * .285]);
  k.fine = .3 + .2 * fine; const kinds = t.shelf; for (const [j, h] of [[0, 1.55], [1, 2.1]]) {
    m.box(W - .3, .05, .4, 0x9a5a2c, [0, h, -D / 2 + .29]); m.box(W - .3, .075, .02, 0xb9733a, [0, h - .01, -D / 2 + .5]); for (let i = 0; i < 24; i++) m.ball(.05, CREAM, [(i - 11.5) * (W - .34) / 24, h - .045, -D / 2 + .505], { n: 8, s: [1.7, 1, .15] }); for (const e of [-1.45, 0, 1.45]) m.add(brace(), 0x7a4422, [e, h - .02, -D / 2 + .1], { r: [0, -PI / 2, 0], s: [.5, .42, .4] });
    for (let i = 0; i < 8; i++) k.put(kinds[(i + j * 3) % 6], (i - 3.5) * .53 + rnd(-.03, .03), h + .025, -D / 2 + .3, { s: j ? .72 : .84 }); yield;
  }
  k.fine = .35 + .4 * fine; const way = x < 0 ? 1 : -1; k.put(gnome, way * -.35, .72, -.1, { s: .98, ry: way * .12 }, t.hat, t.coat, way);
  yield;
  // the counter
  k.fine = .3 + .5 * fine;
  t.table.forEach((f, i) => k.put(f, (i - 2) * (W - .9) / 4.15 - (theme === 'cocoa' && i === 4 ? .18 : 0), TOP, FRONT + .02)); yield;
  k.high = true; for (let i = 0; i < 6; i++) { const a = -W / 2 + .48 + i * (W - .96) / 5, h = EAVE - .24; m.cord([[a, h, D / 2], [a, h - .2 - (i % 2) * .1, D / 2]], .008, GOLD, { n: 4, seg: 3 }); k.put((q, n) => t.hang(q, n), a, h - .1 - (i % 2) * .1, D / 2, { s: .95 }, i); } k.high = false;
  for (const l of [-1.15, 1.15]) { m.rod(.01, .5, 0x24262e, [l, 2.86, .3], { n: 5 }); g.turn([[.05, .2], [.07, .16], [.13, .1], [.24, 0], [.235, -.01]], cloth, [l, 2.52, .3], { n: 22 }); g.turn([[.225, .005], [.12, .09], [0, .15]], [2.2, 1.7, 1], [l, 2.505, .3], { n: 22 }); g.ball(.06, [4, 3, 1.6], [l, 2.5, .3], { n: 10 }); k.lamp(l, 2.48, .34, 0xc2641c, 2.3, 1); }
  m.shade = g.shade = null; k.fine = .35 + .5 * fine; yield;
  // roof: boards, carved edges, thick snow
  const fz = ZF - ZR, bz = ZR - ZB, dy = RIDGE - EAVE, lf = Math.hypot(fz, dy), lb = Math.hypot(bz, dy), af = Math.atan2(dy, fz), ab = Math.atan2(dy, bz), mid = (RIDGE + EAVE) / 2;
  b.box(W + .6, .1, lf, 0x70412a, [0, mid, ZR + fz / 2], { r: [af, 0, 0] }); b.box(W + .6, .1, lb, 0x70412a, [0, mid, ZR - bz / 2], { r: [-ab, 0, 0] });
  for (const d of [-1, 1]) { const q = d * (W / 2 + .33); b.box(.07, .24, lf + .06, DARK, [q, mid - .06, ZR + fz / 2], { r: [af, 0, 0] }); b.box(.07, .24, lb + .06, DARK, [q, mid - .06, ZR - bz / 2], { r: [-ab, 0, 0] }); for (let i = 0; i < 9; i++) { const f = (i + .5) / 9; b.rod(.085, .06, LIGHT, [q, RIDGE - .2 - dy * f, ZR + fz * f], { r: [0, 0, PI / 2], n: 12 }); b.rod(.035, .09, dim(DARK, .6), [q, RIDGE - .19 - dy * f, ZR + fz * f], { r: [0, 0, PI / 2], n: 8 }); } }
  k.snow.add(snowSlab(W + .78, lf + .08, .32, 1 + fine * detail.k), SNOW, [0, RIDGE + .04, ZR], { r: [af, 0, 0], uv: [1, lf] }); k.snow.add(snowSlab(W + .74, lb + .06, .3), SNOW, [0, RIDGE + .04, ZR], { r: [-ab, PI, 0], uv: [1, lb] }); k.snow.cushion(W + .7, .2, .5, SNOW, [0, RIDGE + .12, ZR]);
  // striped cloth in soft folds, with a golden cord and little bells
  const N = 12; m.add(kept('cloth' + cloth, () => surf(N * 10, 6, (u, v, i) => { const q = u * N, f = q - Math.floor(q + 1e-6), d = .24 + .13 * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2)); return [(u - .5) * (W + .5), -v * d, .05 * Math.sin(f * PI) + v * .05 * Math.sin(f * PI) + v * .02 * Math.sin(u * 90)]; }, { color: u => Math.floor(u * N) % 2 ? 0xfff3e0 : cloth, face: [0, 0, 1] })), WHITE, [0, EAVE - .02, ZF - .13]);
  for (let i = 0; i < N; i++) { const a = -(W + .5) / 2 + (i + .5) * (W + .5) / N, w = (W + .5) / N / 2; m.cord(Array.from({ length: 9 }, (_, j) => { const f = j / 4 - 1; return [a + f * w, EAVE - .02 - .24 - .13 * Math.sqrt(1 - f * f), ZF - .13 + .1 * Math.cos(f * PI / 2)]; }), .013, GOLD, { n: 5, seg: 12 }); if (i) g.ball(.034, GOLD, [a - w, EAVE - .29, ZF - .1], { n: 9 }); }
  yield;
  // garland: fir twigs, holly, cones, a big bow
  const dip = f => EAVE + .02 - .07 * Math.abs(Math.sin(f * PI * 4)), n = Math.round((60 + 60 * fine) * (.4 + .6 * detail.k)); for (let i = 0; i < n; i++) { const f = i / (n - 1), a = -W / 2 - .28 + f * (W + .56), up = rnd() < .5; soft.add(sprig(), dim(pick([0x2c6b46, 0x3a8055, 0x1f5236, 0x4a9468]), rnd(.8, 1.15)), [a, dip(f) + rnd(-.05, .05), ZF + .02 + rnd(.06)], { r: [rnd(-.3, 1.1), rnd(-.4, .4), (up ? -1 : 1) * rnd(.9, 1.9)], s: rnd(.85, 1.2) }); }
  for (let i = 0; i < 9; i++) { const f = (i + .5) / 9; if (i === 4) continue; k.put(make.holly, -W / 2 - .28 + f * (W + .56), dip(f) + .02, ZF + .13, { s: .8, rz: rnd(-.5, .5) }); } for (const f of [.17, .39, .61, .83]) { const a = -W / 2 - .28 + f * (W + .56); for (let i = 0; i < 6; i++) m.ring(.05 - Math.abs(i - 2) * .009, .022, dim(0x7a4a28, .8 + i * .08), [a, dip(f) - .06 - i * .026, ZF + .1], { r: [PI / 2, 0, 0], n: 9 }); } k.put(make.bow, 0, EAVE + .02, ZF + .2, { s: .62 }, other); for (const d of [-1, 1]) k.put(make.bow, d * (W / 2 + .2), EAVE + .02, ZF + .16, { s: .42 }, other);
  const bulb = (px, py, pz, c, size) => { k.lamp(px, py, pz, c, size, .4); g.ball(.036, dim(c, 1.6), [px, py, pz - .02], { n: 7, s: [1, 1.3, 1] }); g.rod(.022, .035, 0x1a4a30, [px, py + .055, pz - .02], { n: 6 }); };
  for (let i = 0; i < 13; i++) bulb(-W / 2 - .2 + i * (W + .4) / 12, dip(i / 12) - .02, ZF + .17, bulbs[i % bulbs.length], .56); for (const d of [-1, 1]) for (let i = 1; i < 6; i++) bulb(d * (W / 2 + .4), EAVE + dy * i / 5, ZF - fz * i / 5 + .02, bulbs[i % bulbs.length], .5);
  for (let i = 0; i < 22; i++) if (rnd() < .8) { const l = rnd(.1, .36), a = -W / 2 - .3 + (i + rnd(.8)) * (W + .6) / 22; g.turn([[.03, 0], [.026, -.25], [.018, -.55], [.006, -.9], [0, -1]], 0xbfdcff, [a, EAVE + .02, ZF + .06], { n: 6, s: [1, l, 1] }); }
  // a lantern at each corner, wood and a barrel beside the stall, drifts of snow at the foot
  for (const d of [-1, 1]) k.put(make.lantern, d * (W / 2 + .3), 2.02, D / 2 + .16, { s: .74, ry: .3 }, 0x24262e); for (const d of [-1, 1]) g.cord([[d * (W / 2 + .04), 2.5, D / 2 + .1], [d * (W / 2 + .2), 2.62, D / 2 + .14], [d * (W / 2 + .3), 2.52, D / 2 + .16]], .016, 0x24262e, { n: 6, seg: 8 });
  k.heap(drift(W + 1, .85, .4), 0, D / 2 + .02, 0, [W, .8]); for (const d of [-1, 1]) k.heap(drift(D + .6, .7, .34), d * (W / 2 + .02), 0, d * PI / 2, [D, .7]); k.snow.box(W + .1, .5, D + .1, SNOW, [0, -.24, 0]);
  k.fine = .6 + .4 * fine; k.put(t.sign, 0, RIDGE + .1, ZR + .35); k.fine = 1; yield;
}
/** A carved support between a post and a beam. */
const brace = () => kept('brace', () => puff([[0, 0], [.62, 0], [.62, -.07], ...Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI / 2; return [.56 - .46 * Math.sin(a), -.56 + .46 * Math.cos(a)]; }), [.1, -.66], [0, -.66]], { depth: .1, round: .02, rings: 1 }));
let triG; const tri = () => triG ??= (() => { const s = new THREE.Shape(); s.moveTo(-ZF * .72, 0); s.lineTo(-ZB * .78, 0); s.lineTo(0, RIDGE - EAVE - .1); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); g.rotateY(PI / 2); return g; })();
