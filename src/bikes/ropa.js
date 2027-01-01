// Equipación del piloto: catálogo, armario y cómo se traduce cada prenda a la malla. Una prenda se guarda como «modelo:color».
import { JACKETS } from './catalog.js';
const M = JACKETS, osc = (h) => { const n = parseInt(h.slice(1), 16), f = (x) => Math.pow(x / 255, 2.2); return f(n >> 16) * 0.3 + f((n >> 8) & 255) * 0.55 + f(n & 255) * 0.15 > 0.12; };
export const PIEZAS = [['casco', 'Cascos', 'Casco'], ['chaqueta', 'Chaquetas', 'Chaqueta'], ['pantalon', 'Pantalones', 'Pantalón'], ['guantes', 'Guantes', 'Guantes'], ['botas', 'Botas', 'Botas']];
// e: forma y tejido de la prenda; pro: protección; com: comodidad (de 1 a 5)
export const ROPA = {
  casco: [
    { id: 'apice', n: 'Ápice', d: 'Integral de circuito, con alerón trasero.', p: 320, e: 0, pro: 5, com: 3, cols: M.map((j) => [j[0], j[2], osc(j[1]) ? '#15171a' : j[1], osc(j[1]) ? j[1] : '#e6e6e2']) },
    { id: 'vereda', n: 'Vereda', d: 'De aventura, con visera y mentonera alta.', p: 390, e: 1, pro: 4, com: 4, cols: [['Blanco y naranja', '#e4e3dd', '#e8641b', '#17191c'], ['Arena', '#a8946c', '#3a3630', '#e6e0d0'], ['Grafito y lima', '#2b2f34', '#b9d419', '#0e0f11'], ['Azul', '#214a86', '#e4e3dd', '#0f1216']] },
    { id: 'alcor', n: 'Alcor', d: 'Modular de viaje, liso y silencioso.', p: 460, e: 2, pro: 4, com: 5, cols: [['Plata', '#aab0b6', '#17191c', '#5a6066'], ['Negro mate', '#16181b', '#16181b', '#3a3e44'], ['Azul noche', '#16294a', '#0f1216', '#8f9aa8'], ['Blanco', '#e6e5df', '#17191c', '#9aa0a6']] },
  ],
  chaqueta: [
    { id: 'cuero', n: 'Ápice', d: 'Cuero de circuito con joroba y protecciones.', p: 520, e: 0, pro: 5, com: 2, cols: M.map((j) => [j[0], j[1], j[2]]) },
    { id: 'cordura', n: 'Meseta', d: 'Cordura de viaje con bolsillos y reflectantes.', p: 340, e: 1, pro: 4, com: 5, cols: [['Arena', '#857c6a', '#24272b'], ['Gris', '#6a6f75', '#1a1c1f'], ['Alta visibilidad', '#24272b', '#b9d419'], ['Azul', '#263448', '#22262b']] },
    { id: 'clasica', n: 'Faro', d: 'Cazadora de cuero encerado, acolchada en hombros y codos.', p: 280, e: 2, pro: 3, com: 4, cols: [['Marrón', '#3b2719', '#a8977a'], ['Negra', '#141518', '#bdb8ac'], ['Burdeos', '#3a1417', '#c9c2b2']] },
  ],
  pantalon: [
    { id: 'cuero', n: 'Ápice', d: 'Cuero elástico con deslizaderas.', p: 380, e: 0, pro: 5, com: 2, cols: M.map((j) => [j[0], osc(j[1]) ? '#1c1f24' : j[1], j[2]]) },
    { id: 'cordura', n: 'Meseta', d: 'Rodilleras, bolsillos y perneras por fuera de la bota.', p: 220, e: 1, pro: 4, com: 5, cols: [['Negro', '#1d2024', '#3a3e44'], ['Arena', '#857c6a', '#24272b'], ['Gris', '#565b61', '#1a1c1f']] },
    { id: 'vaquero', n: 'Faro', d: 'Tejano reforzado con aramida.', p: 130, e: 2, pro: 2, com: 4, cols: [['Azul', '#2c3543', '#a87f4e'], ['Negro', '#191b1f', '#33363b'], ['Lavado', '#66717e', '#a87f4e']] },
  ],
  guantes: [
    { id: 'pista', n: 'Ápice', d: 'Cuero, con nudillera rígida y puño largo.', p: 110, e: 0, pro: 5, com: 2, cols: [['Negro', '#141518', '#0c0c0c']] },
    { id: 'viaje', n: 'Meseta', d: 'Impermeables, con puño ajustable.', p: 75, e: 1, pro: 4, com: 4, cols: [['Negro y gris', '#1a1c1f', '#6a6f75'], ['Arena', '#7c6c4c', '#24272b'], ['Negro y lima', '#1a1c1f', '#b9d419']] },
    { id: 'corto', n: 'Faro', d: 'Cuero fino y corto, para el verano.', p: 45, e: 2, pro: 2, com: 5, cols: [['Marrón', '#4a2a17', '#2c180d'], ['Negro', '#17181b', '#0c0c0c'], ['Camel', '#96693a', '#5a3b1c']] },
  ],
  botas: [
    { id: 'pista', n: 'Ápice', d: 'Caña alta, con espinillera y talonera.', p: 260, e: 0, pro: 5, com: 2, cols: M.map((j) => [j[0], '#141416', j[2]]) },
    { id: 'aventura', n: 'Vereda', d: 'Caña alta de cuero con tres hebillas y suela de taco.', p: 290, e: 1, pro: 5, com: 3, cols: [['Marrón', '#4b2f1b', '#1a1b1d'], ['Negra', '#191a1c', '#3a3d41'], ['Arena', '#8a7450', '#2c2a26']] },
    { id: 'urbana', n: 'Faro', d: 'Zapatilla de cuero con tobillera oculta.', p: 140, e: 2, pro: 2, com: 5, cols: [['Negra', '#1a1b1d', '#d8d5cc'], ['Marrón', '#4b2f1b', '#d8d5cc'], ['Blanca', '#d9d7cf', '#b9b6ad']] },
  ],
};
export const INICIO = { casco: 'apice:0', chaqueta: 'cuero:0', pantalon: 'cuero:0', guantes: 'pista:0', botas: 'pista:0' };
export const prenda = (t, k) => { const [id, c] = String(k || '').split(':'), m = ROPA[t]?.find((x) => x.id === id); return m && m.cols[+c || 0] ? { m, c: +c || 0, col: m.cols[+c || 0], k: id + ':' + (+c || 0) } : null; };
// limpia lo que llega de una partida guardada o de otra persona en la red. null = sin esa prenda
export const sanaRopa = (r) => { const o = {}; for (const [t] of PIEZAS) o[t] = r && r[t] === null && t !== 'casco' ? null : prenda(t, r?.[t])?.k ?? INICIO[t]; return o; };
export const sanaArmario = (L, r) => { const o = {}; for (const [t] of PIEZAS) { const s = new Set([INICIO[t]]); for (const k of [...(L?.[t] || []), r?.[t]]) { const q = prenda(t, k); if (q) s.add(q.k); } o[t] = [...s]; } return o; };
// el equipo antiguo de una sola pieza («chaqueta 0 a 5») pasa a sus cinco prendas, y todos sus colores quedan en el armario
export const deChaqueta = (i) => { i = M[i] ? i : 0; return { casco: 'apice:' + i, chaqueta: 'cuero:' + i, pantalon: 'cuero:' + i, guantes: 'pista:0', botas: 'pista:' + i }; };
export const armarioViejo = () => { const t = M.map((_, i) => i); return { casco: t.map((i) => 'apice:' + i), chaqueta: t.map((i) => 'cuero:' + i), pantalon: t.map((i) => 'cuero:' + i), guantes: ['pista:0'], botas: t.map((i) => 'pista:' + i) }; };
export const media = (r, q) => { let a = 0; const w = { casco: 0.3, chaqueta: 0.3, pantalon: 0.2, guantes: 0.08, botas: 0.12 }; for (const [t] of PIEZAS) a += (prenda(t, r[t])?.m[q] || (q === 'com' ? 3 : 0)) * w[t]; return a; };
export const ropaAzar = (cat) => { const f = (t, L) => { const id = L[Math.floor(Math.random() * L.length)], m = ROPA[t].find((x) => x.id === id); return m.id + ':' + Math.floor(Math.random() * m.cols.length); }; if (cat === 'sport') { const i = Math.floor(Math.random() * M.length); return deChaqueta(i); } const tr = cat === 'trail'; return { casco: f('casco', tr ? ['vereda', 'vereda', 'alcor'] : ['apice', 'alcor', 'alcor']), chaqueta: f('chaqueta', tr ? ['cordura'] : ['clasica', 'cordura', 'cuero']), pantalon: f('pantalon', tr ? ['cordura'] : ['vaquero', 'vaquero', 'cordura']), guantes: f('guantes', tr ? ['viaje'] : ['corto', 'pista']), botas: f('botas', tr ? ['aventura'] : ['urbana', 'pista']) }; };
