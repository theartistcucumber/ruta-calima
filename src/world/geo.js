// Geografía natural de la región (sin carreteras). x = este, z = sur.
import { fbm, ridged, noise, clamp, lerp, smooth } from './noise.js';

// Playa urbana: tramo de costera (x) donde el paseo da a la arena; [fuera, dentro, dentro, fuera]
export const BEACH = [-792, -742, 167, 217];
export const SIZE = 6144, CELL = 4, N = SIZE / CELL + 1, HALF = SIZE / 2;
export const TOWN = { x: -300, z: 1490, r: 430, h: 6 };
export const LAKE = { x: -1330, z: -1080, r: 330, h: 168 };
export const VILLAGE = { x: -800, z: -1420, r: 150, h: 175 };
export const CASCO = { x: -862, z: -1431, r: 66 }; // casco de Villa Espejo
export const VENTA = { x: 1650, z: -820, r: 120, h: 150 };
export const FARO = { x: 2640, z: 1560, h: 46 };

export const coast = (x) => 1700 + 230 * Math.sin(x * 0.0011 + 0.6) + 120 * Math.sin(x * 0.0027 + 2) + 34 * noise(x * 0.004, 7.7);

// Ría: entrada de mar que cruza el puente de la costera.
export function inlet(x, z) {
  const zc = coast(1010);
  const cx = 1010 + 60 * Math.sin((z - zc) * 0.006) + 14 * noise(z * 0.01, 3);
  const w = lerp(20, 105, smooth(zc - 900, zc, z));
  if (z < zc - 900) return 0;
  return smooth(w + 70, w, Math.abs(x - cx)) * smooth(zc - 900, zc - 700, z);
}
// Lago Espejo. La orilla es una suma de cápsulas de agua [x, z, x, z, radio, radio] a la que se restan penínsulas e islotes.
const AGUA = [[-1060, -1075, -770, -1120, 150, 140], [-760, -1130, -712, -1335, 118, 58], [-840, -1000, -705, -905, 105, 62], [-1090, -1290, -985, -1415, 105, 44], [-1335, -1362, -1588, -1256, 74, 72], [-1588, -1256, -1694, -1130, 72, 66], [-1500, -930, -1585, -800, 105, 55], [-1190, -850, -1140, -765, 120, 42]];
export const GARGANTA = [[-1318, -1420, -1262, -1526, 34, 17], [-1262, -1526, -1212, -1700, 17, 4]]; // el arroyo entra en el lago por debajo de la carretera
const TIERRA = [[-812, -1450, -838, -1318, 92, 66], [-705, -1010, -716, -1022, 15, 11], [-1015, -1172, -1035, -1150, 25, 17], [-1140, -1268, -1146, -1262, 15, 13], [-1330, -745, -1290, -872, 60, 26]];
const SENDA = [[-640, -1385, -612, -1180], [-612, -1180, -602, -1040], [-602, -1040, -612, -890], [-612, -890, -690, -796], [-690, -796, -790, -838], [-1058, -775, -1135, -694], [-1135, -694, -1215, -690]].map((s) => [...s, 0, 0]); // repisa por la que va la pista de la ribera
export const LAGO = { x: -1180, z: -1165, r: 720, y: LAKE.h - 0.4 };
const cap = (x, z, [ax, az, bx, bz, ra, rb]) => { const dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(x - ax - dx * t, z - az - dz * t) - lerp(ra, rb, t); };
const smin = (a, b, k) => { const h = clamp(0.5 + (0.5 * (b - a)) / k); return lerp(b, a, h) - k * h * (1 - h); };
const garganta = (x, z) => Math.min(cap(x, z, GARGANTA[0]), cap(x, z, GARGANTA[1]));
const terraza = (x, z) => Math.min(cap(x, z, AGUA[4]), cap(x, z, AGUA[5]));
// Distancia a la orilla en metros (negativa dentro del agua)
export function lagoD(x, z) {
  if (Math.hypot(x - LAGO.x, z - LAGO.z) > LAGO.r + 170) return 999;
  const lx = x - LAKE.x, lz = z - LAKE.z, l = Math.hypot(lx, lz) + 1; let d = Math.hypot(lx, lz * 1.15) / (1 + 0.22 * fbm((lx / l) * 1.3 + 5, (lz / l) * 1.3 + 2, 3)) - LAKE.r;
  for (const c of AGUA) d = smin(d, cap(x, z, c), 34); for (const c of TIERRA) d = -smin(-d, cap(x, z, c), 16);
  const g = garganta(x, z); return smin(d + (8.5 * noise(x * 0.021, z * 0.021) + 3.6 * noise(x * 0.071 + 9, z * 0.071)) * smooth(0, 60, g), g + 2.2 * noise(x * 0.06, z * 0.06), 12);
}
export const enLago = (x, z) => lagoD(x, z) < 14;
function orilla(x, z, h) {
  const d = lagoD(x, z), L = LAGO.y; if (d > 900) return h; if (d < 0) { const e = -d; return L - 0.45 - Math.min(24, e * 0.13 + smooth(4, 40, e) * 7); }
  const g = garganta(x, z), p = cap(x, z, TIERRA[0]), t = terraza(x, z); let B = 62 + 22 * noise(x * 0.012, z * 0.012); B = lerp(17, B, smooth(6, 44, Math.max(-p, p))); B = lerp(21, B, smooth(4, 60, g));
  if (t < 190) h = lerp(Math.min(h, L + 3.7 + Math.max(0, t - 36) * 0.72), h, smooth(120, 190, t)); // terraza baja: la carretera pasa junto al agua
  let s = 1e9; for (const c of SENDA) s = Math.min(s, cap(x, z, c)); if (s < 150) h = Math.min(h, L + 5 + 1.5 * noise(x * 0.01, z * 0.01) + Math.max(0, s - 13) * (0.95 + 0.35 * noise(x * 0.017, z * 0.017)) + 0.03 * Math.max(0, s - 66) ** 2);
  return lerp(L - 0.45 + d * 0.1, Math.max(h, L + 1.3), smooth(1.5, B, d));
}
export const canyonMask = (x, z) => smooth(700, 1300, x + 220 * noise(x * 0.0012, z * 0.0012)) * smooth(420, -200, z + 340 * noise(x * 0.0016 + 5, z * 0.0016));

