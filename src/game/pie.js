// A pie: bajar de la moto, andar, correr, usar cosas y volver a montar. La moto se queda donde está, con su pata de cabra, su carga y sus daños.
import * as THREE from 'three';
import { gfx } from '../gfx/core.js';
import { colliders } from '../world/town.js';
import { enLago, LAGO } from '../world/geo.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../world/noise.js';
import { cr } from '../bikes/shape.js';
import { nueva, funde, mueve, quieto, anda, alcanza, arrodillado, manos as brazosA, cadencia, TOB } from '../bikes/posturas.js';
const V = THREE.Vector3, M4 = THREE.Matrix4, R = 0.27, ANDA = 1.55, CORRE = 3.9, LADO = 0.66, ATRAS = -0.12, UP = new V(0, 1, 0), uno = new V(1, 1, 1);
const m1 = new M4(), m2 = new M4(), q1 = new THREE.Quaternion(), v1 = new V(), S = Math.sin, C = Math.cos;
// curva por puntos con velocidad continua: K = [[u, x, y, z], …]
function curva(K, u, P, o) { let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], p = K[i - 1] || a, n = K[i + 2] || b, h = b[0] - a[0], t = clamp((u - a[0]) / h), t2 = t * t, t3 = t2 * t; for (let e = 1; e < 4; e++) { const quA = p !== a && a[e] === p[e] ? 0 : 1, quB = n !== b && b[e] === n[e] ? 0 : 1, ma = p === a ? 0 : ((b[e] - p[e]) / (b[0] - p[0])) * h * quA * (a.pausa ? 0 : 1), mb = n === b ? 0 : ((n[e] - a[e]) / (n[0] - a[0])) * h * quB * (b.pausa ? 0 : 1); P[o + e - 1] = (2 * t3 - 3 * t2 + 1) * a[e] + (t3 - 2 * t2 + t) * ma + (3 * t2 - 2 * t3) * b[e] + (t3 - t2) * mb; } }
const alto = (u, x, y, z) => { const a = [u, x, y, z]; a.pausa = 1; return a; }; // punto en el que el pie se para

export class Pie {
  constructor(g) { this.g = g; this.on = false; this.fase = null; this.p = { x: 0, y: 0, z: 0, yaw: 0, v: 0, giro: 0, vy: 0, fase: 0, sL: 0, sR: 0, mira: 0, miraY: 0, t: 0, near: null }; this.P = nueva(); this.P0 = nueva(); this.P1 = nueva(); this.PB = nueva(); this.PC = nueva(); this.kl = 0; this.kp = 0; this.puntos = []; this.lado = 1; this.gente = []; }
  get libre() { return this.on && this.fase === 'libre'; }
  // de coordenadas de la moto (izquierda, arriba, delante) al mundo
  B(lx, lz, o = {}) { const s = this.g.sim, c = C(s.yaw), n = S(s.yaw); o.x = s.x + lx * c + lz * n; o.z = s.z - lx * n + lz * c; return o; }

