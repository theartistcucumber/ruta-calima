// Datos del mundo: malla de alturas con carreteras talladas, consultas de suelo y grafo de rutas.
import { N, CELL, HALF, natural, coast, canyonMask, inlet, TOWN, VILLAGE, VENTA, LAKE, BEACH, CASCO, enLago, lagoD } from './geo.js';
import { clamp, lerp, smooth, fbm, noise } from './noise.js';
import { pista, Z_PISTA } from '../pruebas/enlace.js';
import { humedadSuelo } from './humedad.js';

import { computePois, applyPads } from './pois.js';

const idle = () => new Promise((r) => setTimeout(r));
export const STEP = 2; // metros entre muestras de carretera

function resample(pts) {
  // Catmull-Rom centrípeta densa y remuestreo a longitud de arco constante
  const q = [], n = pts.length, at = (i) => pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const d = Math.max(4, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1));
    for (let k = 0; k < d; k++) {
      const t = k / d, t2 = t * t, t3 = t2 * t, f = (a, b, c, e) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t2 + (3 * b - a - 3 * c + e) * t3);
      q.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  q.push(pts[n - 1]);
  let L = 0; const cum = [0];
  for (let i = 1; i < q.length; i++) cum.push((L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])));
  const m = Math.round(L / STEP) + 1, xs = new Float32Array(m), zs = new Float32Array(m);
  for (let i = 0, j = 0; i < m; i++) {
    const s = (i / (m - 1)) * L; while (j < cum.length - 2 && cum[j + 1] < s) j++;
    const t = clamp((s - cum[j]) / (cum[j + 1] - cum[j] || 1));
    xs[i] = lerp(q[j][0], q[j + 1][0], t); zs[i] = lerp(q[j][1], q[j + 1][1], t);
  }
  return { xs, zs, m, L };
}
const blur = (a, r, pinA, pinB) => {
  const n = a.length, o = new Float32Array(n), c = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) c[i + 1] = c[i] + a[i];
  for (let i = 0; i < n; i++) { const w = Math.min(r, pinA ? i : r, pinB ? n - 1 - i : r), lo = Math.max(0, i - w), hi = Math.min(n - 1, i + w); o[i] = (c[hi + 1] - c[lo]) / (hi - lo + 1); }
  return o;
};

// Perfil transversal de la calzada: bombeo hacia las cunetas y unos milímetros por carretera para que no se
// peleen en los cruces. Lo comparten la malla y la física: las ruedas pisan justo lo que se ve.
export const REBAJE = 1.8, BOMBEO = 0.045, sobre = (r) => 0.02 + r.index * 0.004;
export const firme = (r, lat) => { const a = Math.abs(lat), e = r.hw * 1.02; return sobre(r) + (a < e ? BOMBEO * (1 - a / e) : (-0.5 * (a - e)) / (r.hw + 1.7 - e)); };

// Cuneta de hormigón al pie de los desmontes: altura respecto al borde del asfalto según la distancia a él
export const CUNETA = [[0.28, -0.03], [0.4, 0.015], [0.55, 0.01], [1.12, -0.17], [1.72, 0.05], [1.9, 0.07], [2.02, -0.25]];
export const cuneta = (e) => { if (e < 0.28 || e > 1.9) return -9; let i = 1; while (CUNETA[i][0] < e) i++; const a = CUNETA[i - 1], b = CUNETA[i]; return lerp(a[1], b[1], (e - a[0]) / (b[0] - a[0])); };
export const coronacion = (T, fin, l) => { const k = clamp((l - T.alto) / (T.fin - T.alto)); return lerp(T.y + T.h, Math.max(fin, T.y + T.h * 0.7), Math.pow(k, 0.85)) + 0.35 * Math.sin(k * Math.PI); };
export const PIE = 2.5; // del borde del asfalto al pie de la roca

export class World {
  constructor(roadDefs) { this.defs = roadDefs; }

  async build(progress = () => {}) {
    const H = (this.H = new Float32Array(N * N));
    for (let j = 0; j < N; j++) {
      const z = j * CELL - HALF;
      for (let i = 0; i < N; i++) H[j * N + i] = natural(i * CELL - HALF, z);
      if (j % 48 === 0) { progress((j / N) * 0.7, 'Levantando la sierra'); await idle(); }
    }
    this.buildRoads(); this.peraltes(); this.cruces(); progress(0.76, 'Asfaltando carreteras'); await idle();
    this.carve(); this.talla(); const lugares = computePois(this); this.cortes(lugares); this.muretes(lugares); this.talla(); this.padMask = new Uint8Array(N * N); this.padPave = new Uint8Array(N * N); this.pois = lugares; this.losas = lugares.filter((p) => p.type === 'plaza').map((p) => ({ x: p.x, z: p.z, r: p.r + 0.6, y: p.y })); applyPads(this, this.pois, N, CELL, HALF); this.streets(); progress(0.88, 'Tallando curvas'); await idle();
    this.buildMasks(); this.buildGraph(); progress(1, 'Mundo listo'); await idle();
  }

