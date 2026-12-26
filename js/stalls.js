// The wooden stalls of the market, each with its own goods, a big sign on the roof and somebody who sells.
import { THREE, cut, starPoints, snowSlab, rnd, pick } from './build.js';

const SNOW = 0xeef4ff, FIR = [0x1f4a34, 0x2a5f40, 0x18402d], SWEET = [0xe8412f, 0xffc62e, 0x2fa866, 0x3f8fe0, 0xf07ab0, 0xffffff], RAINBOW = [0xef3b36, 0xff8f1f, 0xffd22e, 0x2fb457, 0x2f8ff0, 0x3b46b8, 0x9a45d6], BREAD = 0xb06a34, ICING = 0xfff6e6;
const PI = Math.PI;
const star3 = cut(starPoints(1), { depth: .16, bevel: .07, smooth: false });
// a long-necked dinosaur, looking to the right
const DINO = [[-1.75, .1], [-1.2, .42], [-.7, .78], [-.1, .9], [.35, .82], [.7, 1.25], [.86, 1.75], [1.02, 1.98], [1.36, 1.98], [1.5, 1.8], [1.36, 1.68], [1.16, 1.62], [1.12, 1.1], [.92, .45], [.72, .1], [.72, -.5], [.4, -.52], [.34, -.02], [-.32, -.04], [-.36, -.52], [-.68, -.5], [-.72, .08], [-1.1, .1]];
const dinoCake = cut(DINO, { depth: .2, bevel: .06 }), dinoIcing = cut(DINO, { depth: .06, bevel: .15 });

