// In front of the stalls: a snowman with a robin on his arm, small fir trees and the posts that hold the lights.
import { kept, surf, tube, dim, rnd, pick } from './build.js';
import { make, sprig } from './goods.js';

const PI = Math.PI, SNOW = 0xf1f5ff, BODY = [1.5, 1.4, 1.3], COAL = 0x16171d, BARK = 0x5a3a24, RED = 0xcf2a22, CREAM = 0xfff1d8, GOLD = 0xf0b13c, HAT = 0x23252f;

/** A ball of snow rolled by hand: not quite round, with dents. */
const lump = q => kept('lump' + q, () => surf(40, 26, (u, v, i) => { const a = i % 40 / 40 * PI * 2, b = v * PI, x = Math.sin(a) * Math.sin(b), y = Math.cos(b), z = Math.cos(a) * Math.sin(b), r = 1 + .018 * Math.sin(x * 5 + q) * Math.sin(z * 4 - q) + .014 * Math.sin(y * 9 + x * 6 + q * 2) + .008 * Math.sin(z * 17 + y * 13); return [x * r, Math.max(-.86, y * r), z * r]; }));
/** A knitted band: rows of small loops. */
const knit = (path, w, th, seg, rows, closed) => tube(path, th, { n: 10, seg, closed, color: (u, v) => Math.floor(v * rows) % 4 === 3 ? 0xfff1d8 : (Math.floor(u * 10) + Math.floor(v * seg)) % 2 ? RED : dim(RED, .72) });

