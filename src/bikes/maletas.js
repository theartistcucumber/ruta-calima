// Herrajes de las maletas de aluminio: cierres de palanca, bisagras, cantoneras con remaches, asas, argollas, catadióptricos y anclaje al portamaletas.
// Todo se modela en coordenadas de la maleta (x hacia fuera, y arriba, z hacia delante) y se coloca después en la moto.
import * as THREE from 'three';
import { rbox, tube, rod, disc } from './shape.js';
const A = new THREE.Vector3(0, 1, 0), N = new THREE.Vector3(), Q = new THREE.Quaternion();
const remache = (x, y, z, nx, ny, nz, r = 0.0042) => { const g = new THREE.SphereGeometry(r, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.55, 1); g.applyQuaternion(Q.setFromUnitVectors(A, N.set(nx, ny, nz))); g.translate(x, y, z); return g.toNonIndexed(); };
const argolla = (x, y, z, r = 0.0028) => [tube([[x, y - 0.002, z - 0.014], [x, y + 0.01, z - 0.012], [x, y + 0.0155, z], [x, y + 0.01, z + 0.012], [x, y - 0.002, z + 0.014]], r, 16, 8), rbox(0.013, 0.003, 0.012, x, y + 0.001, z - 0.018, 0, 0.001), rbox(0.013, 0.003, 0.012, x, y + 0.001, z + 0.018, 0, 0.001)];
// cierre de palanca: base atornillada, palanca curvada, tirante de varilla y uña en la tapa. Mira hacia +x
function cierre(cara, yj, z, llave) {
  const caja = [rbox(0.004, 0.066, 0.038, cara + 0.001, yj - 0.056, z, 0, 0.0018), rbox(0.007, 0.05, 0.028, cara + 0.011, yj - 0.05, z, 0, 0.003, 0, 0.07), rbox(0.005, 0.014, 0.028, cara + 0.0145, yj - 0.0795, z, 0, 0.002, 0, 0.5), rod([cara + 0.007, yj - 0.03, z - 0.0185], [cara + 0.007, yj - 0.03, z + 0.0185], 0.0034, 0.0034, 10), tube([[cara + 0.0085, yj - 0.034, z - 0.0165], [cara + 0.0095, yj + 0.004, z - 0.0165], [cara + 0.0095, yj + 0.021, z - 0.0135], [cara + 0.0095, yj + 0.0225, z], [cara + 0.0095, yj + 0.021, z + 0.0135], [cara + 0.0095, yj + 0.004, z + 0.0165], [cara + 0.0085, yj - 0.034, z + 0.0165]], 0.0017, 40, 6), remache(cara + 0.003, yj - 0.083, z - 0.013, 1, 0, 0, 0.0032), remache(cara + 0.003, yj - 0.083, z + 0.013, 1, 0, 0, 0.0032)];
  const tapa = [rbox(0.004, 0.026, 0.03, cara + 0.0035, yj + 0.022, z, 0, 0.0016), rbox(0.009, 0.0045, 0.026, cara + 0.0085, yj + 0.0195, z, 0, 0.0016), rbox(0.0035, 0.01, 0.026, cara + 0.0125, yj + 0.0165, z, 0, 0.0014), remache(cara + 0.0055, yj + 0.0305, z - 0.009, 1, 0, 0, 0.0026), remache(cara + 0.0055, yj + 0.0305, z + 0.009, 1, 0, 0, 0.0026)];
  return { caja, tapa, negro: llave ? [disc(0.0075, 0.006, cara + 0.0155, yj - 0.047, z, 18), rbox(0.002, 0.0085, 0.0018, cara + 0.0185, yj - 0.047, z, 0, 0.0006)] : [] };
}
// bisagra: palas atornilladas y tambor de tres nudos, con el eje en z
const bisagra = (cara, y, z) => { const s = Math.sign(cara), L = [-0.02, 0, 0.02]; return { caja: [rbox(0.0028, 0.03, 0.058, cara + s * 0.0008, y - 0.021, z, 0, 0.0012), rod([cara + s * 0.005, y, z - 0.009], [cara + s * 0.005, y, z + 0.009], 0.0052, 0.0052, 12), ...L.map((k) => remache(cara + s * 0.002, y - 0.027, z + k, s, 0, 0, 0.0028))], tapa: [rbox(0.0028, 0.026, 0.058, cara + s * 0.0022, y + 0.019, z, 0, 0.0012), rod([cara + s * 0.005, y, z - 0.029], [cara + s * 0.005, y, z - 0.01], 0.0052, 0.0052, 12), rod([cara + s * 0.005, y, z + 0.01], [cara + s * 0.005, y, z + 0.029], 0.0052, 0.0052, 12), ...L.map((k) => remache(cara + s * 0.0035, y + 0.024, z + k, s, 0, 0, 0.0028))] }; };
const giraY = (L, a) => L.map((g) => g.rotateY(a));
// catadióptrico: bisel negro y pastilla con aletas
const cata = (w, h, x, y, z, eje) => eje === 'z' ? [rbox(w + 0.01, h + 0.01, 0.004, x, y, z, 0, 0.0018), rbox(w, h, 0.0045, x, y, z + Math.sign(z) * 0.0016, 0, 0.0018)] : [rbox(0.004, h + 0.01, w + 0.01, x, y, z, 0, 0.0018), rbox(0.0045, h, w, x + Math.sign(x) * 0.0016, y, z, 0, 0.0018)];
const chapa = (w, h, x, y, z, ry, fila) => { const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, (u.getY(i) + (fila ? 0 : 1)) / 2); g.rotateY(ry); g.translate(x, y, z); return g.toNonIndexed(); };

