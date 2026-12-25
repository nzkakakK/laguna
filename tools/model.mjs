// Buduje model 3D auta (../auto.bin.gz) z opisu matematycznego nadwozia. Uruchom: node model.mjs
// Układ roboczy: X do tyłu od osi przedniej, y w górę, z w prawo (metry). Zapis: przód = +x, środek auta w x = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { MeshoptSimplifier } from 'meshoptimizer';
await MeshoptSimplifier.ready;

/* ---------- matematyka ---------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const lerp = (a, b, t) => a + (b - a) * t;
function curve(pts) { // monotoniczna krzywa przez punkty
  const n = pts.length, x = pts.map(p => p[0]), y = pts.map(p => p[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
  return v => {
    if (v <= x[0]) return y[0]; if (v >= x[n - 1]) return y[n - 1];
    let i = 0; while (v > x[i + 1]) i++;
    const h = x[i + 1] - x[i], t = (v - x[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * y[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}
const smax = (a, b, r) => { const h = Math.max(r - Math.abs(a - b), 0) / r; return Math.max(a, b) + h * h * r / 4; };
const smin = (a, b, r) => -smax(-a, -b, r);

/* ---------- bryła nadwozia ---------- */
const WB = 2.756, HW = .905, WY = .332;
const F0 = .25, NOSE = -.985, R0 = 2.85, TAIL = 3.79;
const sideOff = curve([[.1, .085], [.16, .05], [.21, .022], [.26, .02], [.34, .024], [.46, .009], [.57, 0], [.7, .006], [.82, .022], [.92, .05], [1, .085], [1.1, .13]]);
const frontOff = curve([[.1, .2], [.16, .1], [.21, .045], [.3, .015], [.42, 0], [.53, .002], [.6, .014], [.66, .036], [.72, .09], [.8, .22], [.9, .5]]);
const rearOff = curve([[.12, .2], [.2, .08], [.27, .022], [.36, .003], [.45, 0], [.485, .008], [.52, .03], [.56, .046], [.65, .05], [.85, .056], [.95, .07], [1.03, .1], [1.1, .15]]);
const hoodMid = curve([[-1, .655], [-.94, .69], [-.85, .728], [-.7, .772], [-.5, .817], [-.25, .862], [0, .9], [.3, .949], [.5, .98], [.75, 1.0], [1, .99], [2, 1.0], [2.7, 1.03], [3.2, 1.052], [3.4, 1.045], [3.53, 1.022], [3.63, .985], [3.72, .92], [3.8, .82]]);
const hoodSide = curve([[-1, .6], [-.85, .655], [-.65, .715], [-.4, .78], [-.15, .826], [.1, .855], [.4, .888], [.7, .912], [1.2, .93], [1.7, .952], [2.3, .982], [2.65, 1.006], [3, 1.032], [3.3, 1.034], [3.5, 1.02], [3.63, .985], [3.72, .92], [3.8, .82]]);
function planGauge(X, z) { // odległość od obrysu z góry + waga kierunku przód/tył
  const s = Math.abs(z);
  let a, n, u, dir;
  if (X < F0) { a = F0 - NOSE; n = 2.75; u = (F0 - X) / a; dir = -1; }
  else if (X > R0) { a = TAIL - R0; n = 4; u = (X - R0) / a; dir = 1; }
  else return [s - HW, 0, 0];
  const v = s / HW, g = Math.pow(Math.pow(u, n) + Math.pow(v, n), 1 / n) || 1e-6;
  const gu = Math.pow(u / g, n - 1) / a, gv = Math.pow(v / g, n - 1) / HW, l = Math.hypot(gu, gv) || 1;
  return [(g - 1) / l, (gu / l) ** 2, dir];
}
function lower(X, y, z) {
  const s = Math.abs(z), [d, w, dir] = planGauge(X, z);
  let so = sideOff(y); so *= 1 - .6 * sstep(2.8, 3.4, X) * sstep(.62, .75, y); // pełne barki przy lampach
  // przetłoczenie pod klamkami i poszerzenia nadkoli
  const line = lerp(.735, .86, clamp((X - .3) / 2.6, 0, 1));
  so += .011 * sstep(line - .012, line + .05, y) * sstep(.1, .5, X) * (1 - sstep(3, 3.4, X)) - .004 * sstep(line - .1, line, y) * (1 - sstep(line, line + .05, y));
  for (const cx of [0, WB]) { const r = Math.hypot(X - cx, y - WY); so -= .017 * (1 - sstep(.36, .52, r)); }
  so += .012 * sstep(.45, .3, y) * sstep(.42, .6, X) * (1 - sstep(2.1, 2.35, X)) * sstep(.2, .26, y);
  const eo = dir < 0 ? frontOff(y) : rearOff(y);
  const side = d + lerp(so, eo, w);
  // maska: grzbiety schodzące się ku kratce
  const zc = lerp(.36, .6, clamp((X + .9) / 1.4, 0, 1));
  let top = lerp(hoodMid(X), hoodSide(X), Math.pow(clamp(s / .86, 0, 1.1), 2.7));
  if (X < .8) top += .010 * (1 - sstep(zc - .1, zc + .06, s)) * sstep(-.95, -.6, X);
  const R = X < .8 ? lerp(.05, .13, sstep(-.95, -.3, X)) : lerp(.13, .06, sstep(.6, 1.1, X)) + .03 * sstep(2.9, 3.5, X);
  return smax(smax(side, (y - top) * .93, R), .135 - y, .05);
}
const scrMid = curve([[.9, .28], [.98, .49], [1.1, .735], [1.2, .955], [1.3, 1.2], [1.36, 1.38], [1.42, 1.62], [1.5, 2]]);
const rearMid = curve([[.9, 3.63], [1.0, 3.555], [1.1, 3.465], [1.2, 3.37], [1.3, 3.275], [1.37, 3.21], [1.45, 3.135]]);
const roofMid = curve([[1, 1.3], [1.35, 1.378], [1.6, 1.408], [1.9, 1.424], [2.3, 1.422], [2.7, 1.404], [3, 1.38], [3.2, 1.357], [3.5, 1.32]]);
function upper(X, y, z) {
  const s = Math.abs(z);
  const wx = scrMid(y) + .2 * Math.pow(s / .72, 2.6), scr = (wx - X) * .42;
  const rx = rearMid(y) - .1 * Math.pow(s / .6, 2.6), rear = (X - rx) * .7;
  const wg = .822 - .37 * (y - .93) - .28 * (y - .93) ** 2 - .035 * Math.pow(clamp((X - 2.3) / 1, 0, 1.3), 2) - .035 * Math.pow(clamp((1.5 - X) / .9, 0, 1), 2);
  const side = (s - wg) * .92;
  const roof = y - (roofMid(X) - .05 * Math.pow(s / .6, 2.4));
  return smax(smax(smax(side, roof, .085), scr, .07), rear, .07);
}
const f = (X, y, z) => smin(lower(X, y, z), upper(X, y, z), .035 + .06 * sstep(2.75, 3.35, X));
function grad(p, e = .0015) {
  const [x, y, z] = p, g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
  const l = Math.hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)];
}
function project(p, it = 4) {
  for (let i = 0; i < it; i++) { const v = f(...p); if (Math.abs(v) < 2e-6) break; const g = grad(p), k = clamp(v / Math.max(g[3], .25), -.02, .02); p = [p[0] - g[0] * k, p[1] - g[1] * k, p[2] - g[2] * k]; }
  return p;
}
// Punkt na karoserii widziany z danej strony
function cast(o, d, far = 3) {
  let a = 0, b = 0; const at = t => [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
  for (b = 0; b < far; b += .01) if (f(...at(b)) < 0) break; a = b - .01;
  if (b >= far) return null;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; f(...at(m)) < 0 ? b = m : a = m; }
  return at(b);
}
const onSide = (X, y, s) => cast([X, y, 1.2 * s], [0, 0, -s]);
const onFront = (z, y) => cast([-1.3, y, z], [1, 0, 0]);
const onRear = (z, y) => cast([4.1, y, z], [-1, 0, 0]);
const onTop = (X, z) => cast([X, 1.7, z], [0, -1, 0]);

