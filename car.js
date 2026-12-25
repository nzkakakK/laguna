// Auto 3D w tle: model, światła, otwieranie elementów i kamera
import * as T from './vendor/three.js';

const V3 = (x, y, z) => new T.Vector3(x, y, z);
const HINGES = { // [punkt zawiasu, oś, kąt otwarcia]
  hood: [V3(.79, .965, 0), V3(0, 0, 1), .92], tailgate: [V3(-1.63, 1.37, 0), V3(0, 0, 1), -1.36], fuel: [V3(-1.485, .84, .885), V3(0, 1, 0), 1.7],
  doorFL: [V3(.95, .6, -.86), V3(0, 1, 0), -1.02], doorFR: [V3(.95, .6, .86), V3(0, 1, 0), 1.02], doorRL: [V3(-.17, .6, -.86), V3(0, 1, 0), -1.02], doorRR: [V3(-.17, .6, .86), V3(0, 1, 0), 1.02],
};
export const PARTS = Object.keys(HINGES);
// az: kąt wokół auta (0 = przód, dodatnie = strona kierowcy), el: wysokość, span: szerokość kadru w metrach, t: środek kadru
export const VIEWS = {
  home: { az: .62, el: .16, span: 4.9, t: [0, .62, 0] }, front: { az: .3, el: .13, span: 3.6, t: [.6, .66, 0] }, engine: { az: .5, el: .4, span: 3.7, t: [.9, .95, 0] },
  side: { az: 1.571, el: .07, span: 5.5, t: [0, .66, 0] }, rear: { az: 2.55, el: .2, span: 4.9, t: [-.4, .8, 0] }, boot: { az: 2.75, el: .24, span: 4.3, t: [-1, .95, 0] },
  fuel: { az: -2.35, el: .2, span: 3, t: [-1.45, .75, .2] }, cabin: { az: 1.15, el: .22, span: 3.9, t: [.1, .8, -.5] }, wheel: { az: 1.05, el: .06, span: 2.3, t: [1.25, .45, -.7] },
  drive: { az: 1.0, el: .1, span: 5.2, t: [0, .62, 0] }, top: { az: .75, el: .62, span: 5.4, t: [0, .5, 0] }, tail: { az: 2.75, el: .12, span: 3.7, t: [-1.2, .75, 0] },
};
const LETTERS = [-2.3491, 0.885, -0.370];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function studio(renderer) { // odbicia: ciemne studio z długimi listwami światła
  const s = new T.Scene(), panel = (w, h, p, i, look = [0, .6, 0], c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(...look); s.add(m); };
  s.background = new T.Color(0x050506);
  panel(14, 1.1, [0, 7, -3.2], 9); panel(14, .5, [0, 7.5, 2.6], 7); panel(.9, 9, [9, 5, 0], 3); panel(1.2, 8, [-9, 4.5, 0], 3);
  panel(16, .8, [0, 2.4, -9], 5); panel(16, .8, [0, 2.4, 9], 5); panel(3.2, .5, [8, 1.7, -7], 5); panel(3.2, .5, [8, 1.7, 7], 5); panel(5, .7, [-9, 2, 3], 3);
  panel(7, .35, [9, .25, 0], 2.2); panel(3, .5, [7, .5, -6], 1.6); panel(3, .5, [7, .5, 6], 1.6); panel(40, 40, [0, -1.2, 0], .02);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .012, .1, 100, { size: 512 }).texture; g.dispose(); return t;
}
const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.4, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); };