export function snowman(k) {
  const { snow: s, matte: m, gloss: g } = k; s.add(lump(1), BODY, [0, .72, 0], { s: .88, uv: [3, 2] }); s.add(lump(2), BODY, [0, 1.86, 0], { s: .64, uv: [2.4, 1.6] }); s.add(lump(3), BODY, [0, 2.72, .01], { s: .47, uv: [2, 1.2] });
  k.heap(surf(40, 7, (u, v, i) => { const a = i % 40 / 40 * PI * 2, h = .27 + .05 * Math.sin(a * 3) + .04 * Math.sin(a * 5 + 1); return [Math.sin(a) * (.55 + v * (.85 + .1 * Math.sin(a * 4))), h * (1 - v) ** 1.8 - v * .04, Math.cos(a) * (.55 + v * (.8 + .08 * Math.sin(a * 5)))]; }, { face: [0, 1, 0] }), 0, 0, 0, [4, .6]);
  // face: coal, a carrot with rings, rosy cheeks
  for (const d of [-1, 1]) { g.ball(.062, COAL, [d * .165, 2.83, .42], { n: 9, s: [1, 1.15, .7], r: [.3, d, .4] }); g.ball(.014, 0xffffff, [d * .165 - .018, 2.856, .462], { n: 6 }); m.ball(.09, 0xf29a94, [d * .27, 2.66, .37], { n: 12, s: [1, .75, .22], r: [0, d * .6, 0] }); m.cord([[d * .1, 2.945, .415], [d * .17, 2.975, .4], [d * .235, 2.94, .375]], .015, BARK, { n: 5, seg: 6 }); }
  for (let i = -3; i < 4; i++) g.ball(.032, COAL, [i * .066, 2.505 + i * i * .0105, .432 - i * i * .005], { n: 7, s: [1, .9, .7], r: [i, i * 2, 0] });
  m.add(kept('carrot', () => tube([[0, 0, 0], [.01, .01, .2], [.03, -.005, .4], [.05, -.04, .58]], t => .085 * (1 - t) ** .72 + .008 + .005 * Math.sin(t * 48), { n: 14, seg: 40 })), 0xf5781c, [0, 2.7, .42]);
  // buttons of coal, arms of real twigs
  for (const y of [1.62, 1.86, 2.1]) { const z = .64 * Math.cos((y - 1.86) / .64) + .01; g.ball(.062, COAL, [0, y, z], { n: 8, s: [1, .95, .6], r: [y * 3, y, 0] }); g.ball(.012, 0xffffff, [-.018, y + .022, z + .036], { n: 5 }); }
  const twig = (p, r, o = {}) => m.cord(p, t => r * (1 - t * .6) + .003 * Math.sin(t * 40), BARK, { n: 7, seg: 14, ...o }); for (const d of [-1, 1]) { const up = d > 0 ? .35 : 0; twig([[d * .55, 1.98, .05], [d * .86, 2.1 + up * .3, .1], [d * 1.12, 2.2 + up * .8, .08], [d * 1.42, 2.44 + up, .12]], .042); twig([[d * 1.12, 2.2 + up * .8, .08], [d * 1.3, 2.18 + up * .8, .14], [d * 1.46, 2.24 + up * .8, .16]], .022); twig([[d * 1.22, 2.29 + up * .87, .09], [d * 1.24, 2.46 + up, .06], [d * 1.2, 2.6 + up, .08]], .02); twig([[d * .92, 2.13 + up * .4, .1], [d * 1.0, 2.0 + up * .4, .16]], .018); s.cushion(.3, .05, .07, SNOW, [d * .98, 2.17 + up * .58, .09], { r: [0, 0, d * (.42 + up)] }); }
  // a knitted scarf with fringes
  m.add(kept('scarf', () => knit(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * PI * 2; return [Math.sin(a) * .43, .035 * Math.sin(a * 2), Math.cos(a) * .43]; }), 0, t => .108 + .006 * Math.sin(t * 380), 96, 32, true)), 0xffffff, [0, 2.34, .02], { s: [1, 1.15, 1] }); g.ball(.12, RED, [.24, 2.3, .43], { n: 14, s: [1, .95, .8] });
  for (const [x, l, a] of [[.24, .82, .1], [.36, .6, .34]]) { m.add(kept('end' + l, () => knit([[0, 0, 0], [.02, -l * .35, .13], [.03, -l * .7, .12], [.02, -l, .14]], 0, .1, 46, 16, false)), 0xffffff, [x, 2.26, .43], { r: [0, a, a * .6], s: [1, 1, .5] }); for (let i = -2; i < 3; i++) m.cord([[x + a * .6 * l + .02 + i * .038, 2.27 - l * .97, .5 + a * .1], [x + a * .6 * l + .02 + i * .05, 2.13 - l * .97, .52 + a * .1]], .014, i % 2 ? CREAM : RED, { n: 5, seg: 4 }); }
  // the hat, with a ribbon, holly and a cap of snow
  k.put(q => { q.matte.turn([[0, .02], [.3, .02], [.44, 0], [.55, .035], [.56, .055], [.54, .07], [.43, .045], [.345, .06], [.33, .1], [.325, .3], [.345, .52], [.355, .55], [.33, .575], [0, .57]], HAT, [0, 0, 0], { n: 34 }); q.gloss.turn([[.335, .075], [.348, .09], [.345, .19], [.332, .2]], RED, [0, 0, 0], { n: 34 }); q.gloss.box(.13, .125, .03, GOLD, [.05, .137, .345]); q.matte.box(.08, .075, .036, RED, [.05, .137, .345]); q.put(make.holly, -.2, .2, .32, { s: .62, rz: .3 }); q.snow.cushion(.6, .09, .6, SNOW, [0, .565, 0]); q.snow.cushion(.5, .06, .2, SNOW, [-.2, .05, .4], { r: [0, -.45, 0] }); }, .02, 3.08, 0, { rz: -.13, rx: -.05, s: 1.02 });
  k.put(robin, 1.0, 2.58, .1, { s: .62, ry: -.5 });
}
/** A small bird with a red breast. */
function robin(k) { const m = k.matte, B = 0x7a5a40; m.ball(.16, B, [0, .17, 0], { n: 16, s: [.95, .92, 1.2] }); m.ball(.13, 0xe0522a, [0, .19, .085], { n: 14, s: [.95, 1.05, .9] }); m.ball(.1, 0xf6ead8, [0, .1, .06], { n: 12, s: [1, .7, 1.1] }); m.ball(.115, B, [0, .34, .06], { n: 14 }); m.ball(.09, 0xe0522a, [0, .32, .1], { n: 12, s: [.95, .9, .9] }); for (const d of [-1, 1]) { m.ball(.12, dim(B, .75), [d * .13, .18, -.03], { n: 12, s: [.35, .75, 1.35], r: [-.35, 0, 0] }); k.gloss.ball(.021, COAL, [d * .072, .37, .135], { n: 8 }); k.gloss.ball(.006, 0xffffff, [d * .072, .38, .153], { n: 5 }); m.cord([[d * .05, .06, .02], [d * .055, -.03, .03], [d * .055, -.05, .08]], .01, 0x4a3020, { n: 4, seg: 5 }); } k.gloss.cone(.024, .075, 0x3a2a20, [0, .345, .195], { n: 6, r: [PI / 2, 0, 0] }); m.ball(.09, dim(B, .8), [0, .17, -.24], { n: 10, s: [.6, .25, 1.6], r: [.35, 0, 0] }); }

