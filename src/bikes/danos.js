// Daños por pieza y por lado. Un golpe deja un grado de 0 a 1 en lo que ha tocado el suelo, según la forma de la moto; reparar una pieza no toca las demás.
import { clamp, smooth } from '../world/noise.js';
import { bikeById } from './catalog.js';

// base: precio de cambiarla en una moto de 10.000 €; pin: precio de dejarla como nueva sin cambiarla; fr: fragilidad; rot: grado a partir del que se rompe
export const PIEZA = {
  ret: { n: 'Retrovisor', base: 68, pin: 22, fr: 1.5, rot: 0.42, m: 'Roto' }, int: { n: 'Intermitente', base: 36, pin: 14, fr: 1.35, rot: 0.5, m: 'Roto' },
  man: { n: 'Maneta', base: 46, pin: 18, fr: 1.2, rot: 0.3, m: 'Doblada', mec: 1 }, con: { n: 'Puño y contrapeso', base: 34, pin: 16, fr: 1, rot: 0.85, m: 'Partido' },
  est: { n: 'Estribera', base: 92, pin: 28, fr: 0.9, rot: 0.75, m: 'Doblada' }, car: { n: 'Carenado', base: 260, pin: 135, fr: 1, rot: 0.55, m: 'Agrietado' },
  col: { n: 'Colín', base: 210, pin: 110, fr: 0.9, rot: 0.62, m: 'Agrietado' }, dep: { n: 'Depósito', base: 430, pin: 190, fr: 0.7, rot: 0.8, m: 'Abollado' },
  tap: { n: 'Tapa de motor', base: 175, pin: 60, fr: 0.85, rot: 0.8, m: 'Fisurada, pierde aceite', mec: 1 }, esc: { n: 'Escape', base: 390, pin: 85, fr: 0.95, rot: 0.8, m: 'Aplastado', mec: 1 },
  bas: { n: 'Basculante', base: 260, pin: 55, fr: 0.7, rot: 2 }, mal: { n: 'Maleta', base: 240, pin: 80, fr: 0.9, rot: 0.75, m: 'Abollada' }, def: { n: 'Defensa', base: 95, pin: 26, fr: 0.8, rot: 0.9, m: 'Doblada' },
  top: { n: 'Baúl', base: 180, pin: 70, fr: 0.9, rot: 0.75, m: 'Abollado' }, cup: { n: 'Cúpula', base: 135, pin: 48, fr: 1.05, rot: 0.6, m: 'Agrietada' }, far: { n: 'Faro', base: 330, pin: 75, fr: 0.9, rot: 0.62, m: 'Roto', mec: 1 },
  gua: { n: 'Guardabarros delantero', base: 115, pin: 60, fr: 1.05, rot: 0.55, m: 'Agrietado' }, rad: { n: 'Radiador', base: 300, pin: 110, fr: 0.9, rot: 0.6, m: 'Pierde líquido', mec: 1 }, hor: { n: 'Horquilla', base: 640, pin: 190, fr: 0.75, rot: 0.6, m: 'Desalineada', mec: 1 },
};
const DOS = ['ret', 'int', 'man', 'con', 'est', 'car', 'col', 'dep', 'tap', 'esc', 'bas', 'mal', 'def'], UNA = ['top', 'cup', 'far', 'gua', 'rad', 'hor'];
export const RANURAS = [null, ...DOS.flatMap((k) => [k + '.I', k + '.D']), ...UNA], NR = 40; // el orden es el que usa la gráfica
export const RAN = Object.fromEntries(RANURAS.map((k, i) => [k, i]).filter(([k]) => k !== 'null')), ranura = (p, x) => RAN[p] ?? RAN[p + (x >= 0 ? '.I' : '.D')] ?? 0;
const LADO = { I: ['izquierdo', 'izquierda'], D: ['derecho', 'derecha'] }, FEM = new Set(['maneta', 'estribera', 'tapa de motor', 'maleta', 'defensa', 'tapa lateral']);
export function nombre(k, id) {
  const [p, l] = k.split('.'), b = bikeById(id); if (!l) return PIEZA[p].n; if (p === 'man') return l === 'D' ? 'Maneta de freno' : b.gears > 1 ? 'Maneta de embrague' : 'Maneta de freno trasero';
  const n = p === 'car' && b.cat === 'naked' ? 'Tapa lateral' : p === 'dep' && b.cat === 'scooter' ? 'Escudo' : PIEZA[p].n; return n + ' ' + LADO[l][FEM.has(n.toLowerCase()) ? 1 : 0];
}
export const grado = (c, k) => { const d = c.dan?.[k]; return d ? Math.max(d[0], d[1], d[2] || 0) : 0; }; // [lado izquierdo o el suyo, de frente, lado derecho si la pieza es central]
export const roto = (c, k) => grado(c, k) >= PIEZA[k.split('.')[0]].rot;
export function estado(c, k) { const g = grado(c, k), P = PIEZA[k.split('.')[0]], cr = ['ret', 'int', 'cup', 'far'].includes(k.split('.')[0]), pl = ['man', 'tap', 'bas', 'est', 'rad', 'hor', 'def', 'con', 'esc', 'mal', 'top'].includes(k.split('.')[0]); return g < 0.02 ? 'Bien' : g >= P.rot ? P.m : g < 0.22 ? (cr ? 'Rayas ligeras' : 'Raspaduras leves') : cr ? 'Rayado' : g < 0.45 ? (pl ? 'Arañazos' : 'Pintura perdida') : pl ? 'Arañazos profundos' : 'Raspones hasta el plástico'; }
// Lo que cuesta. Una pieza rota se cambia; una marcada se lija, se pinta o se endereza
export function precio(c, k) { const P = PIEZA[k.split('.')[0]], g = grado(c, k), f = (bikeById(c.id).price / 10000) ** 0.55; if (g < 0.02) return 0; return Math.max(8, Math.round((g >= P.rot ? P.base : P.pin * (0.45 + 0.9 * g)) * f)); }
export const trabajo = (c, k) => (roto(c, k) ? 'Cambiar' : ['ret', 'int', 'cup', 'far'].includes(k.split('.')[0]) ? 'Pulir' : ['man', 'est', 'def', 'bas', 'rad', 'tap', 'hor', 'con', 'esc'].includes(k.split('.')[0]) ? 'Lijar y repasar' : 'Reparar y pintar');
export const danadas = (c) => Object.keys(c.dan || {}).filter((k) => grado(c, k) >= 0.02).sort((a, b) => RAN[a] - RAN[b]);