/* ---------- siatka powierzchni ---------- */
function surfaceNet(h) {
  const nx = Math.ceil(4.96 / h), ny = Math.ceil(1.42 / h), nz = Math.ceil(1.98 / h), ox = -1.08, oy = .08, oz = -nz * h / 2;
  const id = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k), val = new Float32Array((nx + 1) * (ny + 1) * (nz + 1));
  for (let k = 0; k <= nz; k++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) val[id(i, j, k)] = f(ox + i * h, oy + j * h, oz + k * h);
  const cell = new Map(), V = [], T = [];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let c = [0, 0, 0], n = 0;
    const co = []; for (let q = 0; q < 8; q++) co.push(val[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]);
    for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((co[a] < 0) !== (co[b] < 0)) {
      const t = co[a] / (co[a] - co[b]); n++;
      for (let q = 0; q < 3; q++) c[q] += lerp(a >> q & 1, b >> q & 1, t);
    }
    if (n) { cell.set(id(i, j, k), V.length); V.push(project([ox + (i + c[0] / n) * h, oy + (j + c[1] / n) * h, oz + (k + c[2] / n) * h])); }
  }
  const quad = (a, b, c, d) => { [a, b, c, d] = [a, b, c, d].map(q => cell.get(q)); if ([a, b, c, d].some(q => q === undefined)) return; T.push([a, b, c], [a, c, d]); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const s = val[id(i, j, k)] < 0;
    if (s !== val[id(i + 1, j, k)] < 0) quad(id(i, j - 1, k - 1), id(i, j, k - 1), id(i, j, k), id(i, j - 1, k));
    if (s !== val[id(i, j + 1, k)] < 0) quad(id(i - 1, j, k - 1), id(i, j, k - 1), id(i, j, k), id(i - 1, j, k));
    if (s !== val[id(i, j, k + 1)] < 0) quad(id(i - 1, j - 1, k), id(i, j - 1, k), id(i, j, k), id(i - 1, j, k));
  }
  return { V, T };
}
console.time('siatka');
const { V, T: ALL } = surfaceNet(.023);
console.timeEnd('siatka'); console.log(V.length, ALL.length);

/* ---------- wycinanie paneli ---------- */
const dist = (a, b) => Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2]);
function cut(tris, sd, gap, fine = .011) {
  const S = new Map(), sv = i => { let v = S.get(i); if (v === undefined) S.set(i, v = sd(V[i])); return v; };
  for (let pass = 0; pass < 3; pass++) { // zagęszczenie przy linii cięcia, bez pęknięć
    const mid = new Map(), key = (a, b) => a < b ? a + '_' + b : b + '_' + a;
    for (const t of tris) {
      const s = t.map(sv), L = Math.max(dist(t[0], t[1]), dist(t[1], t[2]), dist(t[2], t[0]));
      const lo = Math.min(...s), hi = Math.max(...s); if (L < fine || lo > gap / 2 + L * .12 || hi < -gap / 2 - L * .12) continue;
      for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3]; if (dist(a, b) > fine) mid.set(key(a, b), -1); }
    }
    if (!mid.size) break;
    const M = (a, b) => { const k = key(a, b); let m = mid.get(k); if (m === undefined) return -1; if (m < 0) { V.push(project(V[a].map((v, q) => (v + V[b][q]) / 2))); mid.set(k, m = V.length - 1); } return m; };
    const out = [];
    for (const [a, b, c] of tris) {
      const m = [M(a, b), M(b, c), M(c, a)], n = m.filter(q => q >= 0).length, v = [a, b, c];
      if (!n) out.push([a, b, c]);
      else if (n === 3) out.push([a, m[0], m[2]], [m[0], b, m[1]], [m[2], m[1], c], [m[0], m[1], m[2]]);
      else if (n === 1) { const e = m.findIndex(q => q >= 0), p = v[e], q = v[(e + 1) % 3], r = v[(e + 2) % 3]; out.push([p, m[e], r], [m[e], q, r]); }
      else { const e = m.findIndex(q => q < 0), p = v[e], q = v[(e + 1) % 3], r = v[(e + 2) % 3], m1 = m[(e + 1) % 3], m2 = m[(e + 2) % 3]; out.push([p, q, m1], [p, m1, m2], [m2, m1, r]); }
    }
    tris = out;
  }
  const clip = (sg) => {
    const root = new Map(), out = [], val = i => sg * sv(i) - gap / 2;
    const R = (a, b) => {
      const k = a < b ? a + '_' + b : b + '_' + a; let r = root.get(k); if (r !== undefined) return r;
      let lo = V[a], hi = V[b]; const sa = val(a) > 0;
      for (let i = 0; i < 12; i++) { const m = lo.map((v, q) => (v + hi[q]) / 2); (sg * sd(m) - gap / 2 > 0) === sa ? lo = m : hi = m; }
      V.push(project(lo, 2)); root.set(k, V.length - 1); return V.length - 1;
    };
    for (const t of tris) {
      const p = []; for (let e = 0; e < 3; e++) { const a = t[e], b = t[(e + 1) % 3], ia = val(a) > 0, ib = val(b) > 0; if (ia) p.push(a); if (ia !== ib) p.push(R(a, b)); }
      for (let i = 1; i + 1 < p.length; i++) out.push([p[0], p[i], p[i + 1]]);
    }
    return out;
  };
  return [clip(-1), clip(1)];
}
// Znak i odległość od wielokąta (opcjonalnie wygładzonego)
function poly(pts, smooth = false, sub = 10) {
  let P = pts;
  if (smooth) { P = []; const n = pts.length, c = pts.map(p => p[2] ? 1 : 0); for (let i = 0; i < n; i++) { const p1 = pts[i], p2 = pts[(i + 1) % n], p0 = c[i] ? p1 : pts[(i + n - 1) % n], p3 = c[(i + 1) % n] ? p2 : pts[(i + 2) % n]; for (let k = 0; k < sub; k++) { const t = k / sub, t2 = t * t, t3 = t2 * t; P.push([0, 1].map(q => .5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t3))); } } }
  const sd = (x, y) => {
    let d = 1e9, inside = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, ay] = P[j], [bx, by] = P[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1);
      d = Math.min(d, (x - ax - ex * t) ** 2 + (y - ay - ey * t) ** 2);
      if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) inside = !inside;
    }
    return inside ? -Math.sqrt(d) : Math.sqrt(d);
  };
  sd.pts = P; return sd;
}
const C = 1; // narożnik ostry w wygładzonym obrysie
const mir = half => [...half, ...half.slice().reverse().filter(p => Math.abs(p[0]) > 1e-6).map(p => [-p[0], ...p.slice(1)])]; // lustro w z

