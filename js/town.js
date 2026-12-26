// The old town: a square in Flanders. Tall narrow brick houses with stepped, scrolled and bell gables, and the belfry of Bruges behind them.
import { THREE, Pile, cut, puff, snowSlab, bricks, tiles, dim, rnd, pick } from './build.js';

const PI = Math.PI, SNOW = 0xe9f0ff, STONE = 0xc4ae88, IRON = 0x1d1f28, GOLD = 0xf2b840, WHITE = 0xffffff;
const RED = 0xb4553a, ROSE = 0xc98468, OCHRE = 0xd6a557, CREAM = 0xe9dcbf, WINE = 0x8d3a2c, SAND = 0xcdb48a, GREY = 0xa7a39b;

/* ---------- light on the walls ---------- */
/** Moonlight from above and the warm lights of the square from below, as such squares are lit at night. Cheaper than the lamps of the market. */
function walls({ map = null, relief = null }, sky) {
  return new THREE.ShaderMaterial({
    uniforms: { map: { value: map }, relief: { value: relief }, sky: { value: sky } }, defines: map ? { PICTURE: 1 } : {},
    vertexShader: 'attribute vec3 color; varying vec3 w,n,c; varying vec2 u; void main(){ w=position; n=normal; c=color; u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D map,relief; uniform vec3 sky; varying vec3 w,n,c; varying vec2 u;
      void main(){ vec3 N=normalize(n), t=c;
      #ifdef PICTURE
        t*=texture2D(map,u).rgb; vec3 q=texture2D(relief,u).xyz*2.-1., a=dFdx(w), b=dFdy(w); vec2 s=dFdx(u), r=dFdy(u); vec3 e=cross(b,N), f=cross(N,a), T=e*s.x+f*r.x, B=e*s.y+f*r.y; float d=max(dot(T,T),dot(B,B)); if(d>0.) N=normalize((T*q.x+B*q.y)*inversesqrt(d)+N*q.z);
      #endif
        float tall=smoothstep(-30.,-33.,w.z); vec3 L=normalize(vec3(-w.x*.35,-.5-w.y*.55,6.5)); float low=max(0.,.12+.95*dot(N,L))*mix(exp(-max(0.,w.y-1.)*.135),.42+.3*smoothstep(8.,20.,w.y),tall);
        vec3 l=mix(vec3(.10,.09,.17),vec3(.20,.25,.50),N.y*.5+.5)+vec3(.20,.27,.52)*max(0.,dot(N,vec3(-.46,.72,.52)))+vec3(2.2,1.28,.62)*low+sky*.35*max(0.,.3+.7*N.y);
        gl_FragColor=vec4(t*l,1.); float k=length(w-cameraPosition)*.0098; gl_FragColor.rgb=mix(vec3(.030,.042,.155),gl_FragColor.rgb,exp(-k*k));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

/* ---------- windows: eight pictures on one sheet ---------- */
const CELL = { curtain: 0, tree: 1, candle: 2, star: 3, dim: 4, dark: 5, church: 6, clock: 7 };
const cell = k => [.25 - .006, .5 - .006, (k % 4) * .25 + .003, k < 4 ? .503 : .003];
function panes() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'), W = 256, H = 512;
  const lead = (w, a) => { x.strokeStyle = 'rgba(38,24,20,.85)'; x.lineWidth = 3; x.beginPath(); for (let i = -14; i < 14; i++) { x.moveTo(i * w, 0); x.lineTo(i * w + a, a); x.moveTo(i * w + a, 0); x.lineTo(i * w, a); } x.stroke(); x.beginPath(); for (let i = 1; i < 6; i++) { x.moveTo(i * W / 6, a); x.lineTo(i * W / 6, H); } for (let y = a; y < H; y += 46) { x.moveTo(0, y); x.lineTo(W, y); } x.stroke(); };
  for (let k = 0; k < 7; k++) {
    x.save(); x.translate((k % 4) * W, k < 4 ? 0 : H); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    const g = x.createRadialGradient(128, 300, 10, 128, 280, 330); (k === 5 ? [[0, '#33406e'], [1, '#141b3c']] : k === 4 ? [[0, '#d98f3e'], [1, '#5a2f1c']] : [[0, '#fff0b4'], [.45, '#ffc764'], [1, '#c26a24']]).forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (k < 5) for (const s of [0, 1]) for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? (k === 4 ? '#7a3a24' : '#c8472f') : (k === 4 ? '#8f4a2c' : '#e06a48'); x.beginPath(); const a = s ? W - i * 13 : i * 13, q = s ? -1 : 1; x.moveTo(a, 0); x.lineTo(a + q * 15, 0); x.quadraticCurveTo(a + q * (22 - i * 2), 200, a * .55 + (s ? W * .45 : 0) + q * 8, 330); x.lineTo(a * .4 + (s ? W * .6 : 0), H); x.lineTo(s ? W : 0, H); x.lineTo(s ? W : 0, 0); x.fill(); }
    if (k === 1) { x.fillStyle = '#1f5a35'; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(128, 240 + i * 45); x.lineTo(128 - 34 - i * 15, 330 + i * 48); x.lineTo(128 + 34 + i * 15, 330 + i * 48); x.fill(); } for (let i = 0; i < 26; i++) { const v = i / 26, h = 270 + v * 200; x.fillStyle = ['#ff4a35', '#ffe27a', '#6fd0ff', '#fff'][i % 4]; x.beginPath(); x.arc(128 + Math.sin(i * 2.4) * (12 + v * 58), h, 6, 0, 7); x.fill(); } x.fillStyle = '#fff3a8'; x.beginPath(); x.arc(128, 236, 13, 0, 7); x.fill(); }
    if (k === 2) { x.strokeStyle = '#5a2c12'; x.lineWidth = 9; x.beginPath(); x.moveTo(50, 470); x.lineTo(128, 392); x.lineTo(206, 470); x.stroke(); for (let i = 0; i < 5; i++) { const a = 50 + i * 39, h = 470 - 39 * (2 - Math.abs(i - 2)); x.fillStyle = '#fff6e0'; x.fillRect(a - 6, h - 46, 12, 42); const f = x.createRadialGradient(a, h - 58, 2, a, h - 58, 34); f.addColorStop(0, '#fff'); f.addColorStop(.3, 'rgba(255,240,170,.9)'); f.addColorStop(1, 'rgba(255,220,120,0)'); x.fillStyle = f; x.fillRect(a - 34, h - 92, 68, 68); } }
    if (k === 3) { x.strokeStyle = '#8a4a1c'; x.lineWidth = 3; x.beginPath(); x.moveTo(128, 0); x.lineTo(128, 240); x.stroke(); x.fillStyle = '#fffbe0'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * PI / 8 - PI / 2, r = i % 2 ? 24 : i % 4 ? 52 : 66; x.lineTo(128 + Math.cos(a) * r, 300 + Math.sin(a) * r); } x.fill(); x.strokeStyle = '#ffb63a'; x.lineWidth = 4; x.stroke(); }
    if (k === 6) { ['#ffcf5a', '#e8542f', '#ffe9a8', '#3f8fd0', '#ffb038'].forEach((q, i) => { x.fillStyle = q; x.globalAlpha = .55; for (let y = i * 38; y < H; y += 190) for (let a = (i % 2) * 32; a < W; a += 64) { x.beginPath(); x.moveTo(a, y); x.lineTo(a + 32, y + 38); x.lineTo(a, y + 76); x.lineTo(a - 32, y + 38); x.fill(); } }); x.globalAlpha = 1; lead(64, 512); } else lead(36, 190);
    if (k === 5) { x.fillStyle = 'rgba(190,210,255,.16)'; x.beginPath(); x.moveTo(0, 260); x.lineTo(190, 0); x.lineTo(256, 0); x.lineTo(0, 380); x.fill(); }
    x.restore();
  }
  // the clock of the belfry
  x.save(); x.translate(3 * W + 128, H + 256); x.scale(1, 2); x.fillStyle = '#1c2238'; x.beginPath(); x.arc(0, 0, 127, 0, 7); x.fill(); x.strokeStyle = '#f6c652'; x.lineWidth = 7; for (const r of [122, 78]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
  x.fillStyle = '#ffd76a'; x.font = '700 31px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { x.save(); x.rotate(i * PI / 6); x.fillText(s, 0, -99); x.restore(); });
  for (const [a, l, w] of [[1.72, 60, 13], [-.52, 100, 9]]) { x.save(); x.rotate(a); x.beginPath(); x.moveTo(-w / 2, 16); x.lineTo(-w / 2, -l * .7); x.lineTo(0, -l); x.lineTo(w / 2, -l * .7); x.lineTo(w / 2, 16); x.fill(); x.restore(); } x.beginPath(); x.arc(0, 0, 13, 0, 7); x.fill(); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/* ---------- gables: half of the outline, from the corner of the roof up to the middle ---------- */
const GABLE = {
  step(w, h) { const gh = w * .9, n = Math.max(4, Math.round(w * 1.25)), top = .46, sw = (w / 2 - top) / n, sh = gh / (n + .6), p = [], caps = []; for (let i = 0; i < n; i++) { const a = w / 2 - i * sw, y = h + (i + 1) * sh; p.push([a, y], [a - sw, y]); caps.push([a - sw / 2, y, sw + .1]); } p.push([top, h + gh], [0, h + gh]); caps.push([0, h + gh, top * 2 + .14]); return { p: [[w / 2, h], ...p], caps, top: h + gh, wide: y => y < h ? w / 2 : Math.max(top, w / 2 - Math.floor((y - h) / sh) * sw) }; },
  bell(w, h) { const gh = w * .82, p = [], a = w / 2 - .12, b = w * .17, f = t => b + (a - b) * (.5 + .5 * Math.cos(PI * Math.min(1, t) ** .8)); for (let i = 0; i <= 16; i++) p.push([f(i / 16), h + .15 + gh * .78 * i / 16]); const y = h + .15 + gh * .78; for (let i = 0; i <= 6; i++) p.push([Math.cos(i / 6 * PI / 2) * (b + .06), y + .14 + Math.sin(i / 6 * PI / 2) * .5]); return { p: [[w / 2, h], [w / 2, h + .15], ...p], caps: [[w / 2 - .1, h + .15, .3], [0, y + .64, .5]], shelf: [[y + .06, b * 2 + .4]], top: y + .64, edge: p.slice(0, 17), wide: v => v < h ? w / 2 : f((v - h) / (gh * .78)) }; },
  scroll(w, h) {
    const p = [[w / 2, h], [w / 2, h + .2]], g1 = w * .42, g2 = w * .27, a = w / 2 - .16, b = w * .29, c = w * .15, bow = (s, e, t) => e + (s - e) * (1 - t) ** 2.4, y1 = h + .2 + g1, y2 = y1 + .2 + g2, edge = [[], []]; for (let i = 0; i <= 10; i++) { edge[0].push([bow(a, b, i / 10), h + .2 + g1 * i / 10]); edge[1].push([bow(b - .06, c, i / 10), y1 + .2 + g2 * i / 10]); }
    p.push(...edge[0], [b, y1 + .2], ...edge[1]); for (let i = 0; i <= 6; i++) p.push([Math.cos(i / 6 * PI / 2) * (c + .1), y2 + .16 + Math.sin(i / 6 * PI / 2) * .42]); return { p, caps: [[0, y2 + .58, .4]], shelf: [[h + .1, w + .24], [y1 + .1, b * 2 + .3], [y2 + .08, c * 2 + .36]], top: y2 + .58, edges: edge, curls: [[a - .2, h + .5, .27], [b - .2, y1 + .42, .19]], horns: [[w / 2 - .12, h + .2]], wide: v => v < h ? w / 2 : v < y1 ? bow(a, b, (v - h - .2) / g1) : bow(b, c, (v - y1 - .2) / g2) };
  },
};

const arch = (path, x, y, w, h, rise) => { path.moveTo(x - w / 2, y); path.lineTo(x + w / 2, y); path.lineTo(x + w / 2, y + h - rise); if (rise) path.quadraticCurveTo(x + w * .32, y + h, x, y + h).quadraticCurveTo(x - w * .32, y + h, x - w / 2, y + h - rise); else path.lineTo(x - w / 2, y + h); path.closePath(); return path; };
const flat = new THREE.PlaneGeometry(1, 1);

/** One window of stone with a cross in it. */
function pane(k, { x, y, w, h, look, sill = true, shut = 0, tone, plain, box }) {
  const s = k.stone, lit = look !== 'dark', z = .05; k.glass.add(flat, lit ? dim(WHITE, rnd(.8, 1.15)) : [.12, .4, 3], [x, y + h / 2, -.2], { s: [w + .04, h + .04, 1], uv: cell(CELL[look]) });
  s.box(.075, h, .12, STONE, [x, y + h / 2, -.12]); s.box(w, .075, .12, STONE, [x, y + h * .62, -.12]);
  if (plain) { s.box(w + .24, .12, .1, STONE, [x, y + h + .06, z]); s.box(w + .24, .1, .16, STONE, [x, y - .05, z]); s.cushion(w + .2, .07, .2, SNOW, [x, y, z + .02]); return; }
  for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const l = i % 2 ? .13 : .2; s.box(l, h / 6 - .018, .1, dim(STONE, rnd(.84, 1.04)), [x + d * (w / 2 + l / 2), y + h * (i + .5) / 6, z]); }
  for (let i = -3; i <= 3; i++) { const l = (w + .3) / 7; s.box(l - .014, i ? .2 : .29, .11 + (i ? 0 : .05), i % 2 ? dim(tone, 1.15) : dim(STONE, rnd(.9, 1.04)), [x + i * l, y + h + .1 + (i ? 0 : .035) + .035 * (1 - (i / 3) ** 2), z], { r: [0, 0, -i * .05] }); }
  if (sill) { s.box(w + .4, .09, .24, STONE, [x, y - .045, z + .05]); s.box(w + .28, .06, .16, dim(STONE, .8), [x, y - .12, z + .02]); if (!box) s.cushion(w + .38, .1, .26, SNOW, [x, y - .005, z + .05]); }
  if (box) { s.box(w + .1, .16, .2, 0x5a3520, [x, y + .06, .17]); for (let i = 0; i < 7; i++) { const a = x - w / 2 + (i + .5) * w / 7; s.ball(.1, pick([0x1f5a38, 0x2c6d45, 0x18482e]), [a, y + .17 + rnd(.04), .19], { n: 7, s: [1, 1.1, .9] }); if (i % 2) s.ball(.045, 0xe0301f, [a + .03, y + .22, .27], { n: 6 }); } s.cushion(w * .7, .06, .14, SNOW, [x, y + .24, .16]); }
  if (shut) for (const d of [-1, 1]) { const a = x + d * (w / 2 + .3), hh = h * .6; s.box(.34, hh, .05, shut, [a, y + hh / 2, z + .06]); for (const q of [.14, .86]) s.box(.3, .05, .03, IRON, [a, y + hh * q, z + .1]); s.add(diamond(), WHITE, [a, y + hh / 2, z + .092], { s: [.13, hh * .27, 1] }); }
}
let gem; const diamond = () => gem ??= new THREE.CircleGeometry(1, 4);

function door(k, x, w, h, tone, light) {
  const s = k.stone, c = pick([0x24503c, 0x7a241c, 0x274a72]); s.box(w, h, .06, c, [x, h / 2, -.16]); for (const d of [-1, 1]) for (const [y, q] of [[.42, .5], [1.05, .5], [1.58, .3]]) { s.box(w * .36, q, .04, dim(c, 1.35), [x + d * w * .23, y, -.12]); s.box(w * .28, q - .12, .03, dim(c, .8), [x + d * w * .23, y, -.1]); } s.box(.03, h, .03, IRON, [x, h / 2, -.12]); s.ball(.05, GOLD, [x + .1, 1.02, -.07], { n: 8 });
  for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const l = i % 2 ? .16 : .26; s.box(l, h / 7 - .02, .14, dim(STONE, rnd(.84, 1.04)), [x + d * (w / 2 + l / 2), h * (i + .5) / 7, .06]); } s.box(w + .7, .16, .26, STONE, [x, h + .16, .1]); s.cushion(w + .66, .1, .26, SNOW, [x, h + .24, .1]); s.box(w + .5, .16, .5, dim(STONE, .8), [x, .08, .25]); s.cushion(w + .4, .05, .4, SNOW, [x, .16, .27]);
  // a wreath with a red bow and a lantern beside the door
  s.ring(.2, .06, 0x23613c, [x, 1.5, -.02], { n: 14 }); for (let i = 0; i < 6; i++) s.ball(.035, 0xe0301f, [x + Math.cos(i * 1.05) * .2, 1.5 + Math.sin(i * 1.05) * .2, .04], { n: 6 }); for (const d of [-1, 1]) s.ball(.07, 0xd8261c, [x + d * .07, 1.31, .05], { n: 8, s: [1.2, .7, .6] });
  const a = x + w / 2 + .42; s.box(.05, .05, .4, IRON, [a, 1.95, .2]); s.box(.17, .25, .17, 0xffd27a, [a, 1.72, .36]); for (const u of [-1, 1]) for (const v of [-1, 1]) s.box(.025, .28, .025, IRON, [a + u * .09, 1.72, .36 + v * .09]); s.cone(.17, .14, IRON, [a, 1.93, .36], { n: 4, r: [0, PI / 4, 0] }); light(a, 1.72, .5);
}

