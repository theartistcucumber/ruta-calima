// Estado de cada rueda de una moto concreta: presión, desgaste, cubierta, pinchazo, arreglo provisional y llanta.
// Todos los números de este archivo son parámetros del juego, no datos de un fabricante.
import { clamp, smooth } from '../world/noise.js';
import { bikeById, PARTS } from './catalog.js';

export const EJES = ['d', 't'], EJE = { d: 'delantera', t: 'trasera' };
const NOM = { sport: [2.5, 2.9], naked: [2.5, 2.9], trail: [2.5, 2.9], scooter: [2.1, 2.3] }; // bar en frío
export const nominal = (id, e) => NOM[bikeById(id).cat][e === 'd' ? 0 : 1];
// por cubierta (mismo orden que PARTS.ruedas): kilómetros que dura, lo fácil que se pincha y precio de una rueda
export const CUB = PARTS.ruedas.opts.map((o, i) => ({ n: o.n, vida: [260, 150, 220, 130][i], pin: [1, 1.15, 0.8, 0.6][i], p: [118, 170, 155, 165][i] }));
// cuánto expone cada suelo a un pinchazo, tomando el asfalto como 1
export const EXPO = { asphalt: 1, paved: 1.1, pintura: 1, metal: 1.2, grava: 4, dirt: 2.6, grass: 2, sand: 1, water: 0.5 };
// kilómetros de asfalto entre pinchazos, de media, con cubiertas nuevas. Cero: no hay pinchazos
export const FREC = { nunca: 0, raros: 700, normales: 320, frecuentes: 70 };
export const GRACIA = 8000; // metros sin poder volver a pinchar después de una avería o de una reparación
// clase de avería: segundos en perder dos tercios del aire y si se arregla en la cuneta
export const AVERIA = {
  clavo: { n: 'Clavo en la banda de rodadura', tau: 190, kit: 1 },
  corte: { n: 'Corte en el flanco', tau: 16, kit: 0 },
  llanta: { n: 'La llanta doblada pierde aire', tau: 260, kit: 0 },
};
const r3 = (v) => Math.round(v * 1000) / 1000, sorteo = (az) => r3(-Math.log(1 - Math.min(0.9999, az())));
const una = (id, e, tipo = 0) => ({ tipo, p: nominal(id, e), w: 0, m: 0, pin: null, rep: 0, ll: 0 });
export const ruedasNuevas = (id, tipo = 0, az = Math.random) => ({ d: una(id, 'd', tipo), t: una(id, 't', tipo), ex: 0, um: sorteo(az), gr: GRACIA });
const fin = (v, d) => (Number.isFinite(v) ? v : d);
export function sanaRuedas(R, id, tipo = 0) {
  if (!R || typeof R !== 'object') return ruedasNuevas(id, tipo); const o = { ex: Math.max(0, fin(R.ex, 0)), um: fin(R.um, 0) > 0 ? Math.min(12, R.um) : sorteo(Math.random), gr: clamp(fin(R.gr, 0), 0, GRACIA) };
  for (const e of EJES) { const q = R[e] || {}, k = q.pin && AVERIA[q.pin.k] ? { k: q.pin.k, m: Math.max(0, fin(q.pin.m, 0)) } : null; o[e] = { tipo: clamp(Math.floor(fin(q.tipo, tipo)), 0, CUB.length - 1), p: clamp(fin(q.p, nominal(id, e)), 0, nominal(id, e) * 1.15), w: clamp(fin(q.w, 0)), m: Math.max(0, fin(q.m, 0)), pin: k, rep: q.rep ? 1 : 0, ll: clamp(fin(q.ll, 0)) }; } return o;
}