const low = (pts, k = .024) => pts.map(p => [p[0], p[1] - k * sstep(1.12, 1.33, p[1]), ...p.slice(2)]); // górne krawędzie drzwi poniżej zaokrąglenia dachu
/* obrysy */
const hoodP = poly(mir([[0, -1.2], [.3, -1.2], [.335, -.93], [.4, -.83], [.47, -.7], [.545, -.5], [.61, -.25], [.66, 0], [.7, .3], [.725, .56], [.7, .625], [.6, .565], [.35, .5], [0, .478]]));
const cowlP = poly(mir([[0, .3], [.735, .3], [.755, .66], [.70, .76], [.6, .675], [.35, .575], [0, .545]]));
const screenP = poly(mir([[0, .9], [.8, .9], [.775, .955], [.545, 1.327], [.4, 1.35], [0, 1.362]]));
const dlo = poly(low([[.69, .925, C], [.95, 1.098], [1.22, 1.245], [1.45, 1.325], [1.68, 1.365], [1.95, 1.378], [2.3, 1.369], [2.62, 1.335], [2.83, 1.288], [2.94, 1.225], [2.995, 1.135], [2.995, 1.085], [2.93, 1.055], [2.6, 1.02], [2.1, .987], [1.6, .962], [1.1, .94]]), true);
const winF = poly(low([[.93, .952], [1.0, 1.095], [1.24, 1.228], [1.46, 1.303], [1.68, 1.342], [1.745, 1.345], [1.595, .982]]));
const winR = poly(low([[1.69, .99], [1.822, 1.35], [2.1, 1.356], [2.42, 1.335], [2.32, 1.02]]));
const winQ = poly(low([[2.375, 1.028], [2.472, 1.33], [2.6, 1.313], [2.585, 1.043]]));
const winD = poly(low([[2.7, 1.062], [2.71, 1.285], [2.8, 1.268], [2.89, 1.215], [2.945, 1.14], [2.94, 1.1], [2.91, 1.085]]));
const mirP = poly([[.72, .935], [.9, 1.05], [.88, .945]]);
const doorF = poly(low([[.635, .905], [.94, 1.115], [1.21, 1.268], [1.45, 1.35], [1.68, 1.39], [1.79, 1.396], [1.612, .955], [1.545, .72], [1.51, .5], [1.5, .232], [.445, .222], [.4, .32], [.385, .5], [.392, .68], [.43, .8], [.51, .87]], .036));
const doorR = poly(low([[1.612, .955], [1.79, 1.396], [1.95, 1.401], [2.3, 1.392], [2.6, 1.36], [2.645, 1.34], [2.635, 1.03], [2.58, .9], [2.49, .75], [2.4, .59], [2.31, .44], [2.21, .32], [2.1, .243], [1.5, .232], [1.51, .5], [1.545, .72]], .036));
const zT = curve([[.5, .54], [.53, .615], [.58, .655], [.7, .69], [.85, .718], [.97, .742], [1.01, .775], [1.05, .86], [1.08, 1.1]]), xT = curve([[.5, 3.2], [1.0, 3.29], [1.06, 3.262], [1.2, 3.135], [1.36, 2.99], [1.42, 2.975], [1.5, 2.97]]);
const glassT = poly(mir([[0, 1.05], [.3, 1.056], [.55, 1.076], [.66, 1.098], [.725, 1.135], [.738, 1.165], [.72, 1.2], [.635, 1.31], [.6, 1.335], [0, 1.352]]));
const lampB = poly([[3.2, .882, C], [3.32, .938], [3.48, .975], [3.7, .99], [4.6, .992, C], [4.6, .735, C], [3.9, .742], [3.66, .762], [3.42, .812]], true);
const lampBc = poly([[3.275, .882], [3.6, .91], [4.6, .915], [4.6, .852], [3.6, .85]]);
const headP = poly([[.40, .806], [.52, .826], [.68, .845], [1.55, .83], [1.55, .647], [1.42, .642], [1.22, .634], [1.02, .64], [.88, .662], [.72, .706], [.54, .762]]);
const bumpF = poly([[.0, .665], [.5, .672], [.88, .655], [1.1, .632], [1.6, .632], [3, .632], [3, 0], [0, 0]]);
const grilleP = poly(mir([[0, .612], [.292, .612], [.285, .5], [.262, .36], [.235, .295], [.195, .268], [0, .258]]));
const fogP = poly([[.335, .505], [.55, .512], [.755, .535], [.75, .48], [.7, .39], [.62, .335], [.5, .312], [.345, .308]]);
const fogC = poly([[.335, .482], [.5, .484], [.6, .505], [.72, .533], [.745, .53], [.738, .5], [.62, .47], [.5, .461], [.335, .463]]);
const uR = p => p[0] + (.9 - Math.abs(p[2])), uF = p => -p[0] + (.9 - Math.abs(p[2]));
const archSd = (p, r) => { const y = p[1]; let d = 9; for (const c of [0, WB]) { const dx = p[0] - c; d = Math.min(d, y > WY ? Math.hypot(dx, y - WY) - r : Math.abs(dx) - r); } return Math.max(d, .55 - Math.abs(p[2])); };