/** A house. x, z: the middle of its front; turn: where the front looks. */
function house(k, light, o) {
  const { x, z, turn, w, floors = 2, gable = 'step', tone, bays = 2, d = 5.4, bands = false, shut = 0, plain = false, year } = o, G = 2.45, F = 2.02, h = G + floors * F + .2, g = GABLE[gable](w, h), T = .32, s = k.stone, holes = [], at = new THREE.Vector3(); k.place(x, z, turn);
  const lamp = (a, b, c, color = 0xffb45a, size = 1.6) => { at.set(a, b, c).applyMatrix4(s.at); light.put(at.x, at.y, at.z, color, size, .8); }, look = () => { const r = rnd(); return r < .2 ? 'dark' : r < .36 ? 'dim' : r < .56 ? 'curtain' : r < .7 ? 'tree' : r < .85 ? 'candle' : 'star'; }, ww = Math.min(.92, w / bays * .5), bx = i => (i - (bays - 1) / 2) * (w - .3) / bays;
  for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) holes.push({ x: bx(i), y: G + f * F + .42, w: ww, h: 1.3 - f * .06, look: look(), shut: shut && w / bays > 1.75 ? shut : 0, box: f === 0 && rnd() < .5 });
  const attic = gable === 'step' && w > 4.3 ? [[-.56, .8, .62, 1.05], [.56, .8, .62, 1.05]] : [[0, .75, .74, 1.15]]; for (const [a, b, c, e] of attic) holes.push({ x: a, y: h + b * w * .25 - .25, w: c, h: e, look: look() });
  const eye = gable === 'step' ? h + w * .62 : h + w * (gable === 'bell' ? .62 : .6), doorAt = bx(0), shop = bays > 1 ? { x: bx(bays - 1) - (bays > 2 ? bx(2) / 2 : 0), y: .62, w: Math.min(1.7, w * .4), h: 1.35, look: pick(['curtain', 'star', 'tree']) } : null; if (shop) holes.push(shop);
  // the front, with real openings
  const line = [...g.p], shape = new THREE.Shape(); shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); for (const q of line) shape.lineTo(...q); for (const q of line.slice(0, -1).reverse()) shape.lineTo(-q[0], q[1]);
  for (const q of holes) shape.holes.push(arch(new THREE.Path(), q.x, q.y, q.w, q.h, 0)); shape.holes.push(arch(new THREE.Path(), doorAt, .02, .98, 1.98, 0)); const c0 = new THREE.Path(); c0.absarc(0, eye, .24, 0, PI * 2, true); shape.holes.push(c0);
  const off = rnd(); k.brick.add(new THREE.ExtrudeGeometry(shape, { depth: T, bevelEnabled: false, curveSegments: 5 }), tone, [0, 0, -T], { uv: [1, 1, off, 0] }); k.brick.box(w - .06, h, d, dim(tone, .92), [0, h / 2, -T - d / 2 - .02], { off });
  holes.forEach(q => pane(k, { ...q, tone, plain })); door(k, doorAt, .98, 1.98, tone, (a, b, c) => lamp(a, b, c)); k.glass.add(flat, dim(WHITE, .9), [0, eye, -.2], { s: [.6, .6, 1], uv: cell(CELL.dim) }); s.ring(.29, .055, STONE, [0, eye, .03], { n: 18 }); s.box(.05, .5, .06, STONE, [0, eye, -.12]); s.box(.5, .05, .06, STONE, [0, eye, -.12]);
  // bands of white stone, broken by the windows
  const free = (y, t, wide) => { let a = [[-wide, wide]]; for (const q of [...holes, { x: doorAt, y: 0, w: 1.4, h: 2.3 }]) if (y + t > q.y - .2 && y - t < q.y + q.h + .3) a = a.flatMap(([l, r]) => { const u = q.x - q.w / 2 - .22, v = q.x + q.w / 2 + .22; return v < l || u > r ? [[l, r]] : [[l, u], [v, r]].filter(e => e[1] - e[0] > .06); }); return a; }, band = (y, t, out, c = STONE) => { for (const [l, r] of free(y, t / 2, g.wide(y) - .015)) s.box(r - l, t, out, c, [(l + r) / 2, y, out / 2 - .02]); };
  if (bands) for (let y = .5; y < g.top - .5; y += .56) band(y, .13, .05, dim(STONE, rnd(.92, 1.02)));
  for (let f = 0; f <= floors; f++) { const y = G + f * F; s.box(w + .04, .12, .16, STONE, [0, y, .05]); s.box(w + .1, .06, .22, dim(STONE, 1.05), [0, y + .08, .06]); s.cushion(w + .06, .06, .18, SNOW, [0, y + .11, .09]); if (f === floors && !plain) for (let i = 0, n = Math.round(w / .32); i < n; i++) s.box(.1, .13, .12, STONE, [-w / 2 + (i + .5) * w / n, y - .12, .06]); }
  if (!plain) for (const e of [-1, 1]) for (let i = 0, n = Math.floor(h / .3); i < n; i++) { const l = i % 2 ? .18 : .32; s.box(l, .28, .06, dim(STONE, rnd(.82, 1.02)), [e * (w / 2 - l / 2), (i + .5) * h / n, .012]); }
  // the iron ties that hold the beams, sometimes as the year of the house
  if (!plain) for (let f = 1; f <= floors; f++) { const y = G + f * F - .33; for (let i = 0; i < bays + 1; i++) { const a = (i - bays / 2) * (w - .5) / bays; if (Math.abs(a) < w / 2 - .1) { s.box(.035, .34, .04, IRON, [a, y, .04], { r: [0, 0, .5] }); s.box(.035, .34, .04, IRON, [a, y, .04], { r: [0, 0, -.5] }); s.ball(.035, IRON, [a, y, .06], { n: 6 }); } } }
  if (year) digits(s, year, h + .42);
  // tall flat columns with golden heads, for the houses of the guilds
  if (gable === 'scroll' && !plain) for (let i = 0; i <= bays; i++) { const a = (i - bays / 2) * (w - .34) / bays, y0 = G + .15, l = floors * F - .2; s.box(.24, l, .13, dim(STONE, 1.02), [a, y0 + l / 2, .05]); s.box(.32, .16, .2, STONE, [a, y0 + .08, .06]); s.box(.34, .1, .22, GOLD, [a, y0 + l - .05, .07]); s.ball(.1, GOLD, [a - .1, y0 + l - .16, .13], { n: 8 }); s.ball(.1, GOLD, [a + .1, y0 + l - .16, .13], { n: 8 }); }
  // the edge of the gable: stones with snow on them, scrolls, balls
  for (const [a, y, l] of g.caps) for (const e of a ? [-1, 1] : [1]) { s.box(l + .04, .1, T + .16, STONE, [e * a, y + .05, -T / 2]); if (!plain) s.box(l - .04, .06, T + .08, dim(STONE, .85), [e * a, y - .03, -T / 2]); s.cushion(l + .06, .17, T + .2, SNOW, [e * a, y + .095, -T / 2]); }
  for (const [y, l] of g.shelf ?? []) { s.box(l, .12, .34, STONE, [0, y, -.02]); s.box(l + .12, .07, .42, dim(STONE, 1.05), [0, y + .09, -.02]); s.cushion(l + .1, .1, .4, SNOW, [0, y + .12, -.02]); }
  for (const e of g.edges ?? (g.edge ? [g.edge] : [])) for (const m of [-1, 1]) s.cord(e.map(([a, y]) => [m * a, y, .02]), .075, dim(STONE, 1.05), { seg: 12, n: 6 });
  for (const [a, y, r] of g.curls ?? []) for (const m of [-1, 1]) s.cord(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI * 3.2, q = r * (1 - i / 15); return [m * (a + Math.cos(t) * q), y + Math.sin(t) * q, .06]; }), t => .07 - .03 * t, plain ? STONE : GOLD, { seg: 26, n: 6 });
  for (const [a, y] of g.horns ?? []) for (const m of [-1, 1]) { s.box(.24, .26, .24, STONE, [m * a, y + .13, -.08]); s.cone(.15, .7, STONE, [m * a, y + .6, -.08], { n: 4, r: [0, PI / 4, 0] }); s.ball(.09, GOLD, [m * a, y + .98, -.08], { n: 10 }); }
  const tip = g.top + (gable === 'step' ? .1 : .06); if (gable === 'step') { s.turn([[.16, 0], [.1, .08], [.07, .2], [.15, .3], [.17, .42], [.1, .54], [.03, .62], [.02, .8], [0, .82]], STONE, [0, tip, -T / 2], { n: 10 }); } else { s.turn([[.14, 0], [.07, .1], [.17, .26], [.19, .38], [.08, .5], [.05, .56], [.09, .66], [.03, .78], [0, .9]], GOLD, [0, tip, -T / 2], { n: 12 }); }
  if (gable !== 'step' && !plain) s.add(shell(), GOLD, [0, g.top - .42, .03], { s: .3 });
  // a steep roof behind the gable, under snow
  const rh = (g.top - h) * .84, l = Math.hypot(w / 2, rh), a = Math.atan2(rh, w / 2); for (const e of [-1, 1]) { k.roof.box(l, .1, d, 0x6a5a62, [e * w / 4, h + rh / 2, -T - d / 2], { r: [0, 0, -e * a] }); s.add(snowSlab(d - .1, l * .86, .26, .55), SNOW, [0, h + rh + .05, -T - d / 2], { r: [a, e * PI / 2, 0, 'YXZ'] }); }
  if (rnd() < .75 || year) { const cx = (rnd() < .5 ? -1 : 1) * w * .24, cy = h + rh * .7; k.brick.box(.62, 1.9, .5, dim(tone, .85), [cx, cy + .6, -T - 1.7]); s.box(.76, .12, .64, STONE, [cx, cy + 1.6, -T - 1.7]); for (const e of [-1, 1]) s.rod(.11, .34, 0xa8563a, [cx + e * .16, cy + 1.8, -T - 1.7], { n: 8 }); s.cushion(.78, .2, .66, SNOW, [cx, cy + 1.65, -T - 1.7]); }
}
let fan; const shell = () => fan ??= puff(Array.from({ length: 41 }, (_, i) => { const a = i / 40 * PI, r = 1 - .1 * Math.abs(Math.sin(a * 5 + PI / 2)); return [Math.cos(a) * r, Math.sin(a) * r]; }), { depth: .3, round: .12, rings: 2 });
const STROKE = { 1: [[0, 0, 0, 1]], 6: [[0, 0, 0, 1], [0, 0, .5, 0], [.5, 0, .5, .5], [0, .5, .5, .5], [0, 1, .4, 1]], 2: [[0, 1, .5, 1], [.5, 1, .5, .55], [.5, .55, 0, 0], [0, 0, .5, 0]], 5: [[.5, 1, 0, 1], [0, 1, 0, .55], [0, .55, .5, .5], [.5, .5, .5, 0], [.5, 0, 0, 0]], 4: [[.1, 1, 0, .35], [0, .35, .55, .35], [.4, .7, .4, 0]], 8: [[0, 0, 0, 1], [.5, 0, .5, 1], [0, 0, .5, 0], [0, 1, .5, 1], [0, .5, .5, .5]], 7: [[0, 1, .5, 1], [.5, 1, .15, 0]] };
function digits(s, year, y) { [...year].forEach((c, i) => { const x = (i - 1.5) * .58 - .1; for (const [a, b, u, v] of STROKE[c]) s.bar(.034, GOLD, [x + a * .32, y - .19 + b * .4, .07], [x + u * .32, y - .19 + v * .4, .07], { n: 6 }); }); }

