// Many small shapes joined into one mesh, so that a whole market is drawn in a few steps.
import * as THREE from './vendor/three.js';
export { THREE };

let seed = 7;
/** The same "random" numbers at every start: the market always looks the same. */
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd(a.length))];
/** A color as it is on the screen, for the shaders that write light directly. */
export const raw = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];

const PI = Math.PI, V = new THREE.Vector3(), C = new THREE.Color(), M = new THREE.Matrix4(), L = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), O = new THREE.Vector3(), NM = new THREE.Matrix3(), NL = new THREE.Matrix3();
const G = new Map(); export const kept = (k, make) => { let g = G.get(k); if (!g) G.set(k, g = make()); return g; };
const tones = new Map(), linear = h => { if (Array.isArray(h)) return h; let c = tones.get(h); if (!c) { C.set(h); tones.set(h, c = [C.r, C.g, C.b]); } return c; };
/** A color made lighter or darker. */
export const dim = (h, k) => linear(h).map(v => v * k);

/** 1 on a big screen, less on a phone, where everything is small. */
export const detail = { k: 1 };
export class Pile {
  /** lamp: shade by hand, as if a warm lamp hung in front of the shape. tile: how often the picture of the material fits into one unit. */
  constructor({ lamp = false, tile = [1, 1] } = {}) { this.lamp = lamp; this.tile = tile; this.fine = 1; this.at = new THREE.Matrix4(); this.shade = null; this.v = this.k = 0; this.P = new Float32Array(3e4); this.N = new Float32Array(3e4); this.C = new Float32Array(3e4); this.U = new Float32Array(2e4); this.I = new Uint32Array(3e4); }
  /** Where the next shapes stand. */
  place(x, y, z, ry = 0, s = 1) { this.at.compose(O.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0, 'XYZ')), S.setScalar(s)); return this; }
  room(n, m) {
    const more = (a, need) => { if (need <= a.length) return a; const b = new a.constructor(Math.max(need, a.length * 2)); b.set(a); return b; }, v = this.v + n;
    this.P = more(this.P, v * 3); this.N = more(this.N, v * 3); this.C = more(this.C, v * 3); this.U = more(this.U, v * 2); this.I = more(this.I, this.k + m);
  }
  /** uv: a function that gives [across, up, turned] for each corner, or [across, up, from, from]. tint(color, place in the shape) changes the color of a corner. */
  add(geo, color, [x, y, z], { r = [0, 0, 0], s = 1, uv = null, tint = null } = {}) {
    const g = geo.attributes, a = g.position.array, b = g.normal.array, c = g.color?.array, d = g.uv?.array, n = g.position.count, ix = geo.index?.array, m = ix ? ix.length : n; this.room(n, m);
    if (typeof s === 'number') S.setScalar(s); else S.set(...s); L.compose(O.set(x, y, z), Q.setFromEuler(E.set(r[0], r[1], r[2], r[3] ?? 'XYZ')), S); M.multiplyMatrices(this.at, L); NM.getNormalMatrix(M); if (this.lamp) NL.getNormalMatrix(L);
    const { P, N, C: K, U, I, v: from, tile } = this, e = M.elements, q = NM.elements, h = NL.elements, [cr, cg, cb] = linear(color), fn = typeof uv === 'function';
    for (let k = 0, o = from * 3, w = from * 2; k < n; k++, o += 3, w += 2) {
      const px = a[k * 3], py = a[k * 3 + 1], pz = a[k * 3 + 2], i = b[k * 3], j = b[k * 3 + 1], t = b[k * 3 + 2];
      P[o] = e[0] * px + e[4] * py + e[8] * pz + e[12]; P[o + 1] = e[1] * px + e[5] * py + e[9] * pz + e[13]; P[o + 2] = e[2] * px + e[6] * py + e[10] * pz + e[14];
      const nx = q[0] * i + q[3] * j + q[6] * t, ny = q[1] * i + q[4] * j + q[7] * t, nz = q[2] * i + q[5] * j + q[8] * t, len = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1); N[o] = nx * len; N[o + 1] = ny * len; N[o + 2] = nz * len;
      let R = cr, Y = cg, B = cb, f = 1; if (c) { R *= c[k * 3]; Y *= c[k * 3 + 1]; B *= c[k * 3 + 2]; } if (tint) { C.r = R; C.g = Y; C.b = B; tint(C, V.set(px, py, pz)); R = C.r; Y = C.g; B = C.b; }
      if (this.lamp) { const u = h[0] * i + h[3] * j + h[6] * t, v = h[1] * i + h[4] * j + h[7] * t, s = h[2] * i + h[5] * j + h[8] * t; f = .5 + .62 * Math.max(0, (u * .22 + v * .52 + s * .82) / (Math.hypot(u, v, s) || 1)); }
      if (this.shade) f *= this.shade(P[o], P[o + 1], P[o + 2]);
      K[o] = R * f; K[o + 1] = Y * f; K[o + 2] = B * f;
      if (!uv || !d) U[w] = U[w + 1] = 0; else if (fn) { const z = uv(k), u = d[k * 2] * z[0], v = d[k * 2 + 1] * z[1]; U[w] = (z[2] ? v : u) * tile[0] + (z[3] ?? 0); U[w + 1] = (z[2] ? u : v) * tile[1]; } else { U[w] = d[k * 2] * uv[0] * tile[0] + (uv[2] ?? 0); U[w + 1] = d[k * 2 + 1] * uv[1] * tile[1] + (uv[3] ?? 0); }
    }
    const flip = M.determinant() < 0; for (let k = 0; k < m; k++) { const j = flip ? k - k % 3 + 2 - k % 3 : k; I[this.k + k] = from + (ix ? ix[j] : j); } this.v += n; this.k += m; return this;
  }
  /** How finely things are made here and now: less for hidden things, and less on a small screen. */
  get f() { return this.fine * detail.k; }
  /** Round things get fewer sides where nobody can see them. */
  sides(n, least) { return Math.max(Math.min(n, least), Math.round(n * this.f)); }
  /** A board. up: the grain runs upwards. */
  box(w, h, d, color, at, o = {}) { const up = !!o.up, off = o.off ?? 0; return this.add(kept('box', () => new THREE.BoxGeometry(1, 1, 1)), color, at, { ...o, s: [w, h, d], uv: k => { const f = k >> 2; return f < 2 ? [d, h, up, off] : f < 4 ? [w, d, false, off] : [w, h, up, off]; } }); }
  ball(r, color, at, o = {}) { const n = this.sides(o.n ?? 14, 5); return this.add(kept('ball' + n, () => new THREE.SphereGeometry(1, n, Math.round(n * .7))), color, at, { ...o, s: o.s ? o.s.map(v => v * r) : r }); }
  rod(r, h, color, at, o = {}) { const n = this.sides(o.n ?? 12, 5); return this.add(kept('rod' + n, () => new THREE.CylinderGeometry(1, 1, 1, n)), color, at, { ...o, s: [r, h, r] }); }
  cone(r, h, color, at, o = {}) { const n = this.sides(o.n ?? 12, 5); return this.add(kept('cone' + n, () => new THREE.ConeGeometry(1, 1, n)), color, at, { ...o, s: [r, h, r] }); }
  ring(R, r, color, at, o = {}) { const arc = o.arc ?? PI * 2, t = (r / R).toFixed(2), n = this.sides(o.n ?? 28, 8), m = this.f < .7 ? 5 : 8; return this.add(kept(`ring${t} ${arc} ${n} ${m}`, () => new THREE.TorusGeometry(1, +t, m, n, arc)), color, at, { ...o, s: R }); }
  /** Something turned on a lathe: points are [radius, height] from the foot to the top. A point given twice makes a sharp edge. */
  turn(points, color, at, o = {}) { const n = this.sides(o.n ?? 18, 7); return this.add(kept('turn' + n + points.join(), () => lathe(points, n)), color, at, o); }
  /** A cord through these points. */
  cord(points, r, color, o = {}) { return this.add(tube(points, r, { ...o, n: this.sides(o.n ?? 6, 3), seg: this.sides(o.seg || Math.max(6, points.length * 4), 3) }), color, o.at ?? [0, 0, 0], o); }
  /** A soft cushion of snow, or any other low, rounded thing. Its foot is at the given place. */
  cushion(w, h, d, color, at, o = {}) { const low = this.f < .7; return this.add(low ? kept('cushion-', () => cushion(8, 2)) : kept('cushion', () => cushion()), color, at, { ...o, s: [w / 2, h, d / 2] }); }
  /** A round rod between two points. */
  bar(r, color, a, b, o = {}) { V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = V.length(); E.setFromQuaternion(Q.setFromUnitVectors(O.set(0, 1, 0), V.divideScalar(l)), 'XYZ'); return this.rod(r, l, color, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], { ...o, n: o.n ?? 6, r: [E.x, E.y, E.z] }); }
  /** Everything as one shape. */
  shape() {
    const g = new THREE.BufferGeometry(), put = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(a.slice(0, this.v * n), n)); put('position', this.P, 3); put('normal', this.N, 3); put('color', this.C, 3); put('uv', this.U, 2); g.setIndex(new THREE.BufferAttribute(this.I.slice(0, this.k), 1)); this.P = this.N = this.C = this.U = this.I = null; return g;
  }
  mesh(material, { cast = false, receive = false } = {}) {
    const m = new THREE.Mesh(this.shape(), material); m.castShadow = cast; m.receiveShadow = receive; return m;
  }
}

