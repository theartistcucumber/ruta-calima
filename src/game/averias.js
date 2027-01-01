// Lo que le pasa a la moto mientras se usa: metros, desgaste, pinchazos, golpes y caídas. Escribe en la ficha de la unidad y avisa sin interrumpir.
import { clamp } from '../world/noise.js';
import { anda, apunta, revision } from '../bikes/unidad.js';
import { EJES, EJE, NADA, AVERIA, rueda, golpe, escapa, efecto, alerta, bar } from '../bikes/ruedas.js';
import { reparto, aplica, efectos, danadas } from '../bikes/danos.js';

const FLOJO = 9000, BESTIA = 26000; // newtons en la rueda: por debajo no pasa nada, arriba del todo la llanta queda inservible
export class Averias {
  constructor(g) { this.g = g; this.inc = null; this.t = 0; this.tg = 0; this.pico = { d: 0, t: 0 }; }
  // en mediciones y repeticiones la moto no se gasta ni se rompe
  get cuenta() { const g = this.g; return !g.med && !g.banco?.activo && !!g.cfg.ru; }
  // ---- antes de cada fotograma de física: cómo está la moto ahora ----
  estado(o) {
    const g = this.g, c = g.cfg, wet = g.sim.avanzada ? Math.max(g.sim.gF.wet, g.sim.gR.wet) : 0; if (!c.ru || g.med) { o.pot = o.fre = o.dir = 1; o.rd = o.rt = NADA; return; }
    const E = efectos(c), p = revision(c).pasada; o.pot = E.pot * (1 - 0.05 * clamp((p - 0.25) * 2)); o.fre = E.fre; o.dir = E.dir; o.faro = E.faro; o.rd = efecto(c.ru.d, c.id, 'd', wet); o.rt = efecto(c.ru.t, c.id, 't', wet);
  }
  // ---- después: m metros sobre el suelo ----
  rodado(m, dt) {
    const g = this.g, s = g.sim, c = g.cfg; if (!this.cuenta) { s.picoF = s.picoR = 0; return; }
    anda(c, m); this.aire(dt); const e = m > 0 && !s.crash ? rueda(c.ru, c.id, m, { sf: s.sf || s.surf, sr: s.sr || s.surf, slF: s.slipF || 0, slR: s.slipR || s.slip || 0, v: Math.abs(s.v), frec: g.aj.juego?.pinchazos }) : null; if (e) this.pinchada(e);
    if (s.picoF !== undefined && !s.crash) { this.tg -= dt; for (const [q, k] of [['d', 'picoF'], ['t', 'picoR']]) { const N = s[k]; s[k] = 0; if (N > FLOJO && this.tg < 0) { this.tg = 0.4; const r = golpe(c.ru, q, ((N - FLOJO) / (BESTIA - FLOJO)) ** 1.4 * 0.5); if (r) this.pinchada(r); } } }
    this.caida(); this.revisa();
  }
  // el aire se escapa también con la moto parada o yendo a pie
  aire(dt) { const c = this.g.cfg; if (this.cuenta) { escapa(c.ru, dt); this.avisa(); } }
  pinchada(e) { const g = this.g, c = g.cfg, q = c.ru[e]; apunta(c, 'averia', `Rueda ${EJE[e]}: ${AVERIA[q.pin.k].n.toLowerCase()}`, { r: e }); g.audio.sfx?.('pincha'); g.cuneta?.ve(); g.persist(); }
  // Aviso corto cuando una rueda cruza un umbral: cuál es y cuánta presión le queda
  avisa() { const g = this.g, c = g.cfg; for (const e of EJES) { const q = c.ru[e], a = alerta(q, c.id, e), k = c.uid + e; this.av ||= {}; if (a > (this.av[k] || 0)) { const baja = q.p < 2; if (this.av[k] !== undefined || a > 1) g.ui.toast(`Rueda ${EJE[e]}: ${bar(q.p)}${a > 1 ? '. Para en cuanto puedas' : baja || q.pin ? '. Échale un vistazo' : ''}`); g.audio.sfx?.('ui'); } this.av[k] = a; } }
  revisa() { const g = this.g, c = g.cfg, r = revision(c), n = r.toca ? 2 : r.cerca ? 1 : 0; if (n > (c.rev.av || 0)) { c.rev.av = n; g.ui.toast(n > 1 ? 'Toca revisión en el taller' : `Revisión en ${Math.ceil(r.falta)} km`); } else if (!n) c.rev.av = 0; }

