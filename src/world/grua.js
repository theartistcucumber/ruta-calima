// Furgoneta de asistencia con remolque portamotos. Sigue la carretera por su carril y el remolque va por donde ha pasado la furgoneta.
import * as THREE from 'three';
import { gfx, std } from '../gfx/core.js';
import { canvasTex } from '../gfx/textures.js';
import { rbox, rod, lathe, merge } from '../bikes/shape.js';
import { makeCar } from './cars.js';
import { STEP, firme } from './data.js';
import { clamp, wrapPi, smooth } from './noise.js';

const V = THREE.Vector3; let MAT = null;
const mats = () => (MAT ||= {
  acero: std({ color: 0xa6abaf, roughness: 0.42, metalness: 0.85 }), negro: std({ color: 0x17181a, roughness: 0.75 }), goma: std({ color: 0x101112, roughness: 0.92 }), rojo: std({ color: 0x6a0b0c, roughness: 0.25, emissive: 0xff1408, emissiveIntensity: 0.12 }),
  cinta: std({ color: 0xd9571a, roughness: 0.8 }), ambar: std({ color: 0xff9a1c, roughness: 0.25, emissive: 0xff7a00, emissiveIntensity: 0 }),
  rotulo: std({ map: canvasTex(1024, 256, (g) => { g.fillStyle = '#ffb02e'; g.fillRect(0, 0, 1024, 256); g.fillStyle = '#16181b'; for (let x = -260; x < 1100; x += 88) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 44, 256); g.lineTo(x + 84, 214); g.lineTo(x + 40, 214); g.fill(); } g.font = 'italic 800 128px "Barlow Condensed", Arial Narrow'; g.textAlign = 'center'; g.fillText('ASISTENCIA CALIMA', 512, 132); g.font = '700 54px "Barlow Condensed", Arial Narrow'; g.fillText('GRÚA DE MOTOS, 24 HORAS', 512, 194); }), roughness: 0.45 }),
});
const M = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
// eje en el origen, a la altura del suelo; el enganche queda en +z
export const REM = { eje: 0.32, lanza: 2.55, alto: 0.46, largo: 2.5, R: 0.27 };
function remolque() {
  const m = mats(), G = new THREE.Group(), y = REM.alto, L = REM.largo / 2, F = [rbox(1.36, 0.05, 0.06, 0, y - 0.03, -L, 0, 0.008), rbox(1.36, 0.05, 0.06, 0, y - 0.03, L, 0, 0.008)]; for (const s of [-1, 1]) F.push(rbox(0.06, 0.07, REM.largo, s * 0.66, y - 0.035, 0, 0, 0.008), rod([s * 0.6, y - 0.05, L], [0, y - 0.09, L + 1.05], 0.032, 0.032, 10), rbox(0.24, 0.02, 0.86, s * 0.82, 0.66, 0, 0, 0.01), rbox(0.24, 0.16, 0.02, s * 0.82, 0.58, 0.42, 0, 0.008), rbox(0.24, 0.2, 0.02, s * 0.82, 0.56, -0.42, 0, 0.008)); F.push(rod([0, y - 0.09, L + 1.0], [0, y - 0.07, L + 1.34], 0.036, 0.03, 10));
  // carril de la rueda, con sus bordes, y el arco donde encaja la rueda delantera
  F.push(rbox(0.24, 0.012, REM.largo + 0.1, 0, y + 0.002, 0, 0, 0.004), rbox(0.012, 0.07, REM.largo + 0.1, 0.12, y + 0.034, 0, 0, 0.004), rbox(0.012, 0.07, REM.largo + 0.1, -0.12, y + 0.034, 0, 0, 0.004)); for (const s of [-1, 1]) F.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[s * 0.11, y, L - 0.42], [s * 0.11, y + 0.42, L - 0.3], [s * 0.1, y + 0.6, L - 0.02], [s * 0.06, y + 0.62, L + 0.05], [0, y + 0.625, L + 0.06]].map((p) => new V(...p))), 20, 0.018, 8)); G.add(M(merge(F), m.acero));
  G.add(M(merge([rbox(1.26, 0.018, REM.largo - 0.06, 0, y - 0.02, 0, 0, 0.004), rbox(1.44, 0.13, 0.05, 0, y - 0.1, -L - 0.03, 0, 0.012)]), m.negro)); const lu = []; for (const s of [-1, 1]) lu.push(rbox(0.2, 0.085, 0.02, s * 0.58, y - 0.1, -L - 0.062, 0, 0.01)); G.add(M(merge(lu), m.rojo));
  const W = []; for (const s of [-1, 1]) { const w = new THREE.Group(), g = lathe([[0.17, -0.07], [0.2, -0.08], [0.262, -0.068], [REM.R, -0.045], [REM.R, 0.045], [0.262, 0.068], [0.2, 0.08], [0.17, 0.07]], 32), c = lathe([[0.001, 0.05], [0.06, 0.052], [0.12, 0.03], [0.172, 0.05], [0.172, -0.05]], 24); w.add(M(g, m.goma), M(c, m.acero)); w.scale.x = s; w.position.set(s * 0.82, REM.R, 0); G.add(w); W.push(w); } return { G, W };
}
export class Grua {
  constructor(w) {
    this.w = w; const m = mats(), c = (this.car = makeCar('furgo', 0)), r = remolque(); this.root = new THREE.Group(); this.root.add(c.root, r.G); this.rem = r.G; this.ruedas = r.W; this.caja = new THREE.Group(); r.G.add(this.caja);
    const rot = new THREE.PlaneGeometry(2.05, 0.51); for (const s of [-1, 1]) { const p = new THREE.Mesh(rot, m.rotulo); p.position.set(s * (c.hw + 0.012), 1.36, -1.34); p.rotation.y = (s * Math.PI) / 2; p.receiveShadow = true; c.tilt.add(p); }
    const H = c.body.geometry.boundingBox || (c.body.geometry.computeBoundingBox(), c.body.geometry.boundingBox), y = H.max.y; c.tilt.add(M(merge([rbox(1.12, 0.05, 0.2, 0, y - 0.005, 0.2, 0, 0.02)]), m.negro)); this.luz = []; for (const s of [-1, 1]) { const q = M(rbox(0.36, 0.1, 0.16, s * 0.34, y + 0.06, 0.2, 0, 0.03), m.ambar.clone()); q.castShadow = false; c.tilt.add(q); this.luz.push(q.material); } this.gancho = -c.hl - 0.12; this.hw = c.hw; this.hl = c.hl; this.v = 0; this.x = this.y = this.z = this.yaw = 0; this.cuerpos = [{ x: 0, y: 0, z: 0, yaw: 0, v: 0, hw: c.hw, hl: c.hl, bump: 0 }, { x: 0, y: 0, z: 0, yaw: 0, v: 0, hw: 0.95, hl: 1.7, bump: 0 }];
  }
  // recorrido por el carril derecho: de s0 a s1 (metros) en la carretera R. esq: { s, o } rodea por la izquierda lo que haya en s y vuelve al carril
  via(R, s0, s1, dir, esq) { const P = [], n = Math.max(2, Math.ceil(Math.abs(s1 - s0) / 1.5)), base = R.hw * (R.type === 'street' ? 0.35 : 0.5); for (let k = 0; k <= n; k++) { const sk = s0 + ((s1 - s0) * k) / n, a = esq ? (sk - esq.s) * dir : 0, o = esq ? base + (Math.min(base, esq.o) - base) * smooth(-24, -5, a) * (1 - smooth(3, 13, a)) : base, f = clamp(sk / STEP, 0, R.m - 1.001), i = f | 0, t = f - i, L = (a) => a[i] + (a[i + 1] - a[i]) * t, tx = L(R.tx) * dir, tz = L(R.tz) * dir; P.push([L(R.xs) - tz * o, L(R.zs) + tx * o, L(R.ys) + firme(R, o) + L(R.per) * o * dir]); } this.sigue(P); }
  sigue(P) { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.P = P; this.L = L; this.largo = L.at(-1); this.u = Math.min(this.largo, 6.8); this.v = 0; this.pon(0); }
  punto(u) { const { P, L } = this; if (u <= 0) { const a = P[0], b = P[1], d = L[1] || 1; return [a[0] + ((b[0] - a[0]) * u) / d, a[1] + ((b[1] - a[1]) * u) / d, a[2] + ((b[2] - a[2]) * u) / d]; } let i = 1; while (i < P.length - 1 && L[i] < u) i++; const t = clamp((u - L[i - 1]) / Math.max(1e-3, L[i] - L[i - 1]), 0, 1.5), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // coloca la furgoneta con el morro en u y el remolque detrás, enganchado
  pon(dt) {
    const c = this.car, wb = 3.08, f = this.punto(this.u - 0.9), t = this.punto(this.u - 0.9 - wb), yaw = Math.atan2(f[0] - t[0], f[1] - t[1]), pit = Math.atan2(f[2] - t[2], wb); const cx = (f[0] + t[0]) / 2, cz = (f[1] + t[1]) / 2, cy = (f[2] + t[2]) / 2, giro = this.yaw === undefined ? 0 : wrapPi(yaw - this.yaw); this.x = cx; this.y = cy; this.z = cz; this.yaw = yaw; c.root.position.set(cx, cy, cz); c.root.rotation.set(-pit, yaw, 0, 'YXZ');
    const s = Math.sin(yaw), k = Math.cos(yaw), hx = cx + s * this.gancho, hz = cz + k * this.gancho, hy = cy + Math.sin(pit) * this.gancho, e = this.punto(this.u - 0.9 - wb / 2 + this.gancho - REM.lanza), ry = Math.atan2(hx - e[0], hz - e[1]), rp = Math.atan2(hy - e[2], REM.lanza); this.rem.position.set(hx - Math.sin(ry) * REM.lanza, e[2], hz - Math.cos(ry) * REM.lanza); this.rem.rotation.set(-rp, ry, 0, 'YXZ'); this.ry = ry;
    const w = (this.v * dt) / c.R; c.spin(w, clamp(dt ? -giro * 14 : 0, -0.4, 0.4)); for (const q of this.ruedas) q.rotation.x += (this.v * dt) / REM.R; const [A, B] = this.cuerpos; Object.assign(A, { x: cx, y: cy, z: cz, yaw, v: this.v }); Object.assign(B, { x: this.rem.position.x + Math.sin(ry) * 0.45, y: e[2], z: this.rem.position.z + Math.cos(ry) * 0.45, yaw: ry, v: this.v });
  }
  // avanza hacia el final del recorrido y frena con suavidad. para: true si algo le corta el paso
  paso(dt, vmax = 15, para = false) { const q = this.largo - this.u, vt = para ? 0 : Math.min(vmax, Math.sqrt(Math.max(0, 2 * 1.9 * (q - 0.05)))); this.v += clamp(vt - this.v, -7 * dt, 2.6 * dt); if (q < 0.12 && !para) this.v = 0; this.u = Math.min(this.largo, this.u + this.v * dt); this.pon(dt); const t = gfx.time.value * 2.1, n = gfx.night.value > 0.3; this.luz.forEach((m, i) => (m.emissiveIntensity = Math.sin((t + i * 0.5) * 6.283) > 0.25 ? 7 : 0.15)); this.car.light.set(n ? 9 : 1.6, (vt < this.v - 0.6 || this.v < 0.1 ? 8 : 0) + (n ? 2.2 : 0.12), 0.05); return q < 0.15 && this.v < 0.05; }
  // la moto subida al carril del remolque
  carga(b) { this.b = b; this.cinchas(b); if (!b) return; this.rem.updateWorldMatrix(true, false); const D = b.D; b.root.position.set(0, REM.alto + 0.012, REM.largo / 2 - 0.04 - D.wb / 2 - D.rf).applyMatrix4(this.rem.matrixWorld); b.root.quaternion.setFromRotationMatrix(this.rem.matrixWorld); b.lean.rotation.z = 0; b.steer.rotation.y = 0; b.pata?.(0); }
  // cinchas del manillar y del subchasis a los largueros
  cinchas(b) { if (this.atada === b) return; this.atada = b; this.cin?.geometry.dispose(); this.cin?.removeFromParent(); this.cin = null; if (!b) return; const D = b.D, g = b.anchors?.grip || D.anchors.grip, z0 = REM.largo / 2 - 0.04 - D.wb / 2 - D.rf, L = []; for (const s of [-1, 1]) { L.push(rod([s * Math.min(0.3, g[0] * 0.75), REM.alto + g[1] - 0.05, z0 + g[2] + 0.06], [s * 0.62, REM.alto - 0.02, REM.largo / 2 - 0.12], 0.011, 0.011, 6), rod([s * 0.13, REM.alto + 0.62, z0 - D.wb * 0.38], [s * 0.62, REM.alto - 0.02, -REM.largo / 2 + 0.2], 0.011, 0.011, 6)); } this.cin = M(merge(L), mats().cinta); this.rem.add(this.cin); }
  get trasera() { this.rem.updateWorldMatrix(true, false); return new V(0, 0, -REM.largo / 2 - 0.9).applyMatrix4(this.rem.matrixWorld); }
  quita() { this.root.removeFromParent(); }
}
