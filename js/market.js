// The Christmas market behind the cards: a street of stalls, the big tree, the old town, snow and fireworks.
import { THREE, Pile, cut, starPoints, snowSlab, woodTexture, rnd, pick, raw } from './build.js';
import { bulbs, snow, fireworks, setSize, setClock } from './lights.js';
import { stall, make, gnome } from './stalls.js';

const PI = Math.PI, SNOW = 0xeef4ff, NIGHT = 0x24306a, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the tree ---------- */
const TREE = { x: 0, z: -10, h: 12.4, r: 4.7 };
function tree(root, light, shine) {
  const g = new THREE.Group(); g.position.set(TREE.x, 0, TREE.z); root.add(g);
  // one twig: a fold with teeth, dark inside and with frost at the tips
  const p = [], n = [], c = [], N = 6, spine = i => [0, .05 - .26 * (i / N) ** 2, i / N], dark = [.02, .075, .045], mid = [.07, .27, .12], tip = [.42, .66, .6];
  const tri = (a, b, d, ca, cb, cd) => { p.push(...a, ...b, ...d); c.push(...ca, ...cb, ...cd); for (const v of [a, b, d]) { const x = Math.sign(v[0]) * .35; n.push(x, .88, .3); } };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = spine(i), b = spine(i + 1), k = (i + .5) / N, w = .32 * (1 - k) ** .7 + .06, t = [s * w, a[1] - .09, a[2] + .3]; s > 0 ? tri(a, t, b, k < .4 ? dark : mid, tip, mid) : tri(a, b, t, k < .4 ? dark : mid, mid, tip); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const put = [], R = t => TREE.r * (1 - t) ** .94 + .1, o = new THREE.Object3D(); o.rotation.order = 'YXZ';
  for (let l = 0, L = 38; l < L; l++) { const t = l / L, wide = R(t) * (.84 + .2 * (1 - (t * 9) % 1)), m = Math.max(5, Math.round(wide * 6.283 / .4)), len = .95 + 1.15 * (1 - t); for (let i = 0; i < m; i++) { const a = (i + rnd(.7)) / m * 6.283 + l; o.position.set(Math.sin(a) * (wide - len * .72), 1.15 + t * (TREE.h - 1.5) + rnd(-.1, .1), Math.cos(a) * (wide - len * .72)); o.rotation.set(.28 + rnd(.3) - t * .3, a, rnd(-.2, .2)); o.scale.set(len * 1.05, len, len * rnd(.88, 1.12)); o.updateMatrix(); put.push(o.matrix.clone()); } }
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), put.length), col = new THREE.Color(); put.forEach((q, i) => { m.setMatrixAt(i, q); m.setColorAt(i, col.setHSL(.4 + rnd(-.03, .03), .3, rnd(.62, .98))); }); m.castShadow = true; m.frustumCulled = false; g.add(m);
  const inner = new THREE.Mesh(new THREE.ConeGeometry(TREE.r * .8, TREE.h - 1.2, 24), new THREE.MeshLambertMaterial({ color: 0x0a2417 })); inner.position.y = 1 + (TREE.h - 1.2) / 2; g.add(inner);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, 1.6, 12), new THREE.MeshLambertMaterial({ color: 0x4a2c1a })); trunk.position.y = .8; g.add(trunk);
  // bulbs in a spiral, glass balls between them
  const warm = [0xffcf7a, 0xffcf7a, 0xffe2a6, 0xff6a4a, 0x6fd0ff, 0x8dffa8, 0xffcf7a, 0xff8fd0];
  for (let i = 0; i < 330; i++) { const t = (i / 330) ** 1.16 * .97, a = i * 2.39996, r = R(t) * (.9 + .14 * (1 - (t * 9) % 1)) + .06; light.put(TREE.x + Math.sin(a) * r, 1 + t * (TREE.h - 1.5), TREE.z + Math.cos(a) * r, warm[i % 8], i % 7 ? .62 : .95, .25); }
  const orb = [0xd8261c, 0xf0b429, 0x2f6fd0, 0xe9e4dc, 0xb02a7a, 0x1f9a8a], N2 = 74, balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhongMaterial({ shininess: 90, specular: 0xffffff, emissive: 0x201008 }), N2);
  for (let i = 0; i < N2; i++) { const t = ((i + .5) / N2) ** 1.1 * .9, a = i * 2.39996 + 1.1, r = R(t) * .98 + .1, s = .3 - .14 * t; o.rotation.set(0, 0, 0); o.position.set(Math.sin(a) * r, 1.1 + t * (TREE.h - 1.6) - .2, Math.cos(a) * r); o.scale.setScalar(s); o.updateMatrix(); balls.setMatrixAt(i, o.matrix); balls.setColorAt(i, col.set(orb[i % 6])); } balls.frustumCulled = false; g.add(balls);
  const top = new THREE.Mesh(cut(starPoints(1.02, .46), { depth: .2, bevel: .1, smooth: false }), new THREE.MeshBasicMaterial({ color: 0xffdf7a })); top.position.set(0, TREE.h + .45, 0); g.add(top); shine.put(TREE.x, TREE.h + .5, TREE.z + .6, 0xffc65a, 9, .8); shine.put(TREE.x, TREE.h + .5, TREE.z + .6, 0xfff0c0, 3.4, .5);
  return top;
}