/** A long house with its roof towards the square and two small stepped gables in the roof. */
function long(k, light, { x, z, turn, w, tone, floors = 1 }) {
  const s = k.stone, G = 2.45, F = 2.02, h = G + floors * F + .2, d = 4.6, n = Math.round(w / 1.7), holes = [], look = () => pick(['curtain', 'candle', 'dark', 'star', 'dim', 'tree']); k.place(x, z, turn); for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) holes.push({ x: (i - (n - 1) / 2) * w / n, y: G + f * F + .4, w: .86, h: 1.25, look: look(), box: rnd() < .4 }); for (let i = 0; i < n; i++) if (i !== 1) holes.push({ x: (i - (n - 1) / 2) * w / n, y: .75, w: .95, h: 1.25, look: look() });
  const shape = new THREE.Shape([[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]].map(q => new THREE.Vector2(...q))); for (const q of holes) shape.holes.push(arch(new THREE.Path(), q.x, q.y, q.w, q.h, 0)); k.brick.add(new THREE.ExtrudeGeometry(shape, { depth: .32, bevelEnabled: false }), tone, [0, 0, -.32], { uv: [1, 1] }); k.brick.box(w - .05, h, d, tone, [0, h / 2, -.34 - d / 2]); holes.forEach(q => pane(k, { ...q, tone }));
  s.box(w + .04, .12, .16, STONE, [0, G, .05]); s.cushion(w, .06, .18, SNOW, [0, G + .06, .09]); s.box(w + .1, .16, .4, STONE, [0, h, .06]); for (let i = 0; i < w * 3; i++) s.box(.11, .16, .2, STONE, [-w / 2 + (i + .5) / 3, h - .15, .1]);
  const rh = 3.1, run = 2.4, l = Math.hypot(rh, run), a = Math.atan2(rh, run); k.roof.box(w, l, .1, 0x6a5a62, [0, h + rh / 2, .2 - run / 2], { r: [a - PI / 2, 0, 0] }); s.add(snowSlab(w - .1, l * .8, .24, 1), SNOW, [0, h + rh + .02, .2 - run], { r: [a, 0, 0] }); for (const e of [-1, 1]) k.brick.add(new THREE.ExtrudeGeometry(new THREE.Shape([[-run - 2.4, 0], [.2, 0], [-run + .2, rh]].map(q => new THREE.Vector2(...q))), { depth: .2, bevelEnabled: false }), tone, [e * (w / 2 - .1) + .1, h, 0], { r: [0, -PI / 2, 0], uv: [1, 1] });
  for (const e of [-1, 1]) { const cx = e * w * .25, y = h + .15, dw = 1.35; const g = GABLE.step(dw, 1.35), q = new THREE.Shape(); q.moveTo(-dw / 2, 0); q.lineTo(dw / 2, 0); for (const v of g.p) q.lineTo(...v); for (const v of g.p.slice(0, -1).reverse()) q.lineTo(-v[0], v[1]); q.holes.push(arch(new THREE.Path(), 0, .35, .62, .95, 0)); k.brick.add(new THREE.ExtrudeGeometry(q, { depth: .2, bevelEnabled: false }), dim(tone, 1.05), [cx, y, -.28], { uv: [1, 1] }); k.brick.box(dw - .1, 1.3, 1.8, tone, [cx, y + .66, -1.2]); for (const [u, v, t] of g.caps) for (const m of u ? [-1, 1] : [1]) { s.box(t, .07, .3, STONE, [cx + m * u, y + v + .03, -.18]); s.cushion(t + .02, .1, .32, SNOW, [cx + m * u, y + v + .06, -.18]); } k.glass.add(flat, WHITE, [cx, y + .82, -.22], { s: [.66, 1, 1], uv: cell(CELL[look()]) }); s.box(.05, .95, .08, STONE, [cx, y + .82, -.14]); s.box(.62, .05, .08, STONE, [cx, y + .95, -.14]); s.box(.9, .08, .16, STONE, [cx, y + .3, -.04]); s.cushion(.9, .07, .18, SNOW, [cx, y + .34, -.04]); }
}