export function natural(x, z) {
  const c = coast(x), d = c - z;
  const headland = smooth(1500, 2500, x) * smooth(-10, 60, d);
  // fondo marino y playa
  let h;
  if (d < 0) h = -Math.pow(-d, 0.82) * 0.16 - 0.35;
  else h = lerp(0, 5, smooth(0, 130, d)) + d * 0.006;
  h = Math.max(h, -34);
  if (d > 0) {
    const hills = smooth(140, 800, d), mnt = smooth(750, 2700, d);
    h += (fbm(x * 0.0016, z * 0.0016, 5) * 0.5 + 0.5) * 95 * hills;
    h += fbm(x * 0.009, z * 0.009, 4) * 9 * hills;
    const r = ridged(x * 0.00062 + 4.2, z * 0.00062 + 1.1, 6);
    h += Math.pow(r, 1.5) * 640 * Math.pow(mnt, 1.15);
    h += mnt * 60;
    h += headland * (26 + 16 * fbm(x * 0.004, z * 0.004, 3)) * smooth(1400, 200, d);
  }
  // cañón: estratos en terraza
  const cm = canyonMask(x, z);
  if (cm > 0.001) {
    const step = 27, base = h * 0.62 + 34 + 40 * fbm(x * 0.0024 + 9, z * 0.0024, 4);
    const k = Math.floor(base / step), f = base / step - k;
    const t = (k + smooth(0.55, 0.95, f)) * step + fbm(x * 0.02, z * 0.02, 3) * 2.2;
    h = lerp(h, t, cm);
  }
  // lago de montaña
  const lx = x - LAKE.x, lz = z - LAKE.z;
  const lr = Math.hypot(lx, lz * 1.15) / (LAKE.r * (1 + 0.22 * fbm((lx / (Math.hypot(lx, lz) + 1)) * 1.3 + 5, (lz / (Math.hypot(lx, lz) + 1)) * 1.3 + 2, 3)));
  if (lr < 2.6) {
    const bowl = LAKE.h - 1 + Math.max(0, lr - 1) * 26;
    h = lerp(bowl, h, smooth(1.05, 2.6, lr));
  }
  for (const p of [TOWN, VILLAGE, VENTA]) {
    const r = Math.hypot(x - p.x, z - p.z);
    if (r < p.r * 2.2) h = lerp(h, p.h, (1 - smooth(p.r, p.r * 2.2, r)) * (p === TOWN ? smooth(24, 95, d) : 1));
  }
  h = orilla(x, z, h);
  if (h > 455) h = 455 + 95 * (1 - Math.exp((455 - h) / 95)); // cumbres gastadas, no agujas
  const fr = Math.hypot(x - FARO.x, z - FARO.z);
  if (fr < 160) h = lerp(FARO.h, h, smooth(45, 160, fr));
  const q = inlet(x, z);
  if (q > 0) h = lerp(h, Math.min(h, -9), q);
  return h;
}
