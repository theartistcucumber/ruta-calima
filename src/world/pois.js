// Lugares: taller, tienda, concesionario, gasolineras, bares, miradores y campings.
import { TOWN, VILLAGE, VENTA, LAKE, FARO, coast } from './geo.js';
import { clamp } from './noise.js';

export const KIND = {
  taller: { label: 'Taller', color: '#ffb02e', icon: 'M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z' },
  tienda: { label: 'Equipaje', color: '#37c6b0', icon: 'M17 6h-2V3H9v3H7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zM10.500 4.500h3V6h-3z' },
  concesionario: { label: 'Concesionario', color: '#ff5a3c', icon: 'M5 11a5 5 0 1 0 5 5h2a5 5 0 0 1 2-4l-2-5h3V5h-5l1 2H8L6 5H2v2h3l2 2.200A5 5 0 0 0 5 11zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm14-8a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6z' },
  ocasion: { label: 'Motos de ocasión', color: '#c79bff', icon: 'M12 4a8 8 0 0 1 7.400 5H22l-4 5-4-5h2.200A5 5 0 0 0 7.300 10H4.300A8 8 0 0 1 12 4zM6 10l4 5H7.800a5 5 0 0 0 8.900-1h3A8 8 0 0 1 4.600 15H2z' },
  gas: { label: 'Gasolinera', color: '#5fb0ff', icon: 'M19.800 7.200L16 3.500 15 4.500l2 2c-1 .4-1.600 1.300-1.600 2.300a2.500 2.500 0 0 0 3.500 2.300V18a1 1 0 1 1-2 0v-4a2 2 0 0 0-2-2h-1V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16h10v-7.500h1.500V18a2.500 2.500 0 0 0 5 0V9c0-.7-.2-1.300-.7-1.800zM12 10H6V5h6z' },
  bar: { label: 'Bar motero', color: '#ffd23f', icon: 'M4 3h14v5h2a3 3 0 0 1 0 8h-2.300A6 6 0 0 1 12 20H9a5 5 0 0 1-5-5zm14 7v4h1.800a1.500 1.500 0 0 0 0-4zM3 21h16v2H3z' },
  mirador: { label: 'Mirador', color: '#e9e4d8', icon: 'M12 5C7 5 2.700 8.100 1 12c1.700 3.900 6 7 11 7s9.300-3.100 11-7c-1.700-3.900-6-7-11-7zm0 11.500a4.500 4.500 0 1 1 0-9 4.500 4.500 0 0 1 0 9zm0-7a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z' },
  plaza: { label: 'Plaza', color: '#f3f1ea', icon: 'M12 2l5 5v3h3v11h-6v-5h-4v5H4V10h3V7zm0 3.200L9 8v2h6V8z' },
  camping: { label: 'Camping', color: '#8bd450', icon: 'M12 3L1 21h22zm0 5l6 11h-3l-3-6-3 6H6z' },
};

