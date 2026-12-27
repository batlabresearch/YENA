// Everything that shines or falls: bulbs, stars, snow and fireworks. The movement is worked out on the graphics chip.
import { THREE, raw, rnd } from './build.js';

const size = { value: 1 };                       // pixels that one unit covers at a distance of one
export const setSize = v => { size.value = v; };
const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
export const clock = { value: 0 }; export const setClock = t => { clock.value = t; };

/** A list of round lights. put(x, y, z, color, size, calm): calm 1 does not twinkle. */
export function bulbs(haze = .015) {
  const p = [], c = [], q = [];
  return {
    put(x, y, z, color, s = .9, calm = .55) { p.push(x, y, z); c.push(...raw(color)); q.push(s, rnd(6.28), calm); },
    points() {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({
        ...add, uniforms: { size, clock, haze: { value: haze } },
        vertexShader: 'uniform float size,clock,haze; attribute vec3 q,color; varying vec3 c; void main(){ vec4 v=modelViewMatrix*vec4(position,1.); float d=-v.z, w=sin(clock*(1.1+fract(q.y*3.7)*1.6)+q.y*7.); c=color*mix(.55+.45*w,1.,q.z)*exp(-haze*haze*d*d); gl_PointSize=size*q.x/d; gl_Position=projectionMatrix*v; }',
        fragmentShader: 'varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; float h=pow(1.-r,2.6)*.62, k=smoothstep(.2,.1,r); gl_FragColor=vec4(c*h+mix(c,vec3(1.),.4)*k,1.); }',
      })); m.frustumCulled = false; return m;
    },
  };
}

/** Little stars with four points that flash now and then. */
export function glints() {
  const p = [], c = [], q = [];
  return {
    put(x, y, z, color, s = 1) { const i = q.length / 3; p.push(x, y, z); c.push(...raw(color)); q.push(s, i * 2.4 % 6.28, 1.1 + (i * .618 % 1) * .9); },
    points() {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({ ...add, uniforms: { size, clock },
        vertexShader: 'uniform float size,clock; attribute vec3 q,color; varying vec3 c; void main(){ float k=pow(max(0.,sin(clock*q.z+q.y)),5.); c=color*k; vec4 v=modelViewMatrix*vec4(position,1.); gl_PointSize=size*q.x*length(modelMatrix[1].xyz)*(.35+.65*k)/-v.z; gl_Position=projectionMatrix*v; }',
        fragmentShader: 'varying vec3 c; void main(){ vec2 p=abs(gl_PointCoord-.5)*2.; float r=length(p), s=max(0.,1.-r)*(.022/(p.x*p.y+.012)+pow(max(0.,1.-r*1.6),3.)); gl_FragColor=vec4(c*min(s,1.4),1.); }' })); m.frustumCulled = false; m.renderOrder = 3; return m;
    },
  };
}
/** Sparks that fly out of one spot, form a picture of dots, twinkle there and fall down. */
export function writing(dots) {
  const p = [], q = []; dots.forEach(([x, y], i) => { p.push(x, y, 0); q.push(i * .618 % 1, i * .7549 % 1, x + .5); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3));
  const u = { size, clock, a: { value: 0 }, life: { value: 9 }, dot: { value: 1 } }, points = new THREE.Points(g, new THREE.ShaderMaterial({ ...add, uniforms: u,
    vertexShader: `uniform float size,clock,a,life,dot; attribute vec3 q; varying vec3 c; varying float star; void main(){ float t=a-q.z*1.5-q.x*.25, in1=clamp(t/.7,0.,1.), e=1.-pow(1.-in1,3.), o=max(0.,a-(life-2.)-q.x*.7-q.z*.4); vec3 p=position; p+=(1.-e)*vec3((q.x-.5)*.22,(q.y-.5)*.3,0.); p.y-=o*o*.06; p.x+=(q.y-.5)*o*.04;
      float w=.72+.28*sin(clock*(3.+q.x*5.)+q.y*40.), f=pow(max(0.,sin(clock*1.7+q.x*6.28+q.y*31.)),28.); star=step(.86,q.y)*f; c=mix(vec3(1.,.72,.2),vec3(1.,.95,.75),q.y*.7+star)*w*step(0.,t)*(1.+(1.-in1)*.8)*clamp(1.-o/1.1,0.,1.);
      vec4 v=modelViewMatrix*vec4(p,1.); gl_PointSize=size*dot*(1.7+star*6.)/-v.z; gl_Position=projectionMatrix*v; }`,
    fragmentShader: 'varying vec3 c; varying float star; void main(){ vec2 p=abs(gl_PointCoord-.5)*2.; float r=length(p); if(r>1.) discard; float k=smoothstep(.62,.25,r)+pow(1.-r,2.)*.3, s=max(0.,1.-r)*(.02/(p.x*p.y+.012)); gl_FragColor=vec4(c*mix(k,min(s,1.5),step(.02,star)),1.); }' })); points.frustumCulled = false; points.renderOrder = 3;
  return { points, fit(d) { u.dot.value = d; }, age(a, life) { u.a.value = a; u.life.value = life; } };
}