const parts = new Map(); // "grupa|materiał" -> {pos, nor, idx}
function bucket(group, mat) { const k = group + '|' + mat; if (!parts.has(k)) parts.set(k, { pos: [], nor: [], idx: [] }); return parts.get(k); }
function emit(group, mat, tris, { skirt = 0, skirtMat = mat, inner = 0, innerMat = 'trim', push = 0 } = {}) {
  const add = (b, map, i, off) => { let j = map.get(i); if (j === undefined) { const n = grad(V[i]); j = b.pos.length / 3; b.pos.push(...V[i].map((v, q) => v - n[q] * off)); b.nor.push(n[0], n[1], n[2]); map.set(i, j); } return j; };
  const face = (t) => { const [a, b, c] = t.map(i => V[i]), n = grad(a), u = b.map((v, q) => v - a[q]), w = c.map((v, q) => v - a[q]); const cr = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; return cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] >= 0 ? t : [t[0], t[2], t[1]]; };
  tris = tris.filter(t => t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]).map(face);
  const b = bucket(group, mat), m = new Map(); for (const t of tris) b.idx.push(...t.map(i => add(b, m, i, push)));
  if (inner) { const q = bucket(group, innerMat), mm = new Map(); for (const t of tris) { const [x, y, z] = t.map(i => add(q, mm, i, inner)); q.idx.push(x, z, y); } }
  if (skirt) {
    const E = new Map(); for (const t of tris) for (let e = 0; e < 3; e++) { const a = t[e], c = t[(e + 1) % 3], k = a < c ? a + '_' + c : c + '_' + a; E.has(k) ? E.set(k, null) : E.set(k, [a, c]); }
    const q = bucket(group, skirtMat);
    for (const e of E.values()) if (e) {
      const [a, c] = e, A = V[a], B = V[c], na = grad(A), nb = grad(B), d = B.map((v, i) => v - A[i]);
      let n = [d[1] * na[2] - d[2] * na[1], d[2] * na[0] - d[0] * na[2], d[0] * na[1] - d[1] * na[0]]; const l = Math.hypot(...n) || 1; n = n.map(v => v / l);
      const i = q.pos.length / 3; q.pos.push(...A.map((v, k) => v - na[k] * push), ...B.map((v, k) => v - nb[k] * push), ...B.map((v, k) => v - nb[k] * skirt), ...A.map((v, k) => v - na[k] * skirt));
      for (let k = 0; k < 4; k++) q.nor.push(...n); q.idx.push(i, i + 2, i + 1, i, i + 3, i + 2);
    }
  }
}

let rest = ALL, r;
const G = .0045, take = (sd, gap = G, fine) => { const [i, o] = cut(rest, sd, gap, fine); rest = o; return i; };
const inside = (tris, sd, gap = 0, fine) => cut(tris, sd, gap, fine);
const right = p => -p[2], left = p => p[2];

take(p => archSd(p, .362), 0);                              // nadkola: pustka
take(p => p[1] - .155 - .09 * sstep(3.05, 3.6, p[0]), 0, .02);                             // spód osobno
// Maska i podszybie
{
  let hood = take(p => Math.max(hoodP(p[2], p[0]), .655 - p[1], p[0] - .7), G);
  emit('hood', 'paint', hood, { skirt: .03, inner: .03 });
  emit('body', 'trim', take(p => Math.max(cowlP(p[2], p[0]), -.44 + -p[0] + .9, p[0] - scrMid(p[1]) - .25, .88 - p[1]), .001), { push: .006, skirt: .03 });
}
// Szyby
emit('body', 'glass', take(p => Math.max(screenP(p[2], p[1]), p[0] - (scrMid(p[1]) + .2 * Math.pow(Math.abs(p[2]) / .72, 2.6) + .03)), .002), { push: .003 });
// Drzwi
for (const [s, side] of [[-1, 'L'], [1, 'R']]) for (const [name, P, wins] of [['F', doorF, [winF]], ['R', doorR, [winR, winQ]]]) {
  const g = 'door' + name + side;
  let d = take(p => Math.max(P(p[0], p[1]), .4 - s * p[2]), G);
  for (const w of wins) { const [i, o] = inside(d, p => w(p[0], p[1]), .001); emit(g, 'glass', i, { push: .006 }); d = o; }
  let [pil, body] = inside(d, p => dlo(p[0], p[1]), .001); emit(g, 'black', pil, { skirt: .035, skirtMat: 'black' });
  // wnęka klamki
  const [hx, hy] = name === 'F' ? [1.4, .79] : [2.4, .86], hs = p => (Math.hypot((p[0] - hx) / .088, (p[1] - hy) / .034) - 1) * .034;
  const [hole, o2] = inside(body, hs, .0005); emit(g, 'trim', hole, { push: .014, skirt: .02 }); body = o2;
  emit(g, 'paint', body, { skirt: .05, inner: .055 });
}
// Pozostała szyba boczna
for (const s of [-1, 1]) {
  let d = take(p => Math.max(dlo(p[0], p[1]), .4 - s * p[2]), .001);
  const [i, o] = inside(d, p => winD(p[0], p[1]), .001); emit('body', 'glass', i, { push: .005 }); emit('body', 'black', o, { skirt: .02 });
}
// Klapa bagażnika
{
  let t = take(p => Math.max((xT(p[1]) - p[0]) * .75, Math.abs(p[2]) - zT(p[1]), .515 - p[1]), G);
  let [g, o] = inside(t, p => Math.max(glassT(p[2], p[1]), 3.0 - p[0]), .001); const [frit, clear] = inside(g, p => -glassT(p[2], p[1]) - .03 - .05 * sstep(.45, .72, Math.abs(p[2])), .0002);
  emit('tailgate', 'glass', clear, { push: .003 }); emit('tailgate', 'black', frit, { push: .003 });
  let [pl, o3] = inside(o, p => Math.max(Math.abs(p[2]) - .3, Math.abs(p[1] - .7) - .075), .001); emit('tailgate', 'paint', pl, { push: .012, skirt: .013 });
  emit('tailgate', 'paint', o3, { skirt: .045, inner: .05 });
}
// Lampy
{
  let l = take(p => Math.max(lampB(uR(p), p[1]), 3.0 - p[0]), .003); let [c, o] = inside(l, p => lampBc(uR(p), p[1]), .001);
  emit('body', 'lampRed', o, { skirt: .03 }); emit('body', 'lampClear', c, {});
  let h = take(p => Math.max(headP(uF(p), p[1]), (p[0] + .35 + (.81 - Math.abs(p[2])) * .95) * .72), .004);
  emit('body', 'lens', h, {}); emit('body', 'lampBowl', h, { push: .055, skirt: .056, skirtMat: 'lampBowl' });
}
// Szczelina pod maską, zderzaki, wloty
emit('body', 'trim', take(p => Math.max(Math.abs(p[2]) - .37, .634 - p[1], p[0] + .8), .001), { push: .025, skirt: .03 });
emit('body', 'grille', take(p => Math.max(grilleP(p[2], p[1]), p[0] + .8), .001), { push: .02, skirt: .03, skirtMat: 'black' });
emit('body', 'chrome', take(p => Math.max(fogC(Math.abs(p[2]), p[1]), p[0] + .4), .001), { push: -.006, skirt: .02 });
emit('body', 'trim', take(p => Math.max(fogP(Math.abs(p[2]), p[1]), p[0] + .4), .001), { push: .035, skirt: .036, skirtMat: 'black' });
emit('body', 'paint', take(p => Math.max(bumpF(uF(p), p[1]), p[0] - .1), .003), { skirt: .02 });
// Klapka wlewu po prawej
r = take(p => Math.max(Math.abs(p[0] - 2.93) - .062, Math.abs(p[1] - .84) - .062, Math.hypot(Math.max(0, Math.abs(p[0] - 2.93) - .035), Math.max(0, Math.abs(p[1] - .84) - .035)) - .027, .5 - p[2]), .003);
emit('fuel', 'paint', r, { skirt: .012, inner: .013 }); emit('body', 'trim', r, { push: .06, skirt: .061 });
// Tylny zderzak
{
  let b = take(p => Math.max(.6 * (3.03 + (p[1] - .62) * .68 - p[0]), p[1] - .9), .003);
  let [d, o] = inside(b, p => p[1] - (.285 + .03 * sstep(3.2, 3.8, p[0])), .002); emit('body', 'paint', d, { skirt: .02 }); emit('body', 'paint', o, { skirt: .03 });
}
// Próg i reszta nadwozia
emit('body', 'satinBlack', take(p => Math.max(p[1] - .205, .36 - p[0], p[0] - 2.4), .003), { skirt: .02 });
emit('body', 'paint', rest, { skirt: .05 });
console.log('po cięciu', V.length);