  raw(x, z) { // altura del terreno (misma triangulación que la malla)
    const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL;
    if (fx < 0 || fz < 0 || fx >= N - 1 || fz >= N - 1) return -34;
    const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, H = this.H, k = j * N + i;
    const a = H[k], b = H[k + 1], c = H[k + N], d = H[k + N + 1];
    return u + v < 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d);
  }

  buildRoads() {
    this.roads = []; this.hash = new Map();
    for (const def of this.defs) {
      const pts = def.pts.map((p) => [...p]); let pinA = null, pinB = null;
      for (const end of [0, 1]) { // enlaza extremos con carreteras anteriores
        const p = end ? pts[pts.length - 1] : pts[0]; let best = 45, hit = null;
        for (const r of this.roads) for (let i = 0; i < r.m; i++) { const d = Math.hypot(r.xs[i] - p[0], r.zs[i] - p[1]); if (d < best) { best = d; hit = [r, i]; } }
        if (hit) { p[0] = hit[0].xs[hit[1]]; p[1] = hit[0].zs[hit[1]]; if (end) pinB = hit; else pinA = hit; }
      }
      const R = resample(pts), { m, xs, zs } = R;
      Object.assign(R, { estrecha: def.estrecha || 0, id: def.id, name: def.name, type: def.type, hw: def.hw, index: this.roads.length, pinA, pinB });
      const g = def.type === 'track' ? 0.15 : def.type === 'street' ? 0.05 : 0.085;
      let y = new Float32Array(m); const br = (R.bridge = new Uint8Array(m));
      for (let i = 0; i < m; i++) {
        y[i] = Math.max(this.raw(xs[i], zs[i]), 3.2);
        if (def.bridge && xs[i] > def.bridge[0] && xs[i] < def.bridge[1]) { y[i] = 15 + 3 * Math.sin(((xs[i] - def.bridge[0]) / (def.bridge[1] - def.bridge[0])) * Math.PI); br[i] = 1; }
      }
      for (const p of def.puentes || []) { // puentes propios: tablero entre dos estribos, sin seguir el fondo
        const en = (q) => { let b = 1e9, k = 0; for (let i = 0; i < m; i++) { const d = Math.hypot(xs[i] - q[0], zs[i] - q[1]); if (d < b) { b = d; k = i; } } return k; }, a = en(p.a), b = en(p.b); (R.puentes ||= []).push([a, b, p.madera ? 1 : 0]);
        for (let i = a - 26; i <= b + 26; i++) { const t = smooth(26, 4, Math.max(a - i, i - b, 0)); y[i] = lerp(y[i], Math.max(y[i], p.y), t); if (i >= a && i <= b) { y[i] = p.y; br[i] = 1; } }
      }
      y = blur(y, def.type === 'track' ? 10 : 22);
      const ya = pinA ? pinA[0].ys[pinA[1]] : y[0], yb = pinB ? pinB[0].ys[pinB[1]] : y[m - 1];
      for (let k = 0; k < 14; k++) { // limita la pendiente repartiendo desmonte y terraplén
        if (pinA) for (let i = 0; i < 5 && i < m; i++) y[i] = ya; if (pinB) for (let i = 0; i < 5 && i < m; i++) y[m - 1 - i] = yb;
        const up = y.slice(), dn = y.slice(), s = g * STEP;
        for (let i = 1; i < m; i++) { up[i] = Math.min(up[i], up[i - 1] + s); dn[i] = Math.max(dn[i], dn[i - 1] - s); }
        for (let i = m - 2; i >= 0; i--) { up[i] = Math.min(up[i], up[i + 1] + s); dn[i] = Math.max(dn[i], dn[i + 1] - s); }
        for (let i = 0; i < m; i++) y[i] = (up[i] + dn[i]) / 2;
      }
      y = blur(blur(y, 11, pinA, pinB), 9, pinA, pinB);
      R.ys = y;
      // tangentes, curvatura
      R.tx = new Float32Array(m); R.tz = new Float32Array(m); R.k = new Float32Array(m);
      for (let i = 0; i < m; i++) { const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), dx = xs[b] - xs[a], dz = zs[b] - zs[a], l = Math.hypot(dx, dz) || 1; R.tx[i] = dx / l; R.tz[i] = dz / l; }
      for (let i = 0; i < m; i++) { const a = Math.max(0, i - 3), b = Math.min(m - 1, i + 3); R.k[i] = (R.tx[a] * R.tz[b] - R.tz[a] * R.tx[b]) / ((b - a) * STEP); }
      R.k = blur(R.k, 4);
      this.roads.push(R);
      for (let i = 0; i < m; i++) { const key = ((xs[i] + HALF) >> 4) * 4096 + ((zs[i] + HALF) >> 4); let a = this.hash.get(key); if (!a) this.hash.set(key, (a = [])); a.push(R.index, i); }
    }
  }

  carve() {
    const D = (this.roadDist = new Float32Array(N * N).fill(99)), T = (this.trackMask = new Uint8Array(N * N)), RI = (this.rcI = new Int16Array(N * N).fill(-1)), SI = (this.rcS = new Int16Array(N * N));
    const W = new Float32Array(N * N), WH = (this.rcH = new Float32Array(N * N));
    for (const r of this.roads) for (let s = 0; s < r.m; s++) {
      if (r.bridge[s]) continue;
      const R = 52, ci = (r.xs[s] + HALF) / CELL, cj = (r.zs[s] + HALF) / CELL, q = Math.ceil(R / CELL);
      for (let j = Math.max(0, Math.floor(cj - q)); j <= Math.min(N - 1, cj + q); j++) for (let i = Math.max(0, Math.floor(ci - q)); i <= Math.min(N - 1, ci + q); i++) {
        const dx = (i - ci) * CELL, dz = (j - cj) * CELL, d2 = dx * dx + dz * dz; if (d2 > R * R) continue;
        const k = j * N + i, d = Math.sqrt(d2) - r.hw; if (d < D[k]) { D[k] = d; RI[k] = r.index; SI[k] = s; T[k] = r.type === 'track' ? 1 : r.type === 'street' ? 2 : 0; }
        const e = Math.max(0, d - 1), w = 1 / (1 + e * e * e * 0.5) / (1 + d2 * d2 * 0.0004); W[k] += w; WH[k] += w * (s < r.jA || s > r.m - 1 - r.jB ? this.cota(r, s, 0, i * CELL - HALF, j * CELL - HALF) - BOMBEO - sobre(r) : r.ys[s] + r.per[s] * clamp(dx * -r.tz[s] + dz * r.tx[s], -r.hw - 2.5, r.hw + 2.5));
      }
    }
    for (let k = 0; k < N * N; k++) if (W[k] > 0) WH[k] = WH[k] / W[k] - 0.16; else D[k] = 99;
    this.nat = this.H.slice(); this.rcOn = Uint8Array.from(W, (v) => (v > 0 ? 1 : 0));
  }
  // Explanación: plataforma, terraplenes suaves y desmontes casi verticales donde hay roca
  talla() {
    const { nat, roadDist: D, rcI: RI, rcS: SI, rcH: WH, rcOn } = this, H = (this.H = nat.slice());
    for (let k = 0; k < N * N; k++) if (rcOn[k]) {
      const h = WH[k], d = D[k], n = nat[k], fall = clamp(Math.abs(n - h) * 1.5, 9, 42), r = RI[k] >= 0 ? this.roads[RI[k]] : null; let m = 0;
      if (r?.corte && d < 14 && n > h) { const s = SI[k], x = (k % N) * CELL - HALF - r.xs[s], z = Math.floor(k / N) * CELL - HALF - r.zs[s], q = x * -r.tz[s] + z * r.tx[s] > 0 ? 1 : 0; m = smooth(0.2, 2, r.corte[q][s]); }
      H[k] = lerp(h, n, smooth(lerp(5.5, 5.3, m), lerp(5.5 + fall, 10.5, m), d));
    }
    // suaviza un poco los taludes sin tocar la plataforma
    const O = H.slice();
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; if (D[k] > 6.5 && D[k] < 45) H[k] = O[k] * 0.4 + (O[k - 1] + O[k + 1] + O[k - N] + O[k + N]) * 0.15; }
    // el terreno nunca asoma por la calzada ni por el tablero de un puente
    for (const r of this.roads) for (let s = 0; s < r.m; s++) { const L = r.hw + 3.2, b = r.bridge[s], ci = (r.xs[s] + HALF) / CELL, cj = (r.zs[s] + HALF) / CELL; for (let j = Math.ceil(cj - L / CELL); j <= cj + L / CELL; j++) for (let i = Math.ceil(ci - L / CELL); i <= ci + L / CELL; i++) { if (i < 0 || j < 0 || i >= N || j >= N) continue; const dx = (i - ci) * CELL, dz = (j - cj) * CELL; if (dx * dx + dz * dz > L * L) continue; const k = j * N + i, y = r.ys[s] + r.per[s] * clamp(dx * -r.tz[s] + dz * r.tx[s], -r.hw - 2, r.hw + 2) - (b ? 0.6 : 0.12); if (H[k] > y) H[k] = y; } }
  }

  // Peralte continuo: la calzada se inclina hacia dentro de cada curva y se allana en pueblos y cruces. per = pendiente lateral (positiva: sube hacia la derecha)
  peraltes() {
    const cae = this.roads.map((r) => new Float32Array(r.m).fill(1)); for (const r of this.roads) for (const [p, i0, d] of [[r.pinA, 0, 1], [r.pinB, r.m - 1, -1]]) if (p) { for (let k = 0; k < 26 && k < r.m; k++) cae[r.index][i0 + k * d] *= smooth(8, 26, k); for (let k = -26; k <= 26; k++) { const j = p[1] + k; if (j >= 0 && j < p[0].m) cae[p[0].index][j] *= smooth(9, 26, Math.abs(k)); } }
    for (const r of this.roads) { let a = new Float32Array(r.m); if (r.type !== 'street') for (let i = 0; i < r.m; i++) { const k = r.k[i], T = Math.hypot(r.xs[i] - TOWN.x, r.zs[i] - TOWN.z); a[i] = -Math.sign(k) * Math.min(r.type === 'track' ? 0.035 : 0.065, Math.max(0, Math.abs(k) - 0.0012) * 6) * cae[r.index][i] * smooth(560, 760, T) * (r.bridge[i] ? 0.3 : 1); } r.per = blur(blur(a, 9), 7); if (r.pinA) for (let i = 0; i < 8 && i < r.m; i++) r.per[i] = 0; if (r.pinB) for (let i = 0; i < 8 && i < r.m; i++) r.per[r.m - 1 - i] = 0; }
  }
  cotaNatural(x, z) { const fx = (x + HALF) / CELL, fz = (z + HALF) / CELL, i = clamp(fx | 0, 0, N - 2), j = clamp(fz | 0, 0, N - 2), u = fx - i, v = fz - j, A = this.nat, k = j * N + i; return lerp(lerp(A[k], A[k + 1], u), lerp(A[k + N], A[k + N + 1], u), v); }
  // Desmontes: donde la ladera corta la calzada por encima, la obra deja un frente de roca con cuneta. corte[lado][i] = altura del frente
  cortes(lugares) {
    for (const r of this.roads) { r.corte = [new Float32Array(r.m), new Float32Array(r.m)]; if (r.type === 'street') continue; const pista = r.type === 'track';
      for (const q of [0, 1]) { const s = q ? 1 : -1; let A = new Float32Array(r.m); const P = (i, o) => [r.xs[i] - r.tz[i] * s * (r.hw + o), r.zs[i] + r.tx[i] * s * (r.hw + o)];
        for (let i = 6; i < r.m - 6; i++) { if (r.bridge[i] || Math.hypot(r.xs[i] - TOWN.x, r.zs[i] - TOWN.z) < 760 || i < r.jA + 9 || i > r.m - 10 - r.jB) continue; const [x, z] = P(i, 10.5), dh = this.cotaNatural(x, z) - r.ys[i], gana = noise(i * 0.021 + r.index * 7.3, q * 9.1 + 2.7); if (dh < 3 || gana < (pista ? 0.02 : -0.34)) continue;
          const [x1, z1] = P(i, 7); if (this.dist(x1, z1) < 4.6 || this.dist(x, z) < 7) continue; if (lugares.some((p) => Math.hypot(p.x - x1, p.z - z1) < p.r + 10)) continue; A[i] = clamp(dh * 0.68, 1.8, pista ? 4.5 : 8.5) * clamp(0.98 + 0.5 * noise(i * 0.047 + 3.1, q * 5 + r.index), 0.6, 1.25); }
        for (let i = 0; i < r.m; i++) { if (!A[i]) continue; let e = i; while (e < r.m && A[e]) e++; if (e - i < 13) A.fill(0, i, e); i = e; }
        const B = blur(A, 4); for (let i = 0; i < r.m; i++) { let ini = 9, fin = 9; for (let k = 0; k <= 8; k++) { if (i - k < 0 || !A[i - k]) { ini = Math.min(ini, k); } if (i + k >= r.m || !A[i + k]) fin = Math.min(fin, k); } r.corte[q][i] = A[i] ? B[i] * smooth(0, 7, Math.min(ini, fin)) : 0; } }
    }
  }
  // Muretes de piedra seca: junto al agua y a la entrada del pueblo
  muretes(lugares) {
    const R = Object.fromEntries(this.roads.map((r) => [r.id, r])), pon = (r, q, a, b) => { r.muro ||= [new Uint8Array(r.m), new Uint8Array(r.m)]; const s = q ? 1 : -1; for (let i = a; i <= b; i++) { if (r.bridge[i] || r.corte[q][i] > 0 || (i - a) % 34 > 30) continue; const x = r.xs[i] - r.tz[i] * s * (r.hw + 1.7), z = r.zs[i] + r.tx[i] * s * (r.hw + 1.7); if (this.dist(x, z) < 1.1 || lugares.some((p) => Math.hypot(p.x - x, p.z - z) < p.r + 3)) continue; let j = 99; for (const o of this.roads) for (const p of [o.pinA, o.pinB]) if (p && p[0] === r) j = Math.min(j, Math.abs(p[1] - i)); if (j < 11) continue; r.muro[q][i] = 1; } for (let i = 0; i < r.m; i++) if (r.muro[q][i] && !r.muro[q][i - 1]) { let e = i; while (r.muro[q][e + 1]) e++; if (e - i < 4) r.muro[q].fill(0, i, e + 1); i = e; } };
    if (R.lago && R.villa) { pon(R.lago, 0, 2262, 2338); pon(R.lago, 0, 2386, 2452); pon(R.villa, 1, 30, 92); pon(R.villa, 0, 222, 290); }
  }
  // Forma lisa del talud en un punto: altura del frente, dónde empieza la coronación y dónde se funde con la ladera
  talud(r, t, q) { const i = clamp(Math.floor(t), 0, r.m - 2), f = t - i, h = lerp(r.corte[q][i], r.corte[q][i + 1], f); return { h, y: lerp(r.ys[i], r.ys[i + 1], f), pie: r.hw + PIE, alto: r.hw + PIE + h * 0.26 + 0.5, fin: r.hw + 12 }; }
  // Suelo visible más alto: el terreno o la coronación de un desmonte
  alto(x, z) {
    const h = this.raw(x, z), k = Math.round((z + HALF) / CELL) * N + Math.round((x + HALF) / CELL); if (!(this.roadDist[k] < 17) || this.rcI[k] < 0 || !this.roads[this.rcI[k]].corte) return h; const r = this.roads[this.rcI[k]], i = this.pegado(r, this.rcS[k], x, z), t = clamp(i + ((x - r.xs[i]) * r.tx[i] + (z - r.zs[i]) * r.tz[i]) / STEP, 0, r.m - 1), lat = (x - r.xs[i]) * -r.tz[i] + (z - r.zs[i]) * r.tx[i], q = lat > 0 ? 1 : 0, T = this.talud(r, t, q), l = Math.abs(lat);
    if (T.h < 0.4 || l < T.pie || l > T.fin) return h; if (l < T.alto) return Math.max(h, T.y + T.h * (l - T.pie) / (T.alto - T.pie)); const s = q ? 1 : -1, fin = this.raw(r.xs[i] - r.tz[i] * s * T.fin, r.zs[i] + r.tx[i] * s * T.fin); return Math.max(h, coronacion(T, fin, l));
  }

  // Aceras (tramos de un metro por lado) y playa urbana bajo el paseo
  streets() {
    const R = this.roads[0], town = (r, i) => Math.hypot(r.xs[i] - TOWN.x, r.zs[i] - TOWN.z);
    const inside = (r, x, z) => { const cx = (x + HALF) >> 4, cz = (z + HALF) >> 4; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = this.hash.get((cx + a) * 4096 + cz + b); if (l) for (let k = 0; k < l.length; k += 2) { const o = this.roads[l[k]]; if (o !== r && Math.hypot(o.xs[l[k + 1]] - x, o.zs[l[k + 1]] - z) < o.hw + 0.12) return true; } } return false; };
    for (const r of this.roads) { const st = r.type === 'street'; if (!st && r.id !== 'costera' && r.id !== 'puerto') continue; r.walkW = r.id === 'costera' ? [6.4, 10] : r.id === 'puerto' ? [5, 5] : [4.7, 4.7]; r.rebaje = [0, 1].map(() => new Uint8Array((r.m - 1) * 2 + 1)); r.walk = [0, 1].map((q) => { const n = (r.m - 1) * 2 + 1, F = new Uint8Array(n), s = q ? 1 : -1; for (let j = 0; j < n; j++) { const i = Math.min(r.m - 2, j >> 1), f = j / 2 - i, x = lerp(r.xs[i], r.xs[i + 1], f), z = lerp(r.zs[i], r.zs[i + 1], f), tx = lerp(r.tx[i], r.tx[i + 1], f), tz = lerp(r.tz[i], r.tz[i + 1], f); if (r.bridge[i] || (r.id === 'puerto' && i > 212) || (r.id === 'costera' && (q ? x < BEACH[0] - 2 || x > BEACH[3] + 2 : town(r, i) > 560))) continue; let ok = 1; for (const o of [0.1, r.walkW[q] * 0.5, r.walkW[q]]) if (inside(r, x - tz * s * (r.hw + o), z + tx * s * (r.hw + o))) { ok = 0; break; } F[j] = ok;
      // rebaje trasero: la acera baja hasta el terreno en 1,8 m, salvo donde invadiría otra calzada
      if (ok && !(q && r.id === 'costera') && ![0.7, 1.4, 2].some((o) => inside(r, x - tz * s * (r.hw + r.walkW[q] + o), z + tx * s * (r.hw + r.walkW[q] + o)))) r.rebaje[q][j] = 1; } return F; }); }
    // índice de la costera por x (crece de oeste a este en la ciudad)
    this.seaIdx = (x) => { let a = 900, b = 1800; while (b - a > 1) { const c = (a + b) >> 1; if (R.xs[c] < x) a = c; else b = c; } return a; };
    const H = this.H, W = R.walkW[1]; this.beach = new Uint8Array(N * N);
    for (let i = Math.floor((BEACH[0] + HALF) / CELL); i <= Math.ceil((BEACH[3] + HALF) / CELL); i++) { const x = i * CELL - HALF, k0 = this.seaIdx(x), kx = smooth(BEACH[0], BEACH[1], x) * (1 - smooth(BEACH[2], BEACH[3], x)); for (let j = Math.floor((R.zs[k0] - 12 + HALF) / CELL); j < N; j++) { const z = j * CELL - HALF; if (z > R.zs[k0] + 260) break; let bd = 1e9, b = k0; for (let q = k0 - 90; q <= k0 + 90; q += 1) { const d = (R.xs[q] - x) ** 2 + (R.zs[q] - z) ** 2; if (d < bd) { bd = d; b = q; } } const lat = -(x - R.xs[b]) * R.tz[b] + (z - R.zs[b]) * R.tx[b], d = lat - R.hw; if (d < 1.5) continue; const k = j * N + i; if (d > W - 4.2) { const t = Math.min(H[k], 2.35 + (fbm(x * 0.05, z * 0.05, 3)) * 0.5); H[k] = lerp(H[k], t, kx); if (kx > 0.3) this.beach[k] = 1; } else H[k] = Math.min(H[k], R.ys[b] - 0.12); } }
  }
  beachAt(x, z) { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return i >= 0 && j >= 0 && i < N && j < N && this.beach[j * N + i] === 1; }
  paveAt(x, z) { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return i >= 0 && j >= 0 && i < N && j < N && this.maskTex[(j * N + i) * 4 + 1] > 60; }

  buildMasks() {
    // normales + oclusión de gran escala, y máscara de suelos
    const H = this.H, nrm = (this.normalTex = new Uint8Array(N * N * 4)), msk = (this.maskTex = new Uint8Array(N * N * 4));
    const M = (N - 1) / 8 + 1, low = new Float32Array(M * M);
    for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { let s = 0, c = 0; for (let b = -8; b <= 8; b += 4) for (let a = -8; a <= 8; a += 4) { const x = clamp(i * 8 + a, 0, N - 1), y = clamp(j * 8 + b, 0, N - 1); s += H[y * N + x]; c++; } low[j * M + i] = s / c; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const k = j * N + i, x = i * CELL - HALF, z = j * CELL - HALF;
      const gx = (H[j * N + Math.min(N - 1, i + 1)] - H[j * N + Math.max(0, i - 1)]) / (2 * CELL), gz = (H[Math.min(N - 1, j + 1) * N + i] - H[Math.max(0, j - 1) * N + i]) / (2 * CELL);
      const l = 1 / Math.hypot(gx, gz, 1);
      nrm[k * 4] = (-gx * l * 0.5 + 0.5) * 255; nrm[k * 4 + 1] = (-gz * l * 0.5 + 0.5) * 255;
      const u = Math.min(M - 2, (i / 8) | 0), v = Math.min(M - 2, (j / 8) | 0), fu = i / 8 - u, fv = j / 8 - v, q = v * M + u;
      const lo = lerp(lerp(low[q], low[q + 1], fu), lerp(low[q + M], low[q + M + 1], fu), fv);
      nrm[k * 4 + 2] = clamp(0.5 + (H[k] - lo) * 0.03) * 255; nrm[k * 4 + 3] = 255;
      const d = this.roadDist[k], t = this.trackMask[k];
      msk[k * 4] = clamp(1 - (d - 0.5) / (t === 1 ? 4.5 : 3)) * 255; // tierra de cuneta
      const tr = Math.hypot(x - TOWN.x, z - TOWN.z);
      const cs = tr < 670 && z < coast(x) - 92 ? this.roads[0].zs[this.seaIdx(x)] : 0, ju = Math.abs(z - cs) < 48; msk[k * 4 + 1] = cs && (ju || tr < 520) ? clamp(1 - (d - (z > cs ? 5 : 21)) / 4) * (ju ? smooth(665, 610, tr) : smooth(500, 430, tr)) * (t === 1 ? 0 : 1) * 255 : 0; if (this.beach[k]) msk[k * 4] = 0; if (tr < 600 && this.pois.some((p) => p.town && Math.hypot(p.x - x, p.z - z) < p.r + (p.type === 'gas' ? 3 : 13))) msk[k * 4 + 1] = 255;
      if (this.padMask[k]) { const c = this.padPave[k] ? 1 : 0, v = this.padMask[k]; msk[k * 4 + c] = Math.max(msk[k * 4 + c], c ? v : v * 0.8); if (c) msk[k * 4] *= 1 - v / 255; }
      { const v = Math.hypot(x - CASCO.x, z - CASCO.z); if (v < CASCO.r + 14 && lagoD(x, z) > 20) { const c = smooth(CASCO.r + 10, CASCO.r - 8, v + 9 * noise(x * 0.06, z * 0.06)) * (t === 1 ? smooth(1, 4, d) : 1) * 255; if (c > msk[k * 4 + 1]) msk[k * 4 + 1] = c; msk[k * 4] *= 1 - c / 300; } }
      msk[k * 4 + 2] = canyonMask(x, z) * 255;
      msk[k * 4 + 3] = clamp(this.forest(x, z)) * 255;
    }
  }
  forest(x, z) {
    const h = this.H[clamp(Math.round((z + HALF) / CELL), 0, N - 1) * N + clamp(Math.round((x + HALF) / CELL), 0, N - 1)];
    return clamp(fbm(x * 0.0021 + 3, z * 0.0021 - 8, 3) * 1.5 + 0.42 + smooth(90, 320, h) * 0.35) * (1 - canyonMask(x, z)) * smooth(6, 30, h) * smooth(640, 480, h);
  }

  dist(x, z) { const i = Math.round((x + HALF) / CELL), j = Math.round((z + HALF) / CELL); return i < 0 || j < 0 || i >= N || j >= N ? 99 : this.roadDist[j * N + i]; }

  // Agua en el suelo (0 seco, 1 charco): el mismo mapa que pintan los materiales
  humedad(x, z, g) { return g.s === 'water' ? 1 : humedadSuelo(x, z, g.near); }

  // Carretera más cercana. out: {road,i,t,lat,y,d}
  nearRoad(x, z, y = null, maxR = 1) {
    if (z > Z_PISTA) { const p = pista.cerca(x, z); if (p) return p; }
    const cx = (x + HALF) >> 4, cz = (z + HALF) >> 4; let bd = 1e9, br = -1, bi = 0;
    for (let a = -maxR; a <= maxR; a++) for (let b = -maxR; b <= maxR; b++) {
      const l = this.hash.get((cx + a) * 4096 + cz + b); if (!l) continue;
      for (let k = 0; k < l.length; k += 2) {
        const r = this.roads[l[k]], i = l[k + 1], dx = x - r.xs[i], dz = z - r.zs[i];
        if (r.bridge[i] && y !== null && y < r.ys[i] - 3) continue;
        const d = dx * dx + dz * dz - r.hw * r.hw * 0.6; if (d < bd) { bd = d; br = l[k]; bi = i; }
      }
    }
    if (br < 0) return null;
    const r = this.roads[br], dx = x - r.xs[bi], dz = z - r.zs[bi];
    const t = clamp((dx * r.tx[bi] + dz * r.tz[bi]) / STEP, bi > 0 ? -1 : 0, bi < r.m - 1 ? 1 : 0);
    const j = clamp(bi + (t < 0 ? -1 : 1), 0, r.m - 1), a = Math.abs(t);
    const px = lerp(r.xs[bi], r.xs[j], a), pz = lerp(r.zs[bi], r.zs[j], a);
    const lat = (x - px) * -r.tz[bi] + (z - pz) * r.tx[bi];
    return { road: r, i: bi, t: bi + t, lat, d: Math.hypot(x - px, z - pz), y: lerp(r.ys[bi], r.ys[j], a) };
  }

  // Tramo que se dibuja de cada carretera (acaba dentro de aquella en la que desemboca) y qué otras la cruzan en cada punto
  cruces() {
    for (const r of this.roads) {
      const trim = (p, i, d) => { if (!p) return i; const q = p[0]; while (i > 0 || d > 0) { const n = i + d; if (n < 0 || n >= r.m) break; const dd = Math.min(...[-2, -1, 0, 1, 2].map((k) => { const j = clamp(p[1] + k * 6, 0, q.m - 1); return Math.hypot(q.xs[j] - r.xs[n], q.zs[j] - r.zs[n]); })); if (dd > q.hw - 0.6) break; i = n; } return i; };
      const largo = (p, i, d) => { if (!p) return 0; const q = p[0]; let j = p[1], n = 0; for (; n < 70 && i >= 0 && i < r.m; n++, i += d) { j = this.pegado(q, j, r.xs[i], r.zs[i]); if (Math.hypot(q.xs[j] - r.xs[i], q.zs[j] - r.zs[i]) > q.hw + r.hw + 17) break; } return n; };
      r.jA = largo(r.pinA, 0, 1); r.jB = largo(r.pinB, r.m - 1, -1);
      r.ini = trim(r.pinA, 0, 1); r.fin = trim(r.pinB, r.m - 1, -1); r.cruz = new Map();
    }
    for (const r of this.roads) for (let i = 0; i < r.m; i++) {
      const cx = (r.xs[i] + HALF) >> 4, cz = (r.zs[i] + HALF) >> 4; let B = null;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = this.hash.get((cx + a) * 4096 + cz + b); if (l) for (let k = 0; k < l.length; k += 2) { if (l[k] === r.index) continue; const o = this.roads[l[k]], j = l[k + 1], d = Math.hypot(o.xs[j] - r.xs[i], o.zs[j] - r.zs[i]); if (d > o.hw + r.hw + 4 || Math.abs(o.ys[j] - r.ys[i]) > 1.5) continue; B ||= new Map(); const e = B.get(o); if (!e || d < e[1]) B.set(o, [j, d]); } }
      if (B) r.cruz.set(i, [...B].map(([o, e]) => [o, e[0]]));
    }
  }
  pegado(r, i, x, z) { const D = (k) => (r.xs[k] - x) ** 2 + (r.zs[k] - z) ** 2; while (i > 0 && D(i - 1) < D(i)) i--; while (i < r.m - 1 && D(i + 1) < D(i)) i++; return i; }
  // Cota de la calzada en un punto suyo. Donde desemboca se adapta al plano de la carretera principal, sin resaltes
  cota(r, t, lat, x, z) {
    const i = clamp(Math.floor(t), 0, r.m - 2); let y = lerp(r.ys[i], r.ys[i + 1], t - i) + firme(r, lat) + lerp(r.per[i], r.per[i + 1], t - i) * clamp(lat, -r.hw - 1.7, r.hw + 1.7); const p = t < r.jA ? r.pinA : t > r.m - 1 - r.jB ? r.pinB : null; if (!p) return y;
    const q = p[0], k = this.pegado(q, p[1], x, z), u = clamp(((x - q.xs[k]) * q.tx[k] + (z - q.zs[k]) * q.tz[k]) / STEP, k > 0 ? -1 : 0, k < q.m - 1 ? 1 : 0), j = clamp(k + (u < 0 ? -1 : 1), 0, q.m - 1), a = Math.abs(u), d = Math.abs((x - lerp(q.xs[k], q.xs[j], a)) * -q.tz[k] + (z - lerp(q.zs[k], q.zs[j], a)) * q.tx[k]), w = 1 - smooth(0, 13, d - q.hw);
    return w > 0 ? lerp(y, lerp(q.ys[k], q.ys[j], a) + firme(q, Math.min(d, q.hw * 1.02)) + 0.005 + (r.index - q.index) * 0.001 + Math.min(0, firme(r, lat) - sobre(r)), w) : y;
  }
  // Altura de la calzada de una carretera en un punto, buscando desde un índice cercano
  firmeEn(r, i, x, z) {
    i = this.pegado(r, i, x, z); const t = clamp(((x - r.xs[i]) * r.tx[i] + (z - r.zs[i]) * r.tz[i]) / STEP, i > 0 ? -1 : 0, i < r.m - 1 ? 1 : 0); if (i + t < r.ini || i + t > r.fin) return -1e9;
    const j = clamp(i + (t < 0 ? -1 : 1), 0, r.m - 1), a = Math.abs(t), lat = (x - lerp(r.xs[i], r.xs[j], a)) * -r.tz[i] + (z - lerp(r.zs[i], r.zs[j], a)) * r.tx[i];
    return Math.abs(lat) > r.hw + 1.7 ? -1e9 : this.cota(r, i + t, lat, x, z);
  }

  // Suelo bajo un punto: altura y tipo de superficie
  ground(x, z, y = null) {
    if (z > Z_PISTA) { const p = pista.suelo(x, z); if (p) return p; }
    const h = this.raw(x, z); let s = 'grass', out = h, road = null; if (this.senda) { const k = this.senda.alto(x, z); if (k !== null && k > h - 0.3) return { h: k, s: 'paved', road: null, near: this.nearRoad(x, z, y) }; }
    for (const L of this.losas || []) { const d = Math.hypot(x - L.x, z - L.z); if (d < L.r + 1.1) { const k = L.y - 0.14 * clamp((d - L.r) / 1.1); if (k > h) return { h: k, s: 'paved', road: null, near: this.nearRoad(x, z, y) }; } }
    const n = this.nearRoad(x, z, y);
    if (n && n.d < n.road.hw + 2.2) {
      const r = n.road, C = r.cruz.get(n.i); let c = (n.t >= r.ini && n.t <= r.fin) || !C ? this.cota(r, n.t, clamp(n.lat, -r.hw - 1.7, r.hw + 1.7), x, z) : -1e9; if (C) for (const [o, j] of C) c = Math.max(c, this.firmeEn(o, j, x, z)); if (c < -1e8) c = n.y + firme(r, Math.min(Math.abs(n.lat), r.hw));
      if (n.road.bridge[n.i]) { if (n.d < n.road.hw + 0.8) { out = Math.max(c, n.y); s = 'asphalt'; road = n; } }
      else { out = Math.max(h, c); if (n.d < n.road.hw + 0.4) { s = n.road.type === 'track' ? 'dirt' : 'asphalt'; road = n; } else if (r.type === 'road' && r.corte?.[n.lat > 0 ? 1 : 0][n.i] > 0.35 && n.d < r.hw + 1.9) return { h: Math.max(out, n.y + sobre(r) + r.per[n.i] * n.lat + cuneta(n.d - r.hw)), s: 'paved', road: null, near: n }; }
    }
    if (n && n.road.walk && n.d > n.road.hw + 0.02) { const q = n.lat > 0 ? 1 : 0, d = n.d - n.road.hw, W = n.road.walkW[q]; if (d < W && n.road.walk[q][Math.round(n.t * 2)]) { out = Math.max(h, n.y + lerp(sobre(n.road), 0.13, clamp(d / 0.35))); return { h: out, s: 'paved', road: null, near: n }; } if (d < W + REBAJE && n.road.rebaje[q][Math.round(n.t * 2)]) { out = Math.max(h, lerp(n.y + 0.13, clamp(h, n.y - 0.4, n.y + 0.4), (d - W) / REBAJE)); return { h: out, s: 'paved', road: null, near: n }; } }
    if (!road) {
      const k = clamp(Math.round((z + HALF) / CELL), 0, N - 1) * N + clamp(Math.round((x + HALF) / CELL), 0, N - 1);
      if (this.maskTex[k * 4 + 1] > 110) s = 'paved'; else if ((h < 3.4 && z > coast(x) - 135) || this.beach[k]) s = 'sand'; else if (this.maskTex[k * 4 + 2] > 128) s = 'dirt';
      if (h < 0.05 || (h < LAKE.h - 0.55 && h > LAKE.h - 60 && enLago(x, z))) s = 'water';
    }
    return { h: out, s, road, near: n };
  }
  normal(x, z, e = 1.2) { const a = this.raw(x - e, z) - this.raw(x + e, z), b = this.raw(x, z - e) - this.raw(x, z + e), l = Math.hypot(a, 2 * e, b); return [a / l, (2 * e) / l, b / l]; }

  // --- grafo para GPS ---
  buildGraph() {
    const V = (this.nodes = []), E = (this.edges = []); const G = 10; this.nodeOf = [];
    const link = (a, b, w) => { E[a].push([b, w]); E[b].push([a, w]); };
    for (const r of this.roads) {
      const ids = []; for (let i = 0; i < r.m; i += G) { ids.push(V.length); V.push([r.index, i]); E.push([]); }
      if ((r.m - 1) % G) { ids.push(V.length); V.push([r.index, r.m - 1]); E.push([]); }
      for (let i = 1; i < ids.length; i++) link(ids[i - 1], ids[i], (V[ids[i]][1] - V[ids[i - 1]][1]) * STEP * (r.type === 'track' ? 1.7 : r.type === 'street' ? 1.15 : 1));
      this.nodeOf.push(ids);
    }
    const near = (ri, i) => { const ids = this.nodeOf[ri]; return ids[clamp(Math.round(i / G), 0, ids.length - 1)]; };
    this.nearNode = near;
    for (const r of this.roads) { if (r.pinA) link(this.nodeOf[r.index][0], near(r.pinA[0].index, r.pinA[1]), 6); if (r.pinB) link(this.nodeOf[r.index].at(-1), near(r.pinB[0].index, r.pinB[1]), 6); }
    // cruces intermedios (calles)
    for (const a of this.roads) for (const b of this.roads) if (a.index < b.index && (a.type === 'street' || b.type === 'street')) {
      let best = 9, hit = null; for (let i = 0; i < a.m; i += 2) for (let j = 0; j < b.m; j += 2) { const d = Math.hypot(a.xs[i] - b.xs[j], a.zs[i] - b.zs[j]); if (d < best) { best = d; hit = [i, j]; } }
      if (hit) link(near(a.index, hit[0]), near(b.index, hit[1]), 6);
    }
  }
  anyNode(x, z) { let b = 1e12, n = 0; for (let k = 0; k < this.nodes.length; k++) { const [r, i] = this.nodes[k], R = this.roads[r], d = (R.xs[i] - x) ** 2 + (R.zs[i] - z) ** 2; if (d < b) { b = d; n = k; } } return n; }
  path(ax, az, bx, bz) { // polilínea [x,z,y] por carretera
    const s = this.anyNode(ax, az), e = this.anyNode(bx, bz), D = new Float64Array(this.nodes.length).fill(1e12), F = new Int32Array(this.nodes.length).fill(-1);
    const q = [[0, s]]; D[s] = 0;
    while (q.length) { // montículo binario sencillo
      const [d, n] = q[0], l = q.pop(); if (q.length) { q[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= q[i][0]) break; [q[c], q[i]] = [q[i], q[c]]; i = c; } }
      if (n === e) break; if (d > D[n]) continue;
      for (const [m, w] of this.edges[n]) if (d + w < D[m]) { D[m] = d + w; F[m] = n; q.push([D[m], m]); let i = q.length - 1; while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break; [q[p], q[i]] = [q[i], q[p]]; i = p; } }
    }
    const o = []; for (let n = e; n >= 0; n = F[n]) { const [r, i] = this.nodes[n], R = this.roads[r]; o.push([R.xs[i], R.zs[i], R.ys[i]]); }
    return o.reverse();
  }
}