/* ---------- shapes ---------- */
/** A skin of nu by nv pieces: f(u, v, i, j) gives the place. color(u, v) gives every piece one clear color. face: which way an open skin looks. */
export function surf(nu, nv, f, { color = null, face = null } = {}) {
  const p = [], ix = [], uv = [], W = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { p.push(...f(i / nu, j / nv, i, j)); uv.push(i / nu, j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * W + i; ix.push(k, k + 1, k + W + 1, k, k + W + 1, k + W); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal.array;
  const same = (a, b) => Math.abs(p[a * 3] - p[b * 3]) + Math.abs(p[a * 3 + 1] - p[b * 3 + 1]) + Math.abs(p[a * 3 + 2] - p[b * 3 + 2]) < 1e-5, join = (a, b) => { if (!same(a, b)) return; let l = 0; const s = [0, 1, 2].map(k => { const v = n[a * 3 + k] + n[b * 3 + k]; l += v * v; return v; }); l = Math.sqrt(l) || 1; s.forEach((v, k) => { n[a * 3 + k] = n[b * 3 + k] = v / l; }); };
  for (let j = 0; j <= nv; j++) join(j * W, j * W + nu); for (let i = 0; i <= nu; i++) join(i, nv * W + i);
  // which side is outside
  let way = 0; const c = [0, 0, 0], q = p.length / 3; if (!face) for (let k = 0; k < p.length; k++) c[k % 3] += p[k] / q; for (let k = 0; k < p.length; k++) way += n[k] * (face ? face[k % 3] : p[k] - c[k % 3]);
  if (way < 0) { for (let k = 0; k < n.length; k++) n[k] = -n[k]; for (let k = 0; k < ix.length; k += 3) { const t = ix[k]; ix[k] = ix[k + 1]; ix[k + 1] = t; } g.setIndex(ix); }
  if (!color) return g;
  const h = g.toNonIndexed(), cs = new Float32Array(ix.length * 3); for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const t = linear(color((i + .5) / nu, (j + .5) / nv, i, j)); for (let e = 0; e < 6; e++, k += 3) { cs[k] = t[0]; cs[k + 1] = t[1]; cs[k + 2] = t[2]; } } h.setAttribute('color', new THREE.BufferAttribute(cs, 3)); return h;
}
export const lathe = (points, n = 18, o) => surf(n, points.length - 1, (u, v, i, j) => { const a = i % n / n * PI * 2, [r, y] = points[j]; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, o);
/** A cord. r: its radius, or a function of the way along it. color(around, along). twist: how far each piece turns, for the stripes of a candy cane. */
export function tube(points, r, { n = 6, seg = 0, closed = false, color = null, round = true, twist = 0 } = {}) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed), N = seg || Math.max(6, points.length * 4); path.arcLengthDivisions = N * 3; const at = path.getSpacedPoints(N), R = typeof r === 'function' ? r : () => r;
  const T = at.map((p, i) => at[closed ? (i + 1) % N : Math.min(N, i + 1)].clone().sub(at[closed ? (i - 1 + N) % N : Math.max(0, i - 1)]).normalize()), A = [], B = []; let a = Math.abs(T[0].y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  T.forEach((t, i) => { a = a.clone().addScaledVector(t, -a.dot(t)).normalize(); A[i] = a; B[i] = t.clone().cross(a); }); const cap = round && !closed ? 1 : 0;
  return surf(n, N + cap * 2, (u, v, i, j) => { const k = Math.min(N, Math.max(0, j - cap)), q = cap && (j === 0 || j === N + 2) ? 0 : R(k / N), w = i % n / n * PI * 2 + k * twist, x = Math.cos(w) * q, y = Math.sin(w) * q, p = at[k]; return [p.x + A[k].x * x + B[k].x * y, p.y + A[k].y * x + B[k].y * y, p.z + A[k].z * x + B[k].z * y]; }, { color });
}
/** A box with round edges. */
export function softBox(w, h, d, r = .05) {
  const g = new THREE.BoxGeometry(2, 2, 2, 5, 5, 5), p = g.attributes.position, n = g.attributes.normal, e = [w / 2 - r, h / 2 - r, d / 2 - r], v = [0, 0, 0];
  for (let i = 0; i < p.count; i++) { const c = [p.getX(i), p.getY(i), p.getZ(i)]; let l = 0; for (let k = 0; k < 3; k++) { v[k] = Math.sign(c[k]) * Math.max(0, (Math.abs(c[k]) - .2) / .8); l += v[k] * v[k]; } l = Math.sqrt(l) || 1; p.setXYZ(i, ...c.map((q, k) => Math.sign(q) * e[k] + v[k] / l * r)); n.setXYZ(i, v[0] / l, v[1] / l, v[2] / l); }
  return g;
}
/** A flat ribbon along these points. side: the direction in which it is wide; w: half its width, all along the way. */
export const strip = (points, side, w, { seg = 12, th = .012 } = {}) => { const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))); path.arcLengthDivisions = seg * 4; const at = path.getSpacedPoints(seg), W = new THREE.Vector3(...side).normalize(), N = at.map((p, i) => at[Math.min(seg, i + 1)].clone().sub(at[Math.max(0, i - 1)]).cross(W).normalize()); return surf(6, seg, (u, v, i, j) => { const a = i % 6 / 6 * PI * 2 + PI / 2, q = Math.sin(a) * w(j / seg), t = Math.cos(a) * th * 1.15, p = at[j], n = N[j]; return [p.x + W.x * q + n.x * t, p.y + W.y * q + n.y * t, p.z + W.z * q + n.z * t]; }); };
/** Snow blown against a wall: x along the wall, z away from it. */
export function drift(w, deep, high) { const a = rnd(9), n = Math.round(w * 7); return surf(n, 6, (u, v) => { const end = Math.min(1, Math.min(u, 1 - u) * w * 1.6), h = high * (.7 + .2 * Math.sin(u * w * 2.1 + a) + .1 * Math.sin(u * w * 5.3 + a * 2)) * Math.sqrt(end); return [(u - .5) * w, h * (1 - v) ** 1.7 * (1 + .1 * Math.sin(u * w * 9 + v * 5)) - v * .05, v * deep * (.75 + .25 * Math.sin(u * w * 3 + a)) * (.6 + .4 * end)]; }, { face: [0, 1, .3] }); }
/** How high the snow lies at this place of the market: flat in the middle, soft hills at the sides. */
export const ground = (x, z) => Math.min(1, Math.max(0, (Math.abs(x) - 4.4) / 3)) * (.2 + .16 * Math.sin(x * .9 + z * .5) * Math.sin(z * .7)) - .1;
function cushion(n = 12, m = 4) { const pw = (c, e) => Math.sign(c) * Math.abs(c) ** e; return surf(n, m, (u, v, i) => { const a = i % n / n * PI * 2 + PI / n, b = v * PI / 2, k = Math.cos(b) ** .45; return [pw(Math.cos(a), .5) * k, Math.sin(b), pw(Math.sin(a), .5) * k]; }); }
/** A smooth closed line through these points. */
export const curve = (points, n = 60) => new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true).getSpacedPoints(n).slice(0, n).map(p => [p.x, p.y]);
export const mirrored = half => [...half, ...half.filter(p => Math.abs(p[0]) > 1e-4).reverse().map(([x, y]) => [-x, y])];
/** A flat thing with soft edges, like a cookie: seen from the front only. edge: how much darker it is at the rim. */
export function puff(line, { depth = .2, round = .08, rings = 4, edge = 1 } = {}) {
  let q = line.map(p => new THREE.Vector2(...p)); if (THREE.ShapeUtils.area(q) < 0) q.reverse(); const n = q.length, no = q.map((p, i) => { const a = q[(i + n - 1) % n], b = q[(i + 1) % n], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.y - a.y) / l, (a.x - b.x) / l]; });
  const p = [], N = [], c = [], ix = [], row = (off, z, k, w) => q.forEach((v, i) => { p.push(v.x - no[i][0] * off, v.y - no[i][1] * off, z); N.push(no[i][0] * k, no[i][1] * k, w); const t = edge + (1 - edge) * Math.min(1, off / round); c.push(t, t, t); });
  row(0, 0, 1, 0); for (let k = 0; k <= rings; k++) { const a = k / rings * PI / 2; row(round * (1 - Math.cos(a)), depth - round + round * Math.sin(a), Math.cos(a), Math.sin(a)); } row(round, depth, 0, 1);
  for (let j = 0; j <= rings; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, b, b + n, a, b + n, a + n); }
  const f = (rings + 2) * n, inner = q.map((v, i) => new THREE.Vector2(v.x - no[i][0] * round, v.y - no[i][1] * round)); for (const t of THREE.ShapeUtils.triangulateShape(inner, [])) ix.push(f + t[0], f + t[1], f + t[2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g;
}
/** A flat shape cut out of thick dough or wood. */
export function cut(points, { depth = .22, bevel = .05, smooth = true } = {}) {
  const s = new THREE.Shape(), v = points.map(p => new THREE.Vector2(...p)); s.moveTo(v[0].x, v[0].y); if (smooth) s.splineThru([...v.slice(1), v[0]]); else v.slice(1).forEach(q => s.lineTo(q.x, q.y));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5 });
}
export const starPoints = (R, r = .45, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i * PI / n + PI / 2, q = i % 2 ? R * r : R; return [Math.cos(a) * q, Math.sin(a) * q]; });

