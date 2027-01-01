// Quien trabaja en los locales, los maniquíes con el catálogo puesto y lo que se puede usar a pie en cada sitio.
import { gfx } from '../gfx/core.js';
import { clamp, damp, lerp, smooth, wrapPi } from '../world/noise.js';
import { buildPersona, buildRider } from '../bikes/rider.js';
import { nueva, quieto, alcanza } from '../bikes/posturas.js';

const T = (h) => h, polo = (a, b = '#14181b', p = '#2a2d31') => ({ uA: a, uB: b, uP: p, uQ: p, uO: '#26282b', uOb: '#d8d5cc' });
// nadie de esta lista es un jugador: son personajes del juego
const QUIEN = {
  tienda: [{ sexo: 'M', piel: '#c0937a', pelo: 3, tinte: '#3a2416', ojos: '#4b3a22', rasgos: [0.2, -0.3, 0, 0.3], e: [13, 11, 10, 10], col: polo(T('#1f4a43'), '#e9c98a') }],
  gas: [{ sexo: 'H', piel: '#a9785c', pelo: 1, tinte: '#17110d', barba: 0.7, rasgos: [0.3, 0.4, 0, 0.1], e: [13, 11, 10, 10], col: polo('#1f52c4', '#f2f2ee') }, { sexo: 'M', piel: '#8d5f45', pelo: 5, tinte: '#17110d', rasgos: [-0.2, 0.2, 0, 0.4], e: [13, 11, 10, 10], col: polo('#1f52c4', '#f2f2ee') }, { sexo: 'H', piel: '#c49a80', pelo: 7, tinte: '#8d8a86', barba: 0.2, panza: 0.05, rasgos: [0.5, 0.6, 0, 0.2], e: [13, 11, 10, 10], col: polo('#1f52c4', '#f2f2ee') }],
  bar: [{ sexo: 'H', piel: '#b5866a', pelo: 2, tinte: '#241812', barba: 1, panza: 0.03, rasgos: [0.6, 0.2, 0, 0.2], e: [11, 11, 10, 11], col: polo('#e4e0d6', '#e4e0d6', '#17181a') }, { sexo: 'M', piel: '#c9a088', pelo: 4, tinte: '#6b3a1e', rasgos: [0, -0.2, 0, 0.5], e: [10, 2, 10, 10], col: polo('#17181a', '#17181a', '#2c3543') }, { sexo: 'H', piel: '#6b4531', pelo: 1, tinte: '#0f0c0a', barba: 0.3, rasgos: [0.1, 0.5, 0, 0.3], e: [11, 12, 10, 10], col: polo('#d9d6cc', '#d9d6cc', '#8a7a5c') }],
  taller: [{ sexo: 'H', piel: '#b08066', pelo: 7, tinte: '#5b5854', barba: 0.8, panza: 0.045, rasgos: [0.7, 0.7, 0, 0.3], e: [13, 13, 10, 11], col: polo('#27405c', '#c9341f', '#27405c') }],
  taller2: [{ sexo: 'H', piel: '#b98c72', pelo: 2, tinte: '#1d1410', barba: 0.4, rasgos: [0.4, 0.5, 0, 0.1], e: [10, 13, 10, 11], col: polo('#3b3f44', '#3b3f44', '#27405c'), gorra: '#23262b' }],
  ocasion: [{ sexo: 'H', piel: '#a87a5e', pelo: 4, tinte: '#3b3029', barba: 0.6, rasgos: [0.3, 0.2, 0, 0.4], e: [11, 13, 10, 11], col: polo('#234a6b', '#e6dcc6', '#3a3a3c') }],
  conc: [{ sexo: 'M', piel: '#d0a68c', pelo: 6, tinte: '#1b1310', rasgos: [0.1, -0.4, 0, 0.5], e: [11, 11, 10, 11], col: polo('#f0efea', '#f0efea', '#20242a') }],
};
export const CONJUNTOS = [
  { casco: 'vereda:0', chaqueta: 'cordura:0', pantalon: 'cordura:0', guantes: 'viaje:0', botas: 'aventura:0' },
  { casco: 'alcor:0', chaqueta: 'clasica:0', pantalon: 'vaquero:0', guantes: 'corto:0', botas: 'urbana:0' },
  { casco: 'apice:3', chaqueta: 'cuero:3', pantalon: 'cuero:3', guantes: 'pista:0', botas: 'pista:3' },
];
const TXT = { casco: 'Ver cascos', chaqueta: 'Ver chaquetas', pantalon: 'Ver pantalones', guantes: 'Ver guantes', botas: 'Ver botas', conjunto: 'Probarte este conjunto' };

