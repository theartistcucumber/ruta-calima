// Voz del motor: síntesis por encendidos, sin muestras. Corre en el hilo de audio (AudioWorklet) y también fuera de línea para bucles y pruebas.
// Entra el estado del motor con marca de tiempo (el mismo que mueve la física y el cuadro) y salen cuatro canales: escape, admisión, mecánica y transmisión.
const TAU = Math.PI * 2, cl = (v, a, b) => (v < a ? a : v > b ? b : v);
class Biq { // filtro de dos polos (paso banda o paso bajo) con coeficientes actualizables
  constructor() { this.z1 = this.z2 = 0; this.b0 = 1; this.b1 = this.b2 = this.a1 = this.a2 = 0; }
  bp(f, q, sr) { const w = TAU * cl(f, 20, sr * 0.45) / sr, a = Math.sin(w) / (2 * q), n = 1 / (1 + a); this.b0 = a * n; this.b1 = 0; this.b2 = -a * n; this.a1 = -2 * Math.cos(w) * n; this.a2 = (1 - a) * n; return this; }
  lp(f, q, sr) { const w = TAU * cl(f, 20, sr * 0.45) / sr, c = Math.cos(w), a = Math.sin(w) / (2 * q), n = 1 / (1 + a); this.b1 = (1 - c) * n; this.b0 = this.b2 = this.b1 / 2; this.a1 = -2 * c * n; this.a2 = (1 - a) * n; return this; }
  p(x) { const y = this.b0 * x + this.z1; this.z1 = this.b1 * x - this.a1 * y + this.z2; this.z2 = this.b2 * x - this.a2 * y; return y; }
}
class Tubo { // onda de ida y vuelta en un colector: resonancia por longitud
  constructor(n) { this.b = new Float32Array(n); this.i = 0; this.lp = 0; }
  p(x, N, r, d) { const L = this.b.length, k = Math.floor(N), f = N - k, a = this.b[(this.i - k + L) % L], c = this.b[(this.i - k - 1 + L) % L], v = a + (c - a) * f; this.lp += (v - this.lp) * d; const y = x + r * this.lp; this.b[this.i] = y; this.i = (this.i + 1) % L; return y; }
}
export class Voz {
  constructor(sr, banco, semilla = 7) { this.sr = sr; this.s = semilla * 7919 + 1; this.fase = 0; this.gir = 0; this.tr = 0; this.ped = 0; this.e = { rpm: 0, gas: 0, carga: 0, on: 0, corte: 1, vr: 0, par: 0 }; this.poner(banco); this.dc = [0, 0, 0, 0]; this.dx = [0, 0, 0, 0]; this.n = 0; }
  azar() { this.s ^= this.s << 13; this.s ^= this.s >>> 17; this.s ^= this.s << 5; return (this.s >>> 0) / 4294967296; }
  poner(b) {
    this.b = b; const ev = b.encendido, K = b.colector || ev.map(() => 0), nb = Math.max(...K) + 1; this.ev = ev.map((a, i) => ({ a, k: K[i], g: 1 + ((b.dispar || [0, -0.06, 0.05, -0.03])[i % 4] || 0) }));
    this.col = Array.from({ length: nb }, (_, k) => ({ e1: 0, e2: 0, tubo: new Tubo(1024), N: ((2 * (b.tubos[k] ?? b.tubos[0])) / 540) * this.sr })); this.cola = new Tubo(1024); this.Nc = ((2 * b.cola) / 500) * this.sr;
    this.f = { sil: new Biq(), sil2: new Biq(), cuerpo: new Biq(), rasp: new Biq(), adm: new Biq(), adm2: new Biq(), val: new Biq(), cad: new Biq(), cadena: new Biq(), arr: new Biq() }; this.a1 = this.a2 = 0; this.vt = 0; this.pend = 0;
  }
  // Un bloque de n muestras. a y z: estado al principio y al final del bloque
  bloque(a, z, out, o, n) {
    const { sr, b, f, ev, col } = this, inv = 1 / n, R = (a.rpm + z.rpm) / 2, x = cl(R / b.corte, 0, 1.15), cg = (a.carga + z.carga) / 2, car = cl(cg, 0, 1), gas = cl((a.gas + z.gas) / 2, 0, 1), on = z.on === 1, corte = Math.min(a.corte, z.corte), ab = b.abierto + (b.extra || 0) * 0.35;
    const td = Math.exp(-1 / (sr * cl(52 / (Math.max(300, R) * 6), 0.0006, 0.0034))), ta = Math.exp(-1 / (sr * (0.00016 + 0.0003 * (1 - ab) * (1 - 0.5 * car))));
    f.sil.lp(b.silenciador * (0.55 + 0.75 * car + 0.5 * x) * (1 + 0.6 * (b.extra || 0)), 0.7, sr); f.sil2.lp(b.silenciador * (1.4 + 1.6 * car + x) * (1 + 0.8 * (b.extra || 0)), 0.6, sr); f.cuerpo.bp(b.cuerpo * (1 + 0.12 * x), 1.1, sr); f.rasp.bp(1500 + 1500 * x, 0.7, sr);
    f.adm.bp(b.admision * (1 + 0.25 * x), 2.2, sr); f.adm2.bp(b.admision * 3.1, 1.4, sr); f.val.bp(b.valvulas, 3, sr); f.cad.bp(1900 + 2600 * x, 0.8, sr); f.cadena.bp(3100, 1.2, sr); f.arr.bp(900, 1.4, sr);
    const vari = 0.3 * Math.exp(-R / 1500) + 0.045, A0 = on ? 0.32 + 0.68 * car : 0.07, roz = 0.05 + 0.13 * x, dph = (a.rpm * 6) / sr, dpz = (z.rpm * 6) / sr, zp = b.dientes || 34;
    for (let i = 0; i < n; i++) {
      const t = i * inv, rpm = a.rpm + (z.rpm - a.rpm) * t; const p0 = this.fase; let p1 = p0 + dph + (dpz - dph) * t; if (rpm > 20) for (let k = 0; k < ev.length; k++) { const E = ev[k]; let d = E.a - p0; if (d < 0) d += 720; if (d < p1 - p0) { // encendido
        const viva = on && (corte >= 0.99 || this.azar() < corte); let A = A0 * E.g * (1 + (this.azar() - 0.5) * 2 * vari); if (!viva) { A = roz * 0.7; this.crudo = Math.min(1, (this.crudo || 0) + 0.25); } else if (this.crudo > 0.2 && car > 0.15) { A *= 1 + 0.55 * this.crudo; this.crudo = 0; } else if (car < 0.03 && x > 0.42 && this.azar() < b.petardeo * x) A += 0.55 * this.azar(); // gasolina sin quemar: chasquido en retención
        const c = col[E.k]; c.e1 += A; c.e2 += A; this.vt += 0.5 + 0.5 * x; }
        let q = (E.a + 400) % 720 - p0; if (q < 0) q += 720; if (q < p1 - p0) this.pend += (0.12 + 0.88 * gas) * (0.35 + 0.65 * x) * E.g; }
      if (p1 >= 720) p1 -= 720; this.fase = p1; const w = this.azar() * 2 - 1;
      // escape: pulso de presión -> colector -> silencioso
      let esc = 0; for (let k = 0; k < col.length; k++) { const c = col[k]; c.e1 *= ta; c.e2 *= td; const p = (c.e2 - c.e1) * (1 + 0.32 * w * (0.4 + 0.6 * car)); esc += c.tubo.p(p, c.N, -b.reflejo, 0.42 + 0.3 * car); }
      esc = this.cola.p(esc, this.Nc, -0.32, 0.5); const rad = esc * 0.5 + (esc - (this.pe || 0)) * 7.5; this.pe = esc; esc = rad; const ras = f.rasp.p(esc) * (0.35 + 1.25 * car) * ab; let y = f.sil.p(esc) * 0.62 + f.cuerpo.p(esc) * 1.25 + f.sil2.p(ras) * 0.85; y = Math.tanh(y * (0.75 + 0.65 * car)) * 0.8;
      // admisión: aspiración de cada cilindro en la caja de aire
      this.a1 += (this.pend - this.a1) * 0.05; this.pend *= 0.985; const ad = (f.adm.p(this.a1 * 1.6 + this.a1 * w * 0.5) * 1.5 + f.adm2.p(this.a1 * w + this.a1 * 0.6) * 0.8) * (0.12 + 0.88 * gas) * b.nAdm;
      // mecánica: distribución, engrane primario y arranque
      this.vt *= 0.988; const ma = rpm / 60; this.gir += (ma * zp) / sr; if (this.gir > 1) this.gir -= 1; let me = f.val.p(this.vt * w) * b.nVal * (0.3 + 0.1 * x) + f.cad.p(w) * 0.03 * x * b.nVal + Math.sin(TAU * this.gir) * 0.018 * x * (0.35 + Math.abs(cg)) * b.nEng; if (z.on === 2) { this.ped += (rpm * 0.9 + 420) / sr; me += (f.arr.p(((this.ped % 1) - 0.5) * 1.6) + w * 0.03) * (0.55 + 0.25 * Math.sin(this.fase * 0.0349)); }
      // transmisión: cadena o correa y piñones, sobre todo con carga o en retención
      const vr = a.vr + (z.vr - a.vr) * t; this.tr += (Math.abs(vr) * b.corona) / (TAU * sr); if (this.tr > 1) this.tr -= 1; const ct = Math.min(1, Math.abs(cg) * 1.6) * cl(Math.abs(vr) / 60, 0, 1), tr = (Math.sin(TAU * this.tr) * 0.034 + Math.sin(TAU * 2 * this.tr + 0.6) * 0.017) * (0.3 + ct) * cl(Math.abs(vr) / 25, 0, 1) * b.nTr + f.cadena.p(w) * 0.022 * cl(Math.abs(vr) / 110, 0, 1) * b.nTr;
      const L = [y * b.nEsc, ad, me, tr]; for (let k = 0; k < 4; k++) { const v = L[k]; this.dx[k] += (v - this.dx[k]) * 0.0022; out[k][o + i] = v - this.dx[k]; } // sin componente continua
    }
  }
}
// Render fuera de línea a régimen fijo (bucles de rivales, medidas y pruebas)
export function rendir(banco, sr, seg, fn, semilla) { const v = new Voz(sr, banco, semilla), N = Math.floor(seg * sr), out = [0, 1, 2, 3].map(() => new Float32Array(N)), B = 64; let a = { ...v.e, ...fn(0) }; for (let i = 0; i < N; i += B) { const n = Math.min(B, N - i), z = { ...v.e, ...fn((i + n) / sr) }; v.bloque(a, z, out, i, n); a = z; } return out; }