/* ---------- the belfry ---------- */
const point = (w, h) => { const s = new THREE.Shape(), y = h - w * .82; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, y); s.quadraticCurveTo(w * .46, h - w * .24, 0, h); s.quadraticCurveTo(-w * .46, h - w * .24, -w / 2, y); return s; };
const lancet = (w, h) => { const g = new THREE.ShapeGeometry(point(w, h), 6), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h); return g; };
function belfry(k, x, z, turn) {
  const s = k.stone, b = k.brick, TONE = 0xc88e58, rim = (w, h, at, r) => { const p = point(w, h).getPoints(6).slice(1), l = p.map(q => [q.x, q.y, 0]); s.cord(l, .09, STONE, { at, r, seg: 26, n: 6 }); }, spike = (px, py, pz, q) => { s.rod(.2 * q, .9 * q, STONE, [px, py + .45 * q, pz], { n: 8 }); s.rod(.27 * q, .12 * q, STONE, [px, py + .95 * q, pz], { n: 8 }); s.cone(.23 * q, 1.5 * q, STONE, [px, py + 1.7 * q, pz], { n: 8 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) s.ball(.065 * q, STONE, [px + Math.sin(j * PI / 2) * (.19 - i * .05) * q, py + (1.3 + i * .36) * q, pz + Math.cos(j * PI / 2) * (.19 - i * .05) * q], { n: 5 }); s.ball(.1 * q, GOLD, [px, py + 2.5 * q, pz], { n: 8 }); };
  k.place(x, z, turn);
  // two square floors
  const floor = (w, y, h, n, wh) => {
    b.box(w, h, w, TONE, [0, y + h / 2, 0]); for (let e = 0; e < 4; e++) { const r = [0, e * PI / 2, 0], at = (a, v, c) => [Math.cos(r[1]) * a + Math.sin(r[1]) * c, v, -Math.sin(r[1]) * a + Math.cos(r[1]) * c]; for (const m of [-1, 1]) { s.box(.5, h, .22, dim(STONE, .95), at(m * (w / 2 - .25), y + h / 2, w / 2 + .06), { r }); for (let i = 0; i < h / .5; i++) s.box(.62, .04, .26, dim(STONE, .75), at(m * (w / 2 - .25), y + i * .5 + .2, w / 2 + .05), { r }); }
      for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (w - 1.1) / n, ww = (w - 1.1) / n * .56; k.glass.add(lancet(ww, wh), WHITE, at(a, y + h * .16, w / 2 + .03), { r, uv: cell(CELL.church) }); rim(ww + .12, wh + .1, at(a, y + h * .16 - .02, w / 2 + .06), r); s.box(.07, wh * .9, .1, STONE, at(a, y + h * .16 + wh * .43, w / 2 + .06), { r }); s.box(ww + .3, .12, .3, STONE, at(a, y + h * .16 - .06, w / 2 + .1), { r }); s.cushion(ww + .3, .09, .3, SNOW, at(a, y + h * .16, w / 2 + .1), { r }); }
      // little arches under the edge, and battlements with snow
      for (let i = 0, q = Math.round(w / .42); i < q; i++) { const a = (i - (q - 1) / 2) * w / q; s.box(.16, .34, .22, STONE, at(a, y + h - .35, w / 2 + .1), { r }); if (i % 2 === 0) { s.box(.36, .42, .2, STONE, at(a, y + h + .36, w / 2 + .1), { r }); s.cushion(.4, .11, .26, SNOW, at(a, y + h + .57, w / 2 + .1), { r }); } }
    } s.box(w + .5, .18, w + .5, STONE, [0, y + h - .1, 0]); s.box(w + .7, .14, w + .7, dim(STONE, 1.05), [0, y + h + .06, 0]); s.cushion(w + .3, .1, w + .3, SNOW, [0, y + h + .12, 0]); for (const u of [-1, 1]) for (const v of [-1, 1]) spike(u * (w / 2 + .05), y + h + .1, v * (w / 2 + .05), 1);
  };
  floor(5.6, 0, 10.2, 2, 5.6); floor(4.5, 10.2, 5.4, 2, 2.3);
  for (const e of [0, 1, 3]) { const r = [0, e * PI / 2, 0], a = 2.25 + .16; k.glass.add(new THREE.CircleGeometry(1, 32), dim(WHITE, 1.15), [Math.sin(r[1]) * (a + .06), 14.1, Math.cos(r[1]) * (a + .06)], { s: .84, r, uv: cell(CELL.clock) }); s.ring(.88, .08, GOLD, [Math.sin(r[1]) * a, 14.1, Math.cos(r[1]) * a], { r, n: 32 }); }
  // the lantern with eight sides
  const R = 2.05, y = 15.7, H = 5.2; b.rod(R, H, TONE, [0, y + H / 2, 0], { n: 8, r: [0, PI / 8, 0], uv: [5.6, 2.5] });
  for (let e = 0; e < 8; e++) { const t = e * PI / 4, r = [0, t, 0], q = R * Math.cos(PI / 8), c = t + PI / 8; k.glass.add(lancet(.86, 3.7), dim(WHITE, 1.1), [Math.sin(t) * (q + .03), y + .7, Math.cos(t) * (q + .03)], { r, uv: cell(CELL.church) }); rim(.98, 3.8, [Math.sin(t) * (q + .05), y + .68, Math.cos(t) * (q + .05)], r); s.box(.06, 3.3, .1, STONE, [Math.sin(t) * (q + .06), y + 2.3, Math.cos(t) * (q + .06)], { r }); s.box(.86, .06, .1, STONE, [Math.sin(t) * (q + .06), y + 2, Math.cos(t) * (q + .06)], { r });
    s.box(.34, H, .34, STONE, [Math.sin(c) * R, y + H / 2, Math.cos(c) * R], { r: [0, c, 0] }); spike(Math.sin(c) * (R + .02), y + H + .1, Math.cos(c) * (R + .02), .8); s.box(1.5, .5, .16, STONE, [Math.sin(t) * (q + .1), y + H + .3, Math.cos(t) * (q + .1)], { r }); s.cushion(1.4, .12, .26, SNOW, [Math.sin(t) * (q + .1), y + H + .54, Math.cos(t) * (q + .1)], { r }); }
  s.rod(R + .28, .18, STONE, [0, y + H - .05, 0], { n: 8, r: [0, PI / 8, 0] }); s.rod(.05, 2.6, IRON, [0, y + H + 1.6, 0], { n: 6 }); s.ball(.18, GOLD, [0, y + H + 2.9, 0], { n: 12 }); s.add(cut([[-.6, 0], [-.2, .14], [.2, .06], [.62, .3], [.4, 0], [.2, -.12], [-.2, -.08]], { depth: .06, bevel: .02 }), GOLD, [0, y + H + 3.25, 0]);
}