/* ---------- the old town and the big wheel ---------- */
function house(p, warm, x, z, w, h, d, turn, wall, beam) {
  p.place(x, 0, z, turn); warm.place(x, 0, z, turn); const gable = w * .62, roof = new THREE.Shape(); roof.moveTo(-w / 2, 0); roof.lineTo(w / 2, 0); roof.lineTo(0, gable); const tri = new THREE.ExtrudeGeometry(roof, { depth: d, bevelEnabled: false });
  p.box(w, h, d, wall, [0, h / 2, 0]); p.add(tri, wall, [0, h, -d / 2]); const l = Math.hypot(w / 2, gable), a = Math.atan2(gable, w / 2);
  for (const s of [-1, 1]) p.add(snowSlab(d + .7, l + .5, .32), SNOW, [0, h + gable + .06, 0], { r: [a, s * PI / 2, 0, 'YXZ'] });
  const f = d / 2 + .03, bar = (bw, bh, bx, by, r = 0) => p.box(bw, bh, .1, beam, [bx, by, f], { r: [0, 0, r] }); for (let y = 2.6; y <= h + .1; y += 2.4) bar(w, .2, 0, y); for (const s of [-1, 1]) { bar(.2, h, s * (w / 2 - .1), h / 2); bar(.17, gable * .8, s * w * .17, h + gable * .36, s * .5); }
  const cols = Math.max(2, Math.round(w / 1.9)); for (let y = 1.4; y < h + gable * .5; y += 2.4) for (let i = 0; i < cols; i++) { const wx = y > h - .3 ? 0 : -w / 2 + (i + .5) * w / cols; if (y > h - .3 && i) break; const on = rnd() < .74; p.box(1.06, 1.36, .1, beam, [wx, y, f]); (on ? warm : p).box(.84, 1.12, .12, on ? pick([0xffc46a, 0xffb04a, 0xffd898]) : 0x27335c, [wx, y, f + .02]); (on ? warm : p).box(.07, 1.12, .14, on ? 0x8a4a1c : beam, [wx, y, f + .03]); (on ? warm : p).box(.84, .07, .14, on ? 0x8a4a1c : beam, [wx, y + .1, f + .03]); p.box(1.2, .14, .3, SNOW, [wx, y - .7, f + .06]); }
}
function town(root, light) {
  const p = new Pile(), warm = new Pile(), W = [0x7a5a68, 0x5f6a92, 0x8a6a5a, 0x5a7a86, 0x86597a, 0x6a6494], B = 0x3a2a34;
  [[-9.5, -21, 5.4, 6.6, 6, .3], [-15.2, -18.5, 5.6, 7.8, 6, .5], [-21, -15, 5.6, 6.4, 6, .7], [-27, -12, 6, 8, 6, .85], [9.6, -21, 5.6, 7.2, 6, -.3], [15.4, -18.2, 5.4, 6.2, 6, -.5], [21, -14.6, 6, 8, 6, -.7], [27, -11.4, 6, 6.6, 6, -.85], [-3.6, -26, 5.6, 7.4, 6, .08], [3, -26.6, 5.6, 6.2, 6, -.06], [-33, -24, 7, 9, 7, .5], [-17, -31, 7, 9.4, 7, .2], [18, -31, 7, 9, 7, -.2], [33, -24, 7, 9.6, 7, -.5]].forEach(([x, z, w, h, d, t], i) => house(p, warm, x, z, w, h, d, t, W[i % 6], B));
  // the church
  p.place(10.5, 0, -36, -.15); warm.place(10.5, 0, -36, -.15); p.box(4.6, 17, 4.6, 0x67688e, [0, 8.5, 0]); p.add(new THREE.ConeGeometry(3.7, 9.6, 4), 0x4c5a86, [0, 21.8, 0], { r: [0, PI / 4, 0] }); p.add(new THREE.ConeGeometry(3.4, 5, 4), SNOW, [0, 24.4, .05], { r: [0, PI / 4, 0], s: [.56, 1, .56] }); warm.rod(1.25, .16, 0xffe2a0, [0, 14.4, 2.34], { r: [PI / 2, 0, 0] }); warm.box(.13, .95, .1, 0x3a2414, [0, 14.75, 2.46]); warm.box(.72, .13, .1, 0x3a2414, [.3, 14.4, 2.46]); for (const x of [-.9, .9]) warm.box(.75, 2.2, .1, 0xffc46a, [x, 10, 2.32]);
  root.add(p.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }), { receive: true }), warm.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  // the wheel
  const wheel = new THREE.Group(); wheel.position.set(-17.5, 11, -37); root.add(wheel); const q = new Pile(), l = bulbs(.012), R = 9.2, cab = [];
  q.place(0, 0, 0); for (const z of [-.6, .6]) { q.ring(R, .13, 0x8f9ad0, [0, 0, z]); q.ring(R * .55, .09, 0x8f9ad0, [0, 0, z]); for (let i = 0; i < 6; i++) q.box(R * 2, .13, .1, 0x7f8ac4, [0, 0, z], { r: [0, 0, i * PI / 6] }); } q.rod(.8, 1.8, 0xd8392c, [0, 0, 0], { r: [PI / 2, 0, 0] });
  for (let i = 0; i < 60; i++) { const a = i / 60 * 2 * PI; l.put(Math.cos(a) * R, Math.sin(a) * R, .8, [0xffd36b, 0xff6a8a, 0x7fd8ff][i % 3], 1.5, .3); } for (let i = 0; i < 12; i++) for (let k = 1; k < 5; k++) { const a = i / 12 * 2 * PI; l.put(Math.cos(a) * R * k / 5, Math.sin(a) * R * k / 5, .8, 0xffe2a6, 1.05, .4); }
  wheel.add(q.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })), l.points());
  for (let i = 0; i < 12; i++) { const c = new Pile(); c.place(0, 0, 0); const k = [0xe8412f, 0xffc62e, 0x2fa866, 0x3f8fe0][i % 4]; c.box(1.7, .95, 1.5, k, [0, -1.25, 0]); c.box(.12, .9, .12, 0xdfe4ff, [-.7, -.4, 0]); c.box(.12, .9, .12, 0xdfe4ff, [.7, -.4, 0]); c.cone(1.25, .5, 0xffffff, [0, .15, 0], { n: 8 }); const m = c.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x1a1420 })); m.userData.a = i / 12 * 2 * PI; wheel.parent.add(m); cab.push(m); }
  const legs = new Pile(); legs.place(-17.5, 0, -37); for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) legs.box(.32, 12.2, .3, 0x8f9ad0, [s * 2.5, 5.6, z], { r: [0, 0, s * .43] }); root.add(legs.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })));
  return t => { wheel.rotation.z = t; for (const m of cab) { const a = m.userData.a + t; m.position.set(-17.5 + Math.cos(a) * R, 11 + Math.sin(a) * R, -37); } };
}