export function snow(n) {
  const W = 46, H = 24, D = 36, p = [], q = []; for (let i = 0; i < n; i++) { p.push(rnd(W), rnd(H), rnd(D)); q.push(rnd(.05, .13), rnd(6.28), rnd(.7, 1.5)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { size, clock, front: { value: 16 } },
    vertexShader: `uniform float size,clock,front; attribute vec3 q; varying float a; void main(){ vec3 p=position; float t=clock*q.z; p.x+=sin(t*.7+q.y)*.7+clock*.22; p.y-=t*1.05; p.z+=cos(t*.5+q.y)*.5; p=mod(p,vec3(${W}.,${H}.,${D}.)); p+=vec3(-${W / 2}.,-1.,front-${D + 1.5}); vec4 v=viewMatrix*vec4(p,1.); float d=-v.z; a=.9*smoothstep(1.2,4.,d)*(1.-smoothstep(24.,38.,d)); gl_PointSize=max(size*q.x/max(d,.5),1.6); gl_Position=projectionMatrix*v; }`,
    fragmentShader: 'varying float a; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(.95,.97,1.,a*smoothstep(1.,.25,r)); }',
  })); m.frustumCulled = false; return m;
}

/* ---------- fireworks ---------- */
const TRAIL = 8, many = (n, f) => Array.from({ length: n | 0 }, (_, i) => f(i, n | 0));
const ball = (n, k = 1) => many(n, i => { const y = 1 - 2 * (i + .5) / (n | 0), r = Math.sqrt(1 - y * y), a = i * 2.39996, s = rnd(.9, 1.04) * k; return [Math.cos(a) * r * s, y * s, Math.sin(a) * r * s]; });
const shape = {
  ball, twin: n => [...ball(n * .62), ...ball(n * .38, .5)],
  star: n => many(n, i => { const k = i / n * 10, a = Math.floor(k), f = k - a, at = j => { const r = j % 2 ? .44 : 1.08, b = j * Math.PI / 5 + Math.PI / 2; return [Math.cos(b) * r, Math.sin(b) * r]; }, u = at(a), v = at(a + 1); return [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, rnd(-.04, .04)]; }),
  heart: n => many(n, i => { const a = i / n * 6.283; return [Math.sin(a) ** 3, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16 + .1, rnd(-.04, .04)]; }),
};
function sparks(dirs) {
  const p = [], q = []; dirs.forEach((d, i) => { const s = rnd(); for (let k = 0; k < TRAIL; k++) { p.push(...d); q.push(k / TRAIL, s, i / dirs.length); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(q, 3)); return g;
}
const PAIRS = [[0xffc02e, 0xff5a1c], [0xff3a66, 0xff9ab8], [0x3cc0ff, 0x4d62ff], [0x4bff93, 0xffec6b], [0xb95cff, 0xff6bd6], [0xffdf86, 0xffa21c], [0xff4a30, 0x55d4ff]];
const KINDS = [['ball', 3, 1], ['twin', 3, 1], ['willow', 4.6, 1.15], ['star', 2.9, .9], ['heart', 2.9, .9]];

/** Fireworks far behind the town. launch(x, y) sends one up; glow tells how bright the sky is and in which color. */
export function fireworks(z) {
  const root = new THREE.Group(), geo = { ball: sparks(shape.ball(230)), twin: sparks(shape.twin(260)), willow: sparks(shape.ball(170)), star: sparks(shape.star(150)), heart: sparks(shape.heart(150)) };
  const n = 26, streak = new THREE.BufferGeometry(); streak.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); streak.setAttribute('q', new THREE.Float32BufferAttribute(many(n, i => [i / n, rnd(), 0]).flat(), 3));
  const frag = 'varying vec4 c; void main(){ float r=length(gl_PointCoord-.5)*2.; if(r>1.) discard; gl_FragColor=vec4(c.rgb*c.a*(pow(1.-r,2.)*.9+smoothstep(.3,.08,r)*.42),1.); }';
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x2 = cv.getContext('2d'), gr = x2.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(.3, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 128, 128); const halo = new THREE.CanvasTexture(cv);
  const pool = many(7, () => {
    const u = { size, o: { value: new THREE.Vector3() }, a: { value: 0 }, R: { value: 9 }, life: { value: 3 }, fall: { value: .5 }, tail: { value: .05 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() } };
    const pts = new THREE.Points(geo.ball, new THREE.ShaderMaterial({
      ...add, uniforms: u, fragmentShader: frag,
      vertexShader: `uniform float size,a,R,life,fall,tail; uniform vec3 o,c1,c2; attribute vec3 q; varying vec4 c; void main(){ float t=a-q.x*tail*(1.+a*3.), k=a/(life*(.78+.3*q.y)), s=max(t,0.); vec3 p=o+position*R*(1.-exp(-2.9*s)); p.y-=fall*s*s; float f=clamp(1.-k,0.,1.), tw=mix(1.,step(.45,fract(sin(q.y*91.7+floor(a*20.))*437.5)),smoothstep(.5,.85,k)); c=vec4(mix(mix(vec3(1.),c1,smoothstep(0.,.13,a)),c2,smoothstep(.3,.75,k)),t<0.?0.:pow(f,.8)*tw*pow(1.-q.x,1.4)); vec4 v=viewMatrix*vec4(p,1.); gl_PointSize=size*(1.6-.85*q.x)*(.55+.45*f)*mix(.3,1.,smoothstep(0.,.5,a))/-v.z; gl_Position=projectionMatrix*v; }`,
    })); pts.frustumCulled = false; pts.visible = false;
    const up = { size, a: { value: 0 }, from: { value: new THREE.Vector3() }, to: { value: new THREE.Vector3() } };
    const tail = new THREE.Points(streak, new THREE.ShaderMaterial({ ...add, uniforms: up, fragmentShader: frag, vertexShader: 'uniform float size,a; uniform vec3 from,to; attribute vec3 q; varying vec4 c; void main(){ float t=max(a-q.x*.32,0.), e=1.-(1.-t)*(1.-t); vec3 p=mix(from,to,e); p.x+=sin(q.y*40.+a*9.)*.16*q.x; c=vec4(1.,.8,.5,(1.-q.x)*(1.-smoothstep(.8,1.05,a))*.9); vec4 v=viewMatrix*vec4(p,1.); gl_PointSize=size*(.8-.5*q.x)/-v.z; gl_Position=projectionMatrix*v; }' })); tail.frustumCulled = false; tail.visible = false;
    const sky = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, ...add, fog: false, toneMapped: false })); sky.visible = false; root.add(sky, tail, pts);
    return { pts, tail, sky, u, up, t: -1, hot: new THREE.Color() };
  });
  const glow = { color: new THREE.Color(), power: 0 }, RISE = 1.05; let turn = 0;
  return {
    root, glow, get busy() { return pool.filter(f => f.t >= 0).length; },
    launch(x, y, small = 1) {
      const f = pool.find(q => q.t < 0); if (!f) return false; turn++;
      const [kind, life, k] = KINDS[turn % 4 === 0 ? 3 + turn / 4 % 2 : Math.floor(Math.random() * 3)], fall = kind === 'willow', [a, b] = fall ? [0xffdf9a, 0xff9d3c] : PAIRS[Math.floor(Math.random() * PAIRS.length)];
      f.pts.geometry = geo[kind]; f.u.o.value.set(x, y, z); f.u.R.value = (8 + Math.random() * 3.4) * k * small; f.u.life.value = life; f.u.fall.value = fall ? .75 : .42; f.u.tail.value = fall ? .085 : .042;
      f.u.c1.value.setRGB(...raw(a)); f.u.c2.value.setRGB(...raw(b)); f.hot.setRGB(...raw(a)); f.up.from.value.set(x + (Math.random() - .5) * 5, -2, z); f.up.to.value.set(x, y, z); f.t = 0; f.tail.visible = true; f.sky.position.set(x, y, z - 1); f.sky.material.color.copy(f.hot); return true;
    },
    update(dt) {
      glow.power = 0; glow.color.setRGB(0, 0, 0);
      for (const f of pool) {
        if (f.t < 0) continue; f.t += dt; const a = f.t - RISE; f.up.a.value = f.t / RISE; f.tail.visible = f.t < RISE * 1.1; f.pts.visible = f.sky.visible = a > 0; if (a <= 0) continue;
        f.u.a.value = a; const p = Math.min(1, a * 9) * Math.exp(-a * 1.35); f.sky.material.opacity = p * .62; f.sky.scale.setScalar(f.u.R.value * (3.2 + a)); glow.power += p; glow.color.r += f.hot.r * p; glow.color.g += f.hot.g * p; glow.color.b += f.hot.b * p;
        if (a > f.u.life.value * 1.1) { f.t = -1; f.pts.visible = f.sky.visible = f.tail.visible = false; }
      }
    },
  };
}