export async function createCar(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.setClearColor(0x000000, 1);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(16, 1, 1, 80); scene.environment = studio(renderer);
  scene.fog = null;
  const std = o => new T.MeshStandardMaterial(o), lampMat = (c, base = 0x0a0a0a) => new T.MeshStandardMaterial({ color: base, roughness: .3, emissive: c, emissiveIntensity: 0 });
  const M = {
    paint: new T.MeshPhysicalMaterial({ color: 0x010101, roughness: .62, metalness: 0, specularIntensity: .5, clearcoat: .6, clearcoatRoughness: .3, envMapIntensity: .55 }),
    black: std({ color: 0x020202, roughness: .34, envMapIntensity: .6 }), trim: std({ color: 0x0b0b0c, roughness: .75, envMapIntensity: .5 }), satinBlack: std({ color: 0x0a0a0b, roughness: .42 }),
    glass: new T.MeshPhysicalMaterial({ color: 0x05070a, roughness: .02, transparent: true, opacity: .52, depthWrite: false, specularIntensity: 1, envMapIntensity: 1 }),
    lens: new T.MeshPhysicalMaterial({ color: 0x8a939c, roughness: .02, transparent: true, opacity: .16, depthWrite: false, envMapIntensity: 2 }),
    lampBowl: std({ color: 0x767c84, roughness: .42, metalness: .8, envMapIntensity: 1.5, side: T.DoubleSide }), chrome: std({ color: 0xe2e6ea, roughness: .16, metalness: 1, envMapIntensity: 1.4 }), satin: std({ color: 0xaeb2b7, roughness: .32, metalness: 1 }), mirror: std({ color: 0xffffff, roughness: .02, metalness: 1 }), badge: std({ color: 0x8d9196, roughness: .25, metalness: 1 }),
    lampRed: new T.MeshPhysicalMaterial({ color: 0x4a0308, roughness: .3, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .7, emissive: 0xff0a14, emissiveIntensity: 0 }), lampClear: new T.MeshPhysicalMaterial({ color: 0x6d7074, roughness: .3, metalness: .5, clearcoat: .8, emissive: 0xff7a00, emissiveIntensity: 0 }),
    grille: std({ color: 0x050505, roughness: .8, envMapIntensity: .3 }), under: std({ color: 0x020202, roughness: 1, envMapIntensity: .05 }), cabin: std({ color: 0x101113, roughness: .85, envMapIntensity: .5 }), seat: std({ color: 0x1b1c1f, roughness: .9, envMapIntensity: .7 }), carpet: std({ color: 0x141416, roughness: 1, envMapIntensity: .6 }),
    engine: std({ color: 0x26282b, roughness: .45, metalness: .5 }), reservoir: std({ color: 0xb9b6a4, roughness: .5 }), blinkBase: std({ color: 0x8b1111, roughness: .4 }),
    tyre: std({ color: 0x0b0b0b, roughness: .85, envMapIntensity: .55 }), rim: std({ color: 0x5c5f64, roughness: .44, metalness: .9 }), rimEdge: std({ color: 0x8a8e93, roughness: .34, metalness: 1 }), disc: std({ color: 0x55585c, roughness: .35, metalness: 1 }),
    beam: lampMat(0xf4f8ff, 0x9aa4ae), drl: lampMat(0xffffff, 0x8b9096), fog: lampMat(0xfff4e0, 0x777b80), blinkF: lampMat(0xff8a00, 0x7a6a58), blinkR: lampMat(0xff7a00, 0x3d140b), tail: lampMat(0xff1420, 0x4a0408), brake: lampMat(0xff2030, 0x4a0408), reverse: lampMat(0xffffff, 0x4c4a4c), roomLamp: lampMat(0xfff0d8, 0x999999),
  };
  M.beam.metalness = M.fog.metalness = .6; M.beam.roughness = .08;
  const plateCanvas = document.createElement('canvas'); plateCanvas.width = 1040; plateCanvas.height = 224; const plateTex = new T.CanvasTexture(plateCanvas); plateTex.colorSpace = T.SRGBColorSpace; plateTex.anisotropy = 8;

  /* wczytanie modelu */
  const buf = await new Response((await fetch('auto.bin.gz')).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), hl = new DataView(buf).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), at = 4 + hl;
  const car = new T.Group(), groups = {}, parts = {}; scene.add(car);
  const wheelGeo = [];
  for (const h of head) {
    const g = new T.BufferGeometry(), I = h.w === 4 ? Uint32Array : Uint16Array;
    const q = new Int16Array(buf, at + h.p, h.n * 3), p = new Float32Array(h.n * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 1e4;
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int16Array(buf, at + h.q, h.n * 3), 3, true)); g.setIndex(new T.BufferAttribute(new I(buf, at + h.i, h.c), 1));
    if (h.mat === 'plate') continue;
    if (['wheel', 'disc', 'caliper'].includes(h.group)) { wheelGeo.push([h, g]); continue; }
    if (!groups[h.group]) {
      const G = groups[h.group] = new T.Group(); G.name = h.group; car.add(G); const hg = HINGES[h.group];
      if (hg) { G.position.copy(hg[0]); parts[h.group] = { g: G, v: 0, to: 0, vel: 0 }; }
    }
    const m = new T.Mesh(g, M[h.mat]); if (HINGES[h.group]) m.position.copy(HINGES[h.group][0]).negate();
    if (h.mat === 'glass') m.renderOrder = 3; if (h.mat === 'lens') m.renderOrder = 2; groups[h.group].add(m);
  }
  const wheels = [];
  for (const [x, s] of [[1.378, -1], [1.378, 1], [-1.378, -1], [-1.378, 1]]) {
    const hub = new T.Group(), spin = new T.Group(); hub.position.set(x, .331, s * .79); if (s < 0) hub.rotation.y = Math.PI; hub.add(spin); car.add(hub);
    for (const [h, g] of wheelGeo) (h.group === 'caliper' ? hub : spin).add(new T.Mesh(g, M[h.mat])); wheels.push({ spin, s, hub, front: x > 0 });
  }
  /* tablice z numerem z ustawień */
  for (const [grp, x, y, ry, tilt] of [['body', 2.372, .5, Math.PI / 2, 0], ['tailgate', 0, 0, -Math.PI / 2, 0]]) {
    const pm = new T.Mesh(new T.PlaneGeometry(.505, .109), new T.MeshStandardMaterial({ map: plateTex, roughness: .55, envMapIntensity: .8 })); const h = head.find(q => q.group === grp && q.mat === 'plate');
    const q = new Int16Array(buf, at + h.p, h.n * 3); let lo = [9, 9], hi = [-9, -9]; for (let i = 0; i < h.n; i++) for (const k of [0, 1]) { lo[k] = Math.min(lo[k], q[i * 3 + k] / 1e4); hi[k] = Math.max(hi[k], q[i * 3 + k] / 1e4); }
    pm.position.set(grp === 'body' ? hi[0] + .002 : lo[0] - .002, (lo[1] + hi[1]) / 2, 0); pm.rotation.set(tilt, ry, 0); if (HINGES[grp]) pm.position.sub(HINGES[grp][0]); groups[grp].add(pm);
  }
  { // napis na klapie
    const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.font = '500 84px Saira, sans-serif'; x.letterSpacing = '46px'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('LAGUNA', 535, 68);
    const m = new T.Mesh(new T.PlaneGeometry(.46, .0575), new T.MeshStandardMaterial({ color: 0x77797d, metalness: 1, roughness: .45, alphaMap: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    m.position.set(LETTERS[0], LETTERS[1], 0).sub(HINGES.tailgate[0]); m.rotation.set(0, -Math.PI / 2, 0); m.rotateX(LETTERS[2]); groups.tailgate.add(m); }
  /* podłoga, cień i światło na ziemi */
  const add = o => (scene.add(o), o), tex = glowTex();
  const ground = add(new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { head: { value: 0 }, tail: { value: 0 }, amber: { value: 0 }, run: { value: 0 }, off: { value: 0 } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float head,tail,amber,run,off;
      float box(vec2 q, vec2 b){ q=abs(q)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
      float n(vec2 q){ return fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5); }
      float beam(vec2 q, float s){ vec2 d=q-vec2(2.1,s*.62); float a=atan(d.y-s*d.x*.035,max(d.x,.001)); float r=length(d); return d.x<0.?0.:exp(-a*a*14.)*smoothstep(.15,1.3,r)*exp(-r*.3)*1.5; }
      void main(){ float d=box(p,vec2(2.0,.62)); float amb=exp(-dot(p*vec2(.32,.5),p*vec2(.32,.5)))*.05; vec3 c=vec3(amb)*smoothstep(-.05,.75,d);
        float gr=.88+.12*n(p*160.); c+=vec3(.86,.93,1.)*head*(beam(p,1.)+beam(p,-1.))*.42*smoothstep(0.,.35,d)*gr;
        vec2 t=p-vec2(-2.7,0.); c+=vec3(1.,.04,.06)*tail*exp(-dot(t*vec2(1.,.7),t*vec2(1.,.7)))*.2*gr;
        for(int i=0;i<4;i++){ vec2 q=p-vec2(i<2?2.25:-2.45,(i==0||i==2)?1.:-1.); c+=vec3(1.,.42,0.)*amber*exp(-dot(q,q)*1.6)*.24*gr; }
        float l=smoothstep(.07,.03,abs(abs(p.y)-2.05))*step(.5,fract((p.x+off)*.22))*exp(-abs(p.x)*.22); c+=vec3(.5)*l*run;
        float k=max(max(c.r,c.g),c.b); gl_FragColor=vec4(c,1.); gl_FragColor=vec4(pow(c,vec3(.4545)),k>0.?1.:0.); }` })));
  ground.rotation.x = -Math.PI / 2; ground.renderOrder = -1; const gu = ground.material.uniforms;
  const glow = (c, p, size, dir) => { const s = new T.Sprite(new T.SpriteMaterial({ map: tex, color: c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, opacity: 0 })); s.position.set(...p); s.scale.setScalar(size); s.renderOrder = 9; car.add(s); return { s, dir: V3(...dir).normalize(), size }; };
  const G = { head: [], tail: [], amber: [], fog: [] };
  for (const s of [-1, 1]) {
    G.head.push(glow(0xe8f1ff, [2.16, .71, s * .6], 1.5, [1, .05, s * .25])); G.tail.push(glow(0xff1020, [-2.24, .87, s * .8], .8, [-1, .05, s * .6]));
    G.amber.push(glow(0xff8200, [1.98, .74, s * .74], .8, [.8, .05, s * .7]), glow(0xff7000, [-2.22, .88, s * .8], .8, [-.8, .05, s * .7]), glow(0xff8200, [.62, 1.02, s * 1.0], .32, [.6, 0, s * .8])); G.fog.push(glow(0xfff0d8, [2.2, .385, s * .5], .6, [1, 0, s * .2]));
  }
  const cabinLight = new T.PointLight(0xffe2bd, 0, 4, 1.6); cabinLight.position.set(-.1, 1.3, 0); car.add(cabinLight);
  const bootLight = new T.PointLight(0xffe8cc, 0, 2.5, 1.6); bootLight.position.set(-1.75, 1.0, 0); car.add(bootLight);
  const hoodLight = new T.PointLight(0xffffff, 0, 3, 1.4); hoodLight.position.set(1.9, 1.5, -.3); car.add(hoodLight);

  /* stan */
  const S = { low: 0, lowTo: 0, tail: 0, fog: 0, haz: false, hazN: 0, hazT: 0, amber: 0, speed: 0, speedTo: 0, roll: 0, flash: 0, brake: 0, drag: 0, dragV: 0, tilt: 0, shift: .5, shiftTo: .5, dim: 1, dimTo: 1, idle: true };
  const view = { ...VIEWS.home, t: V3(...VIEWS.home.t) }, goal = { ...VIEWS.home, t: V3(...VIEWS.home.t) };
  let W = 1, Hh = 1, last = 0, raf = 0, until = 0, clock = 0, slow = 0;
  const wake = (ms = 1600) => { until = Math.max(until, performance.now() + ms); if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function resize() { W = canvas.clientWidth || innerWidth; Hh = canvas.clientHeight || innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, slow > 1 ? 1.25 : 2)); renderer.setSize(W, Hh, false); wake(); }
  const spring = (o, dt) => { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { o.vel += ((o.to - o.v) * 26 - o.vel * 9) * h; o.v += o.vel * h; } if (o.v < 0) { o.v = 0; o.vel *= -.2; } if (Math.abs(o.to - o.v) < .0004 && Math.abs(o.vel) < .004) { o.v = o.to; o.vel = 0; return false; } return true; };
  const ease = (a, b, k, dt) => Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (1 - Math.exp(-k * dt));
  const tmp = V3(0, 0, 0), dir = V3(0, 0, 0);
  function tick(now) {
    raf = 0; const raw = (now - last) / 1000, dt = Math.min(.05, Math.max(.001, raw)); last = now; clock += dt;
    let busy = now < until;
    for (const k in parts) { const p = parts[k], h = HINGES[k]; if (p.v !== p.to || p.vel || p.v !== p.was) { busy = spring(p, dt) || busy; p.was = p.v; p.g.quaternion.setFromAxisAngle(h[1], h[2] * p.v); } }
    S.low = ease(S.low, S.lowTo, S.lowTo > S.low ? 7 : 5, dt); S.flash = Math.max(0, S.flash - dt * 2.6); S.brake = Math.max(0, S.brake - dt * .9);
    if (S.haz || S.hazN > 0) { const was = S.hazT; S.hazT += dt; const c = .72; if (Math.floor(was / c) !== Math.floor(S.hazT / c) && S.hazN > 0) S.hazN--; S.amberTo = (S.haz || S.hazN > 0) && S.hazT % c < c * .52 ? 1 : 0; busy = true; } else S.amberTo = 0;
    S.amber = ease(S.amber, S.amberTo, 22, dt); S.speed = ease(S.speed, S.speedTo, 1.6, dt); if (S.speed < .02 && !S.speedTo) S.speed = 0; if (S.speed) busy = true;
    S.roll += S.speed * dt; for (const w of wheels) w.spin.rotation.z = -w.s * S.roll / .331;
    car.position.y = S.speed ? Math.sin(clock * 9) * .0012 * Math.min(1, S.speed / 6) : 0;
    const hl = S.low * (1 + Math.max(0, Math.sin(S.flash * Math.PI)) * 1.6) + (S.low < .05 ? Math.sin(Math.min(1, S.flash) * Math.PI) : 0);
    M.beam.emissiveIntensity = hl * 9; M.drl.emissiveIntensity = Math.max(hl, S.low) * 7; M.fog.emissiveIntensity = S.fog * hl * 5; M.tail.emissiveIntensity = S.low * 5; M.lampRed.emissiveIntensity = S.low * .55 + S.brake * 1.1; M.brake.emissiveIntensity = S.brake * 9;
    M.blinkF.emissiveIntensity = S.amber * 9; M.blinkR.emissiveIntensity = S.amber * 9; M.lampClear.emissiveIntensity = S.amber * 3.4;
    const openCab = Math.max(parts.doorFL.v, parts.doorFR.v, parts.doorRL.v, parts.doorRR.v), openT = parts.tailgate.v; cabinLight.intensity = openCab * 2.4 + openT * .5; bootLight.intensity = openT * 1.6; M.roomLamp.emissiveIntensity = Math.max(openCab, openT) * 6; hoodLight.intensity = parts.hood.v * 3.2;
    gu.head.value = hl; gu.tail.value = S.low * .8 + S.brake; gu.amber.value = S.amber; gu.run.value = Math.min(1, S.speed / 8) * .5; gu.off.value = (S.roll) % 1000;
    /* kamera */
    S.dragV *= Math.exp(-4 * dt); if (!S.held) { S.drag += S.dragV * dt; if (S.recenter) { S.drag = ease(S.drag, 0, 3.4, dt); S.tilt = ease(S.tilt, 0, 3.4, dt); } }
    let da = goal.az - view.az; da -= Math.round(da / (2 * Math.PI)) * 2 * Math.PI; const k = calm.matches ? 60 : 3.1; view.az = ease(view.az, view.az + da, k, dt); view.el = ease(view.el, goal.el, k, dt); view.span = ease(view.span, goal.span, k, dt); view.t.lerp(goal.t, 1 - Math.exp(-k * dt));
    S.shift = ease(S.shift, S.shiftTo, calm.matches ? 60 : 4, dt); S.dim = ease(S.dim, S.dimTo, 4, dt);
    if (Math.abs(da) > .001 || Math.abs(view.span - goal.span) > .002 || Math.abs(S.shift - S.shiftTo) > .001 || Math.abs(S.dim - S.dimTo) > .004 || S.held || Math.abs(S.dragV) > .01 || Math.abs(S.low - S.lowTo) > .003 || S.amber > .003 || S.flash || S.brake || (S.recenter && Math.abs(S.drag) > .001)) busy = true;
    const sway = S.sway && !calm.matches ? Math.sin(clock * .22) * .13 : 0; view.sw = ease(view.sw || 0, sway, 1.5, dt);
    const az = view.az + S.drag + view.sw, el = Math.min(1.3, Math.max(.02, view.el + S.tilt)), hf = .3, dist = Math.min(view.span / 2 / Math.tan(hf / 2), 40);
    cam.aspect = W / Hh; cam.fov = Math.min(70, 2 * Math.atan(Math.tan(hf / 2) / cam.aspect * Math.max(1, cam.aspect / .75)) * 180 / Math.PI);
    cam.position.set(view.t.x + Math.cos(az) * Math.cos(el) * dist, view.t.y + Math.sin(el) * dist, view.t.z - Math.sin(az) * Math.cos(el) * dist); cam.lookAt(view.t);
    cam.setViewOffset(W, Hh, 0, (.5 - S.shift) * Hh, W, Hh); renderer.toneMappingExposure = 1.05 * S.dim;
    const lit = (a, v) => { for (const g of a) { g.s.getWorldPosition(tmp); dir.copy(cam.position).sub(tmp).normalize(); const f = Math.max(0, dir.dot(g.dir)), o = v * Math.pow(f, 1.6); g.s.visible = o > .01; g.s.material.opacity = Math.min(1, o); g.s.scale.setScalar(g.size * (.75 + .35 * Math.min(1.8, v))); } };
    lit(G.head, hl * .95); lit(G.tail, S.low * .5 + S.brake * .7); lit(G.amber, S.amber * .9); lit(G.fog, S.fog * hl * .6);
    renderer.render(scene, cam);
    if (raw > .06 && raw < .5) slow = Math.min(3, slow + .04); else slow = Math.max(slow > 1 ? 1.01 : 0, slow - .01); if (slow > 1 && !S.lowRes) { S.lowRes = true; resize(); }
    if (busy || (S.sway && !calm.matches)) raf = requestAnimationFrame(tick);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else wake(); });
  addEventListener('resize', resize);
  const ray = new T.Raycaster();
  const api = {
    look(name, { shift = .5, dim = 1, sway = false } = {}) { const v = VIEWS[name] || VIEWS.home; Object.assign(goal, { az: v.az, el: v.el, span: v.span }); goal.t.set(...v.t); S.recenter = true; S.shiftTo = shift; S.dimTo = dim; S.sway = sway; wake(); },
    lights(on) { S.lowTo = on ? 1 : 0; wake(); }, get lit() { return S.lowTo > 0; },
    fog(on) { S.fog = on ? 1 : 0; wake(); }, brake() { S.brake = 1; wake(); },
    hazard(on) { S.haz = on; S.hazN = 0; S.hazT = 0; wake(); }, blink(n = 2) { S.hazN = n; S.hazT = 0; wake(); }, get warns() { return S.haz; },
    flash() { S.flash = 1; wake(); }, drive(v) { S.speedTo = calm.matches ? 0 : v; wake(); },
    open(names, only = true) { names = [names].flat(); for (const k in parts) if (names.includes(k)) parts[k].to = 1; else if (only) parts[k].to = 0; wake(); },
    toggle(k) { parts[k].to = parts[k].to ? 0 : 1; wake(); return !!parts[k].to; }, isOpen: k => !!parts[k].to, close() { api.open([]); },
    plate(text) { // stonowana, ciemna tablica
      const x = plateCanvas.getContext('2d'); x.fillStyle = '#101113'; x.fillRect(0, 0, 1040, 224); x.strokeStyle = '#2b2d30'; x.lineWidth = 5; x.strokeRect(9, 9, 1022, 206);
      x.fillStyle = '#85898f'; x.textAlign = 'center'; x.textBaseline = 'middle'; let z = 92; do { x.font = `400 ${z}px Saira, sans-serif`; x.letterSpacing = z * .2 + 'px'; z -= 4; } while (x.measureText(text).width > 860); x.fillText(text, 520 + z * .1, 118); plateTex.needsUpdate = true; wake(); },
    hold(on) { S.held = on; if (on) { S.recenter = false; S.dragV = 0; } wake(); }, drag(dx, dy, dt) { const a = -dx / W * 3.4; S.drag += a; S.tilt = Math.min(1, Math.max(-.12, S.tilt + dy / W * 1.6)); S.dragV = a / Math.max(.008, dt); wake(); },
    pick(cx, cy) { const r = canvas.getBoundingClientRect(); scene.updateMatrixWorld(); ray.setFromCamera(new T.Vector2((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2), cam); const h = ray.intersectObjects(car.children, true).find(q => !q.object.isSprite); if (!h) return null; if (['lens', 'beam', 'drl', 'lampBowl'].some(k => h.object.material === M[k])) return 'lights'; if (['lampRed', 'lampClear', 'blinkR', 'blinkF', 'tail'].some(k => h.object.material === M[k])) return 'hazard'; let o = h.object; while (o && !HINGES[o.name]) o = o.parent; return o ? o.name : 'body'; },
    set asleep(v) { if (v) S.sway = false; }, renderer, scene, cam, view, goal, S, parts, wake,
  };
  api.plate('GRANDTOUR'); resize(); return api;
}
