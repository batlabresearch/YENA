// Santa in a sleigh pulled by Rudolph. Every 30 seconds they fly across the sky, once to the right and once to the left.
import { THREE, Pile, cut } from './build.js';

const PI = Math.PI, RED = 0xe23a2c, WHITE = 0xffffff, GOLD = 0xffc94a, SKIN = 0xf6c9a4, FUR = 0xa9693a, DARK = 0x33241c, CREAM = 0xe9c79a;
const EVERY = 30, FIRST = 4, LONG = 9, MID = 1.6, SPAN = 6.8;      // seconds, and the middle and length of the whole team in its own units
const SIDE = [[-1.55, .55], [-1.95, 1.55], [-1.75, 2.02], [-1.4, 1.75], [-1.1, 1.12], [-.2, .98], [.45, 1.2], [.8, 1.72], [1.15, 1.62], [1.12, 1], [.75, .45], [-.3, .3], [-1.1, .32]];

/** A rod from one point to another. */
function bar(p, r, color, a, b) { const x = b[0] - a[0], y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(x, y, z), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(x / l, y / l, z / l))); return p.rod(r, l, color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { r: [e.x, e.y, e.z] }); }

function sleigh(p) {
  p.add(cut(SIDE, { depth: 1.1, bevel: .13 }), GOLD, [0, 0, -.55]); p.add(cut(SIDE, { depth: 1.44, bevel: .02 }), RED, [0, 0, -.72]);
  for (const z of [-.6, .6]) { bar(p, .07, GOLD, [-1.75, -.05, z], [1.1, -.05, z]); p.ring(.34, .07, GOLD, [1.1, .29, z], { arc: PI * 1.15, r: [0, 0, -PI / 2] }); for (const x of [-1.05, .4]) bar(p, .055, GOLD, [x, -.05, z], [x + .08, .5, z]); }
  for (const [x, y] of [[-1.1, .78], [-.45, .68], [.2, .74]]) p.ball(.12, GOLD, [x, y, .76], { s: [1, 1, .4] });
  // the sack with presents
  p.ball(.72, 0x2f8f57, [-1.12, 1.72, 0], { s: [.92, 1, .9] }); p.box(.5, .5, .5, 0xffc62e, [-1.4, 2.42, .12], { r: [.2, .3, .25] }); p.box(.52, .12, .52, RED, [-1.4, 2.42, .12], { r: [.2, .3, .25] }); p.box(.44, .56, .44, 0x5fb4ff, [-.9, 2.46, -.16], { r: [-.1, .5, -.2] }); p.ball(.17, 0xff7fb0, [-1.08, 2.38, .42]);
}
function santa(p) {
  const x = .02; p.ball(.66, RED, [x, 1.5, 0], { s: [1, 1.08, .95] }); p.ring(.62, .09, DARK, [x, 1.4, 0], { r: [PI / 2, 0, 0] }); p.box(.2, .2, .1, GOLD, [x + .36, 1.4, .56], { r: [0, .57, 0] }); p.box(.17, .62, .1, WHITE, [x + .33, 1.8, .47], { r: [-.28, .6, 0] });
  p.ball(.39, SKIN, [x + .04, 2.42, .03]);                                                                              // he looks out of the picture a little, so that his face can be seen
  p.ball(.36, WHITE, [x + .18, 2.18, .2], { s: [1, .95, .9] }); p.ball(.27, WHITE, [x + .24, 1.96, .27]); for (const [a, b] of [[.16, .42], [.4, .22]]) p.ball(.13, WHITE, [x + a, 2.34, b], { s: [1.2, .7, 1] }); p.ball(.09, 0xf08f72, [x + .33, 2.45, .33]);
  for (const [a, b] of [[.12, .39], [.38, .2]]) p.ball(.05, DARK, [x + a, 2.55, b]);
  p.ring(.36, .11, WHITE, [x + .02, 2.7, .02], { r: [PI / 2, .12, 0] }); p.cone(.37, .72, RED, [x - .1, 3.04, 0], { r: [0, 0, .32] }); p.cone(.17, .5, RED, [x - .4, 3.2, 0], { r: [0, 0, 1.5] }); p.ball(.14, WHITE, [x - .68, 3.16, 0]);
  bar(p, .17, RED, [x + .3, 1.85, -.4], [x + .85, 1.75, -.2]); p.ball(.17, 0x2a7d4a, [x + .95, 1.76, -.18]);          // the hand that holds the reins
}
function rudolph(p) {
  p.ball(.66, FUR, [2.95, 1.3, 0], { s: [1.5, .88, .8] }); p.ball(.46, CREAM, [3, 1.08, 0], { s: [1.7, .8, 1] }); p.ball(.44, FUR, [3.62, 1.5, 0]); bar(p, .3, FUR, [3.6, 1.55, 0], [4.02, 2.25, 0]);
  p.ball(.44, FUR, [4.15, 2.42, 0], { s: [1.12, .95, .88] }); p.ball(.29, CREAM, [4.55, 2.26, 0], { s: [1.15, .85, 1] }); p.ball(.2, 0xff2a1c, [4.88, 2.36, 0]);
  for (const s of [-1, 1]) {
    p.ball(.1, WHITE, [4.3, 2.55, s * .34]); p.ball(.07, DARK, [4.34, 2.55, s * .4]); p.ball(.17, FUR, [3.86, 2.72, s * .42], { s: [.7, .5, 1.5], r: [s * .4, 0, 0] });
    const a = [4, 2.8, s * .16], b = [3.8, 3.3, s * .38], c = [3.98, 3.75, s * .52]; bar(p, .065, CREAM, a, b); bar(p, .06, CREAM, b, c); bar(p, .055, CREAM, b, [3.42, 3.52, s * .5]); bar(p, .05, CREAM, [3.88, 3.5, s * .45], [4.28, 3.62, s * .5]); for (const q of [b, c, [3.42, 3.52, s * .5], [4.28, 3.62, s * .5]]) p.ball(.065, CREAM, q);
  }
  p.ball(.2, WHITE, [1.98, 1.58, 0], { s: [1.1, .8, .8], r: [0, 0, -.5] }); p.ring(.36, .09, RED, [3.8, 1.88, 0], { r: [PI / 2 - .1, .5, 0] }); p.ball(.12, GOLD, [4.02, 1.62, .1]); p.ring(.56, .06, RED, [2.75, 1.3, 0], { r: [0, PI / 2, 0] }); p.ball(.09, GOLD, [2.75, 1.3, .57]);
  for (const s of [-1, 1]) { bar(p, .028, GOLD, [.98, 1.76, -.18], [2.75, 1.62, s * .5]); bar(p, .04, 0x8a4a2a, [1.05, .75, s * .56], [2.75, 1.15, s * .56]); bar(p, .028, GOLD, [2.75, 1.62, s * .5], [3.72, 1.95, s * .36]); }
}

