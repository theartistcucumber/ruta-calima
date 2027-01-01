// Telemetría en pantalla, repetición y ejecución de ejercicios dentro del juego.
import { Registro, C, NC, SUELOS, NOMBRE } from './telemetria.js';
import { clamp } from '../world/noise.js';
const copia = (o) => { const r = {}; for (const [k, v] of Object.entries(o)) if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string' || v === null) r[k] = v; return r; };
export const foto = (s) => ({ s: copia(s), mot: s.mot && copia(s.mot), pil: s.pil && copia(s.pil), ab: s.ab && copia(s.ab), tF: s.tF && copia(s.tF), tR: s.tR && copia(s.tR) });
export const pon = (s, f) => { Object.assign(s, f.s); if (s.mot) { Object.assign(s.mot, f.mot); Object.assign(s.pil, f.pil); Object.assign(s.ab, f.ab); Object.assign(s.tF, f.tF); Object.assign(s.tR, f.tR); } s.prev = null; };
export class Banco {
  constructor(g) { this.g = g; this.R = new Registro(60); this.rep = null; this.el = null; this.t = 0; this.motivo = null; }
  get activo() { return !!this.rep; }
  // ---- telemetría ----
  // guion: función que da la entrada de cada paso de 120 Hz (bancos y capturas repetibles dentro del juego)
  paso(inp) { if (this.guion) Object.assign(inp, { gas: 0, brake: 0, hand: 0, steer: 0, emb: 0, sube: false, baja: false }, this.guion(this.nq++, this.g.sim)); } pon(f) { this.guion = f; this.nq = 0; } anota() { if (!this.rep) this.R.anota(this.g.sim); }
  entrada(inp) { return inp; }
  caida(why) { this.motivo = why; } // solo para la telemetría interna: al jugador no se le explica por qué se ha caído
  // ---- repetición ----
  repetir(seg = 20) { const g = this.g, s = g.sim; if (!s.avanzada) { g.ui.toast('La repetición necesita la simulación nueva'); return; } if (this.rep) return this.parar(); const n = this.R.largo; if (n < 240) { g.ui.toast('Aún no hay suficiente recorrido grabado'); return; } this.rep = { i: Math.max(0, n - seg * 120), a: Math.max(0, n - seg * 120), n, f: foto(s), crash: s.crash, rd: s.rd, vel: 1, pausa: false }; s.crash = 0; g.state = 'replay'; g.input.enabled = false; g.audio.idx = s.nh; g.rig.cut(); g.ui.repeticion(this); if (g.rider.root.parent !== g.bike.chassis) { const r = g.rider.root; r.removeFromParent(); r.position.set(0, 0, 0); r.rotation.set(0, 0, 0); g.bike.chassis.add(r); } }
  parar() { const g = this.g, r = this.rep; if (!r) return; this.rep = null; pon(g.sim, r.f); g.sim.crash = r.crash; g.sim.rd = r.rd; if (r.crash) { g.sim.crash = 9; } g.state = 'pause'; g.sinAcumular(); g.resume(); }
  tick(dt) { // coloca la moto en la muestra que toca y devuelve el motor al sonido con las mismas marcas de tiempo
    const r = this.rep, s = this.g.sim, R = this.R; if (!r) return; const i0 = Math.floor(r.i); if (!r.pausa) r.i += dt * 120 * r.vel; if (r.i >= r.n - 1) { r.i = r.a; this.g.rig.cut(); } const k = Math.floor(r.i), f = r.i - k, A = R.fila(k), B = R.fila(Math.min(r.n - 1, k + 1)), L = (c) => A[C[c]] + (B[C[c]] - A[C[c]]) * f; let dy = B[C.yaw] - A[C.yaw]; if (dy > Math.PI) dy -= 2 * Math.PI; if (dy < -Math.PI) dy += 2 * Math.PI;
    s.x = L('x'); s.y = L('y'); s.z = L('z'); s.yaw = A[C.yaw] + dy * f; s.lean = s.phi = L('incl'); s.pitch = L('cabeceo'); s.cf = L('cf'); s.cr = L('cr'); s.v = s.u = L('v'); s.delta = L('delta'); s.steer = L('volante'); s.wf = L('wf') * r.vel; s.wr = L('wr') * r.vel; s.rpm = L('rpm'); s.gear = s.mot.marcha = A[C.marcha]; s.mot.punto = !!A[C.punto]; s.mot.on = !!A[C.on]; s.pil.gas = s.thr = L('gas'); s.pil.fd = L('fd'); s.pil.ft = L('ft'); s.pil.emb = L('emb'); s.acc = L('a'); s.sf = SUELOS[A[C.sueloF]]; s.sr = s.surf = SUELOS[A[C.sueloR]]; s.gR.wet = A[C.aguaR]; s.ab.nf = A[C.abs] & 1 ? 0.1 : 0; s.ab.nr = A[C.abs] & 2 ? 0.1 : 0; s.ab.tc = A[C.tc]; s.slipR = clamp((A[C.usoR] - 0.95) * 0.9, 0, 1.5); s.slipF = clamp((A[C.usoF] - 0.95) * 0.9, 0, 1.5); s.crash = 0; s.air = 0; const w = s.gR; if (!r.pausa) for (let q = i0 + 1; q <= k; q++) { const F = R.fila(q), h = (s.nh++ % 64) * 8, H = s.hist; r.t = (r.t || 0) + 1 / 120 / r.vel; H[h] = r.f.s.t + r.t; H[h + 1] = F[C.rpm]; H[h + 2] = F[C.gas]; H[h + 3] = F[C.carga]; H[h + 4] = F[C.on]; H[h + 5] = F[C.corte]; H[h + 6] = F[C.wr]; H[h + 7] = F[C.par]; }
  }
}
export { C, NC, NOMBRE, SUELOS };