/** Small things and roof signs. p is the pile they go into. */
const make = {
  saturn(p, x, y, z, s = 1) { p.ball(s, 0xf0c98a, [x, y, z]); p.ball(s * 1.003, 0xd99f5c, [x, y, z], { s: [1.004, .16, 1.004] }); p.add(ring(), 0xffe6b8, [x, y, z], { r: [-PI / 2 + .42, .25, 0], s }); },
  earth(p, x, y, z, s = 1) { p.ball(s, 0x2f7fe0, [x, y, z]); for (const [a, b, r] of [[-.5, .4, .42], [.35, .1, .36], [-.1, -.5, .3], [.6, .55, .22]]) p.ball(s * r, 0x43b75f, [x + a * s * .85, y + b * s, z + Math.sqrt(Math.max(.1, 1 - a * a * .72 - b * b)) * s * .82], { s: [1, .8, .35] }); },
  rainbow(p, x, y, z, s = 1) { RAINBOW.forEach((c, i) => p.ring(s * (1.5 - i * .135), s * .078, c, [x, y, z], { arc: PI })); for (const d of [-1, 1]) for (const [a, b, r] of [[0, 0, .36], [.32, -.04, .27], [-.32, -.05, .28]]) p.ball(s * r, 0xffffff, [x + d * s * 1.1 + a * s, y + b * s, z + .12 * s]); },
  dino(p, x, y, z, s = 1) { p.add(dinoIcing, ICING, [x, y, z - .05 * s], { s }); p.add(dinoCake, BREAD, [x, y, z + .06 * s], { s }); p.ball(.09 * s, 0x2a1a12, [x + 1.2 * s, y + 1.86 * s, z + .33 * s]); for (const [a, b] of [[-.9, .42], [-.45, .56], [.02, .6], [.42, .48]]) p.ball(.09 * s, ICING, [x + a * s, y + b * s, z + .32 * s], { s: [1, 1, .4] }); },
  man(p, x, y, z, s = 1) {
    const f = [1, 1, .34]; for (const [c, k, dz] of [[ICING, 1.13, -.07], [BREAD, 1, .02]]) { p.ball(.46 * s * k, c, [x, y + 1.32 * s, z + dz * s], { s: f }); p.ball(.44 * s * k, c, [x, y + .62 * s, z + dz * s], { s: [1, 1.2, .34] }); for (const d of [-1, 1]) { p.ball(.21 * s * k, c, [x + d * .52 * s, y + .82 * s, z + dz * s], { s: [1.7, 1, .7], r: [0, 0, d * -.35] }); p.ball(.23 * s * k, c, [x + d * .26 * s, y + .06 * s, z + dz * s], { s: [1, 1.6, .65], r: [0, 0, d * .16] }); } }
    for (const d of [-1, 1]) p.ball(.055 * s, 0x2a1a12, [x + d * .16 * s, y + 1.4 * s, z + .18 * s]); p.ring(.2 * s, .035 * s, ICING, [x, y + 1.3 * s, z + .17 * s], { arc: PI, r: [0, 0, PI] }); for (const h of [.5, .78]) p.ball(.07 * s, 0xe8412f, [x, y + h * s, z + .17 * s]);
  },
  star(p, x, y, z, s = 1, c = 0xffd04a) { p.add(star3, c, [x, y, z - .08 * s], { s }); },
  lolly(p, x, y, z, s = 1, c = 0xe8412f) { p.rod(.05 * s, 1.5 * s, 0xffffff, [x, y + .7 * s, z]); [c, 0xffffff, c, 0xffffff, c].forEach((k, i) => p.rod(s * (.52 - i * .1), s * (.16 + i * .025), k, [x, y + 1.7 * s, z], { r: [PI / 2, 0, 0] })); },
  cane(p, x, y, z, s = 1, d = 1) { for (let i = 0; i < 7; i++) p.rod(.115 * s, .23 * s, i % 2 ? 0xffffff : 0xe8312f, [x, y + (.11 + i * .22) * s, z]); for (let i = 0; i < 6; i++) { const a = PI * (1 - (i + .5) / 6); p.rod(.115 * s, .19 * s, i % 2 ? 0xe8312f : 0xffffff, [x + d * (.33 + Math.cos(a) * .33) * s, y + (1.56 + Math.sin(a) * .33) * s, z], { r: [0, 0, d * (a - PI) + (d < 0 ? 0 : 0) + PI] }); } },
  mug(p, x, y, z, s = 1, c = 0xe8412f) { p.rod(.3 * s, .56 * s, c, [x, y + .28 * s, z]); p.rod(.26 * s, .03 * s, 0x5a3018, [x, y + .57 * s, z]); p.ring(.17 * s, .05 * s, c, [x + .34 * s, y + .3 * s, z]); for (const [a, b] of [[-.08, .05], [.1, -.02]]) p.ball(.1 * s, 0xffffff, [x + a * s, y + .61 * s, z + b * s]); },
  bauble(p, x, y, z, s = 1, c = 0xe8412f) { p.ball(.3 * s, c, [x, y, z]); p.rod(.075 * s, .1 * s, 0xe9c46a, [x, y + .31 * s, z]); p.ball(.07 * s, 0xffffff, [x - .1 * s, y + .13 * s, z + .24 * s]); },
  jar(p, x, y, z, s = 1, c = 0xffc62e) { p.rod(.2 * s, .4 * s, c, [x, y + .2 * s, z]); p.rod(.17 * s, .1 * s, 0xf5ead2, [x, y + .45 * s, z]); },
  gift(p, x, y, z, s = 1, c = 0xe8412f, k = 0xffd04a) { p.box(s, .8 * s, s, c, [x, y + .4 * s, z]); p.box(s * 1.02, .82 * s, .17 * s, k, [x, y + .4 * s, z]); p.box(.17 * s, .82 * s, s * 1.02, k, [x, y + .4 * s, z]); for (const d of [-1, 1]) p.ring(.17 * s, .055 * s, k, [x + d * .16 * s, y + .93 * s, z], { r: [0, .5 * d, d * .5] }); },
};
let ringG; const ring = () => ringG ??= (() => { const g = new THREE.TorusGeometry(1.72, .34, 3, 40); g.scale(1, 1, .08); return g; })();
const CAKE = 0xd98a4a;