export class Atencion {
  constructor(g) {
    this.g = g; this.L = []; const n = {}, t = g.town;
    for (const q of t.plantilla || []) { let r, mq = q.rol === 'maniqui'; if (mq) r = buildRider({ ropa: CONJUNTOS[q.conjunto] }); else { const V = QUIEN[q.rol], i = (n[q.rol] = (n[q.rol] ?? -1) + 1); r = buildPersona({ barba: 0, ojos: '#4a3220', talla: 0.985 + ((i * 7 + q.rol.length) % 5) * 0.008, ...V[i % V.length] }); } r.root.position.set(q.x, q.y, q.z); r.root.rotation.y = q.yaw; r.root.visible = false; gfx.scene.add(r.root); const o = { ...q, r, mq, P: nueva(), PO: nueva(), t: this.L.length * 7.3, id: this.L.length * 1.7, mira: 0, miraY: 0, giro: q.yaw, sal: 0, k: q.obra ? 1 : 0, fr: 0, radio: 0 }; if (mq) { quieto(r, o.P, { t: 0, id: 0 }); r.aplica(o.P); } this.L.push(o); g.pie.gente.push(o); }
    for (const p of t.puestos || []) g.pie.puntos.push({ ...p, txt: this.texto(p), f: () => this.usa(p), si: p.que === 'surtidor' ? () => g.cercaMoto(p, 5) : undefined });
  }
  // plano de conversación: por encima del hombro, con las dos personas a la vista y por el lado que esté despejado
  charla(poi) {
    const g = this.g, P = g.pie.p; let o = null, b = 4.5; for (const q of this.L) if (!q.mq && q.poi === poi) { const d = Math.hypot(q.x - P.x, q.z - P.z); if (d < b) { b = d; o = q; } } if (!o) return null;
    const ay = Math.atan2(P.x - o.x, P.z - o.z), S = { x: lerp(P.x, o.x, 0.55), y: P.y + 1.32, z: lerp(P.z, o.z, 0.55) }, q = { x: 0, y: 0, z: 0 }; let B = null, m = -9;
    for (const w of [0.62, -0.62, 0.9, -0.9, 1.25, -1.25, 0.35, -0.35]) for (const d of [2.9, 2.3]) { const a = ay + w, e = 0.09; q.x = S.x + Math.sin(a) * d; q.y = S.y + Math.sin(e) * d; q.z = S.z + Math.cos(a) * d; const v = g.rig.barrido(S, q, 0.2) - Math.abs(Math.abs(w) - 0.62) * 0.25 - (d < 2.9 ? 0.12 : 0) - (w < 0 ? 0.02 : 0); if (v > m) { m = v; B = { a, d, e }; } }
    return { ...S, ...B, side: 0.5, fov: 44, spin: 0, choca: true };
  }
  texto(p) { if (p.que === 'surtidor') return () => (this.g.cfg.fuel > 0.98 ? 'Depósito lleno' : 'Repostar en el surtidor'); return p.txt || TXT[p.que]; }
  usa(p) { const g = this.g; if (p.que === 'atiende' || p.que === 'surtidor') { const o = this.L.find((q) => q.poi === p.poi && !q.mq); if (o && p.que === 'atiende') o.sal = Math.max(o.sal, 0.01); g.atiende(p.poi); } else if (p.que === 'maleta') g.atiende(p.poi, 'maletas'); else if (p.que === 'conjunto') g.probador.abre('chaqueta', 'tienda', CONJUNTOS[p.conjunto]); else g.probador.abre(p.que, 'tienda'); }
  update(dt, P) {
    const g = this.g, a = g.pie.on ? g.pie.p : null; for (const o of this.L) {
      const d = Math.hypot(P.x - o.x, P.z - o.z), ve = d < (o.mq ? 42 : 60); if (o.r.root.visible !== ve) o.r.root.visible = ve; if (!ve || o.mq) continue; const L = d < 8 ? 0 : d < 22 ? 1 : 2; if (o.lod !== L) { o.lod = L; o.r.detalle(L); } o.fr += dt; if (d > 25 && o.fr < 0.1) continue; const h = o.fr; o.fr = 0; o.t += h;
      // te mira cuando te acercas; si estaba trabajando, se vuelve hacia ti
      const D = a ? Math.hypot(a.x - o.x, a.z - o.z) : 99, w = a ? Math.atan2(a.x - o.x, a.z - o.z) : 0, atiende = D < (o.obra ? 3.4 : 7) && a && Math.abs(a.y - o.y) < 2; if (o.obra) { const q = atiende ? w : o.yaw, e = wrapPi(q - o.giro); o.k = damp(o.k, atiende ? 0 : 1, 3.5, h); if (Math.abs(e) > (atiende ? 0.5 : 0.02)) o.giro = wrapPi(o.giro + clamp(e * 3, -2.6, 2.6) * h); }
      const m = atiende ? wrapPi(w - o.giro) : 0, ok = Math.abs(m) < 1.6; o.mira = damp(o.mira, ok ? clamp(m, -1.0, 1.0) : 0, 4, h); o.miraY = damp(o.miraY, atiende && ok ? clamp((o.r.root.scale.y * 1.6 - 1.6) / Math.max(1, D), -0.2, 0.3) : 0, 4, h);
      if (atiende && !o.vio) { o.vio = 1; if (!o.obra) o.sal = 0.01; } else if (D > 14) o.vio = 0; if (o.sal > 0) { o.sal += h / 1.9; if (o.sal >= 1) o.sal = 0; }
      const R = o.r, Q = o.P; quieto(R, Q, { t: o.t, id: o.id, mira: o.mira, miraY: o.miraY }); const M = {};
      if (o.k > 0.02 && o.obra) { const f = Math.floor(o.t / 5.5) % 3, u = (o.t / 5.5) % 1, s = smooth(0, 0.12, u) * (1 - smooth(0.88, 1, u)), y = o.obra === 2 ? 1.02 : 1.06, z = o.obra === 2 ? 0.42 : 0.4, v = Math.sin(o.t * (f === 1 ? 9 : 4)) * s; Q[13] += 0.32 * o.k; M.L = [0.16 - 0.03 * v * (f === 2), y, z + 0.02 * v * (f === 2), o.k, 0.7]; M.R = [-0.14 + (f === 0 ? 0.05 * v : 0), y + (f === 1 ? 0.02 * v : 0.02 * s), z + (f === 2 ? 0.05 * v : 0.02), o.k, 0.8]; }
      else if (o.sal > 0) { const u = o.sal, k = smooth(0, 0.22, u) * (1 - smooth(0.74, 1, u)), b = Math.sin(u * 21) * 0.045 * k; M.R = [-0.36 + b, 1.0 + 0.44 * k, 0.12 + 0.12 * k, k, 0.05]; }
      else if (atiende && D < 2.6) { const b = Math.sin(o.t * 0.9 + o.id); M.L = [0.17, 1.06, 0.33, 0.9, 0.25]; M.R = [-0.17 + 0.03 * b, 1.06 + Math.max(0, b) * 0.05, 0.34, 0.9, 0.25]; }
      o.kM = damp(o.kM || 0, M.L || M.R ? 1 : 0, 6, h); if (M.L || M.R) o.M = M; if (o.kM > 0.02 && o.M) { const H = {}; for (const e of ['L', 'R']) if (o.M[e]) H[e] = [...o.M[e].slice(0, 3), o.M[e][3] * o.kM, o.M[e][4]]; alcanza(R, Q, H); }
      R.root.rotation.y = o.giro; R.aplica(Q);
    }
  }
}