  enMoto(x, z) { const s = this.g.sim, dx = x - s.x, dz = z - s.z, c = C(s.yaw), n = S(s.yaw); return [dx * c - dz * n, dx * n + dz * c]; }
  // Camino andando hasta un punto junto a la moto (en sus coordenadas), por delante o por detrás si está al otro lado. null si no se puede
  rodea(lx, lz) {
    const g = this.g, k = g.cfg.gear, hx = (k.includes('laterales') ? 0.45 : 0.3) + 0.14, zr = -1.22, zf = 1.14, a = this.enMoto(this.p.x, this.p.z), b = [lx, lz], libre = (p, q) => { let t0 = 0, t1 = 1; for (const [o, d, lo, hi] of [[p[0], q[0] - p[0], -hx, hx], [p[1], q[1] - p[1], zr, zf]]) { if (Math.abs(d) < 1e-6) { if (o < lo || o > hi) return true; continue; } let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); if (t0 > t1) return true; } return t1 - t0 < 0.02 || (t0 <= 0.001 && t1 < 0.35); };
    const cabe = (p) => { const o = this.B(p[0], p[1]); this.sinMoto = true; const e = this.empuja(o.x, o.z, R * 0.8, this.p.y), q = this.vale(o.x, o.z, this.p.y, 0.5); this.sinMoto = false; return !e && !!q; }; if (!cabe(b)) return null;
    const E = [[hx + 0.24, zr - 0.22], [-hx - 0.24, zr - 0.22], [-hx - 0.24, zf + 0.22], [hx + 0.24, zf + 0.22]], bien = E.map(cabe); let B = null, bl = 1e9; const prueba = (L) => { const P = [a, ...L.map((i) => E[i]), b]; if (L.some((i) => !bien[i])) return; let l = 0; for (let i = 1; i < P.length; i++) { if (!libre(P[i - 1], P[i])) return; l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); } if (l < bl) { bl = l; B = P; } };
    prueba([]); if (!B) for (let i = 0; i < 4; i++) for (const s of [1, 3]) for (let n = 1; n < 4; n++) prueba(Array.from({ length: n }, (_, j) => (i + j * s) % 4)); return B && B.slice(1).map((p) => { const o = this.B(p[0], p[1]); return [o.x, o.z]; });
  }
  // Anda sola por esos puntos, se coloca mirando a yaw y entonces hace lo que toque
  lleva(P, yaw, luego) { if (!this.libre || this.obra) return false; const p = this.p, pts = [[p.x, p.z], ...P], N = pts.length > 2 ? 28 : 6, L = [[p.x, p.z, 0]]; for (let i = 1; i <= N; i++) { const q = cr(pts, i / N), u = L[i - 1]; L.push([q[0], q[1], u[2] + Math.hypot(q[0] - u[0], q[1] - u[1])]); } const l = L[N][2]; this.via = L; this.yaw0 = p.yaw; this.yaw1 = yaw; this.T = clamp(l / 1.15 + (l < 0.6 ? Math.abs(wrapPi(yaw - p.yaw)) / 6 : 0.35), 0.18, 9); this.u = 0; this.fase = 'acerca'; this.obj = null; this.luego = luego; return true; }

  // ---- suelo y obstáculos ----
  suelo(x, z, y) { const w = this.g.w, q = w.ground(x, z, y + 0.7); let h = q.h, s = q.s, t = null; for (const L of [w.tablas, w.suelos]) for (const T of L || []) { const dx = x - T.p.x, dz = z - T.p.z; if (dx * dx + dz * dz > 2500) continue; const c = C(T.p.yaw), n = S(T.p.yaw), lx = dx * c - dz * n, lz = dx * n + dz * c; if (lx > T.x0 && lx < T.x1 && lz > Math.min(T.z0, T.z1) && lz < Math.max(T.z0, T.z1)) { const k = T.y(lz, lx); if (k > h - 0.05 && k < y + 0.75) { h = k; s = T.s || 'madera'; t = T; } } } return { h, s, t, near: q.near }; }
  hondo(q, x, z) { if (q.s !== 'water') return 0; return enLago(x, z) ? LAGO.y - q.h : -q.h; }
  // empuje para salir de lo que se pisa: muros y muebles, troncos, coches, motos y personas
  empuja(x, z, r, y, yo = this) {
    let B = null, bd = 0; const mete = (nx, nz, d) => { if (d > bd) { bd = d; B = [nx, nz, d]; } };
    for (const o of colliders.map.get(Math.floor(x / 32) * 4096 + Math.floor(z / 32)) || []) { if (y + 0.34 > o.y + o.h || o.y > y + 1.75) continue; this.caja(x, z, r, o.x, o.z, o.c, o.s, o.hw, o.hd, mete); }
    const g = this.g, cx = Math.floor((x + 3072) / 48), cz = Math.floor((z + 3072) / 48); for (let q = -1; q <= 1; q++) for (let c = -1; c <= 1; c++) for (const o of g.veg.grid.get((cx + q) * 512 + cz + c) || []) { const k = g.veg.types[o.t].col * o.s; if (!k) continue; const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), e = k + r - d; if (e > 0 && d > 1e-4) mete(dx / d, dz / d, e); }
    for (const c of [...g.traffic.list, ...g.net.colliders, ...(g.gente?.aparcadas || []), ...(g.asistencia?.cuerpos || [])]) if (Math.abs(c.x - x) < 6 && Math.abs(c.z - z) < 6 && Math.abs(c.y - y) < 2) this.caja(x, z, r, c.x, c.z, C(c.yaw), S(c.yaw), c.hw, c.hl, mete);
    if (yo.on && !yo.sinMoto && !g.sinMoto) { const s = g.sim, k = g.cfg.gear; this.caja(x, z, r, s.x, s.z, C(s.yaw), S(s.yaw), k.includes('laterales') ? 0.4 : 0.26, 1.02, mete); }
    for (const q of this.gente) if (q !== yo) { const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz), e = 0.3 + r - d; if (e > 0 && d > 1e-4 && Math.abs(q.y - y) < 1.5) mete(dx / d, dz / d, e * 0.6); }
    return B;
  }
  caja(x, z, r, ox, oz, c, s, hw, hd, mete) { const dx = x - ox, dz = z - oz, lx = dx * c - dz * s, lz = dx * s + dz * c, ex = Math.abs(lx) - hw, ez = Math.abs(lz) - hd; if (ex >= r || ez >= r) return; let nx, nz, d; if (ex > 0 && ez > 0) { const h = Math.hypot(ex, ez); if (h >= r) return; nx = (Math.sign(lx) * ex) / h; nz = (Math.sign(lz) * ez) / h; d = r - h; } else if (ex > ez) { nx = Math.sign(lx) || 1; nz = 0; d = r - ex; } else { nx = 0; nz = Math.sign(lz) || 1; d = r - ez; } mete(nx * c + nz * s, -nx * s + nz * c, d); }
  // ¿se puede poner un pie ahí viniendo de la altura y?
  vale(x, z, y, L = 0.1) { const q = this.suelo(x, z, y); if (this.hondo(q, x, z) > 0.45) return null; const d = q.h - y; if (d > 0.42 + L * 1.1 || d < -1.25) return null; return q; }

  // ---- bajar ----
  hueco(q) { const s = this.g.sim; for (const [d, r] of [[0.5, 0.2], [LADO, R], [0.95, R]]) { const o = this.B(q * d, ATRAS), k = this.suelo(o.x, o.z, s.y); if (this.hondo(k, o.x, o.z) > 0.25 || Math.abs(k.h - s.y) > 0.34 || this.empuja(o.x, o.z, r, s.y)) return false; } return true; }
  puede() { const g = this.g, s = g.sim; return !this.on && g.state === 'play' && !s.crash && !g.recovering && !g.zona && !g.med && !g.banco?.activo && Math.abs(s.v) < 0.6; }
  bajar() {
    const g = this.g, s = g.sim; if (!this.puede()) return false; const a = this.B(0.42, -0.1), b = this.B(-0.42, -0.1), cae = (this.suelo(a.x, a.z, s.y).h - this.suelo(b.x, b.z, s.y).h) / 0.84;
    if (cae > 0.13 || cae < -0.2) { g.ui.toast('La pata de cabra no apoya en esta cuesta. Gira un poco la moto'); g.audio.sfx('no'); return false; }
    const q = this.hueco(1) ? 1 : this.hueco(-1) ? -1 : 0; if (!q) { g.ui.toast('No hay sitio para bajar. Mueve un poco la moto'); g.audio.sfx('no'); return false; }
    s.v = 0; if ('u' in s) { s.u = s.vl = s.r = 0; s.wf = s.wr = 0; } this.motor = s.mot?.on ?? true; if (s.mot) { s.mot.on = false; s.mot.punto = true; } g.gesto.corta(); this.lado = q; this.cae = cae; this.entra(); this.fase = 'baja'; this.u = 0; const f = this.B(q * LADO, ATRAS); Object.assign(this.p, { x: f.x, z: f.z, y: this.suelo(f.x, f.z, s.y).h, yaw: s.yaw, v: 0, giro: 0, vy: 0, mira: 0 }); g.audio.sfx('embrague'); g.rig.mezcla(1.5); g.rig.pasea(s.yaw + q * 0.35); return true;
  }
  entra() { this.on = true; const r = this.g.rider.root; r.removeFromParent(); gfx.scene.add(r); }
  // deja al piloto en la moto sin animación (grúa, caída, pista de pruebas, cambio de moto)
  fuera() { if (!this.on) return; this.g.miradas?.corta(); const g = this.g, r = g.rider.root; this.on = false; this.fase = null; this.acaba(); g.cofre?.cerradas(); this.kl = this.kp = 0; r.removeFromParent(); r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); g.bike.chassis.add(r); g.bike.pata?.(0); g.save.pie = null; if (g.sim.mot) { g.sim.mot.punto = false; g.sim.mot.on = true; } g.rig.cut(); g.net.sendAll(); this.obliga(); }
  // sin moto no hay más remedio que ir a pie
  obliga() { const g = this.g, s = g.sim; if (!g.sinMoto || this.on || g.zona || !g.bike) return; this.restaura([s.x, s.z, s.yaw, this.suelo(s.x, s.z, s.y).h], true); }
  // y todo lo que se mide desde la moto se mide desde quien camina
  arrastra() { const s = this.g.sim, p = this.p; s.x = p.x; s.y = p.y; s.z = p.z; s.yaw = p.yaw; s.v = 0; s.near = p.near ?? s.near; }
  // un hueco llano al lado para dejar la moto que se acaba de coger
  dejaAqui() { const g = this.g, p = this.p; for (const d of [1.5, 2.1, 2.8, 3.6]) for (let i = 0; i < 12; i++) { const a = p.yaw + 0.5 + (i * Math.PI) / 6, x = p.x + S(a) * d, z = p.z + C(a) * d; for (const w of [p.yaw, p.yaw + Math.PI / 2]) { let bien = true; const h0 = this.suelo(x, z, p.y).h; if (Math.abs(h0 - p.y) > 0.5) continue; for (const e of [-0.95, -0.35, 0.35, 0.95]) { const X = x + S(w) * e, Z = z + C(w) * e, q = this.suelo(X, Z, p.y); if (q.s === 'water' || Math.abs(q.h - h0) > 0.22 || this.empuja(X, Z, 0.5, q.h)) { bien = false; break; } } if (bien) return [x, z, w]; } } g.ui.toast('Aquí no hay sitio para dejar la moto. Muévete a un sitio más despejado'); g.audio.sfx('no'); return null; }
  restaura([x, z, yaw, y], fuerza) { const g = this.g, s = g.sim; if (![x, z, yaw, y].every(Number.isFinite)) return; const q = this.suelo(x, z, y); if (!fuerza && (this.hondo(q, x, z) > 0.45 || Math.abs(q.h - y) > 4)) return; if (s.mot) { s.mot.on = false; s.mot.punto = true; } this.motor = true; this.entra(); this.fase = 'libre'; this.kl = this.kp = 1; const a = this.B(0.42, -0.1), b = this.B(-0.42, -0.1); this.cae = clamp((this.suelo(a.x, a.z, s.y).h - this.suelo(b.x, b.z, s.y).h) / 0.84, -0.2, 0.13); Object.assign(this.p, { x, z, yaw, y: q.h, v: 0 }); g.rig.pasea(yaw); g.rig.cut(); }

  // ---- montar ----
  montar() {
    const g = this.g, s = g.sim; if (!this.libre) return false; const p = this.p, dx = p.x - s.x, dz = p.z - s.z, lx = dx * C(s.yaw) - dz * S(s.yaw); if (Math.hypot(dx, dz) > 3.2) return false;
    let q = lx >= 0 ? 1 : -1; this.sinMoto = true; const h = this.hueco(q) || (this.hueco(-q) && ((q = -q), true)); this.sinMoto = false; if (!h) { g.ui.toast('No hay sitio para subir'); return false; }
    const W = this.rodea(q * LADO, ATRAS); if (!W) { g.ui.toast('No llegas al asiento: hay algo en medio'); return false; } this.lado = q; return this.lleva(W, s.yaw, () => { this.fase = 'sube'; this.u = 1; if (g.save.sinCasco) { g.save.sinCasco = false; g.viste(); } g.rig.mezcla(1.7, 0.9); });
  }

  // ---- cada fotograma ----
  paso(dt, inp) {
    const p = this.p, g = this.g; p.t += dt;
    if (this.fase === 'baja') { const a = this.u; this.u = Math.min(1, a + dt / 2.9); if (a < 0.17 && this.u >= 0.17) g.audio.sfx('pata'); if (a < 0.84 && this.u >= 0.84) this.pisa(); this.kp = smooth(0.07, 0.19, this.u); this.kl = smooth(0.2, 0.36, this.u); if (this.u >= 1) { this.fase = 'libre'; g.persist(); g.net.sendAll(); } }
    else if (this.fase === 'acerca') {
      this.u = Math.min(1, this.u + dt / this.T); const L = this.via, l = L.at(-1)[2], u = this.u, a = Math.min(0.3, 0.45 / this.T), vm = l / (this.T * (1 - a)), s = u < a ? (u * u) / (2 * a) : u > 1 - a ? 1 - a - ((1 - u) * (1 - u)) / (2 * a) : u - a / 2, d = (s / (1 - a)) * l, v = vm * Math.min(1, u / a, (1 - u) / a); let i = 1; while (i < L.length - 1 && L[i][2] < d) i++; const A = L[i - 1], B = L[i], t = clamp((d - A[2]) / Math.max(1e-4, B[2] - A[2])); p.x = lerp(A[0], B[0], t); p.z = lerp(A[1], B[1], t);
      if (l > 0.6) { const w = u > 1 - Math.min(0.4, 0.55 / this.T) ? this.yaw1 : Math.atan2(B[0] - A[0], B[1] - A[1]), e = wrapPi(w - p.yaw); p.giro = clamp(e * 9, -7, 7); p.yaw = wrapPi(p.yaw + p.giro * dt); } else p.yaw = this.yaw0 + wrapPi(this.yaw1 - this.yaw0) * smooth(0, 1, u); p.v = v; const f0 = p.fase; p.fase = (p.fase + cadencia(v) * dt * (v > 0.1 ? 1 : 0)) % 1; if ((f0 > 0.9 && p.fase < 0.5) || (f0 < 0.53 && p.fase >= 0.53)) this.pisa(); this.asienta(dt); if (this.u >= 1) { p.v = p.giro = 0; this.fase = 'libre'; this.fin = this.yaw1; const f = this.luego; this.luego = null; f?.(); } }
    else if (this.fase === 'sube') { const a = this.u; this.u = Math.max(0, a - dt / 2.5); this.kl = smooth(0.2, 0.36, this.u); this.kp = smooth(0.07, 0.19, this.u); if (a > 0.17 && this.u <= 0.17) g.audio.sfx('pata'); if (this.u <= 0) { const era = this.motor; this.fuera(); const m = g.sim.mot; if (m) { m.on = false; if (era !== false) g.sim.arrancar?.(); } g.rig.snap = true; g.persist(); g.net.sendAll(); return; } }
    else if (this.fase === 'libre') { if (this.obra) this.trabaja(dt); else this.camina(dt, inp); }
    else if (this.fase === 'sitio' || this.fase === 'mira') g.miradas.paso(dt, inp);
    p.near = g.w.nearRoad(p.x, p.z, p.y + 1.2);
  }
  camina(dt, inp) {
    const p = this.p, g = this.g, m = Math.min(1, Math.hypot(inp.px || 0, inp.py || 0)), cansado = g.save.energy < 0.06; let vt = 0, dir = p.yaw; this.corre = inp.corre && m > 0.3 && !cansado; if (m > 0.12) { dir = g.rig.vy + Math.atan2(-inp.px, inp.py); vt = this.corre ? CORRE : lerp(0.6, ANDA, smooth(0.12, 0.8, m)); }
    const df = wrapPi(dir - p.yaw), tope = lerp(8.5, 5, p.v / 4), w = m > 0.12 ? clamp(df * 8, -tope, tope) : this.encara !== undefined ? clamp(wrapPi(this.encara - p.yaw) * 5, -3.6, 3.6) : 0; p.giro = damp(p.giro, w, 14, dt); p.yaw = wrapPi(p.yaw + w * dt); if (Math.abs(df) > 1.1) vt *= p.v > 2 ? 0.5 : 0.25; const cu = this.suelo(p.x + S(p.yaw) * 0.45, p.z + C(p.yaw) * 0.45, p.y).h - p.y; p.cuesta = damp(p.cuesta || 0, clamp(cu / 0.45, -1, 1), 6, dt); vt *= p.cuesta > 0 ? 1 / (1 + p.cuesta * 1.3) : 1 - Math.max(0, -p.cuesta - 0.35) * 0.4; if (this.moja > 0) vt *= 0.6;
    const v0 = p.v; p.v += clamp(vt - p.v, -9 * dt, 5.5 * dt); p.ac = damp(p.ac || 0, (p.v - v0) / Math.max(dt, 1e-3), 6, dt); const n = Math.max(1, Math.ceil((p.v * dt) / 0.07)), h = dt / n, x0 = p.x, z0 = p.z;
    for (let i = 0; i < n; i++) { const dx = S(p.yaw) * p.v * h, dz = C(p.yaw) * p.v * h, L = Math.hypot(dx, dz); let q = null; for (const [a, b] of [[dx, dz], [dx, 0], [0, dz]]) { let x = p.x + a, z = p.z + b; for (let k = 0; k < 3; k++) { const e = this.empuja(x, z, R, p.y); if (!e) break; x += e[0] * e[2]; z += e[1] * e[2]; } q = this.vale(x, z, p.y, L); if (q) { p.x = x; p.z = z; break; } } if (!q) { p.v = Math.min(p.v, 0.3); if (this.hondo(this.suelo(p.x + dx * 8, p.z + dz * 8, p.y), p.x + dx * 8, p.z + dz * 8) > 0.4 && !(this.avT > p.t)) { this.avT = p.t + 6; g.ui.toast('Está demasiado hondo'); } } }
    if (dt > 0) { const r = Math.hypot(p.x - x0, p.z - z0) / dt; p.v = Math.min(p.v, r + 0.35); this.asienta(dt); } 
    const f0 = p.fase; if (p.v > 0.06) { p.fase = (p.fase + cadencia(p.v) * dt) % 1; if ((f0 < 0.03 && p.fase >= 0.03) || (f0 > 0.9 && p.fase >= 0.03 && p.fase < 0.5) || (f0 < 0.53 && p.fase >= 0.53)) this.pisa(); }
    // hacia dónde mira: a lo que se puede usar y, si no, hacia donde apunta la cámara
    const o = this.obj, my = o ? wrapPi(Math.atan2(o.x - p.x, o.z - p.z) - p.yaw) : p.v < 0.3 ? wrapPi(g.rig.vy - p.yaw) * 0.6 : w * 0.12, ok = Math.abs(my) < 1.75; p.mira = damp(p.mira, ok ? clamp(my, -1.05, 1.05) : 0, 5, dt); p.miraY = damp(p.miraY, ok && o ? clamp((p.y + 1.6 - (o.y ?? p.y + 1.5)) / Math.max(0.6, Math.hypot(o.x - p.x, o.z - p.z)), -0.3, 0.55) : 0, 5, dt);
  }
  asienta(dt) { const p = this.p, q = this.suelo(p.x, p.z, p.y); this.moja = this.hondo(q, p.x, p.z); this.piso = q.s; const d = q.h - p.y; if (d >= -0.36) { p.y = Math.abs(d) < 0.002 ? q.h : damp(p.y, q.h, 16, dt); p.vy = 0; } else { p.vy -= 9.81 * dt; p.y = Math.max(q.h, p.y + p.vy * dt); } const c = C(p.yaw), n = S(p.yaw); for (const [k, lx] of [['sL', 0.1], ['sR', -0.1]]) p[k] = damp(p[k], clamp(this.suelo(p.x + lx * c, p.z - lx * n, p.y).h - p.y, -0.2, 0.28), 14, dt); }
  pisa() { const g = this.g; g.audio.pisada?.(this.moja > 0 ? 'agua' : this.piso, this.p.v); if (this.moja > 0) for (let i = 0; i < 5; i++) g.parts.emit(this.p.x, this.p.y + this.moja, this.p.z, (Math.random() - 0.5) * 1.6, 0.8 + Math.random(), (Math.random() - 0.5) * 1.6, [0.8, 0.88, 0.9], 0.12, 0.5, 0.4, 2); }

  // ---- lo que se puede usar ----
  // cada punto: { x, y, z, r, txt, f }. Se elige el más cercano que quede delante
  objetivos() { const s = this.g.sim, L = []; if (!this.g.sinMoto) for (const q of [1, -1]) { const o = this.B(q * 0.3, -0.05); L.push({ x: o.x, z: o.z, y: s.y + 0.95, r: 1.15, txt: () => (this.g.cofre?.abiertas().length ? 'Cerrar maletas y montar' : 'Montar'), f: () => this.monta(), k: 0.12 }); } this.extra?.(L); const p = this.p; for (const q of this.puntos) if (Math.abs(q.x - p.x) < 4 && Math.abs(q.z - p.z) < 4 && Math.abs(q.y - p.y) < 2.6) L.push(q); return L; }
  mira(poi) { const g = this.g, p = this.p; this.poi = poi; let B = null, b = 1e9; if (this.fase === 'libre' && !this.obra) for (const o of this.objetivos()) { const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > (o.r || 1.3) || o.si?.() === false) continue; const a = Math.abs(wrapPi(Math.atan2(dx, dz) - p.yaw)); if (a > 1.5 && d > 0.45) continue; const k = d + a * 0.45 + (o.k || 0); if (k < b) { b = k; B = o; } } this.obj = B; if (this.fase === 'sitio' || this.fase === 'mira') return; const ob = this.obra; g.prompt = ob?.cancela ? `${ob.txt}, ${Math.round((ob.t / ob.T) * 100)} %     ${g.input.nombre('bajar')}  Dejarlo` : B ? g.input.nombre('usar') + '  ' + (typeof B.txt === 'function' ? B.txt() : B.txt) + (B.txt2 ? '     ' + g.input.nombre('bajar') + '  ' + B.txt2 : '') : null; }
  // panel abierto sin dejar de estar a pie: el mundo sigue y la cámara mira a lo que toca
  panel(orb) { const g = this.g, i = g.input; g.state = 'cofre'; i.enabled = false; g.persist(); g.rig.orbit = orb; i.drag.x = i.drag.y = 0; i.drag.zoom = 1; }
  // antes de arrancar no puede quedar una tapa abierta: se cierran de una en una y luego se monta
  monta() { if (this.g.sinMoto) return false; const c = this.g.cofre; if (!c?.abiertas().length) return this.montar(); return c.cierraTodo(() => this.montar()) !== false; }
  usa() { if (this.g.miradas?.levanta()) return; if (!this.libre || this.obra) return; const o = this.obj; if (o) o.f(o); }

  // ---- acciones con las manos: { T, x, y, z, manos(k), en: [[k, f]], fin } ----
  haz(o) { if (!this.libre || this.obra) return false; this.obra = { t: 0, i: 0, ...o }; this.p.v = 0; if (o.objeto) { o.objeto.visible = false; gfx.scene.add(o.objeto); } return true; }
  // dejar a medias lo que se está haciendo, si se puede
  deja() { const o = this.obra; if (!o?.cancela) return false; this.acaba(); o.corta?.(); return true; }
  acaba() { const o = this.obra; this.obra = null; if (o?.objeto) gfx.scene.remove(o.objeto); this.luego = null; }
  trabaja(dt) { const o = this.obra, p = this.p, a = o.t; o.t += dt; const k = Math.min(1, o.t / o.T); if (o.x !== undefined) { const w = wrapPi(Math.atan2(o.x - p.x, o.z - p.z) - p.yaw); p.yaw = wrapPi(p.yaw + clamp(w * 7, -6, 6) * dt); p.giro = 0; } o.cada?.(k, dt); while (o.en && o.i < o.en.length && k >= o.en[o.i][0]) o.en[o.i++][1](); if (k >= 1) { this.acaba(); o.fin?.(); } }
  // punto del mundo en coordenadas del personaje
  aqui(x, y, z) { const p = this.p, dx = x - p.x, dz = z - p.z, c = C(p.yaw), n = S(p.yaw); return [dx * c - dz * n, y - p.y, dx * n + dz * c]; }

  // ---- postura ----
  parado(P, dt) { const p = this.p; return quieto(this.g.rider, P, { t: p.t, sL: p.sL, sR: p.sR, mira: p.mira, miraY: p.miraY }); }
  pinta(dt) {
    const g = this.g, r = g.rider, p = this.p, P = this.P, s = g.vis; r.root.visible = !this.g.ocasion?.foco;
    if (this.fase === 'baja' || this.fase === 'sube') { r.root.position.set(s.mx, s.my, s.mz); r.root.rotation.set(0, s.yaw, 0); this.desmonta(P, this.u, dt); r.aplica(P); return; }
    if (this.fase === 'sitio' && g.miradas.pinta(P, dt)) { this.gestos?.(P, dt); r.aplica(P); return; }
    r.root.position.set(p.x, p.y, p.z); r.root.rotation.set(0, p.yaw, 0); const k = smooth(0.08, 0.5, p.v); if (k < 1) this.parado(P, dt); if (k > 0) { anda(r, this.PB, { v: Math.max(p.v, 0.35), fase: p.fase, ac: p.ac, giro: p.giro, sL: p.sL, sR: p.sR, mira: p.mira, miraY: p.miraY, cuesta: p.cuesta }); funde(P, P, this.PB, k); }
    const o = this.obra, ag = o ? !!o.agacha : g.state === 'cofre' && g.ui.cur === 'rueda'; this.ag = damp(this.ag || 0, ag && k < 0.2 ? 1 : 0, 5.5, dt); if (this.ag > 0.004) { arrodillado(r, this.PC, { t: p.t, inc: o?.inc ?? 0.42, sL: p.sL, sR: p.sR, mira: 0, miraY: 0.1 }); funde(P, P, this.PC, smooth(0, 1, this.ag)); }
    if (o?.objeto) { o.objeto.visible = true; o.pone(Math.min(1, o.t / o.T), o.objeto); } this.ko = damp(this.ko || 0, o?.manos ? 1 : 0, 9, dt); if (o?.manos) this.man = o.manos(Math.min(1, o.t / o.T)); if (this.ko > 0.01 && this.man) { const H = {}; for (const e of ['L', 'R']) if (this.man[e]) { const q = this.man[e], a = q.w ? this.aqui(q.w[0], q.w[1], q.w[2]) : q.p; H[e] = [a[0], a[1], a[2], (q.k ?? 1) * smooth(0, 1, this.ko), q.c ?? 0.5, q.d, q.i]; } if (this.ag > 0.5) brazosA(r, P, H); else alcanza(r, P, H); }
    this.gestos?.(P, dt); g.movil?.postura(P, dt, r, false); r.aplica(P);
  }
  // Bajar (u de 0 a 1) y subir (de 1 a 0) son el mismo recorrido: los dos pies al suelo, la pata, el peso a ella y la pierna por encima del asiento
  desmonta(P, u, dt) {
    const g = this.g, r = g.rider, b = g.bike, an = b.anchors, A = this.P0, F = this.P1, q = this.lado, s = g.vis; b.root.updateMatrixWorld(true); m1.compose(v1.set(s.mx, s.my, s.mz), q1.setFromAxisAngle(UP, s.yaw), uno).invert().multiply(b.chassis.matrixWorld);
    r.monta(A, an, { v: 0, alto: s.my, foot: 1, steer: (b.steer.rotation.y || 0) }, this.fase === 'sube' ? 0.05 : dt); mueve(A, m1); const p = this.p; quieto(r, F, { t: p.t, sL: 0, sR: 0 }); mueve(F, m2.makeTranslation(q * LADO, p.y - s.my, ATRAS)); r.root.position.set(s.mx, s.my, s.mz);
    const G = (x, z) => { const o = this.B(x, z); return clamp(this.suelo(o.x, o.z, s.my).h - s.my, -0.3, 0.3) + TOB; }, D = b.D, pz = b.D.pata ? b.D.pata[2] : -0.1, eq = g.cfg.gear, cargado = eq.some((x) => ['top', 'tienda', 'saco', 'colin'].includes(x)), hy = an.hip[1] + 0.075, hz = an.hip[0], zc = cargado ? hz - 0.13 : hz - 0.46, hs = hy + (cargado ? 0.16 : 0.1), xi = q > 0 ? 0.42 : 0.35, xd = q > 0 ? -0.35 : -0.42, zi = 0.0;
    P.set(A); const w = smooth(0.42, 0.95, u); for (let i = 7; i < 16; i++) P[i] = lerp(A[i], F[i], w); { let d = 0; for (let i = 3; i < 7; i++) d += A[i] * F[i]; d = d < 0 ? -1 : 1; let l = 0; for (let i = 3; i < 7; i++) { P[i] = lerp(A[i], F[i] * d, w); l += P[i] * P[i]; } l = Math.sqrt(l); for (let i = 3; i < 7; i++) P[i] /= l; }
    const bj = Math.sin(Math.PI * clamp((u - 0.34) / 0.46)), mm = Math.sin(Math.PI * clamp(u / 0.32)); P[7] += 0.2 * bj; P[10] += 0.16 * bj; P[13] += 0.05 * bj + 0.3 * mm; P[14] += 0.35 * mm; P[9] -= q * 0.16 * bj; P[12] -= q * 0.08 * bj; P[8] -= q * 0.12 * bj;
    curva([[0, A[0], A[1], A[2]], [0.1, A[0] - 0.02 * q, A[1] - 0.012, A[2]], [0.34, A[0] + q * 0.03, A[1] + 0.02, A[2] + 0.04], [0.5, q * 0.19, Math.max(hy + 0.04, 0.985), hz + 0.1], [0.66, q * 0.4, 0.97, hz + 0.13], [0.82, q * 0.57, 0.94, ATRAS - 0.02], [1, F[0], F[1], F[2]]], u, P, 0);
    // pie izquierdo: empuja la pata; después apoya o pasa por encima
    const ap = (o, x, z, u0) => [alto(u0, x, G(x, z), z)], pasa = (x, z, sg) => [[0.45, x * 1.02, 0.46, z - 0.32], [0.55, x * 0.62, hs, zc], [0.63, -x * 0.35, hs + 0.02, zc + 0.01], [0.74, sg * 0.5, 0.52, zc + 0.12]], iz = [[0, A[16], A[17], A[18]], [0.09, 0.22, 0.2, pz - 0.03], [0.18, 0.33, 0.13, pz + 0.17], alto(0.29, xi, G(xi, zi), zi)], de = [[0, A[28], A[29], A[30]], alto(0.1, xd, G(xd, 0.02), 0.02), alto(0.36, xd, G(xd, 0.02), 0.02)];
    if (q > 0) { iz.push(alto(0.78, xi, G(xi, zi), zi), [0.88, (xi + F[16]) / 2, F[17] + 0.06, (zi + F[18]) / 2], [1, F[16], F[17], F[18]]); de.push(...pasa(xd, 0.02, 1), alto(0.86, F[28], F[29], F[30]), [1, F[28], F[29], F[30]]); } else { iz.push(alto(0.37, xi, G(xi, zi), zi), ...pasa(xi, zi, -1), alto(0.86, F[16], F[17], F[18]), [1, F[16], F[17], F[18]]); de.push(alto(0.78, xd, G(xd, 0.02), 0.02), [0.88, (xd + F[28]) / 2, F[29] + 0.06, F[30] / 2], [1, F[28], F[29], F[30]]); }
    curva(iz, u, P, 16); curva(de, u, P, 28);
    for (const [o, giraP] of [[16, q < 0], [28, q > 0]]) { const e = o === 16 ? 1 : -1, k = giraP ? Math.sin(Math.PI * clamp((u - 0.38) / 0.44)) : 0, w2 = smooth(0.7, 0.95, u), suelo = smooth(0, 0.1, u), d = [lerp(A[o + 3], F[o + 3], w2), lerp(A[o + 4] * (1 - suelo), F[o + 4], w2), lerp(A[o + 5], F[o + 5], w2)], t = [lerp(A[o + 6] * (1 - suelo), F[o + 6], w2), 1, lerp(A[o + 8] * (1 - suelo), F[o + 8], w2)]; const kk = !giraP ? 0 : k; P[o + 3] = d[0] + kk * -q * -0.25; P[o + 4] = d[1] - kk * 0.85; P[o + 5] = d[2] - kk * 0.45; P[o + 6] = t[0]; P[o + 7] = t[1] - kk * 0.55; P[o + 8] = t[2] + kk * 0.9; P[o + 9] = lerp(A[o + 9], F[o + 9], w2) + kk * e * 0.55; P[o + 10] = lerp(A[o + 10], F[o + 10], w2) + kk * 0.2; P[o + 11] = 1; }
    for (const [o, e] of [[40, 1], [55, -1]]) { const t = e === q ? smooth(0.78, 0.95, u) : smooth(0.4, 0.6, u); for (let i = 0; i < 15; i++) P[o + i] = lerp(A[o + i], F[o + i], t); if (e !== q) { const k = Math.sin(Math.PI * clamp((u - 0.42) / 0.3)); P[o + 1] += k * 0.12; P[o] += k * e * 0.1; } }
    if (u > 0.88) funde(P, P, F, smooth(0.88, 1, u)); return P;
  }
  // inclinación de la moto apoyada en la pata, según la caída lateral del suelo
  get apoyo() { return -0.155 + Math.atan(this.cae || 0); }
}