export function computePois(w) {
  const R = Object.fromEntries(w.roads.map((r) => [r.id, r])), out = [];
  const at = (id, name, type, road, i, side, r, x = {}) => {
    const q = R[road]; i = clamp(Math.round(i), 0, q.m - 1); const off = q.hw + (x.gap ?? 3) + r;
    if (!side) { const e = [-1, 1].map((s) => Math.abs(w.raw(q.xs[i] - q.tz[i] * s * off, q.zs[i] + q.tx[i] * s * off) - q.ys[i])); side = e[0] < e[1] ? -1 : 1; }
    const nx = -q.tz[i] * side, nz = q.tx[i] * side; out.push({ id, name, type, x: q.xs[i] + nx * off, z: q.zs[i] + nz * off, y: q.ys[i], yaw: Math.atan2(-nx, -nz), r, road, i, side, pave: x.pave ?? 1, rx: q.xs[i], rz: q.zs[i], town: !!x.town });
  };
  const by = (r, f) => { let b = 1e9, k = 0; for (let i = 0; i < R[r].m; i++) { const v = f(R[r], i); if (v < b) { b = v; k = i; } } return k; };
  const near = (r, x, z) => by(r, (q, i) => (q.xs[i] - x) ** 2 + (q.zs[i] - z) ** 2), F = (r, f) => R[r].m * f;
  at('conc', 'Motos Calima', 'concesionario', 'c1', F('c1', 0.63), -1, 13, { town: 1 });
  at('taller', 'Taller Hermanos Ruiz', 'taller', 'c2', F('c2', 0.36), 1, 11, { town: 1 });
  at('tienda', 'Ruta y Equipaje', 'tienda', 'puerto', 95, 1, 11, { town: 1 });
  at('gas1', 'Gasolinera del Puerto', 'gas', 'costera', near('costera', 175, 1750), -1, 14, { town: 1 });
  at('gas2', 'Gasolinera Espejo', 'gas', 'lago', near('lago', VILLAGE.x - 40, VILLAGE.z - 100) + 26, 0, 14);
  at('gas3', 'Gasolinera El Cruce', 'gas', 'barranco', 60, 0, 14);
  at('bar1', 'Bar La Curva', 'bar', 'lago', near('lago', VILLAGE.x - 40, VILLAGE.z - 100) - 22, 0, 14);
  at('bar2', 'Venta El Cruce', 'bar', 'puerto', R.puerto.m - 34, 0, 15);
  at('bar3', 'Chiringuito Poniente', 'bar', 'costera', near('costera', -1450, 1500), 1, 13);
  at('mir1', 'Mirador del Águila', 'mirador', 'puerto', by('puerto', (q, i) => -q.ys[i]), 0, 11);
  at('mir2', 'Mirador del Lago', 'mirador', 'lago', near('lago', LAKE.x + 420, LAKE.z + 180), 0, 11);
  at('mir3', 'Mirador Barranco Rojo', 'mirador', 'barranco', F('barranco', 0.47), 0, 11);
  at('mir4', 'Balcón de los Buitres', 'mirador', 'buitres', by('buitres', (q, i) => -q.ys[i]), 0, 10, { pave: 0 });
  at('mir5', 'Mirador de Villa Espejo', 'mirador', 'lago', 1800, -1, 12.5, { pave: 0, gap: 1.5 });
  if (R.ribera) at('mir6', 'Embarcadero de la Ribera', 'mirador', 'ribera', 636, 1, 6.5, { pave: 0, gap: 0.6 });
  if (R.villa) { const q = R.villa, i = 172, x = -858, z = -1425; out.push({ id: 'plaza', name: 'Plaza de Villa Espejo', type: 'plaza', x, z, y: q.ys[i] + 0.05, yaw: Math.atan2(q.xs[i] - x, q.zs[i] - z), r: 14, road: 'villa', i, side: 1, pave: 1, rx: q.xs[i], rz: q.zs[i], town: false, iglesia: { x: -864, z: -1452.5, y: q.ys[i] + 0.05, yaw: 0.22 } }); }
  out.push({ id: 'faro', name: 'Faro de Levante', type: 'mirador', x: FARO.x, z: FARO.z, y: FARO.h, yaw: Math.PI, r: 26, road: 'costera', i: R.costera.m - 1, side: 1, pave: 1, rx: R.costera.xs[R.costera.m - 1], rz: R.costera.zs[R.costera.m - 1] });
  at('camp1', 'Camping Lago Espejo', 'camping', 'lago', near('lago', LAKE.x - 420, LAKE.z), -1, 19, { pave: 0 });
  at('camp2', 'Acampada Poniente', 'camping', 'costera', near('costera', -2560, 1500), -1, 18, { pave: 0 });
  at('camp3', 'Pinar de los Buitres', 'camping', 'buitres', F('buitres', 0.24), 0, 17, { pave: 0 });
  at('camp4', 'Campamento Cañón', 'camping', 'buitres', F('buitres', 0.74), 0, 17, { pave: 0 });
  at('camp5', 'Claro del Encinar', 'camping', 'encinar', F('encinar', 0.42), 0, 16, { pave: 0 });
  at('ocasion', 'Segunda Vuelta', 'ocasion', 'c1', F('c1', 221 / 323), 1, 12, { town: 1 });
  return out;
}
export function applyPads(w, pois, N, CELL, HALF) {
  for (const p of pois) { if (p.town) continue; const q = Math.ceil((p.r + 26) / CELL), ci = Math.round((p.x + HALF) / CELL), cj = Math.round((p.z + HALF) / CELL);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const a = ci + i, b = cj + j; if (a < 0 || b < 0 || a >= N || b >= N) continue; const k = b * N + a, d = Math.hypot(a * CELL - HALF - p.x, b * CELL - HALF - p.z); const t = clamp((d - p.r - 2) / 22), s = (1 - t * t * (3 - 2 * t)) * clamp((w.roadDist[k] - 3) / 4); w.H[k] += (p.y - 0.1 - w.H[k]) * s; w.padMask[k] = Math.max(w.padMask[k], clamp((p.r + 1 - d) / 5) * 255); w.padPave[k] = p.pave; } }
}