/** What lies on the counter and hangs from the beam. */
const GOODS = {
  planet: { sign: p => make.saturn(p, 0, 1.15, 0, .92), hat: 0x2f6fd0, hang: i => ['bauble', .92, [0xc9653a, 0x3f7fd0, 0xe6bf7a, 0x7fd0d8, 0xd9b48a, 0x3a55c8][i % 6]], put: (p, x, y, z, i) => i % 3 ? make.earth(p, x, y + .26, z, .24) : make.saturn(p, x, y + .27, z, .2) },
  dino: { sign: p => make.dino(p, 0, .72, 0, .92), hat: 0x2f9e55, hang: i => ['star', .3, i % 2 ? CAKE : 0xf3d9a8], put: (p, x, y, z, i) => i % 2 ? make.dino(p, x, y + .2, z, .26) : make.jar(p, x, y, z, 1.1, 0xc9793a) },
  rainbow: { sign: p => make.rainbow(p, 0, .5, 0, 1.12), hat: 0x9a45d6, hang: i => ['bauble', .92, RAINBOW[i % 7]], put: (p, x, y, z, i) => i % 2 ? make.lolly(p, x, y, z, .38, RAINBOW[(i * 3) % 7]) : make.jar(p, x, y, z, 1.15, RAINBOW[(i * 2 + 1) % 7]) },
  bread: { sign: p => make.man(p, 0, .42, 0, 1.02), hat: 0xd03a2e, hang: i => ['star', .3, i % 2 ? BREAD : 0xe2a65c], put: (p, x, y, z, i) => i % 2 ? make.man(p, x, y + .1, z, .32) : p.ring(.2, .085, CAKE, [x, y + .12, z], { r: [PI / 2 - .3, 0, 0] }) },
  candy: { sign: p => { make.cane(p, -.62, .1, 0, 1.05, 1); make.cane(p, .62, .1, 0, 1.05, -1); make.lolly(p, 0, .15, .1, 1.05, 0xff5f9a); }, hat: 0xe8412f, hang: i => ['bauble', .85, SWEET[i % 5]], put: (p, x, y, z, i) => i % 3 ? make.lolly(p, x, y, z, .36, SWEET[i % 5]) : make.jar(p, x, y, z, 1.15, SWEET[(i + 2) % 5]) },
  cocoa: { sign: p => make.mug(p, -.1, .12, 0, 2.5, 0xd03a2e), hat: 0x1f8a83, hang: i => ['star', .27, i % 2 ? 0xffd04a : 0xfff0d0], put: (p, x, y, z, i) => make.mug(p, x, y, z, .62, SWEET[i % 4]) },
  star: { sign: p => make.star(p, 0, 1.2, 0, 1.15), hat: 0xe0a020, hang: i => ['star', .3, SWEET[(i * 2) % 5]], put: (p, x, y, z, i) => i % 2 ? make.gift(p, x, y, z, .38, SWEET[i % 4], 0xfff0d0) : make.star(p, x, y + .28, z, .27) },
};
export { make };

/** A gnome with a long hat and a white beard. */
export function gnome(p, x, y, z, hat, s = 1) {
  p.cone(.42 * s, 1.1 * s, 0x5a6b86, [x, y + .5 * s, z]); p.ball(.31 * s, 0xf2c9a4, [x, y + 1.05 * s, z]); p.cone(.3 * s, .66 * s, 0xffffff, [x, y + .74 * s, z + .16 * s], { r: [PI + .12, 0, 0] }); p.ball(.1 * s, 0xf0a07e, [x, y + 1.03 * s, z + .31 * s]);
  for (const d of [-1, 1]) p.ball(.045 * s, 0x20242e, [x + d * .13 * s, y + 1.13 * s, z + .26 * s]); p.ring(.3 * s, .075 * s, 0xffffff, [x, y + 1.24 * s, z], { r: [PI / 2, 0, 0] }); p.cone(.33 * s, .95 * s, hat, [x, y + 1.7 * s, z - .03 * s], { r: [-.1, 0, .12] }); p.ball(.11 * s, 0xffffff, [x - .06 * s, y + 2.18 * s, z - .08 * s]);
}

