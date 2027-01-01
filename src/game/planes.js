// Planificador: destino y paradas sobre la red de carreteras del mapa. Todo se calcula en el equipo con los datos ya cargados, así que funciona sin conexión.
import { STEP } from '../world/data.js';
import { LAGO, coast, enLago } from '../world/geo.js';
import { clamp, wrapPi } from '../world/noise.js';
import { bikeById } from '../bikes/catalog.js';

export const MAXP = 10, LKM = 0.31; // paradas por ruta; litros por kilómetro a ritmo de paseo (el depósito dura menos que en la realidad, como todo el mapa)
const hyp = Math.hypot, G = 10;
const kmh = (v) => v / 3.6;
export class Planes {
  constructor(g) { this.g = g; this.w = g.w; const S = g.save; S.favs = Array.isArray(S.favs) ? S.favs.map((f) => sana(f, g.w)).filter(Boolean).slice(0, 24) : []; S.plan = S.plan ? sana(S.plan, g.w) : null; }
  // ---- red: longitud real, velocidad de paseo e interés del paisaje de cada nodo ----
  get red() {
    if (this.red_) return this.red_; const w = this.w, n = w.nodes.length, v = new Float32Array(n), esc = new Float32Array(n), giro = new Float32Array(n), M = w.pois.filter((p) => p.type === 'mirador');
    for (let k = 0; k < n; k++) {
      const [ri, i] = w.nodes[k], R = w.roads[ri], a = Math.max(0, i - 8), b = Math.min(R.m - 1, i + 8), ya = Math.atan2(R.tx[a], R.tz[a]), ym = Math.atan2(R.tx[i], R.tz[i]), yb = Math.atan2(R.tx[b], R.tz[b]), g = Math.abs(wrapPi(ym - ya)) + Math.abs(wrapPi(yb - ym)), c = g / Math.max(1, (b - a) * STEP); giro[k] = c;
      v[k] = R.type === 'track' ? kmh(36) : R.type === 'street' ? kmh(38) : clamp(Math.sqrt(3.4 / Math.max(1e-4, c)), kmh(34), kmh(84));
      const x = R.xs[i], z = R.zs[i], y = R.ys[i], q = 70, lado = [1, -1].map((s) => y - w.raw(x - R.tz[i] * q * s, z + R.tx[i] * q * s)), vista = clamp((Math.max(...lado) - 5) / 28), mar = clamp(1 - Math.abs(coast(x) - z) / 260), lago = enLago(x, z) || hyp(x - LAGO.x, z - LAGO.z) < LAGO.r * 1.25 ? 0.7 : 0, mir = M.some((p) => hyp(p.x - x, p.z - z) < 260) ? 1 : 0;
      esc[k] = R.type === 'street' ? 0.12 : clamp(vista * 0.42 + clamp(c / 0.013) * 0.36 + Math.max(mar, lago) * 0.32 + mir * 0.3 + clamp((y - 120) / 260) * 0.18);
    } return (this.red_ = { v, esc, giro });
  }
  largo(a, b) { const N = this.w.nodes, p = N[a], q = N[b]; if (p[0] === q[0]) return Math.abs(p[1] - q[1]) * STEP; const A = this.w.roads[p[0]], B = this.w.roads[q[0]]; return hyp(A.xs[p[1]] - B.xs[q[1]], A.zs[p[1]] - B.zs[q[1]]); }
  coste(a, b, o) {
    const w = this.w, { v, esc } = this.red, L = Math.max(1, this.largo(a, b)), R = w.roads[w.nodes[b][0]], tr = R.type === 'track' && w.roads[w.nodes[a][0]].type === 'track'; let c;
    if (o.modo === 'pan') { c = L * (1.75 - 1.35 * (esc[a] + esc[b]) * 0.5); if (o.usado?.has(a * 65536 + b) || o.usado?.has(b * 65536 + a)) c *= 2.1; } else c = (L / ((v[a] + v[b]) * 0.5)) * 12; return tr && !o.tierra ? c + L * 40 : c;
  }
  nodo(x, z) { return this.w.anyNode(x, z); }
  // camino de nodo a nodo; con destino -1 devuelve los costes a todos
  busca(s, e, o) {
    const E = this.w.edges, n = this.w.nodes.length, D = new Float64Array(n).fill(1e15), F = new Int32Array(n).fill(-1), q = [[0, s]]; D[s] = 0;
    while (q.length) { const [d, k] = q[0], l = q.pop(); if (q.length) { q[0] = l; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= q.length) break; if (c + 1 < q.length && q[c + 1][0] < q[c][0]) c++; if (q[c][0] >= q[i][0]) break; [q[c], q[i]] = [q[i], q[c]]; i = c; } } if (k === e) break; if (d > D[k]) continue; for (const [m] of E[k]) { const c = d + (o.metros ? this.largo(k, m) : this.coste(k, m, o)); if (c < D[m]) { D[m] = c; F[m] = k; q.push([c, m]); let i = q.length - 1; while (i) { const p = (i - 1) >> 1; if (q[p][0] <= q[i][0]) break; [q[p], q[i]] = [q[i], q[p]]; i = p; } } } }
    if (e < 0) return D; if (D[e] > 1e14) return null; const L = []; for (let k = e; k >= 0; k = F[k]) L.push(k); return L.reverse();
  }
  // metros por carretera desde donde se está hasta cada lugar
  distancias(x, z) { const D = this.busca(this.nodo(x, z), -1, { metros: 1 }); return (p) => D[this.nodo(p.rx ?? p.x, p.rz ?? p.z)]; }
  // tramo [x, z, y, carretera] entre dos puntos; lo usan tanto las rutas como el GPS normal
  tramo(ax, az, bx, bz, o = { modo: 'dir', tierra: 1 }) { const L = this.busca(this.nodo(ax, az), this.nodo(bx, bz), o); if (!L) return null; if (o.usado) for (let i = 1; i < L.length; i++) o.usado.add(L[i - 1] * 65536 + L[i]); const w = this.w; const P = L.map((k) => { const [r, i] = w.nodes[k], R = w.roads[r]; return [R.xs[i], R.zs[i], R.ys[i], r]; }); P.N = L; return P; }
  lugar(p) { if (p.id) { const q = this.w.pois.find((x) => x.id === p.id); return { x: q.rx, z: q.rz, n: q.name, poi: q }; } return { x: p.x, z: p.z, n: p.n || 'Punto del mapa' }; }
  // punto libre: se lleva a la carretera más cercana
  ancla(x, z) { const [r, i0] = this.w.nodes[this.nodo(x, z)], R = this.w.roads[r]; let b = 1e18, k = i0; for (let i = Math.max(0, i0 - G); i <= Math.min(R.m - 1, i0 + G); i++) { const d = (R.xs[i] - x) ** 2 + (R.zs[i] - z) ** 2; if (d < b) { b = d; k = i; } } return { x: Math.round(R.xs[k]), z: Math.round(R.zs[k]), n: R.name, lejos: Math.sqrt(b) }; }
  // ---- cálculo de una ruta completa con todos sus datos ----
  calcula(pl, modo = pl.modo, desde = this.g.yo) {
    const o = { modo, tierra: pl.tierra, usado: new Set() }, T = []; let a = { x: desde.x, z: desde.z }; for (const p of pl.paradas.slice(pl.i || 0)) { const b = this.lugar(p), t = this.tramo(a.x, a.z, b.x, b.z, o); if (!t) return null; T.push(t); a = b; } const P = T.flat(), N = T.flatMap((t) => t.N); if (P.length < 2) return { P, T, km: 0, min: 0, sube: 0, baja: 0, alto: Math.round(desde.y || 0), asf: 0, tie: 0, cur: 0, puntos: [], litros: 0, perfil: [] };
    const { v, giro } = this.red; let L = 0, t = 0, su = 0, ba = 0, alto = -1e9, tie = 0, cur = 0, ref = P[0][2], en = 0, dg = 0; const S = [0], perfil = [[0, P[0][2]]];
    for (let i = 1; i < P.length; i++) { const d = N[i] === N[i - 1] ? 0 : this.largo(N[i - 1], N[i]); L += d; S.push(L); t += d / ((v[N[i]] + v[N[i - 1]]) / 2); if (this.w.roads[P[i][3]].type === 'track') tie += d; const y = P[i][2]; alto = Math.max(alto, y); if (y > ref + 2) { su += y - ref; ref = y; } else if (y < ref - 2) { ba += ref - y; ref = y; } if (giro[N[i]] > 0.0085) { dg += d; if (!en && dg > 25) { cur++; en = 1; } } else { en = 0; dg = 0; } perfil.push([L, y]); }
    const puntos = []; for (const p of this.w.pois) { if (!['taller', 'gas', 'mirador', 'bar', 'camping'].includes(p.type)) continue; let b = 1e9, k = 0; for (let i = 0; i < P.length; i++) { const d = hyp(P[i][0] - p.rx, P[i][1] - p.rz); if (d < b - 1) { b = d; k = i; } } if (b < 45) puntos.push({ p, m: S[k] }); } puntos.sort((a, b) => a.m - b.m);
    return { P, T, km: L / 1000, min: Math.round(t / 60), sube: Math.round(su), baja: Math.round(ba), alto: Math.round(alto), asf: (L - tie) / 1000, tie: tie / 1000, cur, puntos, litros: (L / 1000) * LKM, perfil };
  }
  // ¿llega el depósito? Con la gasolina que se lleva y las gasolineras que hay por el camino
  autonomia(r, c = this.g.cfg) { const tk = bikeById(c.id).tank, hay = c.fuel * tk, gas = r.puntos.filter((q) => q.p.type === 'gas').map((q) => q.m / 1000), llego = hay / LKM; if (r.litros < hay * 0.92) return { ok: true, hay }; const antes = gas.filter((k) => k < llego * 0.92); return { ok: false, hay, en: antes.length ? antes.at(-1) : null, primera: gas[0] }; }
  // ---- guía ----
  get activa() { const p = this.g.save.plan; return p?.on ? p : null; }
  empieza(pl) { const g = this.g; g.route = null; g.save.plan = { ...sana(pl, this.w), i: 0, on: 1 }; this.apunta(); g.persist(); g.ui.toast('Ruta en marcha: ' + g.save.plan.n); }
  apunta() { const g = this.g, p = this.activa; if (!p) return; const q = this.lugar(p.paradas[p.i]); g.setGps(q.x, q.z, q.n, p); }
  avanza(salta) { const g = this.g, p = this.activa, q = this.lugar(p.paradas[p.i]); p.i++; if (p.i >= p.paradas.length) { g.save.plan = null; g.gps = null; g.ui.pop('Fin de la ruta', 2600); g.ui.toast('Has completado «' + p.n + '»'); } else { if (!salta) g.ui.toast(`${q.n}. ${p.paradas.length - p.i > 1 ? `Quedan ${p.paradas.length - p.i} paradas` : 'Queda una parada'}`); this.apunta(); } g.audio.sfx('check'); g.persist(); }
  para() { const p = this.g.save.plan; if (p) p.on = 0; this.g.gps = null; this.g.persist(); }
  sigue() { const p = this.g.save.plan; if (!p) return; p.on = 1; this.g.route = null; this.apunta(); this.g.persist(); }
  // siguiente cambio de carretera, para avisar con tiempo
  giro() { const P = this.g.gps?.path; if (!P || P.length < 4) return null; let L = 0; for (let i = 1; i < P.length - 1 && L < 420; i++) { L += hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const a = P[i][3], b = P[i + 1][3]; if (a === undefined || b === undefined || a === b) continue; const p = P[Math.max(0, i - 1)], q = P[Math.min(P.length - 1, i + 3)], m = P[i], y0 = Math.atan2(m[0] - p[0], m[1] - p[1]), y1 = Math.atan2(q[0] - P[i + 1][0], q[1] - P[i + 1][1]), d = wrapPi(y1 - y0); if (Math.abs(d) < 0.42 || i + 2 >= P.length) continue; return { m: L, izq: d > 0, r: this.w.roads[b].name }; } return null; }
  // ---- favoritas y códigos ----
  guarda(pl) { const S = this.g.save, f = sana(pl, this.w); if (!f) return false; f.id = pl.id || 'f' + Date.now().toString(36); const k = S.favs.findIndex((x) => x.id === f.id); if (k >= 0) S.favs[k] = f; else { if (S.favs.length >= 24) return false; S.favs.push(f); } this.g.persist(); return f.id; }
  borra(id) { this.g.save.favs = this.g.save.favs.filter((f) => f.id !== id); this.g.persist(); }
  codigo(pl) { const t = 'rc1-' + (pl.modo === 'pan' ? 'p' : 'd') + (pl.tierra ? 1 : 0) + '-' + pl.paradas.map((p) => p.id || 'x' + Math.round(p.x + 3072).toString(36) + 'z' + Math.round(p.z + 3072).toString(36)).join('-'); return t + '-' + suma(t); }
  lee(txt) { const m = String(txt).toLowerCase().match(/rc1-([pd])([01])-([a-z0-9-]{2,160})-([a-z0-9]{3})(?![a-z0-9])/); if (!m || suma(m[0].slice(0, -4)) !== m[4]) return null; const L = m[3].split('-').map((t) => { const q = t.match(/^x([0-9a-y]{1,4})z([0-9a-y]{1,4})$/); if (q && !this.w.pois.some((p) => p.id === t)) { const a = this.ancla(parseInt(q[1], 36) - 3072, parseInt(q[2], 36) - 3072); return { x: a.x, z: a.z, n: a.n }; } return { id: t }; }); const pl = sana({ modo: m[1] === 'p' ? 'pan' : 'dir', tierra: +m[2], paradas: L }, this.w); return pl && pl.paradas.length === L.length ? pl : null; }
  nombre(pl) { const L = pl.paradas.map((p) => this.lugar(p).n); return L.length ? L.at(-1) + (L.length > 1 ? ' por ' + L[0] : '') : 'Ruta nueva'; }
}
const suma = (t) => { let h = 7; for (const c of t) h = (h * 33 + c.charCodeAt(0)) % 46656; return h.toString(36).padStart(3, '0'); };
// limpia una ruta guardada o recibida: solo quedan paradas que existen en este mapa
function sana(p, w) { if (!p || !Array.isArray(p.paradas)) return null; const L = p.paradas.slice(0, MAXP).map((q) => (q?.id ? (w.pois.some((x) => x.id === q.id) ? { id: q.id } : null) : Number.isFinite(q?.x) && Number.isFinite(q?.z) && Math.abs(q.x) < 3072 && Math.abs(q.z) < 3072 ? { x: q.x, z: q.z, n: String(q.n || 'Punto del mapa').slice(0, 64) } : null)).filter(Boolean); if (!L.length) return null; const o = { n: String(p.n || '').slice(0, 64), modo: p.modo === 'dir' ? 'dir' : 'pan', tierra: p.tierra ? 1 : 0, paradas: L }; if (!o.n) { const nn = (q) => (q.id ? w.pois.find((x) => x.id === q.id).name : q.n); o.n = (nn(L.at(-1)) + (L.length > 1 ? ' por ' + nn(L[0]) : '')).slice(0, 64); } if (p.id) o.id = String(p.id).slice(0, 16); if (p.i !== undefined) o.i = clamp(p.i | 0, 0, L.length - 1); if (p.on) o.on = 1; return o; }
export { sana as sanaPlan };