/* ---------- ground and sky ---------- */
function ground(root) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#f2f5ff'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const a = rnd(1024), b = rnd(1024), r = rnd(20, 90), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(150,170,225,${rnd(.05, .16)})`); g.addColorStop(1, 'rgba(150,170,225,0)'); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
  x.fillStyle = 'rgba(105,125,190,.42)'; for (let k = 0; k < 9; k++) { let a = rnd(420, 604), b = 1024, q = rnd(-.2, .2); for (let i = 0; i < 46; i++) { q += rnd(-.08, .08); a += Math.sin(q) * 12; b -= 21; x.beginPath(); x.ellipse(a + (i % 2 ? 7 : -7), b, 4.4, 7.6, q, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(130, 110, 130, 110); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i) - 18, side = Math.min(1, Math.max(0, (Math.abs(a) - 4.4) / 3)); p.setZ(i, b); p.setY(i, side * (.2 + .16 * Math.sin(a * .9 + b * .5) * Math.sin(b * .7)) - .1); uv.setXY(i, a / 40 + .5, -b / 40 + .4); }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t })); m.receiveShadow = true; root.add(m);
}
function sky(root) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { hot: { value: new THREE.Vector3() } }, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 hot; varying vec3 d; void main(){ float h=clamp(normalize(d).y,0.,1.); vec3 c=mix(vec3(.36,.30,.55),vec3(.16,.19,.44),smoothstep(0.,.16,h)); c=mix(c,vec3(.05,.075,.22),smoothstep(.1,.55,h)); c+=vec3(.42,.2,.1)*exp(-h*13.)*.55; c+=hot*(.05+.1*exp(-h*5.)); gl_FragColor=vec4(c,1.); }' }));
  m.renderOrder = -2; m.frustumCulled = false; root.add(m); const s = bulbs(0); for (let i = 0; i < 240; i++) { const a = rnd(-1.25, 1.25), h = .06 + rnd(.62), r = 160; s.put(Math.sin(a) * r * Math.cos(h), Math.sin(h) * r, -Math.cos(a) * r * Math.cos(h), pick([0xffffff, 0xdfe8ff, 0xfff0d8]), rnd(.7, 1.9), .4); } const q = s.points(); q.renderOrder = -1; root.add(q); return m.material.uniforms.hot.value;
}

