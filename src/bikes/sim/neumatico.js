// Neumático: deslizamiento longitudinal y lateral combinados con saturación progresiva, empuje por caída y sensibilidad a la carga.
// Superficies: [agarre en seco, agarre empapado, pico longitudinal, pico lateral (rad), agarre deslizando, resistencia a rodar, micro-relieve (m)]
export const SUELO = {
  asphalt: [1.0, 0.66, 0.11, 0.125, 0.8, 0.013, 0.0012],
  paved: [0.9, 0.52, 0.12, 0.13, 0.76, 0.015, 0.0022],
  pintura: [0.9, 0.36, 0.09, 0.11, 0.66, 0.012, 0.0008],
  metal: [0.6, 0.26, 0.07, 0.09, 0.62, 0.012, 0.001],
  grava: [0.5, 0.48, 0.32, 0.36, 0.94, 0.085, 0.009],
  dirt: [0.6, 0.46, 0.26, 0.3, 0.92, 0.03, 0.007],
  grass: [0.5, 0.33, 0.24, 0.28, 0.88, 0.055, 0.011],
  sand: [0.42, 0.45, 0.36, 0.4, 0.95, 0.12, 0.008],
  water: [0.3, 0.3, 0.3, 0.3, 0.9, 0.9, 0.004],
};
export const FIRME = new Set(['asphalt', 'paved', 'pintura', 'metal']);
// Compuestos: [asfalto, tierra] multiplicadores del agarre
const GOMA = { deportiva: [1.45, 0.8], carretera: [1.32, 0.92], mixta: [1.22, 1.18], tacos: [1.05, 1.42] };
export const goma = (n) => GOMA[n] || GOMA.carretera;
export function agarre(surf, wet, g, extra = [1, 1]) { const s = SUELO[surf] || SUELO.grass, d = FIRME.has(surf) ? 0 : 1; return (s[0] + (s[1] - s[0]) * Math.min(1, wet)) * g[d] * extra[d]; }

const CAIDA = 0.95; // rigidez por caída, en fracción de la carga por radián
// N carga (N), k deslizamiento longitudinal, a ángulo de deriva (rad), c caída (rad). Escribe en o: Fx, Fy, s (1 = límite), kx rigidez longitudinal
export function neumatico(o, N, k, a, c, mu0, surf, N0) {
  if (N <= 1) { o.Fx = o.Fy = o.s = o.kx = 0; o.mu = mu0; return o; }
  const S = SUELO[surf] || SUELO.grass, mu = mu0 * (1 - 0.07 * Math.min(1.6, Math.max(-0.7, N / N0 - 1))), kp = S[2], ap = S[3];
  const cc = (CAIDA * ap) / (1.5 * mu), sx = k / kp, sy = (a + cc * Math.max(-1, Math.min(1, c))) / ap, s = Math.hypot(sx, sy), sl = S[4];
  const f = s <= 1 ? s * (1.5 - 0.5 * s * s) : 1 - (1 - sl) * (1 - Math.exp(-(s - 1) * 0.55)), q = s > 1e-6 ? (mu * N * f) / s : mu * N * 1.5;
  o.Fx = q * sx; o.Fy = q * sy; o.s = s; o.mu = mu; o.kx = q / kp; return o;
}
// Deriva necesaria para dar una fuerza lateral dada (lo que «sabe» el piloto, con su idea del agarre)
export function derivaPara(F, N, c, mu, surf, lim = 0.95) { const ap = (SUELO[surf] || SUELO.asphalt)[3], cc = (CAIDA * ap) / (1.5 * mu); let q = F / Math.max(60, mu * N); const sg = Math.sign(q); q = Math.min(Math.abs(q), 0.995); let s = q / 1.5; for (let i = 0; i < 3; i++) s = (q + 0.5 * s * s * s) / 1.5; if (Math.abs(F) > mu * N * 0.995) s = Math.max(s, lim); return sg * Math.min(s, lim) * ap - cc * Math.max(-1, Math.min(1, c)); }