/* ---------- elementy dodawane ---------- */
function addGeo(group, mat, geo, m) { // geometria three w układzie roboczym
  if (m) geo.applyMatrix4(m); if (!geo.index) { geo.setIndex([...Array(geo.attributes.position.count).keys()]); }
  const b = bucket(group, mat), o = b.pos.length / 3, P = geo.attributes.position.array, N = geo.attributes.normal.array, I = geo.index.array;
  const flip = m && m.determinant() < 0;
  for (const v of P) b.pos.push(v); for (const v of N) b.nor.push(v); for (let i = 0; i < I.length; i += 3) flip ? b.idx.push(o + I[i], o + I[i + 2], o + I[i + 1]) : b.idx.push(o + I[i], o + I[i + 1], o + I[i + 2]);
}
const M = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
const box = (w, h, d, rad = .02, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(rad, w / 2.01, h / 2.01, d / 2.01));
const ell = (x, y, z, a = 24, b = 16) => { const g = new THREE.SphereGeometry(1, a, b); return [g, M(...x, ...(y || [0, 0, 0]), ...z)]; };
// Listwa wzdłuż linii leżącej na karoserii
function strip(group, mat, pts, w, h, { closed = false, up = 0, ends = 0 } = {}) {
  pts = pts.filter(Boolean); const n = pts.length, b = bucket(group, mat), base = b.pos.length / 3, K = 8, prof = [];
  for (let k = 0; k < K; k++) { const a = k / K * Math.PI * 2 + Math.PI / 8; prof.push([Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .5), Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .5)]); }
  pts.forEach((p, i) => {
    const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], c = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
    let t = c.map((v, q) => v - a[q]); const l = Math.hypot(...t) || 1; t = t.map(v => v / l);
    const N = grad(p), B = [t[1] * N[2] - t[2] * N[1], t[2] * N[0] - t[0] * N[2], t[0] * N[1] - t[1] * N[0]];
    const e = ends && !closed ? Math.min(1, .25 + Math.min(i, n - 1 - i) / ends) : 1;
    for (const [u, v] of prof) { b.pos.push(...p.map((q, k) => q + B[k] * u * w / 2 * e + N[k] * (v * h / 2 + up))); const nn = B.map((q, k) => q * u + N[k] * v), L = Math.hypot(...nn); b.nor.push(...nn.map(q => q / L)); }
  });
  for (let i = 0; i < (closed ? n : n - 1); i++) for (let k = 0; k < K; k++) { const a = base + i * K + k, c = base + i * K + (k + 1) % K, d = base + (i + 1) % n * K + k, e = base + (i + 1) % n * K + (k + 1) % K; b.idx.push(a, d, c, c, d, e); }
  if (!closed) for (const [i, s] of [[0, 1], [n - 1, -1]]) for (let k = 1; k < K - 1; k++) { const o = base + i * K; s > 0 ? b.idx.push(o, o + k, o + k + 1) : b.idx.push(o, o + k + 1, o + k); }
}
const line = (a, b, n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(a + (b - a) * i / n));
const dense = (P, step, closed) => { const o = []; for (let i = 0; i < (closed ? P.length : P.length - 1); i++) { const a = P[i], b = P[(i + 1) % P.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) o.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } if (!closed) o.push(P[P.length - 1]); return o; };