/** Bulbs on a wire between two points. */
function wire(root, light, a, b, sag, n, colors) {
  const p = [], at = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let i = 0; i <= 40; i++) p.push(new THREE.Vector3(...at(i / 40))); root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: 0x131a38 })));
  for (let i = 1; i < n; i++) { const q = at(i / n); light.put(q[0], q[1] - .12, q[2], colors[i % colors.length], .82, .6); }
}
function snowman(soft, warm, x, z, s, turn) {
  soft.place(x, 0, z, turn, s); warm.place(x, 0, z, turn, s); soft.ball(.85, SNOW, [0, .7, 0]); soft.ball(.62, SNOW, [0, 1.82, 0]); soft.ball(.45, SNOW, [0, 2.7, 0]); soft.cone(.09, .5, 0xff7f1f, [0, 2.68, .62], { r: [PI / 2, 0, 0] }); for (const d of [-1, 1]) { soft.ball(.055, 0x15161c, [d * .16, 2.82, .41]); soft.rod(.035, 1, 0x4a2c1a, [d * .92, 2.05, 0], { r: [0, 0, d * -1.05] }); }
  for (const y of [1.6, 1.86, 2.1]) soft.ball(.06, 0x15161c, [0, y, .6 - Math.abs(y - 1.8) * .12]); for (let i = -2; i < 3; i++) soft.ball(.035, 0x15161c, [i * .075, 2.52 + i * i * .014, .42]); soft.ring(.42, .12, 0xd8392c, [0, 2.32, 0], { r: [PI / 2, 0, 0] }); soft.box(.2, .7, .1, 0xd8392c, [.26, 2, .48], { r: [-.1, 0, .12] }); soft.rod(.5, .07, 0x20242e, [0, 3.05, 0]); soft.rod(.33, .5, 0x20242e, [0, 3.32, 0]); soft.rod(.34, .12, 0xd8392c, [0, 3.15, 0]);
}

