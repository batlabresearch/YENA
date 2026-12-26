// Many small shapes joined into one mesh, so that a whole market is drawn in a few steps.
import * as THREE from './vendor/three.js';
export { THREE };

let seed = 7;
/** The same "random" numbers at every start: the market always looks the same. */
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd(a.length))];
/** A color as it is on the screen, for the shaders that write light directly. */
export const raw = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

const V = new THREE.Vector3(), N = new THREE.Vector3(), C = new THREE.Color(), M = new THREE.Matrix4(), L = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), O = new THREE.Vector3(), NM = new THREE.Matrix3(), NL = new THREE.Matrix3();
const G = {};
const shared = (k, make) => G[k] ??= make();

export class Pile {
  /** lamp: shade by hand, as if a warm lamp hung in front of the shape. Used with a material that ignores light. */
  constructor({ lamp = false } = {}) { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.lamp = lamp; this.at = new THREE.Matrix4(); }
  /** Where the next shapes stand. */
  place(x, y, z, ry = 0, s = 1) { this.at.compose(O.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0, 'XYZ')), S.setScalar(s)); return this; }
  add(geo, color, [x, y, z], { r = [0, 0, 0], s = 1, uv = null, tint = null } = {}) {
    const g = geo.attributes, from = this.p.length / 3; if (typeof s === 'number') S.setScalar(s); else S.set(...s);
    L.compose(O.set(x, y, z), Q.setFromEuler(E.set(r[0], r[1], r[2], r[3] ?? 'XYZ')), S); M.multiplyMatrices(this.at, L); NM.getNormalMatrix(M); NL.getNormalMatrix(L);
    for (let k = 0; k < g.position.count; k++) {
      V.fromBufferAttribute(g.position, k); C.set(color); if (tint) tint(C, V); V.applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      N.fromBufferAttribute(g.normal, k); if (this.lamp) { V.copy(N).applyMatrix3(NL).normalize(); C.multiplyScalar(.5 + .62 * Math.max(0, V.x * .22 + V.y * .52 + V.z * .82)); }
      this.c.push(C.r, C.g, C.b); N.applyMatrix3(NM).normalize(); this.n.push(N.x, N.y, N.z);
      const f = uv?.(k), a = f ? g.uv.getX(k) * f[0] : 0, b = f ? g.uv.getY(k) * f[1] : 0; if (f?.[2]) this.u.push(b, a); else this.u.push(a, b);
    }
    if (geo.index) for (const k of geo.index.array) this.i.push(k + from); else for (let k = 0; k < g.position.count; k++) this.i.push(k + from);
    return this;
  }
  /** A board. up: the grain runs upwards. */
  box(w, h, d, color, at, o = {}) { const up = !!o.up; return this.add(shared('box', () => new THREE.BoxGeometry(1, 1, 1)), color, at, { ...o, s: [w, h, d], uv: k => { const f = k >> 2; return f < 2 ? [d, h, up] : f < 4 ? [w, d, false] : [w, h, up]; } }); }
  ball(r, color, at, o = {}) { return this.add(shared('ball', () => new THREE.SphereGeometry(1, 14, 10)), color, at, { ...o, s: o.s ? o.s.map(v => v * r) : r }); }
  rod(r, h, color, at, o = {}) { return this.add(shared('rod', () => new THREE.CylinderGeometry(1, 1, 1, 12)), color, at, { ...o, s: [r, h, r] }); }
  cone(r, h, color, at, o = {}) { const n = o.n ?? 12; return this.add(shared('cone' + n, () => new THREE.ConeGeometry(1, 1, n)), color, at, { ...o, s: [r, h, r] }); }
  ring(R, r, color, at, o = {}) { const arc = o.arc ?? Math.PI * 2, t = (r / R).toFixed(2); return this.add(shared(`ring${t} ${arc}`, () => new THREE.TorusGeometry(1, +t, 8, 28, arc)), color, at, { ...o, s: R }); }
  mesh(material, { cast = false, receive = false } = {}) {
    const g = new THREE.BufferGeometry(), put = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); put('position', this.p, 3); put('normal', this.n, 3); put('color', this.c, 3); put('uv', this.u, 2); g.setIndex(this.i);
    const m = new THREE.Mesh(g, material); m.castShadow = cast; m.receiveShadow = receive; return m;
  }
}

/** A flat shape cut out of thick dough or wood. */
export function cut(points, { depth = .22, bevel = .05, smooth = true } = {}) {
  const s = new THREE.Shape(), v = points.map(p => new THREE.Vector2(...p)); s.moveTo(v[0].x, v[0].y); if (smooth) s.splineThru([...v.slice(1), v[0]]); else v.slice(1).forEach(q => s.lineTo(q.x, q.y));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5 });
}
export const starPoints = (R, r = .45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n + Math.PI / 2, q = i % 2 ? R * r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });

/** Thick snow on a slope: x across, z down the slope. Soft at every edge, with a wavy lower edge. */
export function snowSlab(w, len, th) {
  const nx = 26, nz = 9, p = [], ix = [], a = rnd(9), soft = t => { const k = Math.min(1, t); return Math.sqrt(1 - (1 - k) ** 2); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / nz, wave = Math.sin(u * 13 + a) * .5 + Math.sin(u * 29 + a * 2) * .3, l = len + (v > .5 ? wave * .11 * (v - .5) * 2 : 0);
    p.push((u - .5) * w, th * soft(Math.min(u, 1 - u) * 13) * soft((1 - v) * 7) * (1 + .16 * Math.sin(u * 9 + v * 5 + a) + .1 * wave) - .02, v * l);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/** Boards with dark gaps, four to a unit. */
export function woodTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256);
  for (let b = 0; b < 4; b++) {
    const y = b * 64; x.fillStyle = `rgba(60,30,10,${rnd(.02, .22)})`; x.fillRect(0, y, 256, 64);
    for (let k = 0; k < 15; k++) { x.strokeStyle = `rgba(50,24,8,${rnd(.05, .2)})`; x.lineWidth = rnd(.6, 2); const h = y + rnd(4, 60), q = rnd(6.28); x.beginPath(); for (let i = 0; i <= 256; i += 16) x.lineTo(i, h + Math.sin(i / 256 * 6.283 + q) * 2.4); x.stroke(); }
    x.fillStyle = 'rgba(24,10,4,.8)'; x.fillRect(0, y, 256, 3.5); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, y + 4, 256, 2);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