for (const s of [-1, 1]) {
  const S = s < 0 ? 'L' : 'R', at = (x, y) => onSide(x, y, s);
  // Chrom wokół okien, dzielony na drzwi
  const D = dense(dlo.pts, .02, true); const owner = ([x, y]) => { const split = 1.61 + Math.max(0, y - .955) * .404; return x > 2.637 ? 'body' : x > split ? 'doorR' + S : 'doorF' + S; };
  let run = [], own = null; const k0 = D.findIndex((p, i) => owner(p) !== owner(D[(i + D.length - 1) % D.length])); const Dr = [...D.slice(k0), ...D.slice(0, k0)];
  for (const p of [...Dr, null]) { const o = p && owner(p); if (o !== own) { if (run.length > 1) strip(own, 'chrome', run.map(q => at(...q)), .013, .011, { up: .002 }); run = []; own = o; } if (p) run.push(p); }
  // Listwy ochronne
  for (const [g, a, b] of [['doorF', .47, 1.475], ['doorR', 1.56, 2.27]]) {
    const y = x => .492 + (x - .47) * .03; strip(g + S, 'paint', line(a, b, 30, x => at(x, y(x))), .044, .02, { ends: 1 }); strip(g + S, 'chrome', line(a + .01, b - .01, 30, x => at(x, y(x) + .011)), .007, .008, { up: .0095, ends: 1 });
  }
  // Klamki
  for (const [g, x, y] of [['doorF', 1.4, .79], ['doorR', 2.4, .86]]) strip(g + S, 'paint', line(x - .1, x + .1, 12, X => at(X, y + .004 + (X - x) * .06)), .026, .016, { up: .012, ends: 3 });
  // Lusterka
  { const b = at(.84, .955); addGeo('doorF' + S, 'black', box(.09, .03, .13, .014), M(b[0] - .02, .965, s * .83, 0, 0, 0));
    addGeo('doorF' + S, 'paint', ...ell([b[0] - .03, 1.025, s * .945], [0, s * -.12, 0], [.078, .078, .118], 32, 20)); addGeo('doorF' + S, 'mirror', ...ell([b[0] + .012, 1.027, s * .948], [0, s * -.12, 0], [.042, .064, .1], 24, 16));
    addGeo('doorF' + S, 'blinkF', box(.012, .012, .1, .005), M(b[0] - .1, 1.022, s * .965, 0, s * -.3, 0)); }
  // Relingi
  { const X0 = 1.52, X1 = 3.0, rail = [], n = 44; for (let i = 0; i <= n; i++) { const t = i / n, X = lerp(X0, X1, t), z = s * (.548 - .035 * sstep(2.2, 3, X)); const p = onTop(X, z); rail.push([X, p[1] + .052 * Math.pow(Math.min(1, Math.min(t, 1 - t) / .13), .6) - .002, z]); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail.map(p => new THREE.Vector3(...p))), 70, .0145, 10); addGeo('body', 'satin', g);
    for (const [X, sx] of [[1.58, .09], [2.94, .08]]) { const p = onTop(X, s * .54); addGeo('body', 'satin', ...ell([X, p[1] + .012, s * .54], [0, 0, 0], [sx, .036, .02], 16, 10)); } }
  // Reflektor: soczewki, listwa LED, kierunkowskaz
  { const spot = (z, y, X) => { const p = onFront(z * s, y); return X ? [X, y, z * s] : p; };
    for (const [z, y, rad, m] of [[.625, .708, .043, 'beam'], [.5, .69, .037, 'beam']]) { const p = onFront(z * s, y); addGeo('body', 'chrome', new THREE.TorusGeometry(rad + .005, .006, 10, 32), M(p[0] + .055, y, z * s, 0, Math.PI / 2 - s * .25, 0)); addGeo('body', m, ...ell([p[0] + .066, y, z * s], [0, s * -.25, 0], [.028, rad, rad], 24, 16)); }
    strip('body', 'drl', line(.4, .7, 24, z => { const p = onFront(z * s, .662 + .012 * Math.max(0, z - .55) / .15); return p && [p[0] + .02, p[1], p[2]]; }), .009, .006);
    { const p = onFront(.735 * s, .735) || [-.6, .735, .735 * s]; addGeo('body', 'blinkF', ...ell([p[0] + .06, .738, .715 * s], [0, s * -.7, 0], [.03, .026, .05])); } }
  // Światła przeciwmgielne
  { const p = onFront(.5 * s, .385); addGeo('body', 'black', new THREE.CylinderGeometry(.052, .052, .04, 28), M(p[0] + .03, .385, .5 * s, 0, 0, Math.PI / 2)); addGeo('body', 'fog', ...ell([p[0] + .013, .385, .5 * s], 0, [.012, .036, .036], 24, 12)); }
  // Okrągła końcówka wydechu
  { const m = (x, rz = Math.PI / 2) => M(x, .262, s * .6, 0, 0, rz); addGeo('body', 'chrome', new THREE.CylinderGeometry(.043, .04, .2, 40, 1, true), m(3.655)); addGeo('body', 'chrome', new THREE.TorusGeometry(.0405, .0035, 10, 40), M(3.755, .262, s * .6, 0, Math.PI / 2, 0)); addGeo('body', 'under', new THREE.CircleGeometry(.039, 32), M(3.735, .262, s * .6, 0, Math.PI / 2, 0)); }
  // Wycieraczki
  { const p = [.545, .60, .67, .75].map((X, i) => { const q = onTop(X, s < 0 ? -.52 + i * .17 : .02 + i * .17); return q; }); strip('body', 'trim', p.map(q => q && [q[0], q[1] + .012, q[2]]), .014, .014, { up: .008 }); }
}
// Ramka chromowana dolnej kratki, znaczek, tablice
strip('body', 'chrome', dense(grilleP.pts.filter(p => p[1] < .611 || Math.abs(p[0]) > .25), .02).filter(p => p[1] < .606).map(([z, y]) => onFront(z, y)), .013, .014, { up: .002 });
for (let y = .3; y < .45; y += .032) strip('body', 'black', line(-.225, .225, 24, z => { const p = onFront(z, y + .006 * Math.cos(z * 90)); return p && [p[0] + .012, p[1], p[2]]; }), .007, .012);
function rhomb(group, at, h, tilt, dir) { const sh = new THREE.Shape(), w = h * .39, hole = new THREE.Path(), k = .5; sh.moveTo(0, h); sh.lineTo(w * 1.35, 0); sh.lineTo(0, -h); sh.lineTo(-w * 1.35, 0); sh.closePath(); hole.moveTo(0, h * k); hole.lineTo(-w * 1.35 * k, 0); hole.lineTo(0, -h * k); hole.lineTo(w * 1.35 * k, 0); hole.closePath(); sh.holes.push(hole); addGeo(group, 'badge', new THREE.ExtrudeGeometry(sh, { depth: .006, bevelEnabled: true, bevelSize: .004, bevelThickness: .005, bevelSegments: 2 }), M(...at, tilt, dir * Math.PI / 2, 0)); }
{ const p = onFront(0, .705), g = grad(p); rhomb('hood', [p[0] - .002, p[1] + .006, 0], .062, -Math.asin(g[1]), -1); }
{ const p = onRear(0, .962), g = grad(p); rhomb('tailgate', [p[0] + .001, p[1], 0], .058, -Math.asin(g[1]), 1); }
strip('tailgate', 'chrome', line(-.335, .335, 40, z => onRear(z, .8 - .006 * (z / .33) ** 2)), .03, .02, { up: .004 });
{ const p = onFront(0, .5); addGeo('body', 'black', box(.02, .124, .53, .008), M(p[0] - .004, .5, 0)); addGeo('body', 'plate', box(.012, .108, .515, .005), M(p[0] - .016, .5, 0)); }
{ const p = onRear(0, .7); addGeo('tailgate', 'plate', box(.012, .108, .515, .005), M(p[0] - .002, .7, 0)); }
// Spojler i trzecie światło stop
{ const top = [], bot = [], n = 48, W = .625; let led = [];
  const quad = (mat, A, B) => { const g = new THREE.BufferGeometry(), v = [], ix = []; A.forEach((a, i) => v.push(...a, ...B[i])); for (let i = 0; i < A.length - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); addGeo('tailgate', mat, g); };
  const F = [], T1 = [], L1 = [], L2 = [], U = [];
  for (let i = 0; i <= n; i++) { const z = lerp(-W, W, i / n), q = Math.abs(z) / W, e = Math.pow(q, 7), X0 = 3.02, xe = 3.315 - .1 * Math.pow(q, 2.6) - .1 * e, y0 = onTop(X0, z)[1], ye = roofMid(3.16) - .05 * Math.pow(Math.abs(z) / .6, 2.4) + .004 - .035 * e;
    F.push([X0, y0 - .001, z]); T1.push([lerp(X0, xe, .55), lerp(y0, ye, .5) + .008, z]); L1.push([xe, ye, z]); L2.push([xe - .008, ye - .02, z]); U.push([xe - .12, ye - .042, z]); if (Math.abs(z) < .17) led.push([xe - .002, ye - .009, z]); }
  quad('paint', T1, F); quad('paint', L1, T1); quad('paint', L2, L1); quad('black', U, L2);
  strip('tailgate', 'brake', led, .013, .006); }
{ const a = onRear(0, 1.095); strip('tailgate', 'trim', line(-.06, .32, 14, z => onRear(z, 1.092 + z * .05)), .022, .016, { up: .012, ends: 3 }); }
{ const p = onTop(2.95, 0); addGeo('body', 'black', new THREE.CylinderGeometry(.003, .006, .2, 8), M(p[0] + .05, p[1] + .085, 0, 0, 0, -.7)); }

