// Posturas del personaje. Cada una es un vector de 70 números en metros y direcciones, así cualquiera se funde con cualquiera:
// 0 cadera · 3 giro de la cadera (cuaternión) · 7 columna · 10 pecho · 13 cabeza · 16 y 28 pies [tobillo, punta, empeine, rodilla] · 40 y 55 manos [muñeca, dedos, índice, codo, cierre, maneta, V]
import * as THREE from 'three';
import { clamp, lerp, smooth } from '../world/noise.js';
export const TAM = 70, nueva = () => new Float32Array(TAM), PIE = { L: 16, R: 28 }, MANO = { L: 40, R: 55 }, TOB = 0.092; // TOB: altura del tobillo con la bota apoyada
const V = THREE.Vector3, Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), E = new THREE.Euler(), v = new V(), S = new V(), PUNTOS = [0, 16, 28, 40, 55], DIRS = [19, 22, 25, 31, 34, 37, 43, 46, 49, 58, 61, 64];
export function funde(o, a, b, k) { if (k <= 0) { if (o !== a) o.set(a); return o; } if (k >= 1) { if (o !== b) o.set(b); return o; } const s = a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6] < 0 ? -1 : 1; for (let i = 0; i < TAM; i++) o[i] = i > 2 && i < 7 ? a[i] * s + (b[i] - a[i] * s) * k : a[i] + (b[i] - a[i]) * k; let l = Math.hypot(o[3], o[4], o[5], o[6]) || 1; for (let i = 3; i < 7; i++) o[i] /= l; return o; }
// lleva la postura de un sistema de referencia a otro (de la moto al suelo, por ejemplo)
export function mueve(P, M) { for (const i of PUNTOS) v.fromArray(P, i).applyMatrix4(M).toArray(P, i); for (const i of DIRS) v.fromArray(P, i).transformDirection(M).toArray(P, i); Q.setFromRotationMatrix(M).multiply(Q2.fromArray(P, 3)).toArray(P, 3); return P; }
const giro = (P, x, y, z) => { Q.setFromEuler(E.set(x, y, z, 'YXZ')).toArray(P, 3); }, pon = (P, i, ...a) => { for (const q of a) P[i++] = q; };
// el pie gira sobre el talón o sobre la bola: devuelve dónde queda el tobillo
const tobillo = (a) => { const s = Math.sin(a), c = Math.cos(a); return a < 0 ? [TOB * c - 0.135 * s, 0.135 - 0.135 * c - TOB * s] : [TOB * c + 0.065 * s, -0.065 + 0.065 * c - TOB * s]; };
const pie = (P, q, x, y, z, a, yaw, rod = 0.17) => { const [ty, tz] = tobillo(a), c = Math.cos(a), s = Math.sin(a), sy = Math.sin(yaw), cy = Math.cos(yaw); pon(P, q > 0 ? 16 : 28, x + tz * sy, y + ty, z + tz * cy, c * sy, s, c * cy, -s * sy, c, -s * cy, q * rod + sy * 0.8, 0.15, 1); };
// brazo colgando: a = balanceo hacia delante, b = codo, f = separación
export function brazo(R, P, q, a, b, f, cierre = 0.3, gir = 0) { R.hombro(q > 0 ? 'L' : 'R', S); const L = R.L, f2 = f * 0.35 - 0.08, x1 = q * Math.sin(f), k1 = Math.cos(f), x2 = q * Math.sin(f2), k2 = Math.cos(f2), sg = Math.sin(gir), cg = Math.cos(gir), g = (x, y, z) => [x * cg + z * sg, y, z * cg - x * sg], A = g(x1, -Math.cos(a) * k1, Math.sin(a) * k1), B = g(x2, -Math.cos(a + b) * k2, Math.sin(a + b) * k2), I = g(-q * 0.35, Math.sin(a + b) * 0.8, Math.cos(a + b)), C = g(q * 0.45, -0.1, -1); pon(P, q > 0 ? 40 : 55, S.x + A[0] * L.ua + B[0] * L.fa, S.y + A[1] * L.ua + B[1] * L.fa, S.z + A[2] * L.ua + B[2] * L.fa, ...B, ...I, ...C, cierre, 0, 0); }
// De pie, con el peso repartido y respiración. st: { t, sL, sR, mira, cansa }
export function quieto(R, P, st) {
  const t = st.t, w = Math.sin(t * 0.37 + (st.id || 0)) * 0.7 + Math.sin(t * 0.61 + 1 + (st.id || 0) * 2) * 0.3, r = Math.sin(t * 1.55), sL = st.sL || 0, sR = st.sR || 0, base = Math.min(sL, sR);
  pon(P, 0, w * 0.022, 0.93 + base * 0.9 - Math.abs(w) * 0.006 + r * 0.0015, -0.055 - (st.dob || 0) * 0.1); giro(P, 0.0, 0.02 * w, w * 0.035); pon(P, 7, 0.02, -0.01 * w, -w * 0.03, 0.03 + r * 0.008, 0, -w * 0.02, -0.03 + (st.miraY || 0), st.mira || 0, w * 0.015); R.tronco(P);
  brazo(R, P, 1, 0.02 + r * 0.008 + w * 0.02, 0.32, 0.2, 0.3); brazo(R, P, -1, 0.04 + r * 0.008 - w * 0.02, 0.36, 0.2, 0.3); pie(P, 1, 0.115, sL, 0.015, 0, 0.2); pie(P, -1, -0.115, sR, -0.035, 0, -0.24); return P;
}
// Cadencia en ciclos por segundo (dos pasos) según la velocidad
export const cadencia = (v) => lerp(1.32 + 0.43 * v, 2.12 + 0.2 * v, smooth(1.9, 2.9, v)) / 2;
// Andar y correr. st: { v, fase, ac, giro, sL, sR, mira }. El pie apoyado retrocede justo a la velocidad de avance: no patina
export function anda(R, P, st) {
  const v = st.v, c = smooth(1.9, 2.9, v), T = 1 / cadencia(v), d = lerp(0.62, 0.36, c), am = v * T * d, F = st.fase, tau = Math.PI * 2, ampl = clamp(v / 1.4, 0.25, 1.15), cs = (x) => Math.cos(tau * (F - x)), sL = st.sL || 0, sR = st.sR || 0, ps = [];
  for (const q of [1, -1]) {
    const f = (F + (q > 0 ? 0 : 0.5)) % 1; let z, a, y = 0; const a0 = lerp(0.3 * ampl, 0.1, c), a1 = -lerp(0.62 * ampl, 0.95, c);
    if (f < d) { const u = f / d; z = am * (0.5 - u); a = a0 * (1 - smooth(0, lerp(0.16, 0.2, c), u)) + a1 * smooth(lerp(0.62, 0.5, c), 1, u); }
    else { const u = (f - d) / (1 - d), m = -v * T * (1 - d), u2 = u * u, u3 = u2 * u; z = (2 * u3 - 3 * u2 + 1) * (-am / 2) + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * (am / 2) + (u3 - u2) * m; a = lerp(a1, a0, smooth(0, lerp(0.72, 0.85, c), u)); y = Math.sin(Math.PI * Math.pow(u, lerp(0.8, 0.62, c))) * lerp(0.028 + 0.02 * (1 - ampl), 0.2, c); }
    ps.push([q, q * lerp(0.095, 0.06, c), y + (q > 0 ? sL : sR), z + lerp(0.0, -0.04, c) + 0.01, a]);
  }
  const alto = lerp(0.918 - 0.012 * ampl + 0.017 * ampl * Math.cos(2 * tau * (F - 0.31)), 0.878 - 0.042 * Math.cos(2 * tau * (F - 0.17)), c), cad = lerp(0.12, 0.2, c) * ampl, inc = lerp(0.03, 0.13, c) + clamp((st.ac || 0) * 0.02, -0.1, 0.1) + (st.cuesta || 0) * 0.25, lad = -(st.giro || 0) * v * 0.012, base = Math.min(sL, sR) * 0.75 + Math.max(sL, sR) * 0.25;
  pon(P, 0, cs(0.31) * lerp(0.021, 0.012, c), alto + base - Math.abs(sL - sR) * 0.18, -0.055 + inc * 0.12); giro(P, inc * 0.55, -cad * cs(0), cs(0.27) * lerp(0.04, 0.055, c) + lad); pon(P, 7, inc * 0.35 + 0.02, cad * 0.9 * cs(0), -cs(0.27) * lerp(0.035, 0.05, c), inc * 0.35 + 0.03, cad * 0.85 * cs(0), -cs(0.27) * 0.015);
  pon(P, 13, -(inc * 1.1) + (st.miraY || 0) - 0.02 + 0.012 * Math.cos(2 * tau * (F - 0.4)), -cad * 0.75 * cs(0) + (st.mira || 0), -lad); R.tronco(P);
  for (const q of [1, -1]) { const s = -q * cs(0), A = lerp(0.36 * ampl, 0.72, c), a = s * A + lerp(0.02, -0.14, c); brazo(R, P, q, a, lerp(0.3 + 0.24 * ampl * (s * 0.5 + 0.5), 1.5 + 0.22 * s, c), lerp(0.17, 0.24, c), lerp(0.3, 0.78, c), -q * lerp(0.05, 0.3, c)); }
  for (const [q, x, y, z, a] of ps) pie(P, q, x, y, z, a, q * lerp(0.13, 0.06, c)); return P;
}
// Llevar una o las dos manos a un punto (coordenadas del personaje). El tronco se inclina y las piernas ceden lo necesario. manos: { L: [x,y,z,k,cierre], R: … }
const dd = new V(), pp = new V();
export function alcanza(R, P, manos, { mira = null } = {}) {
  let bajo = 0, lejos = 0, lado = 0, n = 0; for (const s of ['L', 'R']) { const m = manos[s]; if (!m || !(m[3] > 0)) continue; bajo = Math.max(bajo, (1.02 - m[1]) * m[3]); lejos = Math.max(lejos, (Math.hypot(m[0], m[2]) - 0.42) * m[3]); lado += m[0] * m[3]; n++; }
  if (!n) return P; bajo = clamp(bajo, 0, 0.9); lejos = clamp(lejos, 0, 0.4); const inc = clamp(bajo * 0.62 + lejos * 1.1, 0, 0.85), cu = clamp(bajo - 0.38, 0, 0.5); P[1] -= cu * 0.85; P[2] -= inc * 0.13; Q2.setFromEuler(E.set(inc * 0.45, 0, 0)); Q.fromArray(P, 3).multiply(Q2).toArray(P, 3); P[7] += inc * 0.3; P[10] += inc * 0.32; P[8] += clamp(lado * 0.35, -0.3, 0.3); P[13] -= inc * 0.35 - 0.16; if (mira) { P[14] += mira[0]; P[13] += mira[1]; } R.tronco(P);
  for (const s of ['L', 'R']) { const m = manos[s], o = MANO[s], q = s === 'L' ? 1 : -1; if (!m || !(m[3] > 0)) { brazo(R, P, q, 0.12, 0.45, 0.2, 0.3); continue; } R.hombro(s, S); pp.set(m[0], m[1], m[2]); dd.subVectors(pp, S).normalize(); const k = m[3], a = m[5] || [dd.x * 0.5, dd.y - 0.15, dd.z + 0.25], b = m[6] || [-q * 0.9, 0.35, 0.2]; brazo(R, P, q, 0.12, 0.45, 0.2, 0.3); const obj = [m[0], m[1], m[2], ...a, ...b, q * 0.8, -0.8, -0.35, m[4] ?? 0.5]; for (let i = 0; i < 13; i++) P[o + i] += (obj[i] - P[o + i]) * k; }
  return P;
}
// Solo los brazos, sin mover el tronco. M: { L: [x,y,z,k,cierre,dir,palma], R: … }
export function manos(R, P, M) { for (const s of ['L', 'R']) { const m = M[s]; if (!m || !(m[3] > 0)) continue; const o = MANO[s], q = s === 'L' ? 1 : -1; R.hombro(s, S); pp.set(m[0], m[1], m[2]); dd.subVectors(pp, S).normalize(); const k = m[3], a = m[5] || [dd.x * 0.5, dd.y - 0.15, dd.z + 0.25], b = m[6] || [-q * 0.9, 0.35, 0.2], obj = [m[0], m[1], m[2], ...a, ...b, q * 0.8, -0.8, -0.35, m[4] ?? 0.5]; for (let i = 0; i < 13; i++) P[o + i] += (obj[i] - P[o + i]) * k; } return P; }
// Sentado. st: { t, id, h: altura del asiento sobre el apoyo de los pies, pies: altura del reposapiés, mira, miraY, inc }. El origen es el centro del asiento
export function sentado(R, P, st) {
  const t = st.t, i = st.id || 0, w = Math.sin(t * 0.31 + i) * 0.6 + Math.sin(t * 0.53 + i * 2) * 0.4, r = Math.sin(t * 1.45 + i), h = st.h, f = st.pies || 0, inc = st.inc ?? 0.06, ab = 0.13 + 0.03 * Math.sin(i * 7), alto = clamp((h - f - 0.46) / 0.3, 0, 1);
  pon(P, 0, w * 0.006, h + 0.092, -0.045); giro(P, inc * 0.6 - 0.12, 0.03 * w, w * 0.02); pon(P, 7, inc * 0.8 + 0.1 + r * 0.004, 0.02 * w, -w * 0.02, inc * 0.8 + 0.08 + r * 0.007, 0.02 * w, -w * 0.01, -inc - 0.1 + (st.miraY || 0), st.mira || 0, w * 0.02); R.tronco(P);
  for (const q of [1, -1]) { const z = lerp(0.4, 0.3, alto) + (q > 0 ? 0.05 : -0.03) * Math.sin(i * 3 + 1), y = f; pie(P, q, q * ab, y, z, 0, q * 0.22); P[(q > 0 ? 16 : 28) + 9] = q * 0.22; P[(q > 0 ? 16 : 28) + 10] = 0.9; P[(q > 0 ? 16 : 28) + 11] = 0.75; brazo(R, P, q, 0.4, 0.7, 0.2, 0.3); }
  const y = h + 0.155 - 0.05 * alto; manos(R, P, { L: [0.135, y, 0.27, 1, 0.22, [-0.25, -0.18, 1], [-0.55, 0.85, 0.1]], R: [-0.13, y, 0.25, 1, 0.22, [0.25, -0.18, 1], [0.55, 0.85, 0.1]] }); return P;
}
// De pie (A) a sentado (B), k de 0 a 1: el cuerpo se inclina, baja y los pies dan un paso corto
export function sentandose(P, A, B, k) { funde(P, A, B, k); const q = Math.sin(Math.PI * k); P[7] += 0.3 * q; P[10] += 0.25 * q; P[13] -= 0.25 * q; P[2] -= 0.04 * q; P[17] += 0.05 * Math.sin(Math.PI * clamp(k * 2, 0, 1)); P[29] += 0.05 * Math.sin(Math.PI * clamp(k * 2 - 1, 0, 1)); return P; }
// Apoyado en una barandilla de altura h que queda a 0,42 m por delante
export function apoyado(R, P, st) { quieto(R, P, st); const w = Math.sin(st.t * 0.23 + (st.id || 0)); P[2] -= 0.06; P[7] += 0.13; P[10] += 0.14; P[13] -= 0.16; R.tronco(P); const y = st.h + 0.045; return manos(R, P, { L: [0.24, y, 0.36, 1, 0.35, [-0.2, -0.35, 1], [-0.8, 0.5, 0.1]], R: [-0.22 + 0.02 * w, y, 0.37, 1, 0.35, [0.2, -0.35, 1], [0.8, 0.5, 0.1]] }); }
// Rodilla derecha en tierra y pie izquierdo delante, con el tronco echado hacia lo que tiene entre manos. st: { t, inc, sL, sR, mira, miraY }
export function arrodillado(R, P, st) { const t = st.t, r = Math.sin(t * 1.5), w = Math.sin(t * 0.43), inc = st.inc ?? 0.5, sR = st.sR || 0, sL = st.sL || 0; pon(P, 0, 0.012 + w * 0.006, 0.515 + sR * 0.8, -0.07); giro(P, inc * 0.42, -0.1, 0.03); pon(P, 7, inc * 0.42 + 0.03, 0.05, 0.02, inc * 0.42 + 0.03 + r * 0.007, 0.05, 0.01, -inc * 0.42 + 0.2 + (st.miraY || 0), (st.mira || 0) * 0.5, 0); R.tronco(P); brazo(R, P, 1, 0.5, 0.7, 0.2, 0.4); brazo(R, P, -1, 0.5, 0.7, 0.2, 0.4); pie(P, 1, 0.15, sL, 0.27, 0, 0.16, 0.3); pon(P, 28, -0.12, 0.155 + sR, -0.47, 0, -0.97, 0.2, 0, 0.2, 0.97, -0.3, -1, 0.75); return P; }
