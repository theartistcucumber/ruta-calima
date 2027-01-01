// El piloto: convierte la intención del mando en gas, frenos, cambio, postura y dirección. Los perfiles cambian esto y las ayudas, nunca la moto.
import { derivaPara } from './neumatico.js';
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); }, G = 9.81;
// equilibrio y corrección: ayudas del juego (0 a 1). limite: no dejar que se pida más inclinación que el agarre. abs/tc/caballito: 'serie' respeta la moto.
export const PERFILES = {
  arcade: { nombre: 'Arcade', cambio: 'auto', embrague: 'auto', frenada: 'combinada', equilibrio: 1, correccion: 1, limite: 1, dosis: 1, abs: 'si', tc: 'si', caballito: 'si', modo: 'calle', cuerpo: 'auto' },
  pro: { nombre: 'Pro', cambio: 'manual', embrague: 'auto', frenada: 'independiente', equilibrio: 0, correccion: 0, limite: 0, dosis: 0, abs: 'serie', tc: 'serie', caballito: 'serie', modo: 'calle', cuerpo: 'auto' },
  personal: { nombre: 'Personalizado', cambio: 'auto', embrague: 'auto', frenada: 'independiente', equilibrio: 0.5, correccion: 0.5, limite: 0.5, dosis: 0.3, abs: 'serie', tc: 'serie', caballito: 'serie', modo: 'calle', cuerpo: 'auto' },
};
export const MAXIMA = { equilibrio: 0, correccion: 0, limite: 0, dosis: 0, abs: 'serie', tc: 'serie', caballito: 'serie', frenada: 'independiente' };
// Modos de motor (solo motos que los llevan): respuesta del gas, umbral del control de tracción y del ABS
export const MODOS = { lluvia: { nombre: 'Lluvia', gas: 1.55, par: 0.82, tc: 0.6, abs: 0.85, freno: 0.6 }, calle: { nombre: 'Calle', gas: 1.15, par: 1, tc: 1, abs: 1, freno: 1 }, dinamico: { nombre: 'Dinámico', gas: 0.92, par: 1, tc: 1.6, abs: 1.12, freno: 1.15 } };
export const perfilDe = (p) => ({ ...PERFILES[p?.perfil] || PERFILES.arcade, ...(p?.perfil === 'personal' ? p.ajustes || {} : {}), clave: PERFILES[p?.perfil] ? p.perfil : 'arcade' });

