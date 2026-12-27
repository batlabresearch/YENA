// The Christmas market behind the cards: a street of stalls, the big tree, the old town, snow and fireworks.
import { THREE, Pile, Kit, cut, starPoints, boards, grains, spot as blob, lamplit, ground as height, detail, rnd, pick } from './build.js';
import { team } from './santa.js';
import { bulbs, snow, fireworks, setSize, setClock, clock } from './lights.js';
import { make } from './goods.js';
import { stall } from './stalls.js';
import { snowman, fir, post } from './friends.js';
import { town } from './town.js';
import { ready, board, skywriting } from './sign.js';

const PI = Math.PI, NIGHT = 0x24306a, still = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- the tree ---------- */
const STAR = 14.1, TREE = { x: 0, z: -10, h: 12.4, r: 4.7 };
function tree(root, light, shine) {
  const g = new THREE.Group(); g.position.set(TREE.x, 0, TREE.z); root.add(g);
  // one twig: a fold with teeth, dark inside and with frost at the tips
  const p = [], n = [], c = [], N = 6, spine = i => [0, .05 - .26 * (i / N) ** 2, i / N], dark = [.02, .075, .045], mid = [.07, .27, .12], tip = [.42, .66, .6];
  const tri = (a, b, d, ca, cb, cd) => { p.push(...a, ...b, ...d); c.push(...ca, ...cb, ...cd); for (const v of [a, b, d]) { const x = Math.sign(v[0]) * .35; n.push(x, .88, .3); } };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) { const a = spine(i), b = spine(i + 1), k = (i + .5) / N, w = .32 * (1 - k) ** .7 + .06, t = [s * w, a[1] - .09, a[2] + .3]; s > 0 ? tri(a, t, b, k < .4 ? dark : mid, tip, mid) : tri(a, b, t, k < .4 ? dark : mid, mid, tip); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  const put = [], R = t => TREE.r * (1 - t) ** .94 + .1, o = new THREE.Object3D(); o.rotation.order = 'YXZ';
  for (let l = 0, L = 38; l < L; l++) { const t = l / L, wide = R(t) * (.84 + .2 * (1 - (t * 9) % 1)), m = Math.max(5, Math.round(wide * 6.283 / .4)), len = .95 + 1.15 * (1 - t); for (let i = 0; i < m; i++) { const a = (i + rnd(.7)) / m * 6.283 + l; o.position.set(Math.sin(a) * (wide - len * .72), 1.15 + t * (TREE.h - 1.5) + rnd(-.1, .1), Math.cos(a) * (wide - len * .72)); o.rotation.set(.28 + rnd(.3) - t * .3, a, rnd(-.2, .2)); o.scale.set(len * 1.05, len, len * rnd(.88, 1.12)); o.updateMatrix(); if (Math.cos(a) > -.3) put.push(o.matrix.clone()); } }
  const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), put.length), col = new THREE.Color(); put.forEach((q, i) => { m.setMatrixAt(i, q); m.setColorAt(i, col.setHSL(.4 + rnd(-.03, .03), .3, rnd(.62, .98))); }); m.castShadow = true; m.frustumCulled = false; g.add(m);
  const inner = new THREE.Mesh(new THREE.ConeGeometry(TREE.r * .8, TREE.h - 1.2, 24), new THREE.MeshLambertMaterial({ color: 0x0a2417 })); inner.position.y = 1 + (TREE.h - 1.2) / 2; g.add(inner);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, 1.6, 12), new THREE.MeshLambertMaterial({ color: 0x4a2c1a })); trunk.position.y = .8; g.add(trunk);
  // bulbs in a spiral, glass balls between them
  const warm = [0xffcf7a, 0xffcf7a, 0xffe2a6, 0xff6a4a, 0x6fd0ff, 0x8dffa8, 0xffcf7a, 0xff8fd0];
  for (let i = 0; i < 330; i++) { const t = (i / 330) ** 1.16 * .97, a = i * 2.39996, r = R(t) * (.9 + .14 * (1 - (t * 9) % 1)) + .06; light.put(TREE.x + Math.sin(a) * r, 1 + t * (TREE.h - 1.5), TREE.z + Math.cos(a) * r, warm[i % 8], i % 7 ? .62 : .95, .25); }
  const orb = [0xd8261c, 0xf0b429, 0x2f6fd0, 0xe9e4dc, 0xb02a7a, 0x1f9a8a], N2 = 74, front = Array.from({ length: N2 }, (_, i) => i).filter(i => Math.cos(i * 2.39996 + 1.1) > -.3), balls = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), new THREE.MeshPhongMaterial({ shininess: 90, specular: 0xffffff, emissive: 0x201008 }), front.length);
  for (const [n, i] of front.entries()) { const t = ((i + .5) / N2) ** 1.1 * .9, a = i * 2.39996 + 1.1, r = R(t) * .98 + .1, s = .3 - .14 * t; o.rotation.set(0, 0, 0); o.position.set(Math.sin(a) * r, 1.1 + t * (TREE.h - 1.6) - .2, Math.cos(a) * r); o.scale.setScalar(s); o.updateMatrix(); balls.setMatrixAt(n, o.matrix); balls.setColorAt(n, col.set(orb[i % 6])); } balls.frustumCulled = false; g.add(balls);
  const top = new THREE.Mesh(cut(starPoints(1.02, .46), { depth: .2, bevel: .1, smooth: false }), new THREE.MeshBasicMaterial({ color: 0xffdf7a })); top.position.set(0, TREE.h + .45, 0); g.add(top); shine.put(TREE.x, TREE.h + .5, TREE.z + .6, 0xffc65a, 9, .8); shine.put(TREE.x, TREE.h + .5, TREE.z + .6, 0xfff0c0, 3.4, .5);
  return top;
}