/** A small fir tree: rows of hanging twigs, each with its load of snow. */
export function fir(k, light, many) {
  const w = k.soft; k.shadow(3.4); w.rod(.13, .7, 0x4a2c1a, [0, .3, 0]);
  const skirt = (q, n) => kept(`skirt${q}${n}`, () => surf(n * 2, 5, (u, v, i) => { const a = i % (n * 2) / (n * 2) * PI * 2, long = i % 2 ? 1 : .74, r = v * (v > .7 ? 1 - (1 - long) * (v - .7) / .3 : 1), e = .02 * Math.sin(a * 5 + q); return [Math.sin(a) * r, -v * .62 - v * v * .34 + (i % 2 ? -.05 : .03) * v + e, Math.cos(a) * r]; }));
  for (let i = 0; i < 8; i++) { const t = i / 8, r = 1.28 * (1 - t) ** .85 + .1, y = 1.02 + i * .37, n = 17 - i; w.add(skirt(i % 3, n), dim([0x2c6b48, 0x245c3c, 0x347a54][i % 3], .9), [0, y, 0], { s: [r, .82 - t * .25, r], r: [0, i * 1.3, 0], tint: (c, v) => c.multiplyScalar(.45 + .75 * Math.hypot(v.x, v.z)) }); for (let j = 0, q = Math.round(6 - t * 3); j < q; j++) { const a = j / q * PI * 2 + i * 1.9 + rnd(.4), e = r * .7; k.snow.cushion(r * .52, .13, r * .44, SNOW, [Math.sin(a) * e, y - (.82 - t * .25) * .6, Math.cos(a) * e], { r: [.62, a, 0, 'YXZ'], uv: [.4, .3] }); } for (let j = 0; j < 9; j++) { const a = j / 9 * PI * 2 + i, e = r * .93; w.add(sprig(), 0x4a9a6c, [Math.sin(a) * e, y - (.82 - t * .25) * .82, Math.cos(a) * e], { r: [1.9, a, 0, 'YXZ'], s: 1.1 - t * .4 }); } }
  k.snow.cone(.13, .3, SNOW, [0, 4.02, 0]); k.put(make.star, 0, 4.22, 0, { s: .2 }, GOLD); for (let i = 0; i < 18; i++) { const a = i * 2.4, t = i / 18, r = 1.28 * (1 - t * .9); if (i % 3 === 0) k.put(make.bauble, Math.sin(a) * r * .86, .52 + t * 2.95, Math.cos(a) * r * .86, { s: .3 }, many[(i / 3 | 0) % many.length], CREAM, i % 5); else k.lamp(Math.sin(a) * r * .9, .55 + t * 3, Math.cos(a) * r * .9, many[i % many.length], .55, .4); }
}

/** An iron post, with a wreath and a cap of snow, for the wire with the lights. */
export function post(k, h) {
  const g = k.gloss, I = 0x23443a; k.shadow(1.6); g.turn([[.34, 0], [.34, .1], [.27, .14], [.26, .3], [.19, .4], [.21, .46], [.12, .6], [.095, 1], [.09, 2.6], [.13, 2.66], [.13, 2.72], [.08, 2.8], [.065, h - .5], [.1, h - .44], [.1, h - .38], [.05, h - .3], [.05, h]], I, [0, 0, 0], { n: 16 }); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; g.bar(.016, dim(I, 1.4), [Math.sin(a) * .105, .75, Math.cos(a) * .105], [Math.sin(a) * .088, 2.55, Math.cos(a) * .088], { n: 5 }); } g.ball(.1, GOLD, [0, h + .08, 0], { n: 14 }); k.snow.cushion(.18, .07, .18, SNOW, [0, h + .14, 0]); 
  for (const d of [-1, 1]) { g.cord([[0, h - .9, 0], [d * .3, h - .72, 0], [d * .42, h - .95, 0], [d * .28, h - 1.08, 0], [d * .2, h - .98, 0]], .022, I, { n: 6, seg: 20 }); }
}