/* podwozie, nadkola, wnętrze */
addGeo('body', 'under', box(3.9, .06, 1.1, .02), M(1.32, .235, 0)); addGeo('body', 'under', box(1.62, .06, 1.7, .02), M(1.37, .175, 0));
for (const cx of [0, WB]) for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.375, .375, .34, 40, 1, true, 0, Math.PI); const idx = g.index.array; for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; for (let i = 0; i < g.attributes.normal.array.length; i++) g.attributes.normal.array[i] *= -1; addGeo('body', 'under', g, M(cx, WY, s * .7, Math.PI / 2, 0, 0, 1, 1, 1).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))); addGeo('body', 'under', new THREE.CircleGeometry(.375, 40), M(cx, WY, s * .535, 0, s > 0 ? 0 : Math.PI, 0)); }
addGeo('body', 'cabin', box(2.9, .05, 1.42, .02), M(2.0, .3, 0)); // podłoga
addGeo('body', 'cabin', box(.34, .34, 1.4, .1, 5), M(.74, .815, 0)); addGeo('body', 'cabin', box(.3, .1, 1.38, .05), M(.62, .93, 0)); // deska
addGeo('body', 'cabin', box(.06, .62, 1.4, .02), M(.55, .6, 0));
addGeo('body', 'black', box(.02, .1, .24, .012), M(.9, .93, .0, 0, 0, .25)); addGeo('body', 'cabin', box(.85, .22, .22, .05), M(1.25, .45, 0)); addGeo('body', 'cabin', box(.3, .1, .2, .03), M(1.02, .6, 0, 0, 0, .5));
addGeo('body', 'cabin', box(.1, .1, .42, .045), M(.8, .985, -.37));
for (const z of [-.37]) { const sw = M(1.02, .87, z, 0, Math.PI / 2, 0).multiply(new THREE.Matrix4().makeRotationX(-.42)); addGeo('body', 'cabin', new THREE.TorusGeometry(.18, .015, 12, 44), sw); addGeo('body', 'cabin', box(.34, .035, .025, .01), sw.clone()); addGeo('body', 'cabin', box(.11, .11, .05, .025), sw.clone()); addGeo('body', 'cabin', new THREE.CylinderGeometry(.028, .028, .28, 12), M(.89, .82, z, 0, 0, 1.15)); }
const seat = (X, z, w) => { addGeo('body', 'seat', box(.52, .15, w, .06, 4), M(X, .5, z, 0, 0, .1)); addGeo('body', 'seat', box(.14, .62, w, .06, 4), M(X + .29, .8, z, 0, 0, -.32)); };
for (const z of [-.37, .37]) { seat(1.42, z, .5); addGeo('body', 'seat', box(.1, .17, .27, .045, 4), M(1.86, 1.175, z, 0, 0, -.2)); addGeo('body', 'satin', box(.012, .14, .1, .005), M(1.835, 1.08, z, 0, 0, -.25)); for (const q of [-.22, .22]) addGeo('body', 'seat', box(.17, .5, .07, .033, 4), M(1.69, .78, z + q, 0, 0, -.32)); }
seat(2.3, 0, 1.3); for (const z of [-.42, 0, .42]) addGeo('body', 'seat', box(.09, .13, .25, .04, 4), M(2.7, 1.13, z, 0, 0, -.2));
addGeo('body', 'carpet', box(.92, .04, 1.08, .015), M(3.12, .56, 0)); for (const s of [-1, 1]) { addGeo('body', 'carpet', box(.95, .4, .1, .03), M(3.1, .75, s * .6)); addGeo('body', 'cabin', box(.06, .44, .08, .02), M(1.67, .8, s * .72, s * .02, 0, 0)); }
addGeo('body', 'satin', box(.05, .012, .98, .005), M(3.6, .585, 0)); addGeo('body', 'cabin', box(.05, .36, 1.2, .02), M(2.68, .75, 0, 0, 0, -.2));
addGeo('body', 'roomLamp', box(.05, .012, .1, .005), M(3.12, .935, -.52));
addGeo('body', 'roomLamp', box(.1, .012, .16, .005), M(1.55, 1.355, 0)); addGeo('body', 'black', box(.02, .07, .22, .012), M(1.33, 1.27, 0));
/* komora silnika */
addGeo('body', 'under', box(1.35, .04, 1.25, .01), M(-.17, .42, 0));
addGeo('body', 'engine', box(.44, .12, .62, .045, 4), M(-.24, .7, .03, 0, 0, .14)); for (const z of [-.18, -.06, .06, .18]) addGeo('body', 'black', box(.3, .02, .035, .008), M(-.24, .765, z + .03, 0, 0, .14));
addGeo('body', 'engine', box(.5, .28, .7, .05), M(-.22, .55, .03)); addGeo('body', 'black', box(.24, .2, .19, .015), M(-.05, .69, -.5)); addGeo('body', 'chrome', new THREE.CylinderGeometry(.011, .011, .03, 12), M(.0, .8, -.45)); addGeo('body', 'blinkBase', new THREE.CylinderGeometry(.013, .013, .03, 12), M(.0, .8, -.55));
addGeo('body', 'reservoir', box(.2, .16, .15, .05), M(.12, .74, .5)); addGeo('body', 'black', new THREE.CylinderGeometry(.03, .03, .035, 20), M(.12, .835, .5)); addGeo('body', 'black', new THREE.CylinderGeometry(.024, .024, .03, 20), M(-.45, .73, .42));
addGeo('body', 'black', box(.3, .15, .26, .04), M(-.38, .67, -.42, 0, .2, 0)); addGeo('body', 'black', box(.1, .1, .95, .03), M(-.72, .63, 0)); addGeo('body', 'cabin', box(.08, .25, 1.25, .02), M(.42, .78, 0));
const hose = (pts, r, m = 'black') => addGeo('body', m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 12));
hose([[-.45, .68, -.3], [-.52, .74, -.05], [-.5, .74, .25], [-.3, .7, .42]], .034); hose([[.1, .72, .43], [-.05, .77, .38], [-.4, .72, .33], [-.68, .66, .3]], .017); hose([[-.05, .8, -.42], [.08, .82, -.2], [.1, .8, .05]], .009, 'trim');

