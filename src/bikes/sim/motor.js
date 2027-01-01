// Motor, embrague y cambio. Un solo estado de motor alimenta a la física, el cuadro, el sonido y la repetición.
import { parA } from '../fichas/index.js';
const TAU = Math.PI * 2, W = TAU / 60, cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export class Motor {
  constructor() { this.we = 130; this.on = true; this.arr = 0; this.marcha = 1; this.punto = false; this.corte = 1; this.lim = 0; this.cambio = 0; this.golpe = 0; this.emb = 1; this.par = 0; this.tc = 1; this.acoplado = false; this.gas = 0; this.carga = 0; this.pat = 0; }
  poner(f, st) { this.f = f; this.k = st?.par ?? 1; this.ral = f.motor.ralenti; this.R = this.relaciones(); this.marcha = Math.min(this.marcha, this.R.length) || 1; }
  relaciones() { const t = this.f.trans; return t.variador ? [t.variador[1]] : t.marchas.map((m) => m * t.primaria * t.final); }
  get rpm() { return this.we / W; }
  // Desarrollo actual. El variador ajusta solo el régimen según el gas.
  ratio(wr, gas) { const v = this.f.trans.variador; if (!v) return this.R[this.marcha - 1]; const m = this.f.motor, quiere = (m.ralenti * 2.2 + (m.rpmKw - m.ralenti * 2.2) * Math.pow(gas, 0.75)) * W, r = cl(quiere / Math.max(2, wr), v[1], v[0]); this.var += (r - this.var) * 0.02; if (!Number.isFinite(this.var)) this.var = v[0]; return this.var; }
  // Par en el cigüeñal: mezcla la curva a plena apertura con el freno motor según la apertura y el régimen
  parMotor(gas) {
    const m = this.f.motor, r = this.rpm, x = r / m.corte, roz = -(m.freno[0] + m.freno[1] * x * x) * (0.6 + 0.4 * x); if (!this.on) return r > 5 ? roz * 1.4 - 4 : 0;
    const llen = 1 - Math.pow(1 - cl(gas), 1 + 2.4 * (1 - x) * (1 - x) + 0.35), pleno = parA(this.f, r) * this.k; let t = roz + (pleno - roz) * llen;
    if (r < this.ral * 1.25) t += cl((this.ral - r) / (this.ral * 0.18), -0.2, 1) * m.nm * 0.42 * (1 - llen); // regulación de ralentí
    return t;
  }
  pedir(d, ev, rapido) { const n = this.R.length; if (n < 2 || this.cambio > 0) return false; let m = this.punto ? (d > 0 ? 1 : 0) : this.marcha + d; if (this.punto && d < 0) return false; if (m > n || m < 1) return false; const t = this.f.trans; if (d < 0 && !this.punto && (this.we * this.R[m - 1]) / this.R[this.marcha - 1] / W > this.f.motor.corte * 1.02) { ev.push('noBaja'); return false; } this.prox = m; this.dir = d; this.cambio = (d > 0 ? t.corteMs : t.golpeMs) / 1000 + (rapido ? 0 : 0.085); this.rapido = rapido; this.de = this.punto ? 0 : this.marcha; ev.push([d > 0 ? 'sube' : 'baja', this.de, m, rapido ? 1 : 0]); return true; }
  // Un subpaso. wr: velocidad de la rueda motriz, Ir: inercia efectiva en la rueda, ctl: {gas, emb (0 suelto… 1 apretado), auto}. Devuelve la velocidad de rueda acoplada.
  paso(h, wr, Ir, ctl, eta) {
    const f = this.f, m = f.motor, t = f.trans; let gas = ctl.gas, cap = t.embrague; this.golpe = 0; let corta = 1;
    if (this.arr > 0) { this.arr -= h; this.we += (260 * W - this.we) * Math.min(1, h * 9); if (this.arr <= 0) { this.on = true; this.we = this.ral * W * 1.25; } }
    if (this.cambio > 0) { // cambio en curso: corte de par al subir, golpe de gas al bajar
      this.cambio -= h; if (this.dir > 0) { corta = 0; if (!this.rapido) cap = 0; } else { cap *= 0.05; const obj = Math.min(wr * this.R[this.prox - 1], m.corte * W); if (this.we < obj) { this.golpe = 1; gas = Math.max(gas, 0.75); } else gas = 0; }
      if (this.cambio <= 0) { this.marcha = this.prox; this.punto = false; this.cambio = 0; }
    }
    const max = m.corte * W; if (this.lim > 0) { this.lim -= h; corta = 0; } else if (this.we > max && gas > 0.05) { this.lim = 0.034; corta = 0; }
    gas *= this.tc < 1 ? cl(this.tc) : 1; gas = Math.max(gas, (ctl.msr || 0) * 0.35); let T = this.parMotor(corta ? gas : 0); this.corte = corta; this.gas = gas;
    // embrague: automático (arranca y para solo) o a mano
    const G = this.ratio(wr, gas), ws = wr * G; let e;
    if (this.punto || (!this.on && this.arr <= 0 && ctl.auto)) e = 0; else if (t.variador) { const [a, b] = t.acople; e = cl((this.rpm - a) / (b - a)); if (ws > this.ral * W * 1.6) e = Math.max(e, 0.6); } else if (ctl.auto) { const obj = this.ral * W * (gas > 0.02 ? 1.45 + 2.1 * gas : 1.08); e = ws > obj * 0.97 || (this.acoplado && ws > this.ral * W * 1.1) ? 1 : gas > 0.02 || ws > this.ral * W * 0.9 ? cl((Math.max(0, T) + 0.55 * (this.we - obj)) / t.embrague) : 0; if (e < 1 && ctl.fmax) { const tm = (ctl.fmax * ctl.R) / (G * eta); e = Math.min(e, tm / t.embrague); if (this.we > obj * 1.12 && T > tm) { T = Math.max(tm * 0.6, T * (1 - 2 * (this.we / obj - 1.12))); } } e = Math.min(e, 1 - ctl.emb); } else { const c = cl(1 - ctl.emb); e = c * c * (3 - 2 * c); }
    this.emb += (e - this.emb) * Math.min(1, h * 45); cap *= this.emb;
    let wf = this.we + (h * T) / m.inercia; if (wf < 0) wf = 0; let J = 0; const d = wf - ws;
    if (cap > 0) { const capN = ws > wf ? Math.min(cap, t.antirrebote * (this.emb > 0.98 ? 1 : this.emb)) : cap, lock = d / (1 / m.inercia + (G * G) / Ir), mx = capN * h; J = cl(lock, -mx, mx); this.acoplado = Math.abs(lock) <= mx; } else this.acoplado = false;
    this.we = Math.max(0, wf - J / m.inercia); this.pat = this.acoplado ? 0 : d; this.par = T; this.parE = J / h; this.carga += (cl(T / (m.nm * 0.95), -0.35, 1) - this.carga) * Math.min(1, h * 60);
    if (this.on && this.we < this.ral * W * 0.36 && !ctl.auto && this.emb > 0.2) { this.on = false; this.calado = true; }
    return wr + (J * G * (J > 0 ? eta : 1 / eta)) / Ir;
  }
  // Prueba aislada: rueda a velocidad fija, embrague sin deslizamiento
  static acoplada(f, wr, marcha) { return (wr * f.trans.primaria * f.trans.final * f.trans.marchas[marcha - 1]) / W; }
}