const W = 4.6, D = 2.8, EAVE = 2.95, RIDGE = 4.2, ZR = -.05, ZF = 2.02, ZB = -1.85;
/** One stall. at: [x, z, turn, size]; piles: wood, soft (snow, cloth, green), warm (what the lamps shine on); light: the list of bulbs. */
export function stall({ wood, soft, warm, light }, [x, z, turn, s], theme, { wall = 0x8a5230, cloth = 0xd8392c, bulbs = [0xffc36b] } = {}) {
  const t = GOODS[theme], at = new THREE.Vector3(), put = (a, b, c, col, size, calm) => { at.set(a, b, c).applyMatrix4(wood.at); light.put(at.x, at.y, at.z, col, size * s, calm); };
  for (const p of [wood, soft, warm]) p.place(x, 0, z, turn, s);
  // walls, posts, counter
  wood.box(W, EAVE, .12, wall, [0, EAVE / 2, -D / 2], { up: true }); const gable = tri();
  for (const d of [-1, 1]) { wood.box(.1, EAVE, D * .62, wall, [d * W / 2, EAVE / 2, -D * .19], { up: true }); wood.box(.1, 1.1, D * .4, wall, [d * W / 2, .55, D * .3], { up: true }); wood.box(.17, EAVE, .17, 0x6b3c20, [d * (W / 2 - .04), EAVE / 2, D / 2 + .02], { up: true }); wood.add(gable, wall, [d * W / 2 - .05, EAVE - .02, 0]); }
  wood.box(W, 1.06, .1, wall, [0, .53, D / 2 - .02], { up: true }); wood.box(W + .34, .1, .86, 0xc68a54, [0, 1.12, D / 2 - .12]); wood.box(W + .1, .2, .16, 0x6b3c20, [0, EAVE - .12, D / 2 + .02]);
  // the lit room
  const glowUp = (c, v) => { const k = 1 - Math.min(1, Math.hypot(v.x * 1.7, (v.y - .28) * 1.5)); c.multiplyScalar(.5 + 1.0 * Math.max(0, k)); };
  warm.add(plane(), 0xffb25c, [0, 2.05, -D / 2 + .09], { s: [W - .1, 1.85, 1], tint: glowUp }); for (const d of [-1, 1]) warm.add(plane(), 0xd98540, [d * (W / 2 - .07), 2.05, -.45], { r: [0, -d * PI / 2, 0], s: [D * .62, 1.85, 1] });
  for (const h of [1.75, 2.35]) { warm.box(W - .3, .06, .34, 0x9a5a2c, [0, h, -D / 2 + .26]); for (let i = 0; i < 9; i++) { const a = -W / 2 + .5 + i * .45; rnd() < .5 ? make.jar(warm, a, h + .03, -D / 2 + .28, .72, pick(SWEET)) : warm.ball(.13, pick(SWEET), [a, h + .16, -D / 2 + .28]); } }
  gnome(warm, rnd(-.7, .7), .95, -.12, t.hat, .92);
  for (let i = 0; i < 8; i++) t.put(warm, -W / 2 + .42 + i * (W - .84) / 7, 1.17, D / 2 - .06 + (i % 2 ? .1 : -.16), i);
  for (let i = 0; i < 7; i++) { const [k, q, c] = t.hang(i), a = -W / 2 + .5 + i * (W - 1) / 6, h = EAVE - .55 - (i % 2) * .16; warm.rod(.012, .4, 0xe9c46a, [a, h + .4, D / 2 - .02]); make[k](warm, a, h, D / 2, q, c); }
  // roof with snow
  const fz = ZF - ZR, bz = ZR - ZB, dy = RIDGE - EAVE, lf = Math.hypot(fz, dy), lb = Math.hypot(bz, dy), af = Math.atan2(dy, fz), ab = Math.atan2(dy, bz);
  wood.box(W + .6, .1, lf, 0x70412a, [0, (RIDGE + EAVE) / 2, ZR + fz / 2], { r: [af, 0, 0] }); wood.box(W + .6, .1, lb, 0x70412a, [0, (RIDGE + EAVE) / 2, ZR - bz / 2], { r: [-ab, 0, 0] });
  soft.add(snowSlab(W + .74, lf + .06, .3), SNOW, [0, RIDGE + .04, ZR], { r: [af, 0, 0] }); soft.add(snowSlab(W + .74, lb + .06, .3), SNOW, [0, RIDGE + .04, ZR], { r: [-ab, PI, 0] }); soft.rod(.17, W + .5, SNOW, [0, RIDGE + .19, ZR], { r: [0, 0, PI / 2] });
  // striped cloth under the edge of the roof, a green garland and a row of bulbs
  for (let i = 0; i < 12; i++) { const a = -W / 2 + (i + .5) * W / 12; warm.box(W / 12, .26, .05, i % 2 ? 0xfff3e0 : cloth, [a, EAVE - .17, ZF - .12]); warm.rod(W / 24, .05, i % 2 ? 0xfff3e0 : cloth, [a, EAVE - .3, ZF - .12], { r: [PI / 2, 0, 0] }); }
  for (let i = 0; i < 46; i++) { const a = -W / 2 - .25 + i * (W + .5) / 45, h = EAVE + .02 - .07 * Math.abs(Math.sin(i / 45 * PI * 4)); soft.cone(.1, .34, FIR[i % 3], [a, h, ZF + .02], { n: 5, r: [rnd(-1.2, 1.2), 0, rnd(.9, 2.2)] }); if (i % 6 === 3) soft.ball(.075, 0xd8261c, [a, h, ZF + .13]); }
  for (let i = 0; i < 13; i++) put(-W / 2 - .2 + i * (W + .4) / 12, EAVE - .02 - .07 * Math.abs(Math.sin(i / 12 * PI * 4)), ZF + .16, bulbs[i % bulbs.length], .62, .4);
  for (const d of [-1, 1]) for (let i = 1; i < 6; i++) put(d * (W / 2 + .36), EAVE + dy * i / 5, ZF - fz * i / 5 + .02, bulbs[i % bulbs.length], .55, .4);
  put(0, 2.4, .3, 0xff9a3c, 5.2, 1);
  for (let i = 0; i < 9; i++) if (rnd() < .75) soft.cone(.035, rnd(.16, .42), 0xcfe4ff, [-W / 2 - .2 + i * .6 + rnd(.2), EAVE - .1, ZF + .1], { n: 5, r: [PI, 0, 0] });
  // a drift of snow at the foot, and the sign
  for (let i = 0; i < 7; i++) soft.ball(rnd(.3, .55), SNOW, [-W / 2 + i * W / 6, -.06, D / 2 + .15], { s: [1.5, .42, 1] });
  warm.at.compose(at.set(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, turn, 0)), new THREE.Vector3(s, s, s)).multiply(new THREE.Matrix4().makeTranslation(0, RIDGE + .1, ZR + .35)); t.sign(warm);
}
let triG, planeG; const plane = () => planeG ??= new THREE.PlaneGeometry(1, 1, 8, 6);
const tri = () => triG ??= (() => { const s = new THREE.Shape(); s.moveTo(-ZF * .72, 0); s.lineTo(-ZB * .78, 0); s.lineTo(0, RIDGE - EAVE - .1); const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }); g.rotateY(PI / 2); return g; })();