export class Piloto {
  constructor() { this.gas = this.fd = this.ft = this.emb = 0; this.ref = this.dref = 0; this.delta = 0; this.xb = this.yb = 0; this.meta = 0; this.autoT = 0; this.muS = 1.2; this.fren = 0; }
  reset() { this.gas = this.fd = this.ft = this.emb = 0; this.ref = this.dref = this.delta = this.xb = this.yb = this.meta = 0; }
  // A 120 Hz: dosifica gas y frenos, decide marcha automática y postura
  mando(dt, inp, s) {
    const p = s.perfil, eq = s.f.equipo, u = Math.abs(s.u), go = (v, t, up, dn) => v + cl(t - v, -dn * dt, up * dt), d = p.dosis;
    const gas = s.cond.stall ? 0 : cl(inp.gas), fr = cl(inp.brake), tr = cl(inp.hand);
    this.gas = go(this.gas, gas, 60 - 56.5 * d, 60 - 50 * d); let fd = fr, ft = tr;
    if (p.frenada === 'combinada') ft = Math.max(tr, fr * 0.6); else if (eq.integral || s.f.frenos.integral) ft = Math.max(tr, fr * s.f.frenos.integral);
    if (s.wheeling > 0.05 && p.equilibrio > 0.5) fd = 0;
    this.fd = go(this.fd, fd, 60 - 54 * d, 60 - 45 * d); this.ft = go(this.ft, ft, 60 - 54 * d, 60 - 45 * d); this.emb = go(this.emb, cl(inp.emb || 0), 22, 9);
    // cambio
    const m = s.mot, n = m.R.length, cor = s.f.motor.corte; if (n > 1 && m.cambio <= 0) {
      if (inp.sube) m.pedir(1, s.ev, s.rapido); else if (inp.baja) m.pedir(-1, s.ev, s.rapido && s.f.equipo.rapido !== 'sube');
      else if (p.cambio === 'auto' && !s.enAire) {
        this.autoT -= dt; const r = s.wr * m.R[m.marcha - 1] * 9.549, sub = this.gas > 0.75 ? cor * 0.965 : cor * (0.44 + 0.42 * this.gas), inf = m.marcha > 1 ? s.wr * m.R[m.marcha - 2] * 9.549 : 1e9;
        if (m.punto && this.gas > 0.02) m.pedir(1, s.ev, s.rapido);
        else if (this.autoT < 0 && !m.punto && r > sub && m.marcha < n && s.sR < 1.4) { m.pedir(1, s.ev, s.rapido); this.autoT = 0.42; } else if (this.autoT < 0 && m.marcha > 1 && inf < cor * (this.gas > 0.8 ? 0.8 : fr > 0.25 ? (Math.abs(s.phi) > 0.25 ? 0.5 : 0.66) : 0.36)) { m.pedir(-1, s.ev, true); this.autoT = 0.22; }
      }
    } inp.sube = inp.baja = false;
    // inclinación pedida. A menos de 40 km/h nadie tumba a tope: se gira con el manillar, y al perder velocidad no quedaría fuerza que sujete la moto
    // el piloto nota el agarre: a tope de mando apura casi todo el que hay. En Pro tarda medio segundo en notar un cambio de suelo y no descuenta lo que gastan gas y freno
    this.muS += (s.muMin - this.muS) * Math.min(1, dt / (0.55 - 0.5 * p.limite)); this.fren = sm(0.05, 0.4, Math.max(fr, this.fd)); const f = s.f, st = cl(inp.steer, -1, 1), L = s.L, dm = Math.min(0.56, Math.atan((L * G * 0.85) / Math.max(0.5, u * u))), tope = (f.chasis.inclinacion * Math.PI) / 180;
    let mx = Math.min(tope + 0.03, Math.atan(Math.min((u * u * Math.tan(dm)) / (L * G), 0.72 - 0.12 * this.fren + (0.16 + 0.12 * this.fren) * sm(4, 11, u))) + 0.02, Math.atan(this.muS * 0.8)); const uso = cl(Math.max(this.fd * 0.75, this.gas * s.usoGas)), mu = Math.atan(s.muMin * 0.95 * Math.sqrt(Math.max(0.12, 1 - uso * uso * 0.75))); if (p.limite) mx += (Math.min(mx, mu) - mx) * p.limite;
    const hs = sm(20, 78, u); mx *= 1 - hs * 0.2 * (0.35 + 0.65 * d); this.meta = st * mx; this.directa = st * dm * (u < 0.5 ? 0.9 : 1);
    if (s.cabA) this.meta *= 1 - 0.65 * sm(0.04, 0.16, s.wheeling); // con la rueda en el aire solo gira el cuerpo
    if (p.correccion && s.sR > 1.15) this.meta *= 1 - 0.3 * p.correccion * cl(s.sR - 1.15);
    // postura: adelantado al acelerar y a fondo, retrasado al frenar, descolgado en curva
    const au = p.cuerpo === 'auto', pos = inp.cuerpo || 0, hang = f.chasis.inclinacion > 52 ? 0.17 : 0.07; this.tuck = au ? sm(42, 66, u) * this.gas : 0; const xb = pos * 0.13 + (au ? this.tuck * 0.07 - this.fd * 0.05 : 0) - (inp.wheelie ? 0.13 : -sm(0.02, 0.25, s.wheeling) * 0.15); this.xb += (xb - this.xb) * Math.min(1, dt * 5); this.yb += ((au ? (st * hang * sm(6, 18, u)) : 0) - this.yb) * Math.min(1, dt * 4.5);
  }
  // En cada subpaso: ángulo de dirección para llevar la moto a la inclinación pedida. El contramanillar aparece solo:
  // para inclinar a un lado, la fuerza lateral tiene que ir primero al contrario.
  direccion(h, s) {
    const u = Math.max(0.6, Math.abs(s.u)), k = sm(2.2, 5.6, s.u), I = s.f.ruedas.del.I, par = 62 * s.agil, tasa = Math.min(3.1, par / (I * (u / s.Rf) + 9)); let wr = 4.6 * s.agil * (1 - 0.3 * sm(25, 80, u));
    const viva = Math.min(1, 2 * s.perfil.equilibrio) * (1 - this.fren); wr *= 1 + 0.4 * viva * (1 - sm(7, 16, u)); let a = wr * wr * (this.meta - this.ref) - 2 * wr * this.dref; this.dref = cl(this.dref + a * h, -tasa, tasa); this.ref += this.dref * h; const am = 9 + 5 * viva; a = cl(a, -am, am);
    const ap = cl(a + 15 * (this.dref - s.dphi) + 62 * (this.ref - s.phi), -22, 22); // aceleración de inclinación deseada
    const Fq = (s.Nt * s.ls + s.mBal - s.Ir * ap) / s.lc, q = 0.65 * sm(22, 65, u), Ff = Fq - s.Fyr0 * (1 - q) - (Fq * s.a / s.L) * q; const mu = s.muF, lim = s.perfil.limite > 0.5 ? 0.9 : 1.5;
    const al = derivaPara(Ff + s.Nf * s.bank, s.Nf, s.phi, mu, s.sf, lim); let d = al + Math.atan2(s.vl + s.a * s.r, u) + (0.0035 * u) * ((9.81 * Math.tan(s.phi)) / u - s.r) * sm(8, 30, u); if (s.Nf < 60) d = this.delta * 0.9;
    // a paso lento el manillar manda, pero sin girar más de lo que sostendrá la inclinación una décima después: si no, la moto vuelca hacia fuera
    const T = (x) => Math.atan((s.L * G * Math.tan(cl(x, -1, 1))) / (u * u)), mg = 0.3 * (1 - sm(2.5, 6, u)) + 0.02, ph = s.phi + s.dphi * 0.1; const D = cl(this.directa, T(ph - mg), T(ph + mg)) * (1 - k) + d * k; this.delta += cl((cl(D, -0.6, 0.6) - this.delta) * Math.min(1, h * 32), -7 * h, 7 * h); return this.delta;
  }
}
