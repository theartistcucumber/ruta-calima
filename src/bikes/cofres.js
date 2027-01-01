// Maletas huecas: abre las cajas esculpidas por la junta, les pone forro, borde y goma, y coloca dentro lo que se guarda.
import * as THREE from 'three';
import { pz, registra } from './piezas.js';
import { malla } from './objetos.js';
import { OBJ, SITIO } from '../game/carga.js';

// corte de una pieza con el plano y: segmentos en (x, z)
function seccion(g, y) { const p = g.p, S = []; for (let t = 0; t < g.i.length; t += 3) { const q = []; for (let e = 0; e < 3; e++) { const a = g.i[t + e] * 3, b = g.i[t + ((e + 1) % 3)] * 3, ya = p[a + 1] - y, yb = p[b + 1] - y; if (ya < 0 !== yb < 0) { const k = ya / (ya - yb); q.push(p[a] + (p[b] - p[a]) * k, p[a + 2] + (p[b + 2] - p[a + 2]) * k); } } if (q.length === 4) S.push(q); } return S; }
// contorno exterior visto desde el centro, en las direcciones pedidas
const polar = (S, A) => A.map(([dx, dz]) => { let R = 0; for (const [ax, az, bx, bz] of S) { const ex = bx - ax, ez = bz - az, D = dx * ez - dz * ex; if (Math.abs(D) < 1e-12) continue; const r = (ax * ez - az * ex) / D, t = (ax * dz - az * dx) / D; if (t >= -1e-6 && t <= 1 + 1e-6 && r > R) R = r; } return [dx * R, dz * R]; });
// direcciones: más juntas en las esquinas
function rumbos(hx, hz, cz = 0) { const L = []; for (const sx of [1, -1]) for (const sz of [1, -1]) { for (const t of [0, 0.004, 0.009, 0.016, 0.026, 0.045, 0.08]) { L.push([sx * hx, sz * Math.max(0.01, hz - t)], [sx * Math.max(0.01, hx - t), sz * hz]); } } L.push([hx, 0.001], [-hx, 0.001], [0.001, hz], [0.001, -hz]); const A = L.map(([x, z]) => Math.atan2(z, x)).sort((a, b) => a - b).filter((a, i, M) => !i || a - M[i - 1] > 1e-3); return A.map((a) => [Math.cos(a), Math.sin(a)]); }
const normales = (R) => R.map((p, i) => { const a = R[(i + R.length - 1) % R.length], b = R[(i + 1) % R.length], e1 = [p[0] - a[0], p[1] - a[1]], e2 = [b[0] - p[0], b[1] - p[1]], l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1, n = [e1[1] / l1 + e2[1] / l2, -e1[0] / l1 - e2[0] / l2], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l]; });
const encoge = (R, d) => { const N = normales(R); return R.map((p, i) => [p[0] - N[i][0] * d, p[1] - N[i][1] * d]); };
const V = () => ({ p: [], n: [], a: [] });
const tri = (o, A, B, C, na, nb, nc, a, b, c) => { o.p.push(...A, ...B, ...C); o.n.push(...na, ...nb, ...nc); o.a.push(a, b, c); };
// pared entre dos anillos (s = -1 mira hacia dentro, 1 hacia fuera); y0 > y1
function pared(o, R0, y0, R1, y1, s, a0, a1) { const N0 = normales(R0), N1 = normales(R1), n = R0.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [R0[i][0], y0, R0[i][1]], B = [R0[j][0], y0, R0[j][1]], C = [R1[i][0], y1, R1[i][1]], D = [R1[j][0], y1, R1[j][1]], f = (q) => [q[0] * s, 0, q[1] * s], na = f(N0[i]), nb = f(N0[j]), nc = f(N1[i]), nd = f(N1[j]); if (s * (y0 - y1) > 0) { tri(o, A, B, C, na, nb, nc, a0, a0, a1); tri(o, B, D, C, nb, nd, nc, a0, a1, a1); } else { tri(o, A, C, B, na, nc, nb, a0, a1, a0); tri(o, B, C, D, nb, nc, nd, a0, a1, a1); } } }
// corona plana entre dos anillos a la misma altura
function corona(o, R0, R1, y, s, a) { const n = R0.length, N = [0, s, 0]; for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [R0[i][0], y, R0[i][1]], B = [R0[j][0], y, R0[j][1]], C = [R1[i][0], y, R1[i][1]], D = [R1[j][0], y, R1[j][1]]; if (s > 0) { tri(o, A, C, B, N, N, N, a, a, a); tri(o, B, C, D, N, N, N, a, a, a); } else { tri(o, A, B, C, N, N, N, a, a, a); tri(o, B, D, C, N, N, N, a, a, a); } } }
function fondo(o, R, y, s, a) { const N = [0, s, 0], n = R.length; let cx = 0, cz = 0; for (const p of R) { cx += p[0] / n; cz += p[1] / n; } for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = [cx, y, cz], B = [R[i][0], y, R[i][1]], C = [R[j][0], y, R[j][1]]; s > 0 ? tri(o, A, C, B, N, N, N, a, a, a) : tri(o, A, B, C, N, N, N, a, a, a); } }
const geom = (o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(o.p.flatMap((v, i) => (i % 3 === 0 ? [o.p[i] + o.p[i + 1], o.p[i + 2]] : [])), 2)); g.setAttribute('aAO', new THREE.Float32BufferAttribute(o.a, 1)); return g; };
// quita las caras planas que tapan la caja
const quita = (g, f) => { const p = g.p, I = []; for (let t = 0; t < g.i.length; t += 3) { const [a, b, c] = [g.i[t] * 3, g.i[t + 1] * 3, g.i[t + 2] * 3], ux = p[b] - p[a], uz = p[b + 2] - p[a + 2], uy = p[b + 1] - p[a + 1], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; if (!f(ny / l, (p[a + 1] + p[b + 1] + p[c + 1]) / 3)) I.push(g.i[t], g.i[t + 1], g.i[t + 2]); } return { p: g.p, n: g.n, i: new Uint32Array(I), split: 0 }; };
// parte una pieza cerrada en dos por el plano y
function parte(g, y) {
  const L = [{ p: [], n: [] }, { p: [], n: [] }], P = g.p, N = g.n; for (let t = 0; t < g.i.length; t += 3) for (const [k, s] of [[0, -1], [1, 1]]) { const q = []; for (let e = 0; e < 3; e++) { const a = g.i[t + e] * 3, b = g.i[t + ((e + 1) % 3)] * 3, da = (P[a + 1] - y) * s, db = (P[b + 1] - y) * s; if (da >= 0) q.push([P[a], P[a + 1], P[a + 2], N[a], N[a + 1], N[a + 2]]); if (da >= 0 !== db >= 0) { const u = da / (da - db); q.push([0, 1, 2].map((i) => P[a + i] + (P[b + i] - P[a + i]) * u).concat([0, 1, 2].map((i) => N[a + i] + (N[b + i] - N[a + i]) * u))); } } for (let i = 1; i < q.length - 1; i++) for (const v of [q[0], q[i], q[i + 1]]) { L[k].p.push(v[0], v[1], v[2]); L[k].n.push(v[3], v[4], v[5]); } }
  return L.map((o) => ({ p: new Float32Array(o.p), n: new Float32Array(o.n), i: Uint32Array.from({ length: o.p.length / 3 }, (_, i) => i), split: 0 }));
}
// interior de una mitad: borde de metal, goma y forro que sigue la forma de la caja. s = 1 caja (baja), -1 tapa (sube)
function dentro(g, y, ys, s, { goma = 0, d = 0.005 } = {}) {
  let hx = 0, hz = 0; const S0 = seccion(g, y - s * 0.0015); for (const q of S0) { hx = Math.max(hx, Math.abs(q[0]), Math.abs(q[2])); hz = Math.max(hz, Math.abs(q[1]), Math.abs(q[3])); } const A = rumbos(hx, hz), R = polar(S0, A), borde = V(), junta = V(), forro = V(), r1 = encoge(R, d);
  corona(borde, R, r1, y, s, 1); if (goma) { const a = encoge(R, 0.0006), b = encoge(R, d + 0.002); pared(junta, a, y + s * goma, a, y, 1, 0.9, 0.8); corona(junta, a, b, y + s * goma, s, 0.95); pared(junta, b, y + s * goma, b, y, -1, 0.9, 0.7); }
  let ant = r1, ya = y; const y0 = y, H = Math.abs(ys.at(-1) - y); const ao = (v) => 1 - 0.62 * Math.min(1, Math.abs(v - y0) / H) ** 0.8; for (const v of ys) { const r = v === ys.at(-1) ? encoge(polar(seccion(g, v), A), d + 0.012) : encoge(polar(seccion(g, v), A), d); s > 0 ? pared(forro, ant, ya, r, v, -1, ao(ya), ao(v)) : pared(forro, r, v, ant, ya, -1, ao(v), ao(ya)); ant = r; ya = v; } fondo(forro, ant, ya, s, ao(ya) * 0.95);
  return { borde: geom(borde), junta: goma ? geom(junta) : null, forro: geom(forro) };
}
let H = null; // piezas huecas, una vez
export function huecas() {
  if (H) return H; const M = pz('eq.maleta'), T = pz('eq.tapa'), C = pz('eq.tc'), CT = pz('eq.tcT'), P = pz('eq.tp'); H = {};
  registra('eq.maletaH', quita(M, (n, y) => n > 0.9 && y > 0.14)); registra('eq.tapaH', quita(T, (n, y) => n < -0.9 && y < 0.156)); registra('eq.tcH', quita(C, (n, y) => n > 0.9 && y > 0.112)); registra('eq.tcTH', quita(CT, (n, y) => n < -0.9 && y < 0.131)); const [ab, ar] = parte(P, 0.036); registra('eq.tpH', ab); registra('eq.tpT', ar);
  H.lat = { caja: dentro(M, 0.145, [0.13, 0.08, 0, -0.08, -0.168], 1, { goma: 0.006 }), tapa: dentro(T, 0.15, [0.165, 0.178, 0.186], -1) };
  H.top = { caja: dentro(C, 0.12, [0.1, 0.03, -0.05, -0.12], 1, { goma: 0.006 }), tapa: dentro(CT, 0.125, [0.14, 0.155, 0.166], -1) };
  H.tp = { caja: dentro(P, 0.036, [0.02, -0.02, -0.06, -0.09, -0.112], 1, { goma: 0.004, d: 0.006 }), tapa: dentro(P, 0.036, [0.06, 0.1, 0.13, 0.148, 0.156], -1, { d: 0.006 }) }; return H;
}
// centro de cada hueco sobre el fondo, en coordenadas de la maleta: [x, y, z], con el objeto a lo ancho o a lo largo
const CELDA = {
  lat: (s, h) => { const c = s >> 1, f = s & 1; return [h > 1 ? 0 : f ? -0.046 : 0.046, -0.166, (c - 1) * 0.137, h > 1 ? 0 : Math.PI / 2]; },
  top: (s, h) => { const f = s >> 2, c = s & 3; return [h > 1 ? (c < 2 ? -0.1 : 0.1) : (c - 1.5) * 0.098, -0.118, f ? -0.084 : 0.084, h > 1 ? 0 : Math.PI / 2]; },
  tp: (s, h) => { const f = s >> 2, c = s & 3; return [h > 1 ? (c < 2 ? -0.088 : 0.088) : (c - 1.5) * 0.088, -0.108, f ? -0.077 : 0.066, h > 1 ? 0 : Math.PI / 2]; },
};
// monta los interiores en la moto: k = sitio, o = centro de la maleta en el chasis, tapa = { g, dentro }
export function cofre(k, tipo, o, chasis, tapa, mt) {
  const h = huecas()[tipo], s = k === 'der' ? -1 : 1, caja = new THREE.Group(), forro = new THREE.Group(), cosas = new THREE.Group(), techo = new THREE.Group(); for (const [q, P] of [[forro, h.caja], [techo, h.tapa]]) { for (const [m, geo] of [[tipo === 'tp' ? 'black' : 'case', P.borde], ['forro', P.forro]]) if (geo) { const e = new THREE.Mesh(geo, mt[m]); e.receiveShadow = true; e.userData.comun = true; q.add(e); } q.scale.x = s; }
  caja.position.set(s * (o.x || 0), o.y, o.z); { const e = new THREE.Mesh(h.caja.junta, mt.black); e.userData.comun = true; e.scale.x = s; e.position.copy(caja.position); chasis.add(e); } caja.add(forro, cosas); techo.position.copy(caja.position); chasis.add(caja); tapa.i.add(techo); let v = 0; const ve = () => { caja.visible = techo.visible = v > 0.004; }; ve();
  return { k, o: { x: s * (o.x || 0), y: o.y, z: o.z }, tipo, caja, get v() { return v; }, abre(x) { v = x; tapa.abre(x); ve(); },
    // enseña lo que hay guardado
    llena(L) { cosas.clear(); for (const st of L || []) { const ob = OBJ[st.id], [x, y, z, a] = CELDA[tipo](st.s, ob.h); for (let i = 0; i < st.n; i++) { const m = malla(st.id, i, st.n); m.position.x += x; m.position.y += y; m.position.z += z; const G = new THREE.Group(); G.position.set(x, y, z); m.position.set(m.position.x - x, m.position.y - y, m.position.z - z); G.rotation.y = a; G.add(m); cosas.add(G); } } } };
}