// Metros rodados. s: { sf, sr superficies; slF, slR deslizamiento; v; frec }. Devuelve la rueda que se acaba de pinchar, o null.
// La suerte se echa una sola vez por avería: se fija cuánta exposición aguanta la moto y se va gastando con cada metro.
export function rueda(R, id, metros, s, az = Math.random) {
  if (!(metros > 0)) return null; let H = 0; const h = {};
  for (const e of EJES) { const q = R[e], c = CUB[q.tipo], sup = e === 'd' ? s.sf : s.sr, sl = e === 'd' ? s.slF : s.slR, bajo = 1 - smooth(0.45, 0.85, q.p / nominal(id, e)); q.m += metros; q.w = Math.min(1, q.w + (metros / (c.vida * 1000)) * (e === 't' ? 1.25 : 0.8) * (1 + 2.5 * bajo + Math.min(24, (sl || 0) * 30))); q.p = Math.max(0, q.p - (metros / 1000) * 0.0012); h[e] = q.pin ? 0 : (EXPO[sup] ?? 1) * c.pin * (1 + 3 * smooth(0.55, 1, q.w)) * (1 + 1.5 * bajo) * (q.rep && s.v > 29 ? 6 : 1) * (e === 't' ? 0.65 : 0.35); H += h[e]; }
  if (R.gr > 0) { R.gr = Math.max(0, R.gr - metros); return null; } const media = FREC[s.frec] ?? FREC.normales; if (!media || !H) return null;
  R.ex += (metros / (media * 1000)) * H; if (R.ex < R.um) return null; const e = az() * H < h.d ? 'd' : 't', q = R[e], corte = az() < (q.w > 0.75 ? 0.4 : 0.12) + ((e === 'd' ? s.sf : s.sr) === 'grava' ? 0.2 : 0); pincha(R, e, corte ? 'corte' : 'clavo', az); return e;
}
// Provoca una avería concreta: la usan el sorteo, los golpes y las pruebas
export function pincha(R, e, k = 'clavo', az = Math.random) { const q = R[e]; if (!q || q.pin || !AVERIA[k]) return false; q.pin = { k, m: Math.round(q.m) }; q.rep = 0; R.ex = 0; R.um = sorteo(az); R.gr = GRACIA; return true; }
// Golpe seco contra una rueda: g de 0 a 1. Dobla la llanta y, si es fuerte, corta la cubierta o la deja perdiendo aire
export function golpe(R, e, g, az = Math.random) { const q = R[e]; if (!(g > 0.02)) return null; q.ll = Math.min(1, q.ll + g); if (!q.pin && q.ll > 0.45) return pincha(R, e, g > 0.6 ? 'corte' : 'llanta', az) ? e : null; return null; }
// El aire se escapa con el tiempo, no con los metros. Un arreglo provisional también pierde, muy despacio
export function escapa(R, dt) { for (const e of EJES) { const q = R[e], tau = q.pin ? AVERIA[q.pin.k].tau : q.rep ? 5400 : 0; if (tau) { q.p *= Math.exp(-dt / tau); if (q.p < 0.03) q.p = 0; } } }
// Lo que nota la conducción: agarre, resistencia, dureza vertical, tardanza en reaccionar y rigidez de lado
export function efecto(q, id, e, wet = 0) { const n = clamp(q.p / nominal(id, e)), b = 1 - smooth(0.22, 0.82, n), g = smooth(0.6, 1, q.w); return { b, mu: (1 - 0.3 * b) * (1 - 0.1 * g - 0.14 * g * clamp(wet)), roda: 0.012 * b + 0.05 * b * b, k: 1 - 0.7 * b, rel: 1 + 2.2 * b, rig: 1 - 0.42 * b, sal: q.ll }; }
export const NADA = { b: 0, mu: 1, roda: 0, k: 1, rel: 1, rig: 1, sal: 0 };
// 0 bien, 1 conviene mirarla, 2 hay que parar
export const alerta = (q, id, e) => { const n = q.p / nominal(id, e); return n < 0.5 ? 2 : n < 0.8 || q.pin || q.w > 0.92 ? 1 : 0; };
export const bar = (p) => p.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' bar';
export const gastado = (q) => Math.round(q.w * 100) + ' %';
// lo que se ve al agacharse a mirar
export function inspecciona(q, id, e) { const L = [], n = nominal(id, e); if (q.pin) L.push(AVERIA[q.pin.k].n); else if (q.rep) L.push('Mecha provisional puesta. Hay que revisarla en el taller'); if (q.ll > 0.45) L.push('Llanta doblada'); else if (q.ll > 0.08) L.push('Un golpe en el borde de la llanta'); if (q.w > 0.92) L.push('Dibujo agotado'); else if (q.w > 0.6) L.push('Dibujo bajo'); if (!q.pin && q.p < n * 0.92) L.push('Le falta aire'); return L.length ? L : ['Todo en orden']; }
export const arreglable = (q) => !!q.pin && !!AVERIA[q.pin.k].kit;
// Mecha y aire de bombona: rueda, pero la incidencia sigue abierta hasta el taller
export function parchea(R, id, e) { const q = R[e]; if (!arreglable(q)) return false; q.pin = null; q.rep = 1; q.p = r3(nominal(id, e) * 0.88); R.gr = GRACIA; return true; }
export function infla(R, id, e) { R[e].p = nominal(id, e); }
// Trabajos de taller
export function cambiaCubierta(R, id, e, tipo = R[e].tipo) { const l = R[e].ll; R[e] = una(id, e, tipo); R[e].ll = l; if (l > 0.45) R[e].pin = { k: 'llanta', m: 0 }; }
export function arreglaLlanta(R, id, e) { const q = R[e]; q.ll = 0; if (q.pin?.k === 'llanta') { q.pin = null; q.p = nominal(id, e); } }
export function vulcaniza(R, id, e) { const q = R[e]; if (q.pin && q.pin.k !== 'clavo') return false; q.pin = null; q.rep = 0; q.p = nominal(id, e); return true; }