// cada resultado: { grupo: { material: [geometrías] } } con grupo 'caja' o 'tapa'
let LAT, TOP;
export function lateral() {
  if (LAT) return LAT; const o = { caja: { alu: [], black: [], cast: [], dark: [], catR: [], catA: [] }, tapa: { alu: [], black: [], cast: [], dark: [] } }, C = o.caja, T = o.tapa, X = 0.103, Z = 0.223, yj = 0.15;
  for (const [z, k] of [[-0.125, 1], [0.125, 0]]) { const c = cierre(X + 0.0005, yj, z, k); C.alu.push(...c.caja); T.alu.push(...c.tapa); C.black.push(...c.negro); }
  for (const z of [-0.14, 0.14]) { const b = bisagra(-X - 0.002, yj, z); C.dark.push(...b.caja); T.dark.push(...b.tapa); }
  for (const sz of [-1, 1]) for (const y of [-0.155, -0.075, 0.005, 0.085]) { C.cast.push(remache(X + 0.002, y, sz * 0.213, 1, 0, 0), remache(X - 0.012, y, sz * (Z + 0.002), 0, 0, sz), remache(-X + 0.012, y, sz * (Z + 0.002), 0, 0, sz)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { T.black.push(rbox(0.038, 0.042, 0.038, sx * 0.0885, 0.1985, sz * 0.2095, 0, 0.009)); T.cast.push(remache(sx * 0.086, 0.2193, sz * 0.207, 0, 1, 0, 0.0046), remache(sx * 0.1073, 0.197, sz * 0.207, sx, 0, 0, 0.004), remache(sx * 0.086, 0.197, sz * 0.2283, 0, 0, sz, 0.004)); C.black.push(rbox(0.044, 0.034, 0.044, sx * 0.084, -0.1675, sz * 0.2045, 0, 0.011)); }
  for (const x of [-0.072, 0.072]) for (const z of [-0.15, 0.15]) T.alu.push(...argolla(x, 0.218, z));
  for (const z of [-0.073, 0.073]) { T.alu.push(rbox(0.03, 0.005, 0.034, 0, 0.2195, z, 0, 0.002)); T.cast.push(remache(0.0095, 0.222, z, 0, 1, 0, 0.0032), remache(-0.0095, 0.222, z, 0, 1, 0, 0.0032)); }
  C.black.push(rbox(0.172, 0.007, 0.37, 0, -0.1815, 0, 0, 0.003)); { const [n, r] = cata(0.1, 0.026, 0.012, -0.112, -Z - 0.002, 'z'); C.black.push(n); C.catR.push(r); } { const [n, r] = cata(0.068, 0.02, X + 0.0018, -0.118, 0.13, 'x'); C.black.push(n); C.catA.push(r); }
  for (const z of [-0.12, 0.1]) { C.black.push(rod([-X, 0.055, z], [-X - 0.02, 0.055, z], 0.019, 0.016, 18)); C.dark.push(rod([-X - 0.018, 0.055, z], [-X - 0.029, 0.055, z], 0.0085, 0.0085, 12)); }
  return (LAT = o);
}
export function trasero() {
  if (TOP) return TOP; const o = { caja: { alu: [], black: [], cast: [], dark: [], catR: [] }, tapa: { alu: [], black: [], cast: [], dark: [] } }, C = o.caja, T = o.tapa, X = 0.213, Z = 0.187, yj = 0.125, g = Math.PI / 2;
  for (const x of [-0.125, 0.125]) { const c = cierre(Z + 0.0005, yj, x, x > 0); C.alu.push(...giraY(c.caja, g)); T.alu.push(...giraY(c.tapa, g)); C.black.push(...giraY(c.negro, g)); }
  for (const x of [-0.14, 0.14]) { const b = bisagra(Z + 0.0035, yj, x); C.dark.push(...giraY(b.caja, -g)); T.dark.push(...giraY(b.tapa, -g)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { C.black.push(rbox(0.034, 0.243, 0.034, sx * 0.1985, -0.0065, sz * 0.1725, 0, 0.0085)); for (const y of [-0.1, -0.035, 0.03, 0.09]) C.cast.push(remache(sx * 0.2152, y, sz * 0.172, sx, 0, 0), remache(sx * 0.198, y, sz * 0.1892, 0, 0, sz)); T.black.push(rbox(0.042, 0.042, 0.042, sx * 0.199, 0.1535, sz * 0.174, 0, 0.01)); T.cast.push(remache(sx * 0.196, 0.1743, sz * 0.171, 0, 1, 0, 0.0048), remache(sx * 0.2198, 0.151, sz * 0.171, sx, 0, 0), remache(sx * 0.196, 0.151, sz * 0.1948, 0, 0, sz)); }
  for (const x of [-0.155, 0.155]) for (const z of [-0.12, 0.12]) T.alu.push(...argolla(x, 0.1735, z));
  T.black.push(tube([[-0.075, 0.176, -0.02], [-0.068, 0.2, -0.02], [-0.045, 0.21, -0.02], [0, 0.2125, -0.02], [0.045, 0.21, -0.02], [0.068, 0.2, -0.02], [0.075, 0.176, -0.02]], 0.0075, 44, 12)); for (const x of [-0.074, 0.074]) { T.alu.push(rbox(0.034, 0.005, 0.03, x, 0.175, -0.02, 0, 0.002)); T.cast.push(remache(x + 0.011, 0.1775, -0.02, 0, 1, 0, 0.0032), remache(x - 0.011, 0.1775, -0.02, 0, 1, 0, 0.0032)); }
  { const [n, r] = cata(0.2, 0.03, 0, -0.062, -Z - 0.002, 'z'); C.black.push(n); C.catR.push(r); } for (const x of [-0.11, 0.11]) for (const z of [-0.09, 0.1]) C.dark.push(rod([x, -0.152, z], [x, -0.128, z], 0.013, 0.013, 14));
  return (TOP = o);
}
export const placas = { lat: (s, o) => chapa(0.1, 0.025, s * (o.x + 0.1052), o.y + 0.108, o.z, s * Math.PI / 2, 0), top: (o) => chapa(0.12, 0.03, 0, o.y + 0.055, o.z - 0.1892, Math.PI, 1) };
export const pintaChapa = (g) => { const f = (y, a, b) => { const q = g.createLinearGradient(0, y, 0, y + 128); q.addColorStop(0, '#24272b'); q.addColorStop(1, '#101214'); g.fillStyle = q; g.fillRect(0, y, 512, 128); g.strokeStyle = '#aeb2b6'; g.lineWidth = 5; g.strokeRect(6, y + 6, 500, 116); g.fillStyle = '#e9ebec'; g.textBaseline = 'middle'; g.font = 'italic 800 78px "Barlow Condensed", Arial Narrow'; g.textAlign = 'left'; g.fillText(a, 34, y + 68); g.fillStyle = '#e8622a'; g.textAlign = 'right'; g.fillText(b, 478, y + 68); }; f(0, 'CUMBRE', '38 L'); f(128, 'CUMBRE', '46 L'); };
const M = new THREE.Matrix4();
// monta los herrajes: c es el contexto de fabricar la moto
export function herrajes(c, tipo, o) {
  const { add, low } = c; if (low) return; const D = tipo === 'top' ? trasero() : lateral();
  for (const [parte, L] of Object.entries(D)) for (const [m, G] of Object.entries(L)) for (const g of G) { if (tipo === 'top') { const q = g.clone(); q.translate(0, o.y, o.z); add(parte === 'tapa' ? 'tapaT' : 'body', m, q); } else for (const s of [1, -1]) { const q = g.clone(); q.translate(o.x, o.y, o.z); if (s < 0) { q.applyMatrix4(M.makeScale(-1, 1, 1)); vuelta(q); } add(parte === 'tapa' ? (s > 0 ? 'tapaI' : 'tapaD') : 'body', m, q); } }
  if (tipo === 'top') add('body', 'chapa', placas.top(o)); else for (const s of [1, -1]) add('body', 'chapa', placas.lat(s, o));
}
function vuelta(g) { for (const k of Object.keys(g.attributes)) { const a = g.attributes[k], n = a.itemSize, v = a.array; for (let i = 0; i < a.count; i += 3) for (let e = 0; e < n; e++) { const p = (i + 1) * n + e, q = (i + 2) * n + e, t = v[p]; v[p] = v[q]; v[q] = t; } } }