if (typeof registerProcessor !== 'undefined') registerProcessor('voz-motor', class extends AudioWorkletProcessor {
  constructor(o) { super(); this.v = new Voz(sampleRate, o.processorOptions.banco); this.q = []; this.t = -1; this.u = { ...this.v.e }; this.nv = 1; this.port.onmessage = (e) => { const m = e.data; if (m.banco) { this.nuevo = m.banco; } else if (m.e) { for (let i = 0; i < m.e.length; i += 8) this.q.push(m.e.slice(i, i + 8)); if (this.q.length > 90) this.q.splice(0, this.q.length - 90); this.fin = m.pausa ? 1 : 0; } }; }
  // La física escribe a 120 Hz con su reloj; aquí se lee con 28 ms de retraso y se corrige la deriva sin saltos
  leer(t) { const q = this.q; while (q.length > 1 && q[1][0] <= t) q.shift(); const a = q[0], b = q[1]; if (!a) return this.u; const k = b && b[0] > a[0] ? cl((t - a[0]) / (b[0] - a[0]), 0, 1) : 0, l = (i) => (b ? a[i] + (b[i] - a[i]) * k : a[i]); return (this.u = { rpm: l(1), gas: l(2), carga: l(3), on: a[4], corte: a[5], vr: l(6), par: l(7) }); }
  process(_, outs) {
    const n = 128, q = this.q, o = outs.map((c) => c[0]); if (!o[0] || o.length < 4 || !o[3]) return true; if (this.nuevo) { this.nv -= 0.08; if (this.nv <= 0) { this.nv = 0; const f = this.v.fase; this.v.poner(this.nuevo); this.v.fase = f; this.nuevo = null; } } else this.nv = Math.min(1, this.nv + 0.08); const ult = q.length ? q[q.length - 1][0] : 0; if (this.t < 0 || this.t > ult + 0.05 || this.t < ult - 0.4) this.t = ult - 0.028; const err = ult - 0.028 - this.t, a = this.u; if (q.length) this.t = Math.min(ult, this.t + (n / sampleRate) * (1 + cl(err * 2.5, -0.12, 0.12))); const z = this.leer(this.t); this.v.bloque(a, z, o, 0, n); const g0 = this.g ?? 0, g1 = this.nv; for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) { const v = o[k][i] * (g0 + ((g1 - g0) * i) / n); o[k][i] = v === v ? v : 0; } this.g = g1; return true;
  }
});
