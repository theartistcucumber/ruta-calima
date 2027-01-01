import * as THREE from 'three';
import { gfx } from '../gfx/core.js';
import { post } from '../gfx/post.js';
import { hitBox } from '../world/town.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../world/noise.js';
import { STEP } from '../world/data.js';
import { crearCamaraRuta, distanciaLectura, RUTA } from './camaraRuta.js';
const V = THREE.Vector3, t = new V(), u = new V(), look = new V(), pos = new V(), S0 = new V(), V0 = new V(), V1 = new V(), V2 = new V(), V3 = new V(), V4 = new V();
const VISTAS = [5, 0, 1, 2, 4, 3]; // orden al pulsar «Cambiar cámara»; la de siempre queda la segunda
export class Rig {
  constructor(w, pref) { this.w = w; this.pref = pref; this.mode = VISTAS.includes(pref.vista) ? pref.vista : 5; this.ruta = crearCamaraRuta(); this.alt = 0; this.rueda = new V(); this.rumbo = new V(0, 0, 1); this.fut = new V(); this.perfil = 'arcade'; this.guia = () => null; this.yaw = 0; this.roll = 0; this.dist = 4.6; this.fov = 60; this.look = new V(); this.pos = new V(); this.cine = null; this.orbit = null; this.names = ['Persecución', 'Cercana', 'Casco', 'Cinemática', 'Instrumentos', 'Ruta elevada']; this.libre = 1; }
  cut() { post.cut = true; this.snap = true; this.ruta.reiniciar(); }
  get casco() { return this.mode === 2 || this.mode === 4; }
  get ajustes() { return { ...RUTA, ...(this.pref.rutas?.[this.perfil] || {}) }; }
  // La altura y la distancia son para un casco a 1,64 m del suelo; en una moto más alta o más baja crecen o encogen a la vez y el encuadre no cambia
  get medida() { const a = this.ajustes, k = clamp((this.talla || 1.64) / 1.64, 0.88, 1.2); a.altura *= k; a.distancia *= k; return a; } // altura, distancia, campo de visión y anticipación de cada perfil
  next() { this.mode = VISTAS[(VISTAS.indexOf(this.mode) + 1) % VISTAS.length]; this.pref.vista = this.mode; this.cine = null; this.cut(); return this.names[this.mode]; }
  // pasa de una cámara a otra sin corte: guarda la imagen actual y la funde con la nueva
  mezcla(T = 1.2, ret = 0) { const c = gfx.camera; this.mz = { p: c.position.clone(), q: c.quaternion.clone(), f: c.fov, t: -ret, T }; }
  // empieza el paseo mirando hacia un rumbo
  pasea(yaw) { this.vy = yaw; this.vp = 0.1; this.pk = 1; this.pd = null; }
  update(dt, s, drag, view) { if (view.mira) view.mira.camara(gfx.camera, this); else if (view.pie && !this.orbit) this.paseo(dt, view.pie, drag); else this.vista(dt, s, drag, view); const z = this.mz; if (z) { z.t += dt; const k = smooth(0, 1, z.t / z.T); if (z.t >= z.T) this.mz = null; else { const c = gfx.camera; if (view.mira || this.orbit || !this.rodea(z, k, view.pie ? S0.set(view.pie.x, view.pie.y + 1.15, view.pie.z) : S0.set(s.mx ?? s.x, (s.my ?? s.y) + 0.95, s.mz ?? s.z))) { c.position.lerpVectors(z.p, c.position, k); c.quaternion.slerpQuaternions(z.q, c.quaternion, k); } this.setFov(lerp(z.f, c.fov, k)); this.pos.copy(c.position); } } }
  // si las dos vistas miran a lo mismo, la cámara pasa de una a otra girando alrededor, sin perderlo de vista ni cruzar una pared
  rodea(z, k, S) {
    const c = gfx.camera, A = V0.subVectors(z.p, S), B = V1.subVectors(c.position, S), ra = Math.hypot(A.x, A.z), rb = Math.hypot(B.x, B.z), la = A.length(), lb = B.length(); if (la > 9 || lb > 9 || ra < 0.25 || rb < 0.25) return false;
    const Ta = V2.set(0, 0, -la).applyQuaternion(z.q).add(z.p), Tb = V3.set(0, 0, -lb).applyQuaternion(c.quaternion).add(c.position); if (Ta.distanceTo(S) > 2.6 || Tb.distanceTo(S) > 2.6) return false;
    const a = Math.atan2(A.x, A.z), d = wrapPi(Math.atan2(B.x, B.z) - a), en = (q, sg) => { const g = a + (sg ? d - Math.sign(d || 1) * Math.PI * 2 : d) * q, r = lerp(ra, rb, q); return V4.set(S.x + Math.sin(g) * r, S.y + lerp(A.y, B.y, q), S.z + Math.cos(g) * r); };
    if (z.sg === undefined) { const libre = (sg) => { let m = 1; for (const q of [0.25, 0.5, 0.75]) m = Math.min(m, this.barrido(S, en(q, sg), 0.18)); return m; }; z.sg = 0; if (Math.abs(d) > 1.2 && libre(0) < 0.6 && libre(1) > 0.9) z.sg = 1; }
    en(k, z.sg); if (Math.abs(d) > 0.5) { const q = this.barrido(S, V4, 0.18); z.b = z.b === undefined ? 1 : Math.min(q, z.b + 0.03); if (z.b < 1 && k > 0.02 && k < 0.98) V4.lerpVectors(S, V4, Math.max(0.3, z.b)); }
    c.position.copy(V4); c.up.set(0, 1, 0); c.lookAt(V2.lerp(V3, k)); return true;
  }
  // A pie: por detrás del hombro. Se gira arrastrando o con la palanca derecha; al andar vuelve poco a poco a la espalda
  paseo(dt, p, drag) {
    const c = gfx.camera; this.vy = wrapPi(this.vy + drag.x); this.vp = clamp(this.vp + drag.y, -0.55, 1.15); drag.x = drag.y = 0; if (drag.t > 1.4 && p.v > 0.7) { const d = wrapPi(p.yaw - this.vy); if (Math.abs(d) < 2.2) this.vy = wrapPi(this.vy + d * (1 - Math.exp(-dt * (p.v > 2.4 ? 1.7 : 0.9)))); this.vp = damp(this.vp, 0.12 - (p.cuesta || 0) * 0.3, 0.7, dt); }
    const a = this.vy, e = this.vp, fx = Math.sin(a), fz = Math.cos(a), D = (this.cerquita ? 1.75 : 2.75) * clamp(drag.zoom, 0.55, 1.8), h = this.cerquita ? 0.42 : 0.36; t.set(p.x, p.y + 1.52, p.z); if (this.snap || !this.pd) this.pd = t.clone(); else { this.pd.x = damp(this.pd.x, t.x, 18, dt); this.pd.z = damp(this.pd.z, t.z, 18, dt); this.pd.y = damp(this.pd.y, t.y, 9, dt); } t.copy(this.pd);
    pos.set(t.x - fx * D * Math.cos(e) - fz * h, t.y + 0.1 + Math.sin(e) * D, t.z - fz * D * Math.cos(e) + fx * h); const k = this.barrido(t, pos, 0.2); this.pk = this.snap || k < this.pk ? k : damp(this.pk, k, 3.5, dt); pos.lerpVectors(t, pos, Math.max(0.12, this.pk)); c.up.set(0, 1, 0); c.position.copy(pos); this.pos.copy(pos); this.y = pos.y; look.set(pos.x + fx * Math.cos(e) * 6, pos.y - Math.sin(e) * 6, pos.z + fz * Math.cos(e) * 6); c.lookAt(look); this.look.lerpVectors(pos, look, 0.45); this.yaw = a; this.roll = 0; this.setFov(damp(this.fov, p.v > 2.6 ? 63 : 58, 4, dt)); this.snap = false;
  }
  vista(dt, s, drag, view) { // s: BikeSim, view: modelo
    const c = gfx.camera, sp = Math.abs(s.v), dragging = drag.on || drag.t < 2.2 || sp < 1.5; if (!dragging) { drag.x = damp(drag.x, 0, 3, dt); drag.y = damp(drag.y, 0, 3, dt); } drag.x = wrapPi(drag.x);
    if (this.orbit) { this.mz = null; const o = this.orbit; o.a += dt * (o.spin ?? 0.12); const a = o.a + drag.x, d = o.tope ? o.tope(a, o.d * drag.zoom) : o.d * drag.zoom, e = clamp((o.e ?? 0.2) + drag.y, -0.05, 1.3); pos.set(o.x + Math.sin(a) * d * Math.cos(e), o.y + Math.sin(e) * d, o.z + Math.cos(a) * d * Math.cos(e)); const g = this.w.ground(pos.x, pos.z, pos.y + 2).h + 0.35; if (pos.y < g) pos.y = g; look.set(o.x, o.y, o.z); if (o.choca) { const k = this.barrido(look, pos, 0.18); if (k < 1) pos.lerpVectors(look, pos, Math.max(0.3, k)); } if (o.side) { t.subVectors(look, pos).normalize(); u.set(-t.z, 0, t.x); look.addScaledVector(u, -o.side * (innerWidth > 820 ? 1 : 0)); } const k = this.snap ? 1 : 1 - Math.exp(-dt * 5); this.pos.lerp(pos, k); this.look.lerp(look, k); this.snap = false; c.position.copy(this.pos); c.up.set(0, 1, 0); c.lookAt(this.look); this.setFov(damp(this.fov, o.fov || 42, 4, dt)); return; }
    const m = s.crash > 0 && (this.casco || this.mode === 3) ? 5 : this.mode; const fx = Math.sin(s.yaw), fz = Math.cos(s.yaw);
    const cp = this.pref; if (m === 5) { this.elevada(dt, s, drag, view, c); return; } if (m === 2 || m === 4) { const b = view.bike.D.anchors, ins = m === 4; if (ins) t.set(0, b.grip[1] + 0.33, b.grip[2] - 0.36); else t.set(0, b.hip[1] + 0.62, b.hip[0] + 0.16 + b.lean * 0.42); view.bike.chassis.localToWorld(t); c.position.copy(t); c.up.set(0, 1, 0); const a = s.yaw + drag.x - s.steer * 0.32 * cp.mirar * smooth(3, 20, sp), e = (ins ? -0.3 : -0.1) - drag.y * 0.5 + Math.tan(s.pitchG || 0) * 0.7; look.set(t.x + Math.sin(a) * 10, t.y + e * 10, t.z + Math.cos(a) * 10); c.lookAt(look); c.rotateZ(-s.lean * (1 - cp.horizonte)); this.setFov(damp(this.fov, (ins ? cp.fovCasco - 14 : cp.fovCasco) + sp * 0.16 * cp.movimiento, 4, dt)); this.pos.copy(c.position); this.yaw = s.yaw; return; }
    if (m === 3) { if (!this.cine || this.pos.distanceTo(t.set(s.x, s.y, s.z)) > 75 || this.cineT > 9) { const ah = 14 + sp * 1.7, n = this.w.nearRoad(s.x + fx * ah, s.z + fz * ah, null, 2), sd = Math.random() < 0.5 ? -1 : 1; let x = s.x + fx * ah + fz * 6 * sd, z = s.z + fz * ah - fx * 6 * sd; if (n) { x = n.road.xs[n.i] - n.road.tz[n.i] * sd * (n.road.hw + 2.6); z = n.road.zs[n.i] + n.road.tx[n.i] * sd * (n.road.hw + 2.6); } this.pos.set(x, this.w.ground(x, z, s.y + 6).h + 0.5 + Math.random() * 1.9, z); this.cine = true; this.cineT = 0; post.cut = true; } this.cineT += dt; c.position.copy(this.pos); c.up.set(0, 1, 0); look.set(s.x, s.y + 0.8, s.z); c.lookAt(look); this.setFov(clamp(2 * Math.atan(3.1 / Math.max(3, this.pos.distanceTo(look))) * 57.3, 9, 62)); return; }
    const close = m === 1, tgt = s.crash > 0 ? s.rd : s; this.yaw += wrapPi(s.yaw - s.steer * 0.1 - this.yaw) * (1 - Math.exp(-dt * lerp(3.4, 6.5, smooth(4, 30, sp)))); if (this.snap) this.yaw = s.yaw; const a = this.yaw + Math.PI + drag.x, D = (close ? 3.15 : 4.35 + sp * 0.014 + clamp(s.acc, -9, 9) * 0.035) * drag.zoom, H = (close ? 1.25 : 1.62) + drag.y * D * 0.8 - (s.pitchG || 0) * D * Math.cos(drag.x) * 0.75; this.dist = damp(this.dist, D, 5, dt); if (this.snap) this.dist = D;
    pos.set(tgt.x + Math.sin(a) * this.dist, tgt.y + H, tgt.z + Math.cos(a) * this.dist); { let k = 1; for (let i = 2; i <= 8; i++) { const q = i / 8; if (hitBox(tgt.x + (pos.x - tgt.x) * q, tgt.z + (pos.z - tgt.z) * q, 0.28, tgt.y + 1.25 + Math.max(0, H - 1.25) * q, 0.4)) { k = Math.max(0.22, (i - 1) / 8); break; } } this.libre = this.snap || k < this.libre ? k : damp(this.libre, k, 3, dt); if (this.libre < 0.995) { pos.x = tgt.x + (pos.x - tgt.x) * this.libre; pos.z = tgt.z + (pos.z - tgt.z) * this.libre; } } const gy = Math.max(this.w.ground(pos.x, pos.z, pos.y + 1).h) + 0.4; this.lift = damp(this.lift || 0, Math.max(0, gy - pos.y), 12, dt); pos.y += Math.max(this.lift, gy - pos.y > 0 ? gy - pos.y : 0);
    const k = smooth(25, 80, sp) * 0.022 * cp.movimiento, n = gfx.time.value; pos.x += Math.sin(n * 31) * k; pos.y += Math.sin(n * 37 + 1) * k; this.y = this.snap || this.y === undefined ? pos.y : damp(this.y, pos.y, 14, dt); pos.y = this.y; c.position.copy(pos); this.pos.copy(pos);
    const la = close ? 3 : 4.2 + sp * 0.03; look.set(tgt.x + Math.sin(this.yaw + drag.x * 0.0) * la * Math.max(0, Math.cos(drag.x)), tgt.y + (close ? 0.92 : 1.0) + Math.sin(s.pitchG || 0) * la * 0.6, tgt.z + Math.cos(this.yaw) * la * Math.max(0, Math.cos(drag.x))); this.roll = damp(this.roll, s.crash ? 0 : s.lean * 0.17 * Math.cos(drag.x), 5, dt); c.up.set(0, 1, 0); c.lookAt(look); c.rotateZ(-this.roll); this.setFov(damp(this.fov, cp.fov + smooth(5, 80, sp) * 24 * cp.movimiento, 4, dt)); this.snap = false;
  }
  // «Ruta elevada»: la única que escribe la cámara cuando está activa
  elevada(dt, s, drag, view, c) {
    const D = view.bike?.D || { wb: 1.45 }, R = this.rueda, rz = -D.wb / 2, caida = s.crash > 0 && s.rd, mx = s.mx ?? s.x, mz = s.mz ?? s.z, my = s.my ?? s.y;
    if (caida) { // el rumbo se queda en el último válido y se sigue al piloto por el suelo
      const g = this.w.ground(s.rd.x, s.rd.z, s.rd.y + 1).h, k = this.snap ? 1 : 1 - Math.exp(-dt * 7); R.x += (s.rd.x - this.rumbo.x * 0.75 - R.x) * k; R.z += (s.rd.z - this.rumbo.z * 0.75 - R.z) * k; R.y += (Math.max(g, s.rd.y - 1) - R.y) * k;
    } else { const yaw = s.yaw + (s.avanzada && s.u > 6 ? clamp(-Math.atan2(s.vl || 0, s.u), -0.25, 0.25) * 0.6 : 0); R.set(mx + Math.sin(s.yaw) * rz, my + Math.sin(s.pitch || 0) * rz, mz + Math.cos(s.yaw) * rz); this.rumbo.set(Math.sin(yaw), 0, Math.cos(yaw)); this.rumbo.y = this.rasante(s, this.rumbo); }
    const v = caida ? 0 : s.v, vista = this.ruta.actualizar({ dt, rueda: R, rumbo: this.rumbo, futuro: v > 2 ? this.lectura(s, v) : null, velocidad: v, barrido: this.barrido, corte: this.snap, mirada: drag, ajustes: this.medida });
    this.yaw = vista.yaw; this.ultimo = vista.brazo; this.roll = 0; c.up.set(0, 1, 0); pos.copy(vista.posicion); look.copy(vista.objetivo);
    // sin sitio detrás (túnel bajo, pared pegada): pasa a la vista de casco con una transición, y vuelve cuando hay hueco de sobra
    this.alt = this.snap ? +vista.solicitarVistaAlternativa : clamp(this.alt + (vista.solicitarVistaAlternativa ? dt : -dt) / 0.32); let f = vista.fovY;
    if (this.alt > 0 && !caida) { const b = view.bike.D.anchors, k = this.alt * this.alt * (3 - 2 * this.alt); t.set(0, b.hip[1] + 0.62, b.hip[0] + 0.16 + b.lean * 0.42); view.bike.chassis.localToWorld(t); pos.lerp(t, k); u.set(t.x + Math.sin(this.yaw + drag.x) * 18, t.y + (Math.tan(s.pitchG || 0) - 0.1 - drag.y * 0.5) * 18, t.z + Math.cos(this.yaw + drag.x) * 18); look.lerp(u, k); f = lerp(f, 62, k); }
    c.position.copy(pos); this.pos.copy(pos); this.y = pos.y; c.lookAt(look); this.setFov(f); this.snap = false;
  }
  // Pendiente media de la vía bajo la moto, en m por m hacia delante; fuera de la carretera, la del terreno
  rasante(s, r) {
    const n = s.near, x = s.x, z = s.z; if (n && n.d < n.road.hw + 3) { const R = n.road, sg = R.tx[n.i] * r.x + R.tz[n.i] * r.z, a = clamp(n.i - 4, 0, R.m - 1), b = clamp(n.i + 4, 0, R.m - 1); if (b > a) return ((R.ys[b] - R.ys[a]) / ((b - a) * STEP)) * sg; }
    return clamp((this.w.raw(x + r.x * 5, z + r.z * 5) - this.w.raw(x - r.x * 4, z - r.z * 4)) / 9, -0.6, 0.6);
  }
  // Punto de la carretera que se va a pisar dentro de 0,85 s. Con destino marcado sigue la guía; en un cruce sin destino manda el rumbo del piloto
  lectura(s, v) {
    let L = distanciaLectura(v); const G = this.guia(), n = s.near; if (G && G.length > 1) { let x = s.x, z = s.z; for (let i = 1; i < G.length; i++) { const dx = G[i][0] - x, dz = G[i][1] - z, d = Math.hypot(dx, dz); if (d >= L) return this.fut.set(x + (dx / d) * L, 0, z + (dz / d) * L); L -= d; x = G[i][0]; z = G[i][1]; } return null; }
    if (!n || n.d > n.road.hw + 1.5) return null; const R = n.road, dir = Math.sin(s.yaw) * R.tx[n.i] + Math.cos(s.yaw) * R.tz[n.i], sg = dir >= 0 ? 1 : -1; if (Math.abs(dir) < 0.5) return null;
    const k = Math.round(L / STEP); for (let q = -3; q <= k + 2; q++) { const i = n.i + sg * q; if (R.cruz?.has(i)) return null; } const j = n.i + sg * k; if (j < 0 || j >= R.m) return null; const o = n.lat; return this.fut.set(R.xs[j] - R.tz[j] * o, 0, R.zs[j] + R.tx[j] * o);
  }
  // Barrido de esfera entre la moto y la cámara: terreno, muros, edificios y troncos. La moto, el piloto y el equipaje no están en estas listas
  barrido = (a, b, r) => {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz), n = Math.max(6, Math.ceil(L / 0.3)); let T = null; const veg = this.veg;
    if (veg) { const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, cx = Math.floor((mx + 3072) / 48), cz = Math.floor((mz + 3072) / 48); for (let q = -1; q <= 1; q++) for (let c = -1; c <= 1; c++) for (const o of veg.grid.get((cx + q) * 512 + cz + c) || []) { const R = veg.types[o.t].col * o.s; if (R && Math.abs(o.x - mx) < L && Math.abs(o.z - mz) < L) (T ||= []).push(o.x, o.z, R + r, o.y + (o.t === 'rock' || o.t === 'rockR' ? o.s * 0.9 : 9)); } }
    for (let i = 1; i <= n; i++) { const k = i / n, x = a.x + dx * k, y = a.y + dy * k, z = a.z + dz * k; let mal = y - r < this.w.ground(x, z, y).h || hitBox(x, z, r, y - r, 0.4); if (!mal && T) for (let j = 0; j < T.length; j += 4) if (y < T[j + 3] && (T[j] - x) ** 2 + (T[j + 1] - z) ** 2 < T[j + 2] ** 2) { mal = true; break; } if (mal) return Math.max(0, (i - 1) / n - 0.12 / L); }
    return 1;
  };
  setFov(f) { this.fov = f; const c = gfx.camera; if (Math.abs(c.fov - f) > 0.02) { c.fov = f; c.updateProjectionMatrix(); if (Math.abs((this.cf || 0) - f) > 1.5) { this.cf = f; gfx.csm.updateFrustums(); } } }
}
