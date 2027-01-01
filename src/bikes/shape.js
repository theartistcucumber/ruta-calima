// Modelado por secciones: cuerpos suaves definidos por perfil superior, inferior y anchura.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const V = THREE.Vector3;
export const cr = (a, u) => { // Catmull-Rom sobre lista de números o puntos
  const n = a.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), t = x - i, g = (k) => a[Math.min(n, Math.max(0, k))], f = (p, q, r, s) => 0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t);
  const p = g(i - 1), q = g(i), r = g(i + 1), s = g(i + 2); return Array.isArray(q) ? q.map((_, k) => f(p[k], q[k], r[k], s[k])) : f(p, q, r, s);
};
const val = (v, u) => (Array.isArray(v) ? cr(v, u) : v);
// top/bot: [[z,y]...], w: semianchura, k: >0 más ancho arriba, n: exponente (2 elipse, 4 caja), xo: desplazamiento lateral, r: redondeo de extremos
export function body({ top, bot, w, k = 0, n = 2.4, xo = 0, seg = 26, ring = 24, r = [0.12, 0.12], lean = 0, crease = 0 }) {
  const P = [], U = [], I = []; const R1 = ring + 1;
  for (let i = 0; i <= seg; i++) {
    const s = i / seg, u = 0.5 - 0.5 * Math.cos(Math.PI * s), T = cr(top, u), B = cr(bot, u), W = val(w, u), K = val(k, u), N = val(n, u), X = val(xo, u), L = val(lean, u); let q = 1;
    if (r[0] && u < r[0]) q = Math.sqrt(Math.max(0, 1 - (1 - u / r[0]) ** 2)); if (r[1] && u > 1 - r[1]) q = Math.min(q, Math.sqrt(Math.max(0, 1 - (1 - (1 - u) / r[1]) ** 2)));
    const mz = (T[0] + B[0]) / 2, my = (T[1] + B[1]) / 2, dz = (T[0] - B[0]) / 2, dy = (T[1] - B[1]) / 2;
    for (let j = 0; j <= ring; j++) { const a = (j / ring) * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), e = 2 / N, v = Math.sign(c) * Math.pow(Math.abs(c), e) * q, h = Math.sign(d) * Math.pow(Math.abs(d), e) * q; P.push(X + h * W * (1 + K * v) + L * v, my + v * dy, mz + v * dz); U.push(u, j / ring); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < ring; j++) { const a = i * R1 + j, b = a + 1, c = a + R1, d = c + 1; I.push(a, c, b, b, c, d); }
  for (const e of [0, seg]) { const m = P.length / 3, b = e * R1; let x = 0, y = 0, z = 0; for (let j = 0; j < ring; j++) { x += P[(b + j) * 3]; y += P[(b + j) * 3 + 1]; z += P[(b + j) * 3 + 2]; } P.push(x / ring, y / ring, z / ring); U.push(e / seg, 0.5); for (let j = 0; j < ring; j++) e ? I.push(b + j, m, b + j + 1) : I.push(b + j, b + j + 1, m); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  // orientación hacia fuera
  g.computeVertexNormals(); let s = 0; const p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < seg; i++) for (const j of [ring >> 2, (3 * ring) >> 2]) { const a = i * R1 + j, X = val(xo, i / seg); s += Math.sign(p.getX(a) - X) * nn.getX(a); } if (s < 0) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.computeVertexNormals(); }
  if (crease) return toCreasedNormals(g, crease);
  for (let i = 0; i <= seg; i++) { const a = i * R1, b = a + ring, x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
  return g.toNonIndexed();
}
export const mirror = (g) => { const m = g.clone(); m.scale(-1, 1, 1); const p = m.attributes; for (const k of Object.keys(p)) { const a = p[k], s = a.itemSize, A = a.array; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < s; q++) { const t = A[(i + 1) * s + q]; A[(i + 1) * s + q] = A[(i + 2) * s + q]; A[(i + 2) * s + q] = t; } } if (p.uv) for (let i = 0; i < p.uv.count; i++) p.uv.setY(i, 1 - p.uv.getY(i)); return m; };
export const tube = (pts, r, n = 24, k = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new V(...p)), false, 'centripetal'), n, r, k).toNonIndexed();
export const rod = (a, b, r, r2 = r, n = 12) => { const A = new V(...a), B = new V(...b), d = new V().subVectors(B, A), g = new THREE.CylinderGeometry(r2, r, d.length(), n); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.normalize())); g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); return g.toNonIndexed(); };
export const rbox = (w, h, d, x = 0, y = 0, z = 0, rx = 0, r = 0.012, ry = 0, rz = 0) => { const g = new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); g.translate(x, y, z); return g.index ? g.toNonIndexed() : g; };
export const disc = (r, w, x, y, z, n = 24, r2 = r) => { const g = new THREE.CylinderGeometry(r, r2, w, n); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return g.toNonIndexed(); };
export const lathe = (pts, n = 40) => { const g = new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), n); g.rotateZ(Math.PI / 2); return g.toNonIndexed(); };
export const spring = (a, b, R, r, turns) => { const A = new V(...a), B = new V(...b), d = new V().subVectors(B, A), L = d.length(); d.normalize(); const x = new V(1, 0, 0), y = new V().crossVectors(d, x), P = []; for (let i = 0; i <= turns * 10; i++) { const t = i / (turns * 10), q = t * turns * 6.283; P.push(A.clone().addScaledVector(d, t * L).addScaledVector(x, Math.cos(q) * R).addScaledVector(y, Math.sin(q) * R)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), turns * 14, r, 6).toNonIndexed(); };
export const merge = (L) => { const A = L.filter(Boolean).map((g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); return g; }); return mergeGeometries(A); };
// Proyección lateral para la decoración: mitad superior del lienzo lado izquierdo, inferior lado derecho.
export const LV = { z0: -1.1, L: 2.2, y1: 1.42, H: 1.32 };