/* koła: 5 szerokich ramion i 5 par wąskich, jak na zdjęciach */
{
  const g = 'wheel', R = .331, rr = .236, lathe = (P, mat, n = 72) => addGeo(g, mat, new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), n), new THREE.Matrix4().makeRotationX(Math.PI / 2)); // oś = z, strona zewnętrzna +z
  lathe([[rr - .012, -.105], [.262, -.113], [.3, -.11], [.322, -.098], [.33, -.075], [R, -.03], [R, .03], [.33, .075], [.322, .098], [.3, .11], [.262, .113], [.238, .104], [rr - .012, .1]], 'tyre', 96);
  for (const y of [-.055, -.02, .02, .055]) addGeo(g, 'under', new THREE.TorusGeometry(R - .0012, .0035, 6, 90), M(0, 0, y));
  lathe([[.205, -.1], [.21, .0], [.214, .06], [.222, .092], [.233, .102], [.24, .1], [.241, .09], [.236, .08]], 'rim', 96); lathe([[.241, .1], [.236, .106], [.228, .103], [.222, .095]], 'rimEdge', 96);
  const zOf = q => .072 + .022 * Math.pow(q / .22, 2) - .018 * (1 - sstep(.03, .09, q));
  const spoke = (a, r0, r1, w0, w1, off0, off1, th) => { const sh = new THREE.Shape(); sh.moveTo(r0, off0 - w0); const n = 10; for (let i = 0; i <= n; i++) sh.lineTo(lerp(r0, r1, i / n), lerp(off0, off1, i / n) - lerp(w0, w1, i / n)); for (let i = n; i >= 0; i--) sh.lineTo(lerp(r0, r1, i / n), lerp(off0, off1, i / n) + lerp(w0, w1, i / n)); const e = new THREE.ExtrudeGeometry(sh, { depth: th, steps: 1, bevelEnabled: true, bevelSize: .0035, bevelThickness: .005, bevelSegments: 2 }); const p = e.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - th + zOf(Math.hypot(p.getX(i), p.getY(i)))); e.computeVertexNormals(); addGeo(g, 'rim', e, new THREE.Matrix4().makeRotationZ(a)); };
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + Math.PI / 2; spoke(a, .03, .224, .02, .0235, 0, 0, .03); const b = a + Math.PI / 5; for (const q of [-1, 1]) spoke(b, .04, .226, .009, .0072, q * .012, q * .022, .026); const c = a; addGeo(g, 'black', new THREE.CylinderGeometry(.0125, .0125, .012, 18), M(Math.cos(c) * .054, Math.sin(c) * .054, .073, Math.PI / 2)); addGeo(g, 'chrome', new THREE.CylinderGeometry(.0088, .0088, .02, 6), M(Math.cos(c) * .054, Math.sin(c) * .054, .072, Math.PI / 2)); }
  lathe([[0, -.02], [.062, -.02], [.07, .04], [.062, .056], [0, .056]], 'rim', 40); lathe([[0, .078], [.021, .078], [.026, .073], [.027, .05]], 'black', 32); { const sh = new THREE.Shape([[0, .015], [.0085, 0], [0, -.015], [-.0085, 0]].map(p => new THREE.Vector2(...p))); addGeo(g, 'chrome', new THREE.ExtrudeGeometry(sh, { depth: .002, bevelEnabled: false }), M(0, 0, .078)); }
  addGeo('disc', 'disc', new THREE.CylinderGeometry(.15, .15, .026, 64), M(0, 0, .015, Math.PI / 2)); addGeo('caliper', 'black', box(.09, .15, .07, .02), M(.125, .03, .02));
}

/* ---------- zapis ---------- */
const chunks = [], head = []; let off = 0, tri = 0;
const push = a => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength), pad = (4 - b.length % 4) % 4; const o = off; chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; return o; };
// Mniej trójkątów tam, gdzie powierzchnia jest prawie płaska (błąd do 0,4 mm)
function simplify(b) {
  const P = new Float32Array(b.pos), N = new Float32Array(b.nor); let I = new Uint32Array(b.idx);
  if (I.length > 3000) [I] = MeshoptSimplifier.simplifyWithAttributes(I, P, 3, N, 3, [.03, .03, .03], null, 0, .0005, ['ErrorAbsolute']);
  const m = new Map(), pos = [], nor = [], idx = []; for (const i of I) { let j = m.get(i); if (j === undefined) { m.set(i, j = pos.length / 3); pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); } idx.push(j); }
  return { pos, nor, idx };
}
for (const [k, raw] of parts) {
  const b = simplify(raw);
  if (!b.idx.length) continue; const [group, mat] = k.split('|'), n = b.pos.length / 3, wheel = ['wheel', 'disc', 'caliper'].includes(group);
  const P = new Int16Array(n * 3), N = new Int16Array(n * 3);
  for (let i = 0; i < n; i++) { const x = wheel ? b.pos[i * 3] : 1.378 - b.pos[i * 3], nx = wheel ? b.nor[i * 3] : -b.nor[i * 3]; P[i * 3] = Math.round(x * 1e4); P[i * 3 + 1] = Math.round(b.pos[i * 3 + 1] * 1e4); P[i * 3 + 2] = Math.round(b.pos[i * 3 + 2] * 1e4); N[i * 3] = Math.round(nx * 32767); N[i * 3 + 1] = Math.round(b.nor[i * 3 + 1] * 32767); N[i * 3 + 2] = Math.round(b.nor[i * 3 + 2] * 32767); }
  const I = n > 65535 ? new Uint32Array(b.idx) : new Uint16Array(b.idx); if (!wheel) for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
  tri += I.length / 3; head.push({ group, mat, n, p: push(P), q: push(N), i: push(I), c: I.length, w: I.BYTES_PER_ELEMENT });
}
const H = Buffer.from(JSON.stringify(head)), hp = Buffer.concat([H, Buffer.alloc((4 - H.length % 4) % 4, 32)]), len = Buffer.alloc(4); len.writeUInt32LE(hp.length);
writeFileSync(new URL('../auto.bin.gz', import.meta.url), gzipSync(Buffer.concat([len, hp, ...chunks]), { level: 9 }));
console.log('trójkąty', tri, 'MB', (off / 1e6).toFixed(2), head.map(h => h.group + '/' + h.mat + ':' + h.c / 3).join(' '));
{ const p = onRear(0, .885), g = grad(p); console.log('LETTERS', (1.378 - p[0] - .006).toFixed(4), .885, (-Math.asin(g[1])).toFixed(3)); }
