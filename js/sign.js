// "made by Limsview": a banner behind the sleigh, boards with bulbs on two roofs and glowing writing in the sky.
import { THREE } from './build.js';
import { glints, writing } from './lights.js';

const PI = Math.PI, SMALL = 'made by ', NAME = 'Limsview', still = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const ready = () => Promise.race([document.fonts.load('80px En', SMALL + NAME), new Promise(ok => setTimeout(ok, 1500))]).catch(() => { });

/** The words in the middle of a canvas, as large as room (0 to 1 of the width) allows. */
function words(w, h, room, high, paint) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); let px = h * high; x.textBaseline = 'alphabetic';
  const wide = q => { x.font = `${q * .74}px En,system-ui,sans-serif`; const a = x.measureText(SMALL).width; x.font = `${q}px En,system-ui,sans-serif`; return [a, x.measureText(NAME).width]; }; let [a, b] = wide(px); const k = Math.min(1, w * room / (a + b)); px *= k; [a, b] = wide(px);
  const left = (w - a - b) / 2, base = h * .5 + px * .3, write = (dx = 0, dy = 0, stroke = false) => { for (const [t, q, at] of [[SMALL, px * .74, left], [NAME, px, left + a]]) { x.font = `${q}px En,system-ui,sans-serif`; x[stroke ? 'strokeText' : 'fillText'](t, at + dx, base + dy); } };
  paint(x, write, px); return { c, left: left / w, right: (left + a + b) / w };
}
/** Gold letters on cloth or wood. */
function plate(w, h, room, high, deep, bright, edge) {
  return words(w, h, room, high, (x, write, px) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, bright); g.addColorStop(1, deep); x.fillStyle = g; x.fillRect(0, 0, w, h); edge(x, w, h);
    x.lineJoin = 'round'; x.strokeStyle = 'rgba(30,4,10,.75)'; x.lineWidth = px * .16; write(0, px * .035, true); const l = x.createLinearGradient(0, h * .5 - px * .45, 0, h * .5 + px * .4); l.addColorStop(0, '#fffbe2'); l.addColorStop(.5, '#ffd95c'); l.addColorStop(1, '#ffad1f'); x.fillStyle = l; write();
  });
}
/** Colors as painted, with a bright band that runs over the letters again and again. */
function shimmer(c, every, clock) {
  const map = new THREE.CanvasTexture(c); map.anisotropy = 8;
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: map }, clock, flip: { value: 0 } },
    vertexShader: 'attribute float shade; uniform float flip; varying vec2 u; varying float s; void main(){ u=vec2(mix(uv.x,1.-uv.x,flip),uv.y); s=shade; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map; uniform float clock; varying vec2 u; varying float s; void main(){ vec3 c=texture2D(map,u).rgb; float gold=smoothstep(.45,.75,c.g), p=fract(clock/${every.toFixed(1)})*2.2-.5, band=exp(-pow((u.x+u.y*.12-p)*9.,2.)); c=c*s+gold*(.1+.08*sin(clock*3.+u.x*30.))+band*(gold*vec3(.75,.7,.55)+.1); gl_FragColor=vec4(c,1.); }` });
}
const cloth = (nu, nv) => { const g = new THREE.PlaneGeometry(1, 1, nu, nv); g.setAttribute('shade', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };

/** The banner that the sleigh pulls. It hangs in the units of the sleigh; the pole stands at 0, 0, 0 and the cloth flies to the left. */
export const BANNER = 6.1;
export function banner(k, clock) {
  const L = 5.6, H = 1.06, N = 36, { c } = plate(1408, 268, .84, .56, '#8d0f1c', '#d4202c', (x, w, h) => { x.strokeStyle = '#ffc93f'; x.lineWidth = h * .035; x.strokeRect(-9, h * .085, w + 18, h * .83); x.lineWidth = h * .012; x.strokeRect(-9, h * .14, w + 18, h * .72); }), g = cloth(N, 3), mat = shimmer(c, 3.2, clock), flag = new THREE.Mesh(g, mat), P = g.attributes.position, S = g.attributes.shade; flag.frustumCulled = false;
  // swallow tail: the last piece of cloth is cut to a point
  const base = Array.from({ length: P.count }, (_, i) => { const v = P.getY(i), u = .5 - P.getX(i); return [u, v * H, u > .97 ? (u - .97) / .03 * (.25 - Math.abs(Math.abs(v) - .25)) * -1.1 : 0]; });
  const spark = glints(); for (let i = 0; i < 14; i++) spark.put(-.45 - (i * .618 % 1) * 4.9, ((i * .37 + .1) % 1 - .5) * .62, .14, i % 3 ? 0xfff2b8 : 0xffffff, 1.0); const stars = spark.points(), root = new THREE.Group(); root.add(flag, stars);
  const wave = (u, t) => Math.sin(u * 7.5 - t * 5) * .15 * Math.min(1, u * 2.4) * (still ? .4 : 1);
  return { root, turn(left) { mat.uniforms.flip.value = left ? 1 : 0; }, update(t) { base.forEach(([u, y, cut], i) => { const q = wave(u, t); P.setXYZ(i, -u * L - cut, y + q + u * -.12, Math.cos(u * 7.5 - t * 5) * .16 * Math.min(1, u * 2)); S.setX(i, 1 + .2 * Math.cos(u * 7.5 - t * 5 + .6) * Math.min(1, u * 3)); }); P.needsUpdate = S.needsUpdate = true; } };
}

/** A board with bulbs. k stands where the middle of the board is to be; root gets what shines. */
export function board(k, root, clock, w, h) {
  const { c } = plate(1024, Math.round(1024 * h / w), .88, .6, '#0c3a26', '#17613c', (x, a, b) => { x.strokeStyle = '#ffcf57'; x.lineWidth = b * .025; x.strokeRect(b * .09, b * .09, a - b * .18, b * .82); });
  k.wood.box(w + .2, h + .2, .1, 0x7a4528, [0, 0, -.07]); for (const s of [-1, 1]) { k.wood.box(.1, .95, .1, 0x6b3c20, [s * w * .36, -h * .5 - .25, -.12]); k.gloss.cord([[-w / 2 - .06, s * (h / 2 + .06), .0], [0, s * (h / 2 + .06), .0], [w / 2 + .06, s * (h / 2 + .06), .0]], .045, 0xf6b73c, { n: 8, seg: 4 }); k.gloss.cord([[s * (w / 2 + .06), -h / 2 - .06, .0], [s * (w / 2 + .06), 0, .0], [s * (w / 2 + .06), h / 2 + .06, .0]], .045, 0xf6b73c, { n: 8, seg: 4 }); for (const e of [-1, 1]) k.gloss.ball(.075, 0xf6b73c, [s * (w / 2 + .06), e * (h / 2 + .06), 0], { n: 12 }); }
  k.snow.cushion(w + .26, .13, .24, 0xeef4ff, [0, h / 2 + .13, -.05]);
  const n = 12, m = 3, lamp = (x, y, i) => { k.lamp(x, y, .1, i % 2 ? 0xffd27a : 0xff7a5a, .42, 0); k.gloss.ball(.04, i % 2 ? [2.4, 1.9, 1] : [2.4, .9, .7], [x, y, .05], { n: 8 }); }; for (let i = 0; i < n; i++) for (const s of [-1, 1]) lamp(((i + .5) / n - .5) * w, s * (h / 2 + .06), i + (s > 0)); for (let i = 0; i < m; i++) for (const s of [-1, 1]) lamp(s * (w / 2 + .06), ((i + .5) / m - .5) * h, i + (s > 0));
  const g = cloth(1, 1), face = new THREE.Mesh(g, shimmer(c, 4.4, clock)); face.scale.set(w, h, 1); const spark = glints(); for (let i = 0; i < 9; i++) spark.put(((i * .618 + .2) % 1 - .5) * w * .86, ((i * .37 + .3) % 1 - .5) * h * .7, .12, i % 3 ? 0xfff2b8 : 0xffffff, .8);
  const at = new THREE.Group(); at.applyMatrix4(k.at); at.add(face, spark.points()); root.add(at);
}

/** The words in the sky, written with sparks between two flights of Santa. place(x, y): the point behind this place of the screen. */
export function skywriting(place) {
  const { c } = words(1000, 150, .98, .8, (x, write) => { x.fillStyle = '#fff'; write(); }), d = c.getContext('2d').getImageData(0, 0, 1000, 150).data, dots = [], step = 5;
  for (let y = 0; y < 150; y += step) for (let x = 0; x < 1000; x += step) { const q = x + (y / step % 2) * step / 2 | 0; if (d[(y * 1000 + q) * 4 + 3] > 120) dots.push([q / 1000 - .5, (75 - y) / 1000]); }
  const w = writing(dots), EVERY = 30, FIRST = 17, LONG = 9; let t = 0, box = [.235, .15, .36], units = 1; w.points.visible = false;
  return {
    points: w.points, /** Where it is written now: 0 to 1 of the width, or null. */ get on() { return w.points.visible ? [box[0] - box[2] / 2, box[0] + box[2] / 2] : null; },
    /** u: how wide the screen is at that place; star: how far down the tip of the tree is, 0 to 1. Beside the tree on a wide screen, above the star on an upright one, or on its left where there is no room above. */
    size(W, H, u, star) { units = u; if (W < H) { const top = (18 + Math.max(48, Math.min(74, .084 * W)) + 6) / H, room = Math.min(.88, (star - top) * H / (W * .115)); box = room > .55 ? [.5, (star + top) / 2, room] : [.23, star + .03, .4]; } else box = [.235, .15, .36]; w.points.scale.setScalar(u * box[2]); w.fit(u * box[2] * .008); },
    update(dt) { t += dt; const a = t - FIRST - Math.floor((t - FIRST) / EVERY) * EVERY; if (!(w.points.visible = t > FIRST && a < LONG)) return; place(box[0], box[1], w.points.position); w.age(a, LONG); },
  };
}