function halo(color, size, at) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  const map = new THREE.CanvasTexture(c); if (!size) return map; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(size); s.position.set(...at); return s;
}

/** place(x, y): the point of the scene behind this place of the screen (0 to 1). */
export function team(place) {
  const root = new THREE.Group(), all = new THREE.Group(), deer = new THREE.Group(), paint = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }), solid = f => { const p = new Pile({ lamp: true }); p.place(0, 0, 0); f(p); return p.mesh(paint); };
  all.position.set(-MID, -1.5, 0); root.add(all); root.visible = false; all.add(solid(p => { sleigh(p); santa(p); }), deer); deer.add(solid(rudolph)); const nose = halo(0xff3a22, 1.7, [4.92, 2.36, .1]); deer.add(nose);
  const legs = [[3.55, .26, 0], [3.5, -.26, .5], [2.4, .26, 2.5], [2.35, -.26, 3]].map(([x, z, phase]) => { const g = new THREE.Group(); g.position.set(x, 1.05, z); g.add(solid(p => { bar(p, .13, FUR, [0, .05, 0], [.05, -.5, 0]); bar(p, .095, FUR, [.05, -.48, 0], [-.08, -.98, 0]); p.rod(.12, .17, DARK, [-.09, -1.04, 0]); })); deer.add(g); return [g, phase]; });
  const arm = new THREE.Group(); arm.position.set(-.38, 1.88, .42); arm.add(solid(p => { bar(p, .17, RED, [0, 0, 0], [-.42, .5, .2]); p.ball(.19, WHITE, [-.46, .55, .22]); p.ball(.19, 0x2a7d4a, [-.6, .74, .26]); })); all.add(arm);

  // gold dust behind the sleigh
  const N = 110, dust = Array.from({ length: N }, () => ({ age: 9, v: [0, 0, 0] })), geo = new THREE.BufferGeometry(), P = new Float32Array(N * 3), C = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const mat = new THREE.PointsMaterial({ map: halo(), size: .5, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), trail = new THREE.Points(geo, mat); trail.frustumCulled = false; trail.visible = false; const group = new THREE.Group(); group.add(root, trail);

  let t = 0, dir = 1, scale = 1, long = .4, low = .3, next = 0, left = 0; const a = new THREE.Vector3(), b = new THREE.Vector3();
  const path = (u, out) => { const x = -long * .62 + u * (1 + long * 1.24); return place(dir > 0 ? x : 1 - x, low - .135 * Math.sin(u * PI) + .008 * Math.sin(u * 26), out); };
  return {
    group, get flying() { return root.visible; },
    /** w, h: the screen; units: how wide the screen is at the place where they fly. */
    size(w, h, units) { const px = Math.min(w * .56, h * .42); long = px / w; low = w < h ? .335 : .3; scale = long * units / SPAN; mat.size = scale * .62; },
    update(dt) {
      t += dt; const n = Math.floor((t - FIRST) / EVERY), u = (t - FIRST - n * EVERY) / LONG, on = n >= 0 && u < 1; dir = n % 2 ? -1 : 1;
      if (on) {
        path(u, a); path(Math.min(1, u + .01), b); root.position.copy(a); root.scale.set(dir * scale, scale, scale); root.rotation.z = Math.atan2(b.y - a.y, Math.abs(b.x - a.x) + 1e-6) * .8 * dir;
        for (const [g, f] of legs) g.rotation.z = Math.sin(t * 9 + f) * .62 + .1; deer.position.y = Math.sin(t * 9) * .07; arm.rotation.z = Math.sin(t * 6) * .32 - .1; nose.scale.setScalar(1.6 + .35 * Math.sin(t * 5));
        for (left += dt * 34; left > 1; left--) { const d = dust[next++ % N], back = 1.6 + Math.random() * 1.9; d.age = 0; d.life = 1.3 + Math.random() * 1.3; d.x = a.x - dir * scale * back; d.y = a.y + scale * (Math.random() * 1.3 - 1.4); d.z = a.z + scale * (Math.random() - .5); d.v = [(Math.random() - .5) * scale * .8, -scale * (.35 + Math.random() * .7)]; d.c = Math.random(); }
      }
      root.visible = on; let some = false;
      dust.forEach((d, i) => { d.age += dt; const k = 1 - d.age / (d.life ?? 1); if (k <= 0) { C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 0; return; } some = true; d.x += d.v[0] * dt; d.y += d.v[1] * dt; P[i * 3] = d.x; P[i * 3 + 1] = d.y; P[i * 3 + 2] = d.z; const q = k * (.65 + .35 * Math.sin(t * 14 + i)); C[i * 3] = q; C[i * 3 + 1] = q * (.42 + .3 * d.c); C[i * 3 + 2] = q * (.06 + .2 * d.c); });
      trail.visible = some; geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = some;
    },
  };
}