/* ---------- ground and sky ---------- */
function ground(root) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#f2f5ff'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const a = rnd(1024), b = rnd(1024), r = rnd(20, 90), k = rnd(.05, .16); for (const u of [a - 1024, a, a + 1024]) for (const v of [b - 1024, b, b + 1024]) if (u > -r && u < 1024 + r && v > -r && v < 1024 + r) { const g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, `rgba(150,170,225,${k})`); g.addColorStop(1, 'rgba(150,170,225,0)'); x.fillStyle = g; x.fillRect(u - r, v - r, r * 2, r * 2); } }
  x.fillStyle = 'rgba(105,125,190,.42)'; for (let k = 0; k < 9; k++) { let a = rnd(420, 604), b = 1024, q = rnd(-.2, .2); for (let i = 0; i < 46; i++) { q += rnd(-.08, .08); a += Math.sin(q) * 12; b -= 21; x.beginPath(); x.ellipse(a + (i % 2 ? 7 : -7), b, 4.4, 7.6, q, 0, 7); x.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const g = new THREE.PlaneGeometry(130, 110, 130, 110); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i) - 18; p.setZ(i, b); p.setY(i, height(a, b)); uv.setXY(i, a / 40 + .5, -b / 40 + .4); }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; g.computeVertexNormals(); const fine = grains(); fine.repeat.set(13, 13); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, normalMap: fine, normalScale: new THREE.Vector2(.45, .45) })); m.receiveShadow = true; root.add(m);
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