/** Thick snow on a slope: x across, z down the slope. Soft at every edge, with a wavy lower edge. fine: how many pieces. */
export function snowSlab(w, len, th, fine = 1) {
  const nx = Math.round(26 * fine), nz = Math.round(9 * fine), p = [], ix = [], a = rnd(9), soft = t => { const k = Math.min(1, t); return Math.sqrt(1 - (1 - k) ** 2); };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / nz, wave = Math.sin(u * 13 + a) * .5 + Math.sin(u * 29 + a * 2) * .3 + (fine > 1 ? Math.sin(u * 61 + a * 3) * .16 : 0), l = len + (v > .5 ? wave * .11 * (v - .5) * 2 : 0), lump = fine > 1 ? .07 * Math.sin(u * 23 + v * 17 + a) * Math.sin(v * 11 - u * 9 + a * 2) : 0;
    p.push((u - .5) * w, th * soft(Math.min(u, 1 - u) * 13) * soft((1 - v) * 7) * (1 + .16 * Math.sin(u * 9 + v * 5 + a) + .1 * wave + lump) - .02, v * l);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; ix.push(k, k + nx + 1, k + 1, k + 1, k + nx + 1, k + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((x, i) => i % 3 === 1 ? [] : [x]), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

/* ---------- pictures of the materials ---------- */
const sheet = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const picture = (c, color = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
/** Turns a picture of heights (light is high) into one of slopes, for the light to play on. */
function slopes([c, x], k) {
  const w = c.width, h = c.height, d = x.getImageData(0, 0, w, h), a = d.data, z = new Float32Array(w * h); for (let i = 0; i < z.length; i++) z[i] = a[i * 4] * k / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, dx = z[j * w + (i + w - 1) % w] - z[j * w + (i + 1) % w], dy = z[(j + 1) % h * w + i] - z[(j + h - 1) % h * w + i], l = 127.5 / Math.sqrt(dx * dx + dy * dy + 1); a[o * 4] = 127.5 + dx * l; a[o * 4 + 1] = 127.5 + dy * l; a[o * 4 + 2] = 127.5 + l; a[o * 4 + 3] = 255; }
  x.putImageData(d, 0, 0); return picture(c, false);
}
const grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;
/** Flemish brickwork: a long and a short brick in turn. One picture is 2.3 units wide and 2.08 high. */
export function bricks() {
  const A = sheet(512), B = sheet(512), [, x] = A, [, y] = B, H = 32; x.fillStyle = '#fff4e4'; x.fillRect(0, 0, 512, 512); y.fillStyle = '#5a5a5a'; y.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let i = 0, a = r % 2 ? -64 : 0; a < 512; i++) { const w = i % 2 ? 43 : 85, k = rnd(.58, .98), warm = rnd(-.08, .1); for (const o of [0, 512]) { x.fillStyle = `rgb(${225 * k * (1 + warm)},${212 * k},${200 * k * (1 - warm)})`; x.fillRect(a + o + 2, r * H + 2.5, w - 4, H - 5); y.fillStyle = grey(rnd(170, 240)); y.beginPath(); y.roundRect(a + o + 2, r * H + 2.5, w - 4, H - 5, 4); y.fill(); } a += w; }
  for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(${rnd() < .5 ? '30,16,10' : '255,240,220'},${rnd(.04, .16)})`; x.beginPath(); x.arc(rnd(512), rnd(512), rnd(.6, 3), 0, 7); x.fill(); y.fillStyle = `rgba(0,0,0,${rnd(.05, .3)})`; y.beginPath(); y.arc(rnd(512), rnd(512), rnd(.6, 2.4), 0, 7); y.fill(); }
  return { map: picture(A[0]), relief: slopes(B, 2.4) };
}
/** Roof tiles in rows, each row over the next one. */
export function tiles() {
  const A = sheet(256), B = sheet(256), [, x] = A, [, y] = B, H = 32, W = 32; x.fillStyle = '#4a4a52'; x.fillRect(0, 0, 256, 256); y.fillStyle = '#000'; y.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { const a = i * W + (r % 2) * W / 2, v = rnd(130, 235), g = y.createLinearGradient(0, r * H, 0, r * H + H); g.addColorStop(0, '#333'); g.addColorStop(1, '#fff'); x.fillStyle = `rgb(${v},${v * .97},${v * .95})`; y.fillStyle = g; for (const c of [x, y]) { c.beginPath(); c.moveTo(a + 1.5, r * H); c.lineTo(a + 1.5, r * H + 20); c.quadraticCurveTo(a + W / 2, r * H + 38, a + W - 1.5, r * H + 20); c.lineTo(a + W - 1.5, r * H); c.fill(); } }
  return { map: picture(A[0]), relief: slopes(B, 2.2) };
}
/** Boards with dark gaps, grain, knots and nails: four to a unit. */
export function boards() {
  const A = sheet(512), B = sheet(512), [, x] = A, [, y] = B; x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512); y.fillStyle = '#d0d0d0'; y.fillRect(0, 0, 512, 512);
  for (let b = 0; b < 4; b++) {
    const o = b * 128, knots = Array.from({ length: 2 }, () => [rnd(40, 470), o + rnd(34, 94), rnd(5, 11)]); x.fillStyle = `rgba(60,30,10,${rnd(.02, .24)})`; x.fillRect(0, o, 512, 128);
    for (let k = 0; k < 30; k++) { const h = o + rnd(6, 122), q = rnd(6.28), a = rnd(.06, .24), w = rnd(.7, 2.6); x.strokeStyle = `rgba(50,24,8,${a})`; y.strokeStyle = `rgba(0,0,0,${a})`; x.lineWidth = y.lineWidth = w; for (const c of [x, y]) { c.beginPath(); for (let i = 0; i <= 512; i += 8) { let v = h + Math.sin(i / 512 * 6.283 + q) * 4; for (const [kx, ky, kr] of knots) { const d = Math.exp(-(((i - kx) / (kr * 3)) ** 2)); v += Math.sign(v - ky || 1) * d * kr * Math.max(0, 1 - Math.abs(v - ky) / 46); } c.lineTo(i, v); } c.stroke(); } }
    for (const [kx, ky, kr] of knots) for (const c of [x, y]) for (let e = 3; e > 0; e--) { c.fillStyle = `rgba(48,22,8,${.2 + (3 - e) * .12})`; c.beginPath(); c.ellipse(kx, ky, kr * e / 3 * 1.3, kr * e / 3, 0, 0, 7); c.fill(); }
    for (const nx of [18, 274]) for (const ny of [28, 100]) { x.fillStyle = 'rgba(20,14,12,.75)'; x.beginPath(); x.arc(nx, o + ny, 3.4, 0, 7); x.fill(); x.fillStyle = 'rgba(255,240,220,.5)'; x.beginPath(); x.arc(nx - 1, o + ny - 1.2, 1.1, 0, 7); x.fill(); y.fillStyle = '#fff'; y.beginPath(); y.arc(nx, o + ny, 3.4, 0, 7); y.fill(); }
    x.fillStyle = 'rgba(24,10,4,.85)'; x.fillRect(0, o, 512, 6); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(0, o + 7, 512, 3); y.fillStyle = '#000'; y.fillRect(0, o, 512, 7);
  }
  return { map: picture(A[0]), relief: slopes(B, 2.6) };
}
/** Fresh snow: small grains and soft dents. */
export function grains() {
  const B = sheet(256), [, y] = B; y.fillStyle = '#808080'; y.fillRect(0, 0, 256, 256); const dot = (n, a, b, k) => { for (let i = 0; i < n; i++) { const u = rnd(256), v = rnd(256), r = rnd(a, b), c = rnd() < .5 ? '0,0,0' : '255,255,255', o = rnd(k); for (const i of [0, 256]) for (const j of [0, -256]) { y.fillStyle = `rgba(${c},${o})`; y.beginPath(); y.arc(u - i, v + j, r, 0, 7); y.fill(); } } };
  dot(60, 12, 30, .1); dot(260, 3, 8, .16); dot(2600, .7, 2, .3); return slopes(B, 1.6);
}

/* ---------- small things under a lamp ---------- */
/** Light painted on a ball: every small thing takes its light from there, which costs a phone next to nothing. shine: 0 is cloth, 1 is glass. */
function lamplight(shine) {
  const n = 128, d = new Uint8Array(n * n * 4), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = v => { const l = Math.hypot(...v); return v.map(q => q / l); }, lamp = unit([-.35, .7, .62]), side = unit([.85, .1, .35]), low = unit([.1, -.8, .5]), blob = (r, at, wide, soft) => { const k = Math.hypot((r[0] - at[0]) / wide[0], (r[1] - at[1]) / wide[1]); return 1 - Math.min(1, Math.max(0, (k - 1) / soft)); };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    let x = (i + .5) / n * 2 - 1, y = (j + .5) / n * 2 - 1; const l = Math.hypot(x, y); if (l > .995) { x *= .995 / l; y *= .995 / l; } const z = Math.sqrt(1 - x * x - y * y), v = [x, y, z], r = [2 * z * x, 2 * z * y, 2 * z * z - 1], a = Math.max(0, dot(v, lamp)), b = Math.max(0, dot(v, side)), c = Math.max(0, dot(v, low)), rim = (1 - z) ** 3;
    const f = .2 + .62 * a + .14 * b, spec = shine ? shine * (.95 * blob(r, [-.42, .62], [.13, .16], .5) + .3 * blob(r, [.72, .1], [.07, .3], .8) + .16 * blob(r, [.1, -.78], [.5, .08], 1) + .16 * rim) : .05 * rim, o = (j * n + i) * 4;
    d[o] = 255 * Math.min(1, f + .1 * c + .1 * rim); d[o + 1] = 255 * Math.min(1, f * .94 + .06 * c + .08 * rim); d[o + 2] = 255 * Math.min(1, f * .84 + .05 * c + .14 * rim); d[o + 3] = 255 * Math.min(1, spec);
  }
  const t = new THREE.DataTexture(d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function lamplit(shine, o = {}) {
  const m = new THREE.MeshMatcapMaterial({ vertexColors: true, matcap: lamplight(shine), ...o }); m.color.setScalar(1.5);
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;', 'vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb + vec3(1., .92, .78) * matcapColor.a * 1.3;'); }; m.customProgramCacheKey = () => 'lamplit'; return m;
}

/** A soft dark spot, for the place where a thing stands. */
export function spot() { const [c, x] = sheet(64), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(16,8,24,.85)'); g.addColorStop(.45, 'rgba(16,8,24,.6)'); g.addColorStop(1, 'rgba(16,8,24,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return picture(c); }

/* ---------- several piles at once ---------- */
/** One pile for each material, all standing at the same place: a thing can be made of wood, glass and snow and is still put down in one go. */
export class Kit {
  constructor(piles, light) { Object.assign(this, piles); this.list = Object.values(piles); this.light = light; this.at = new THREE.Matrix4(); }
  to(m) { this.at.copy(m); for (const p of this.list) p.at.copy(m); return this; }
  place(x, y, z, ry = 0, s = 1) { return this.to(L.compose(O.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0, 'XYZ')), S.setScalar(s))); }
  /** Builds a thing at this place of the present one. o: size s and turns rx, ry, rz. */
  put(make, x, y, z, { s = 1, rx = 0, ry = 0, rz = 0 } = {}, ...args) { const old = this.at.clone(); this.to(M.multiplyMatrices(old, L.compose(O.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'YXZ')), S.setScalar(s)))); make(this, ...args); this.to(old); return this; }
  /** A heap of snow that follows the uneven ground. */
  heap(geo, x, z, ry = 0, uv = [1, 1]) { const g = geo.clone().rotateY(ry).translate(x, 0, z).applyMatrix4(this.at), p = g.attributes.position; if (!this.flat) for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - this.at.elements[13] + ground(p.getX(i), p.getZ(i))); const n = g.attributes.normal.array.slice(); g.computeVertexNormals(); const q = g.attributes.normal.array; let way = 0; for (let i = 0; i < q.length; i++) way += q[i] * n[i]; if (way < 0) for (let i = 0; i < q.length; i++) q[i] = -q[i]; this.snow.at.identity(); this.snow.add(g, 0xeef4ff, [0, 0, 0], { uv }); this.snow.at.copy(this.at); return this; }
  /** A dark spot on the uneven snow of the market. */
  shadow(w, d = w, x = 0, z = 0) { const g = new THREE.PlaneGeometry(w, d, 7, 7).rotateX(-PI / 2).translate(x, 0, z).applyMatrix4(this.at), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, ground(p.getX(i), p.getZ(i)) + .035); this.dark.at.identity(); this.dark.add(g, 0xffffff, [0, 0, 0], { uv: [1, 1] }); this.dark.at.copy(this.at); return this; }
  /** How finely the next things are made. */
  set fine(v) { for (const p of this.list) p.fine = v; }
  /** A light that shines at this place. */
  lamp(x, y, z, color, size, calm) { const v = new THREE.Vector3(x, y, z).applyMatrix4(this.at); this.light.put(v.x, v.y, v.z, color, size * this.at.getMaxScaleOnAxis(), calm); }
  /** The dark spot under a thing. */
  under(w, d = w, x = 0, z = 0, y = .006) { if (this.high) return this; this.dark.add(kept('floor', () => new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2)), 0xffffff, [x, y, z], { s: [w, 1, d], uv: [1, 1] }); return this; }
}
