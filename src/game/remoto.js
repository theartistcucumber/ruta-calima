// Otra persona conectada que ha bajado de la moto: anda, se sienta y abre las maletas con las mismas animaciones que quien juega aquí.
// Su cliente manda dónde está y qué hace; aquí solo se dibuja.
import { gfx } from '../gfx/core.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../world/noise.js';
import { cadencia } from '../bikes/posturas.js';
import { Pie } from './pie.js';
import { Miradas } from './miradas.js';

const FASES = [null, 'libre', 'baja', 'sube', 'sitio', 'mira'], C = Math.cos, S = Math.sin;
// [fase, x, y, z, rumbo, velocidad, avance al bajar o subir, lado, caída del suelo, asiento, cuánto sentado, giro de cabeza, sin casco, tapas…]
export function estadoPie(g) {
  const P = g.pie; if (!P?.on) return null; const p = P.p, f = (v, k = 100) => Math.round((v || 0) * k) / k, st = P.fase === 'sitio' ? g.gente.red.sitios.indexOf(g.miradas.st) : -1, v = g.cofre.v;
  return [Math.max(1, FASES.indexOf(P.fase)), f(p.x), f(p.y), f(p.z), f(p.yaw, 1000), f(p.v), f(P.u, 1000), P.lado, f(P.cae, 1000), st, f(g.miradas.k), f(p.mira), g.save.sinCasco ? 1 : 0, f(v.izq), f(v.der), f(v.top)];
}
export const vale = (a) => (Array.isArray(a) && a.length === 16 && a.every(Number.isFinite) && a[0] >= 1 && a[0] <= 5 && Math.abs(a[1]) < 3100 && Math.abs(a[3]) < 3100 && Math.abs(a[5]) < 9 ? a : null);
export function entre(a, b, k) { if (!b || a[0] !== b[0] || Math.hypot(b[1] - a[1], b[3] - a[3]) > 12) return k < 0.5 || !b ? a : b; const q = a.map((v, i) => lerp(v, b[i], k)); q[4] = a[4] + wrapPi(b[4] - a[4]) * k; for (const i of [0, 7, 9, 12]) q[i] = a[i]; return q; }

export class Remoto {
  constructor(g, r, gear) {
    this.g = g; this.r = r; this.on = false; const m = (this.m = { w: g.w, town: g.town, gente: g.gente, rider: r.rider, bike: r.bike, sim: { x: 0, y: 0, z: 0, yaw: 0 }, vis: { mx: 0, my: 0, mz: 0, yaw: 0 }, cfg: { gear } }); m.pie = this.pie = new Pie(m); m.miradas = new Miradas(m); this.pie.on = true;
  }
  entra() { if (this.on) return; this.on = true; const R = this.r.rider.root; R.removeFromParent(); gfx.scene.add(R); this.pie.p.fase = 0; this.g.pie.gente.push(this.pie.p); }
  sale() { if (!this.on) return; this.on = false; this.asiento(null); const R = this.r.rider.root, b = this.r.bike; R.removeFromParent(); R.position.set(0, 0, 0); R.rotation.set(0, 0, 0); b.lean.add(R); b.pata?.(0); for (const f of Object.values(b.cofres || {})) f.abre(0); const L = this.g.pie.gente, i = L.indexOf(this.pie.p); if (i >= 0) L.splice(i, 1); if (this.cal) { this.cal = 0; this.r.rider.viste(this.r.look); } }
  asiento(s) { const M = this.m.miradas; if (M.st === s) return; if (M.st?.de === this) M.st.de = null; M.st = s; if (!s) return; if (!s.de) s.de = this; else if (s.de.hasta !== undefined) s.de.hasta = 0; }
  // a: estado recibido; q: la moto, que se ha quedado aparcada
  pinta(a, q, dt, cerca) {
    this.entra(); const P = this.pie, p = P.p, m = this.m, b = this.r.bike, y0 = p.yaw; Object.assign(m.sim, { x: q[0], y: q[1], z: q[2], yaw: q[3] }); Object.assign(m.vis, { mx: q[0], my: q[1], mz: q[2], yaw: q[3] });
    p.x = a[1]; p.y = a[2]; p.z = a[3]; p.yaw = a[4]; p.v = clamp(a[5], 0, 4.5); p.t += dt; p.giro = damp(p.giro, dt > 0 ? clamp(wrapPi(p.yaw - y0) / dt, -7, 7) : 0, 8, dt); p.mira = clamp(a[11], -1.2, 1.2); if (p.v > 0.06) p.fase = (p.fase + cadencia(p.v) * dt) % 1;
    P.fase = FASES[a[0]]; P.u = clamp(a[6]); P.lado = a[7] < 0 ? -1 : 1; P.cae = clamp(a[8], -0.3, 0.3); const mov = P.fase === 'baja' || P.fase === 'sube'; P.kl = mov ? smooth(0.2, 0.36, P.u) : 1; P.kp = mov ? smooth(0.07, 0.19, P.u) : 1;
    b.lean.rotation.z = q[4] + (P.apoyo - q[4]) * P.kl; b.steer.rotation.y = 0.34 * P.kl; b.pata?.(P.kp); const F = b.cofres || {}; ['izq', 'der', 'top'].forEach((k, i) => F[k]?.abre(clamp(a[13 + i])));
    if (this.cal !== a[12]) { this.cal = a[12]; this.r.rider.viste({ ...this.r.look, sinCasco: !!a[12] }); }
    const s = P.fase === 'sitio' ? this.g.gente.red.sitios[a[9]] : null; this.asiento(s && Math.hypot(s.x - p.x, s.z - p.z) < 3 ? s : null); m.miradas.k = clamp(a[10]); if (!cerca) return;
    if (dt > 0 && P.fase === 'libre') { const c = C(p.yaw), n = S(p.yaw); for (const [k, lx] of [['sL', 0.1], ['sR', -0.1]]) p[k] = damp(p[k], clamp(P.suelo(p.x + lx * c, p.z - lx * n, p.y).h - p.y, -0.2, 0.28), 14, dt); }
    P.pinta(dt);
  }
}