/** The page stays alive while the market is built: a pause as soon as some work has been done. */
let mark = 0; const breath = () => performance.now() - mark < 12 ? null : new Promise(ok => setTimeout(() => { mark = performance.now(); ok(); }));
/** Builds everything on the canvas. The camera looks straight ahead; the picture is moved up or down instead, so that walls stay upright. */
export async function market(cv) {
  if (Math.min(innerWidth, innerHeight) < 600) detail.k = .68;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .3, 400); scene.fog = new THREE.FogExp2(NIGHT, .0125);
  const hemi = new THREE.HemisphereLight(0x8fa6ff, 0x4a4a86, 1.5), moon = new THREE.DirectionalLight(0xb9c8ff, 1.5); moon.position.set(-14, 22, 14); moon.target.position.set(0, 0, -6); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 1, far: 70 }); moon.shadow.bias = -.0008; moon.shadow.normalBias = .05; scene.add(hemi, moon, moon.target);
  const light = bulbs(), shine = bulbs(.004), hot = sky(scene); ground(scene); const star = tree(scene, light, shine);
  const k = new Kit({ wood: new Pile(), soft: new Pile(), snow: new Pile({ tile: [.55, .55] }), matte: new Pile(), gloss: new Pile(), glass: new Pile(), dark: new Pile() }, light), many = [0xffc36b, 0xff5a4a, 0x7fe08a, 0x6fc0ff, 0xffc36b, 0xff8fd0];
  const ROW = [[10, 1, .92], [9.6, -9.4, .78]], T = 1.12;      // only four stalls, with room between them
  for (const [i, pair] of [['candy', 'cocoa'], ['star', 'bread']].entries()) for (const [j, kind] of pair.entries()) { const [x, z, a] = ROW[i], s = j ? 1 : -1; for (const _ of stall(k, [s * x, z, -s * a, T], kind, { wall: [0x8a5230, 0x7a4528, 0x96603a, 0x6e4026][(i * 2 + j) % 4], cloth: [0xd8291e, 0x1f7a48, 0x1f7a48, 0xd8291e][i * 2 + j], bulbs: (i + j) % 2 ? many : [0xffc36b, 0xffd79a], fine: 1 - i * .5 })) await breath(); }
  const lamp = (x, z, c, k, y = 3) => { const l = new THREE.PointLight(c, k, 15, 1.8); l.position.set(x, y, z); scene.add(l); }; for (const s of [-1, 1]) { lamp(s * 6.8, 2.4, 0xffa552, 46); lamp(s * 6.8, -7.6, 0xffa552, 36); } lamp(0, -3.6, 0xffc070, 60, 5);
  for (const [z, h, sag] of [[-4.4, 7, 1.1]]) { wire(scene, light, [-8.6, h, z], [8.6, h, z], sag, 22, many); for (const s of [-1, 1]) { k.place(s * 8.6, height(s * 8.6, z), z); post(k, h); } }
  // in front: a snowman and presents, which move closer on a narrow screen; small fir trees
  const pals = [(q => { q.place(0, 0, 0, .4, .74); q.flat = true; snowman(q); }), (q => { q.place(0, 0, 0, -.4, .85); q.high = true; q.put(make.gift, 0, 0, 0, { s: 1.1 }, 0xcf2a22, 0xf0b13c, { kind: 1, snow: true }); q.put(make.gift, 1.12, 0, .25, { s: .82, ry: .35 }, 0x1f7a48, 0xfff0d0, { kind: 2, snow: true }); })].map(f => { const q = new Kit({ snow: new Pile({ tile: [.55, .55] }), matte: new Pile(), gloss: new Pile() }, light); f(q); return q; }); await breath();
  for (const [x, z, s] of [[-10.2, -4.4, 1.15], [10.2, -4.4, 1.15], [-6.4, -14.5, .9], [6.4, -14.5, .9]]) { k.place(x, height(x, z), z, rnd(6), s); k.fine = .5; fir(k, light, many); k.fine = 1; await breath(); }
  const glowing = new THREE.Vector3(); for (const _ of town(scene, light, glowing)) await breath();
  // who made it: a board with bulbs on the roofs of the two stalls in front
  await ready(); for (const s of [-1, 1]) { k.place(s * ROW[0][0], 0, ROW[0][1], -s * ROW[0][2], T); k.put(q => board(q, scene, clock, 3.3, .62), -s * .5, 4.08, 1.35, { rx: -.12 }); } await breath();
  const plank = boards(), both = { cast: true, receive: true }, white = new THREE.MeshLambertMaterial({ vertexColors: true, normalMap: grains(), normalScale: new THREE.Vector2(.7, .7) }), cloth = lamplit(0, { side: THREE.DoubleSide }), shiny = lamplit(1); await breath(); scene.add(k.wood.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, map: plank.map, normalMap: plank.relief }), both), k.soft.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }), both)); await breath();
  scene.add(k.snow.mesh(white, both), k.matte.mesh(cloth, { cast: true }), k.gloss.mesh(shiny, { cast: true })); const [man, gifts] = pals.map(q => { const g = new THREE.Group(); g.add(q.snow.mesh(white, both), q.matte.mesh(cloth, { cast: true }), q.gloss.mesh(shiny, { cast: true })); scene.add(g); return g; }), stand = (g, x, z, s = 1) => { g.position.set(x, height(x, z) - .02, z); g.scale.setScalar(s); }; await breath();
  const glass = k.glass.mesh(lamplit(1.6, { transparent: true, opacity: .2, depthWrite: false })), dark = k.dark.mesh(new THREE.MeshBasicMaterial({ map: blob(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); dark.renderOrder = 1; glass.renderOrder = 2; scene.add(dark, glass, light.points(), shine.points());
  const Z = -62, works = fireworks(Z); scene.add(works.root); const flakes = snow(still ? 350 : 850); scene.add(flakes); const FLY = -4, made = team(spot); let part = made.next(); while (!part.done) { await breath(); part = made.next(); } const santa = part.value; scene.add(santa.group); const words = skywriting(spot); scene.add(words.points);
  r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;

  const V = new THREE.Vector3(); let W = 1, H = 1, hz = .57, dpr = Math.min(devicePixelRatio || 1, 2), t = 0, last = 0, next = .4, on = true, side = 0, look = 0, slow = 0, frames = 0, half = false, odd = false; const base = new THREE.Color(0x8fa6ff);
  function resize() {
    W = innerWidth; H = innerHeight; const a = W / H, wide = Math.min(1, Math.max(0, (a - .62) / .8)); hz = .42 + .18 * wide; const half = Math.max(.385, .335 / a); cam.fov = 2 * Math.atan(half) * 180 / PI; cam.aspect = a; cam.position.set(0, 2.3, 20 + (1 - wide) * 5); flakes.material.uniforms.front.value = cam.position.z; const n = 1 - wide, f = Math.min(1, n * 1.15); stand(man, -6.9 + f * 4.05, 5.4 + f * 7.9, 1 - f * .22); stand(gifts, 7 - f * 4.35, 5.2 + f * 7.3, 1 - f * .3);
    cam.setViewOffset(W, H, 0, (.5 - hz) * H, W, H); r.setPixelRatio(dpr); r.setSize(W, H, false); setSize(H * dpr / (2 * half)); santa.size(W, H, 2 * half * a * (cam.position.z - FLY)); cam.updateMatrixWorld(); words.size(W, H, 2 * half * a * (cam.position.z - FLY), .5 - V.set(TREE.x, STAR, TREE.z).project(cam).y / 2); r.shadowMap.needsUpdate = true;
  }
  function spot(x, y, out) { V.set(x * 2 - 1, 1 - y * 2, .5).unproject(cam).sub(cam.position); return out.copy(cam.position).addScaledVector(V, (FLY - cam.position.z) / V.z); }
  /** A firework at this place of the screen. */
  function launch(sx, sy, k = 1) { cam.updateMatrixWorld(); V.set(sx / W * 2 - 1, 1 - sy / H * 2, .5).unproject(cam).sub(cam.position); const q = (Z - cam.position.z) / V.z; return V.z < 0 && works.launch(cam.position.x + V.x * q, Math.max(9, cam.position.y + V.y * q), k); }
  function step(dt, real = dt) {
    t += dt; setClock(still ? t * .3 : t); look += (side - look) * Math.min(1, dt * 2.6); cam.position.x = look * 1.1 + (still ? 0 : Math.sin(t * .16) * .35); cam.rotation.y = -look * .018;
    star.rotation.y = Math.sin(t * .8) * .5; works.update(dt); const g = works.glow; if (!still) { hemi.intensity = 1.5 + Math.min(1.3, g.power * .75); hemi.color.copy(base).lerp(V2.setRGB(...norm(g.color)), Math.min(.45, g.power * .3)); } hot.set(g.color.r, g.color.g, g.color.b).multiplyScalar(still ? .3 : 1); glowing.copy(hot);
    if ((next -= dt) < 0) { next = still ? 5 : 1.1 + Math.random() * 1.5; const q = words.on, x = .08 + Math.random() * .84; if (works.busy < (still ? 1 : 3) && !(q && x > q[0] - .06 && x < q[1] + .06)) launch(W * x, H * hz * (.15 + Math.random() * .36), W < H ? .8 : 1.16); }
    cam.updateMatrixWorld(); santa.update(real); words.update(real); r.render(scene, cam);
  }
  const V2 = new THREE.Color(), norm = c => { const m = Math.max(c.r, c.g, c.b, .001); return [c.r / m, c.g / m, c.b / m]; };
  function loop(now) {
    if (!on) return; requestAnimationFrame(loop); if (half && (odd = !odd)) return; const dt = last ? (now - last) / 1000 : .016; last = now; step(Math.min(.05, dt), Math.min(.5, dt));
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