/** Builds everything on the canvas. The camera looks straight ahead; the picture is moved up or down instead, so that walls stay upright. */
export function market(cv) {
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .3, 400); scene.fog = new THREE.FogExp2(NIGHT, .0125);
  const hemi = new THREE.HemisphereLight(0x8fa6ff, 0x4a4a86, 1.5), moon = new THREE.DirectionalLight(0xb9c8ff, 1.5); moon.position.set(-14, 22, 14); moon.target.position.set(0, 0, -6); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 1, far: 70 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .05; scene.add(hemi, moon, moon.target);
  const light = bulbs(), shine = bulbs(.004), hot = sky(scene); ground(scene); const turnWheel = town(scene, light), star = tree(scene, light, shine);
  const piles = { wood: new Pile(), soft: new Pile(), warm: new Pile({ lamp: true }), light }, many = [0xffc36b, 0xff5a4a, 0x7fe08a, 0x6fc0ff, 0xffc36b, 0xff8fd0];
  const ROW = [[7.5, 4.6, 1.02], [8, -1.6, 1], [8.1, -7.9, .92], [7.6, -14.2, .7]], T = 1.32;
  [['rainbow', 'planet'], ['bread', 'dino'], ['star', 'candy'], ['candy', 'cocoa']].forEach((pair, i) => pair.forEach((k, j) => { const [x, z, a] = ROW[i], s = j ? 1 : -1; stall(piles, [s * x, z, -s * a, T], k, { wall: [0x8a5230, 0x7a4528, 0x96603a, 0x6e4026][(i * 2 + j) % 4], cloth: [0xd8392c, 0x2a8f57, 0x2f6fd0, 0xd8392c, 0xb5328a, 0x2a8f57, 0xe08a1c, 0xd8392c][i * 2 + j], bulbs: (i + j) % 2 ? many : [0xffc36b, 0xffd79a] }); }));
  const lamp = (x, z, c, k, y = 3) => { const l = new THREE.PointLight(c, k, 15, 1.8); l.position.set(x, y, z); scene.add(l); }; for (const s of [-1, 1]) { lamp(s * 4.9, 5.4, 0xffa552, 46); lamp(s * 5.2, -1, 0xffa552, 46); lamp(s * 5.2, -7.6, 0xffa552, 34); } lamp(0, -3.6, 0xffc070, 60, 5);
  for (const [z, h, sag] of [[2.6, 6.4, 1.3], [-3.6, 6.7, 1.2], [-9.4, 7, 1]]) { wire(scene, light, [-8.6, h, z], [8.6, h, z], sag, 22, many); for (const s of [-1, 1]) { piles.wood.place(s * 8.6, 0, z); piles.wood.rod(.09, h + .1, 0x2a2438, [0, h / 2, 0]); } }
  // in front: friends made of snow, gnomes, presents, small fir trees
  const { soft, warm } = piles; snowman(soft, warm, -4.6, 8.4, .62, .35); snowman(soft, warm, -5.7, 7.6, .44, .55); warm.place(4.7, 0, 8.3, -.4, .8); [[0, 0, 1.1, 0xd8392c, 0xffd04a], [1.05, .2, .85, 0x2a8f57, 0xfff0d0], [.45, -.8, 1, 0x2f6fd0, 0xffffff]].forEach(([x, z, s, a, b]) => make.gift(warm, x, 0, z, s, a, b)); make.gift(warm, .35, .88, -.05, .62, 0xf07ab0, 0xffffff); gnome(warm, -1, 0, .1, 0xd8392c, .92);
  for (const [x, z, s] of [[-11.6, 8, 1.3], [11.4, 8.2, 1.4], [-12.6, 1.6, 1.2], [12.6, 1.4, 1.25], [-4.9, -13.5, .8], [4.9, -13.5, .8], [-12.6, -5, 1.2], [12.7, -5, 1.2]]) { soft.place(x, 0, z, rnd(6), s); for (let i = 0; i < 5; i++) { const y = .7 + i * .62, w = 1.25 - i * .22; soft.cone(w, 1.15, [0x1d4a33, 0x235a3d][i % 2], [0, y, 0], { n: 11 }); soft.cone(w * .8, .5, SNOW, [0, y + .36, 0], { n: 11 }); } for (let i = 0; i < 12; i++) { const a = i * 2.4, t = i / 12; light.put(x + Math.cos(a) * 1.15 * (1 - t * .8) * s, (.5 + t * 3) * s, z + Math.sin(a) * 1.15 * (1 - t * .8) * s, many[i % 6], .55, .4); } }
  const map = woodTexture(); scene.add(piles.wood.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, map }), { cast: true, receive: true }), soft.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }), { cast: true, receive: true }), warm.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, fog: true }), { cast: true }), light.points(), shine.points());
  const Z = -62, works = fireworks(Z); scene.add(works.root); const flakes = snow(still ? 500 : 1500); scene.add(flakes);
  r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;

  let W = 1, H = 1, hz = .57, dpr = Math.min(devicePixelRatio || 1, 2), t = 0, last = 0, next = .4, on = true, side = 0, look = 0, slow = 0, frames = 0, half = false, odd = false; const base = new THREE.Color(0x8fa6ff);
  function resize() {
    W = innerWidth; H = innerHeight; const a = W / H, wide = Math.min(1, Math.max(0, (a - .62) / .8)); hz = .42 + .18 * wide; const half = Math.max(.385, .335 / a); cam.fov = 2 * Math.atan(half) * 180 / PI; cam.aspect = a; cam.position.set(0, 2.3, 20 + (1 - wide) * 5); flakes.material.uniforms.front.value = cam.position.z;
    cam.setViewOffset(W, H, 0, (.5 - hz) * H, W, H); r.setPixelRatio(dpr); r.setSize(W, H, false); setSize(H * dpr / (2 * half)); r.shadowMap.needsUpdate = true;
  }
  const V = new THREE.Vector3();
  /** A firework at this place of the screen. */
  function launch(sx, sy, k = 1) { cam.updateMatrixWorld(); V.set(sx / W * 2 - 1, 1 - sy / H * 2, .5).unproject(cam).sub(cam.position); const q = (Z - cam.position.z) / V.z; return V.z < 0 && works.launch(cam.position.x + V.x * q, Math.max(9, cam.position.y + V.y * q), k); }
  function step(dt) {
    t += dt; setClock(still ? t * .3 : t); look += (side - look) * Math.min(1, dt * 2.6); cam.position.x = look * 1.1 + (still ? 0 : Math.sin(t * .16) * .35); cam.rotation.y = -look * .018;
    star.rotation.y = Math.sin(t * .8) * .5; turnWheel(t * .07); works.update(dt); const g = works.glow; if (!still) { hemi.intensity = 1.5 + Math.min(1.3, g.power * .75); hemi.color.copy(base).lerp(V2.setRGB(...norm(g.color)), Math.min(.45, g.power * .3)); } hot.set(g.color.r, g.color.g, g.color.b).multiplyScalar(still ? .3 : 1);
    if ((next -= dt) < 0) { next = still ? 5 : .4 + Math.random() * .95; const m = Math.min(W, H); if (works.busy < (still ? 1 : 6)) launch(W * (.08 + Math.random() * .84), H * hz * (.15 + Math.random() * .36), W < H ? .8 : 1.16); }
    r.render(scene, cam);
  }
  const V2 = new THREE.Color(), norm = c => { const m = Math.max(c.r, c.g, c.b, .001); return [c.r / m, c.g / m, c.b / m]; };
  function loop(now) {
    if (!on) return; requestAnimationFrame(loop); if (half && (odd = !odd)) return; const dt = last ? (now - last) / 1000 : .016; last = now; step(Math.min(.05, dt));
    // a slower device gets a picture with fewer pixels, and a very slow one draws every other time, so that the cards still move smoothly
    if (++frames > 40 && dt < .5) { slow = slow * .96 + dt * .04; if (frames % 90 === 0 && slow > .026 && !half) { if (dpr > .8) { dpr = Math.max(.8, dpr * .8); resize(); } else half = true; frames = 0; slow = 0; } }
  }
  addEventListener('resize', () => { if (on) resize(); }); resize(); r.compile(scene, cam); requestAnimationFrame(loop);
  return {
    launch, step, turn: v => { side = v; }, get quality() { return dpr; },
    /** While an app is open nothing is drawn and the picture memory is given back. */
    rest(yes) { if (yes === !on) return; on = !yes; if (on) { last = 0; frames = 0; resize(); requestAnimationFrame(loop); } else r.setSize(1, 1, false); },
  };
}
