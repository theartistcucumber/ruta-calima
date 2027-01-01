// Registro a 120 Hz de lo que hacen la moto, la persona que conduce y las ayudas. Sirve al panel, a la repetición y a los bancos de prueba.
export const COL = ['t', 'v', 'marcha', 'rpm', 'gas', 'emb', 'fd', 'ft', 'incl', 'cf', 'cr', 'Nf', 'Nr', 'kf', 'kr', 'af', 'ar', 'usoF', 'usoR', 'sueloF', 'sueloR', 'aguaF', 'aguaR', 'abs', 'tc', 'cab', 'corte', 'on', 'x', 'y', 'z', 'yaw', 'cabeceo', 'delta', 'wf', 'wr', 'volante', 'carga', 'par', 'punto', 'ayudaEq', 'a'];
export const C = Object.fromEntries(COL.map((k, i) => [k, i])), NC = COL.length;
export const SUELOS = ['asphalt', 'paved', 'pintura', 'metal', 'grava', 'dirt', 'grass', 'sand', 'water'], NOMBRE = { asphalt: 'asfalto', paved: 'hormigón', pintura: 'pintura', metal: 'metal', grava: 'grava', dirt: 'tierra', grass: 'hierba', sand: 'arena', water: 'agua' };
export class Registro {
  constructor(seg = 60, hz = 120) { this.N = seg * hz; this.d = new Float32Array(this.N * NC); this.n = 0; }
  limpia() { this.n = 0; }
  get largo() { return Math.min(this.n, this.N); }
  anota(s) {
    const o = (this.n++ % this.N) * NC, d = this.d, m = s.mot, p = s.pil, ab = s.ab; if (!m) { d.fill(0, o, o + NC); d[o] = s.odo; d[o + 1] = s.v; d[o + 2] = s.gear; d[o + 3] = s.rpm; d[o + 4] = s.thr; d[o + 8] = s.lean; d[o + 28] = s.x; d[o + 29] = s.y; d[o + 30] = s.z; d[o + 31] = s.yaw; return; }
    const fila = [s.t, s.v, m.marcha, m.rpm, p.gas, Math.max(p.emb, 1 - m.emb), p.fd, p.ft, s.lean, s.cf, s.cr, s.Nf, s.Nr, s.kf1, s.kr1, s.af, s.ar, s.sF, s.sR, SUELOS.indexOf(s.sf), SUELOS.indexOf(s.sr), s.gF.wet, s.gR.wet, (ab.nf > 0 ? 1 : 0) + (ab.nr > 0 ? 2 : 0), ab.tc > 0 ? 1 - m.tc + 0.01 : 0, ab.cab > 0 ? 1 : 0, m.corte, m.arr > 0 ? 2 : m.on ? 1 : 0, s.x, s.y, s.z, s.yaw, s.pitch, s.delta, s.wf, s.wr, s.steer, m.carga, m.par, m.punto ? 1 : 0, s.ayudaEq || 0, s.acc]; for (let i = 0; i < NC; i++) d[o + i] = fila[i];
  }
  // i = 0 es la muestra más antigua que se conserva
  v(i, c) { return this.d[((this.n - this.largo + i) % this.N) * NC + (typeof c === 'string' ? C[c] : c)]; }
  fila(i) { const o = ((this.n - this.largo + i) % this.N) * NC; return this.d.subarray(o, o + NC); }
  csv(cada = 1) { const L = [COL.join(';')]; for (let i = 0; i < this.largo; i += cada) L.push([...this.fila(i)].map((v) => +v.toFixed(4)).join(';')); return L.join('\n'); }
}
const pc = (v) => Math.round(v * 100) + ' %', gr = (r) => Math.round(Math.abs(r) * 57.3) + '°', kmh = (v) => Math.round(Math.abs(v) * 3.6) + ' km/h';
// Explica una caída con lo que se midió. Lo que no se puede asegurar va marcado como posible causa.
export function explica(R, why) {
  const n = R.largo; if (n < 30) return null; let k = n - 1; const eje = why === 'delantera' ? 'F' : 'R', uso = 'uso' + eje; if (why === 'delantera' || why === 'trasera' || why === 'latigazo') for (let i = n - 1; i > Math.max(0, n - 260); i--) if (R.v(i, uso) > 1) k = i; const q = (c) => R.v(k, c), wet = q('agua' + eje), s = NOMBRE[SUELOS[q('suelo' + eje)]] || 'suelo', hechos = [], quiza = []; const antes = Math.max(0, k - 60), d = (c) => R.v(antes, c);
  const base = `${kmh(q('v'))}, ${gr(q('incl'))} de inclinación, ${s}${wet > 0.3 ? ' mojado' : ''}`;
  if (why === 'delantera') { hechos.push(`La rueda delantera pasó de su límite de agarre a ${base}.`, `Freno delantero al ${pc(q('fd'))}, deslizamiento de la rueda ${pc(Math.abs(q('kf')))} y ${Math.round(q('Nf'))} N de carga.`); if (q('fd') > 0.25 && Math.abs(q('incl')) > 0.35) quiza.push('frenar fuerte con la moto inclinada: el agarre se reparte entre frenar y girar'); else if (d('aguaF') < wet - 0.3) quiza.push('entrar en mojado sin haber bajado la velocidad'); else if (Math.abs(q('incl')) > 0.7) quiza.push('demasiada inclinación para este suelo'); }
  else if (why === 'trasera' || why === 'latigazo') { hechos.push(`${why === 'latigazo' ? 'La rueda trasera deslizó, recuperó agarre de golpe y lanzó la moto' : 'La rueda trasera pasó de su límite de agarre'} a ${base}.`, `Gas al ${pc(q('gas'))} en ${q('marcha')}.ª a ${Math.round(q('rpm') / 10) * 10} rpm, freno trasero al ${pc(q('ft'))} y deslizamiento ${pc(Math.abs(q('kr')))}.`); if (q('gas') > 0.4 && q('kr') > 0.05) quiza.push('abrir gas demasiado pronto o en una marcha corta con la moto inclinada'); else if (q('ft') > 0.2) quiza.push('pisar el freno trasero en plena curva'); else if (q('kr') < -0.05) quiza.push('retención fuerte al reducir'); else if (d('aguaR') < wet - 0.3) quiza.push('entrar en mojado sin levantar la moto'); if (why === 'latigazo') quiza.push('cerrar el gas de golpe durante el derrape'); }
  else if (why === 'caballito') hechos.push(`La rueda delantera subió ${gr(q('cabeceo'))} con el gas al ${pc(q('gas'))} en ${q('marcha')}.ª.`), quiza.push('mantener el gas abierto con el control de caballito desactivado');
  else if (why === 'invertido') hechos.push(`La rueda trasera se levantó hasta ${gr(q('cabeceo'))} con el freno delantero al ${pc(q('fd'))}.`), quiza.push('frenar de golpe sin dejar que la horquilla se hunda');
  else if (why === 'salto') hechos.push(`Recepción a ${base}, con la horquilla en ${Math.round(q('cf') * 1000)} mm.`), quiza.push('caer inclinado o con demasiada altura');
  else hechos.push(`Golpe a ${kmh(R.v(Math.max(0, n - 4), 'v'))}.`); const L = R.v(Math.max(0, n - 40), 'abs') || R.v(Math.max(0, n - 40), 'tc'); if (L) hechos.push('Alguna ayuda electrónica estaba actuando justo antes.'); return { hechos, quiza };
}