/** Builds the town. sky: the light of the fireworks, which changes all the time. */
export function* town(root, light, sky) {
  const k = { brick: new Pile({ tile: [1 / 2.3, 1 / 2.08] }), roof: new Pile({ tile: [.62, .62] }), stone: new Pile(), glass: new Pile(), place(x, z, t) { for (const p of [this.brick, this.roof, this.stone, this.glass]) p.place(x, 0, z, t); } };
  // two rows that open towards the square: every house starts where the last one ends
  k.stone.fine = .6; const row = function* (side, list) { let x = side * 5.1, z = -21.6; for (const o of list) { const t = o.turn, cx = x + side * o.w / 2 * Math.cos(t), cz = z + o.w / 2 * Math.sin(t); (o.long ? long : house)(k, light, { ...o, x: cx, z: cz, turn: -side * t }); x += side * o.w * Math.cos(t); z += o.w * Math.sin(t); yield; } };
  yield* row(-1, [{ w: 4.4, turn: .2, floors: 2, tone: RED, bands: true, year: '1625' }, { w: 3.9, turn: .34, floors: 3, tone: CREAM, gable: 'scroll' }, { w: 4.6, turn: .48, floors: 2, tone: OCHRE, shut: 0x2f6a50 }, { w: 4.2, turn: .6, floors: 3, tone: WINE, gable: 'bell' }, { w: 4.8, turn: .72, floors: 2, tone: ROSE, bands: true }, { w: 5, turn: .82, floors: 3, tone: SAND, gable: 'scroll' }]);
  yield* row(1, [{ w: 4.1, turn: .2, floors: 2, tone: SAND, gable: 'bell' }, { w: 4.5, turn: .34, floors: 2, tone: WINE, bands: true, year: '1587' }, { w: 5.6, turn: .48, floors: 1, tone: CREAM, long: true }, { w: 4.2, turn: .62, floors: 3, tone: OCHRE, gable: 'scroll' }, { w: 4.8, turn: .74, floors: 2, tone: RED, shut: 0x8c2f28 }, { w: 4.8, turn: .84, floors: 3, tone: CREAM, gable: 'bell' }]);
  for (const [x, w, tone, gable, floors] of [[-4.6, 4.5, OCHRE, 'bell', 2], [0, 4.7, RED, 'step', 2], [4.6, 4.5, ROSE, 'scroll', 2]]) house(k, light, { x, z: -26.5, turn: 0, w, tone, gable, floors, d: 4, plain: x === 0 });
  yield; for (const [x, z, w, t, tone] of [[-13, -31, 5.4, .2, WINE], [-24, -27, 5.6, .5, OCHRE], [18.6, -31, 5.4, -.3, RED], [27, -25, 5.6, -.5, ROSE]]) house(k, light, { x, z, turn: t, w, tone, floors: 3, plain: true, d: 4 });
  k.stone.fine = 1; yield; belfry(k, 10.4, -37.5, -.16); yield;
  const brick = walls(bricks(), sky); yield; const roof = walls(tiles(), sky); yield;
  root.add(k.brick.mesh(brick), k.roof.mesh(roof), k.stone.mesh(walls({}, sky))); yield; root.add(k.glass.mesh(new THREE.MeshBasicMaterial({ map: panes(), vertexColors: true, fog: false, color: new THREE.Color(1.35, .52, .1) })));
}