  // ---- golpes sin caída: roces contra un muro, una barandilla o un coche ----
  roza(vn, nx, nz) {
    const g = this.g, s = g.sim, c = g.cfg; if (!this.cuenta || vn < 1.2) return; const now = performance.now(); if (now < (this.tr || 0)) return; this.tr = now + 260;
    const f = clamp(-(Math.sin(s.yaw) * nx + Math.cos(s.yaw) * nz)), izq = -(nx * Math.cos(s.yaw) - nz * Math.sin(s.yaw)) > 0, R = g.bike?.roces; if (!R) return; const l = Math.sqrt(1 - f * f), P = {}; for (const [k, q] of Object.entries(R)) P[k] = [q[2], q[1]];
    const G = reparto(P, { lado: l > 0.35 ? (izq ? 'I' : 'D') : null, v: vn * l * 0.8, vn: vn * f * 0.75, d: Math.min(1.5, Math.abs(s.v) * 0.06) * l, suelo: 'paved' }, c.gear); for (const k in G) { G[k][0] *= 0.6; if (G[k][2]) G[k][2] *= 0.6; } aplica(c, G, structuredClone(c.dan || {})); if (vn * f > 5) { const r = golpe(c.ru, 'd', (vn * f - 5) * 0.05); if (r) this.pinchada(r); } this.pinta();
  }
  // ---- caídas ----
  cae(why) { // al empezar: se apunta de qué lado, a qué velocidad y contra qué
    const g = this.g, s = g.sim, c = g.cfg; if (!this.cuenta) return; const q = s.cayo || { v: Math.abs(s.v), vf: 0 }; this.inc = { why, lado: s.side > 0 ? 'D' : 'I', v: q.v, vn: q.vf || 0, d: 0, suelo: why === 'agua' ? 'water' : s.sr || s.surf || 'asphalt', base: structuredClone(c.dan || {}), c }; this.marca(); if (q.vf > 4) { const r = golpe(c.ru, 'd', (q.vf - 4) * 0.045); if (r) this.pinchada(r); }
  }
  marca() { const i = this.inc, R = this.g.bike?.roces; if (!R) return; const G = reparto(R, i, i.c.gear); i.G = G; aplica(i.c, G, i.base); this.pinta(); }
  caida() { const i = this.inc, s = this.g.sim; if (!i) return; const d = s.arr || 0; if (s.crash > 0 && d - i.d > 0.12) { i.d = d; if (i.why !== 'agua') i.suelo = s.w.ground(s.x, s.z, s.y + 1).m || s.w.ground(s.x, s.z, s.y + 1).s; this.marca(); } if (!s.crash || (s.crash > 0.8 && Math.abs(s.v) < 0.3)) this.cierra(); }
  cierra() { // la caída ha terminado: queda en el historial con lo que ha tocado
    const g = this.g, i = this.inc; if (!i) return; this.inc = null; const P = Object.keys(i.G || {}), kv = Math.round(i.v * 3.6), a = Math.max(0, i.d); const frente = i.vn > 2; i.c.inc = { lado: i.lado, v: kv, vn: Math.round(i.vn * 3.6), d: Math.round(a * 10) / 10, p: P, f: Date.now() };
    apunta(i.c, 'caida', `${frente ? 'Golpe de frente y caída' : 'Caída'} por el lado ${i.lado === 'D' ? 'derecho' : 'izquierdo'} a ${kv} km/h, ${a.toLocaleString('es-ES', { maximumFractionDigits: 0 })} m de arrastre`, { p: P }); g.persist(); g.net.sendAll();
  }
  pinta() { const g = this.g; g.bike?.danos?.(g.cfg); g.cuneta?.ve(); }
  // lo que hay pendiente, para el garaje y el taller
  pendientes(c = this.g.cfg) { return danadas(c).length; }
}