export function sanaDanos(D) { const o = {}; if (D && typeof D === 'object') for (const [k, v] of Object.entries(D)) if (RAN[k] && Array.isArray(v)) { const q = [0, 1, 2].map((i) => clamp(+v[i] || 0)); if (q[0] + q[1] + q[2] > 0) o[k] = q[2] ? q : q.slice(0, 2); } return o; }
const r3 = (v) => Math.round(v * 1000) / 1000;
export function suma(c, k, g, frente = 0) { const d = ((c.dan ||= {})[k] ||= [0, 0]); d[frente] = r3(1 - (1 - d[frente]) * (1 - clamp(g))); }

// ---- qué se marca en una caída ----
// roce[k] = [milímetros que le faltan para tocar el suelo tumbada de ese lado, milímetros que le faltan para tocar una pared de frente]
const DURO = { asphalt: 1, paved: 0.95, pintura: 0.8, metal: 0.7, grava: 0.8, dirt: 0.38, grass: 0.16, sand: 0.12, water: 0.02 };
// Fuerza del golpe (0 a 1) y desgaste por arrastre (0 a 1)
export const fuerza = (v, vn = 0) => clamp(0.17 + v * 0.0125 + vn * 0.03), lija = (d, suelo) => 1 - Math.exp((-d * (DURO[suelo] ?? 0.4)) / 7);
export const profundidad = (F, A) => 5 + 34 * F + 30 * A; // milímetros que se hunde el perfil contra el suelo
// inc: { lado: 'I'|'D', v, vn frontal, d metros de arrastre, suelo }. Devuelve los grados que tocarían, sin aplicarlos
export function reparto(roce, inc, gear = []) {
  const F = fuerza(inc.v, inc.vn), A = lija(inc.d, inc.suelo), H = profundidad(F, A), def = gear.includes('defensas') ? 0.6 : 1, blando = 0.45 + 0.55 * (DURO[inc.suelo] ?? 0.4), G = {};
  for (const [k, [l, f]] of Object.entries(roce)) {
    const [p, s] = k.split('.'), P = PIEZA[p]; let g = 0, h = 0; if ((!s || s === inc.lado) && l < H && inc.lado) g = Math.min(0.97, (1 - l / H) ** 0.75 * P.fr * (0.5 * F * blando + 0.55 * A) * (s ? 1 : 0.75));
    if (inc.vn > 1.5) { const B = 25 + inc.vn * 14; if (f < B) h = Math.min(0.97, (1 - f / B) * P.fr * clamp(inc.vn * 0.055)); } // choque de frente
    if (PIEZA[p].mec && p !== 'man') { g *= def; h *= def; } if (g >= 0.02 || h >= 0.02) G[k] = s || inc.lado !== 'D' ? [r3(g), r3(h)] : [0, r3(h), r3(g)];
  }
  // lo que no se ve en el perfil pero recibe el golpe de frente
  if (inc.vn > 3) { const q = clamp((inc.vn - 3) * 0.06) * def; const f = (k, v) => { G[k] ||= [0, 0]; G[k][1] = r3(Math.max(G[k][1], v)); }; f('hor', q * 0.9); if (inc.vn > 5) f('rad', q * 0.85); } return G;
}
export function aplica(c, G, base = {}) { c.dan ||= {}; for (const [k, q] of Object.entries(G)) { const b = base[k] || [], n = Math.max(q.length, b.length); c.dan[k] = Array.from({ length: n }, (_, i) => r3(1 - (1 - (b[i] || 0)) * (1 - (q[i] || 0)))); } return resume(c); }
export function repara(c, k) { if (c.dan) delete c.dan[k]; resume(c); }
// Solo lo mecánico cambia cómo va la moto
export function efectos(c) {
  const g = (k) => grado(c, k), s = (k, a, b = 1) => smooth(a, b, g(k)); const pot = (1 - 0.34 * s('rad', 0.5)) * (1 - 0.1 * Math.max(s('tap.I', 0.7), s('tap.D', 0.7))) * (1 - 0.06 * Math.max(s('esc.I', 0.7), s('esc.D', 0.7)));
  return { pot, fre: (1 - 0.2 * s('man.D', 0.28)) * (1 - 0.1 * s('hor', 0.5)), dir: 1 - 0.22 * s('hor', 0.5), faro: g('far') >= PIEZA.far.rot ? 0.25 : 1 };
}
const PESO = { rad: 3, hor: 3, tap: 1.6, man: 1.2, far: 1.2, esc: 1.2 };
export function resume(c) { let a = 1; for (const k of Object.keys(c.dan || {})) a *= 1 - 0.13 * (PESO[k.split('.')[0]] || 1) * grado(c, k) ** 1.2; return (c.damage = r3(clamp(1 - a))); }
// Una partida antigua solo guardaba un porcentaje: se reparte una vez entre piezas, siempre igual para la misma moto
export function danosViejos(d, semilla = 0) { const o = {}; if (!(d > 0.01)) return o; const l = semilla % 2 ? 'I' : 'D', p = (k, g) => (o[k] = [r3(clamp(g)), 0]); p('con.' + l, d * 0.9); p('est.' + l, d * 0.8); p('tap.' + l, d); p('man.' + l, d * 0.8); if (d > 0.15) { p('car.' + l, d * 0.7); p('ret.' + l, d * 1.1); } if (d > 0.35) { p('rad', d); p('col.' + l, d * 0.6); } return o; }
