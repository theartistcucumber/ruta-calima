// Mezcla de grabaciones reales autorizadas con la recreación. Donde una toma cubre el régimen y la carga, suena la toma;
// donde no llega, la recreación rellena justo la energía que falta: ni huecos ni sonido doble. Sin audio ni Three.js: se prueba en Node.
export const CANALES4 = ['escape', 'admision', 'mecanica', 'transmision'];
// Tomas a régimen fijo que suenan en bucle, y la zona de carga que representan (0 retención, 1 a fondo)
export const BUCLES = { ralenti: 0, vacio: 0.15, parcial: 0.5, plena: 1, cerrado: 0, retencion: 0 };
export const SUELTAS = { arranque: 1, parada: 1, sube: 0, baja: 0, limitador: 0 }; // 1: sustituye a la recreación mientras dura
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), util = (t) => t.util || [t.rpm * 0.8, t.rpm * 1.25], zona = (t) => { const c = t.carga ?? BUCLES[t.toma]; return c > 0.75 ? 2 : c > 0.25 ? 1 : 0; };
export const cargaDe = (par) => cl((par + 0.1) / 0.7); // misma curva que usa la recreación por capas
// Tomas de un canal en una zona de carga: potencia de cada una a ese régimen y cuánto cubren (0 a 1)
function banda(T, canal, z, rpm) {
  const L = T.map((t, i) => ({ t, i })).filter(({ t }) => t.toma in BUCLES && t.rpm > 0 && zona(t) === z && (t.canal === canal || t.canal === 'moto')).sort((a, b) => a.t.rpm - b.t.rpm), R = []; if (!L.length) return { R, c: 0 };
  const en = ({ t }) => { const [a, b] = util(t), m = 0.08 * t.rpm; return cl((rpm - a) / m + 1) * cl((b - rpm) / m + 1); }; let i = -1; L.forEach(({ t }, j) => { if (t.rpm <= rpm) i = j; }); const lo = L[i], hi = L[i + 1];
  if (lo && hi) { const x = cl(Math.log(rpm / lo.t.rpm) / Math.log(hi.t.rpm / lo.t.rpm)), A = en(lo), B = en(hi), s = (1 - x) * A + x * B, k = s > 0 ? Math.max(A, B) / s : 0; R.push([lo.i, (1 - x) * A * k], [hi.i, x * B * k]); } else { const q = lo || hi; R.push([q.i, en(q)]); }
  return { R, c: R.reduce((s, r) => s + r[1], 0) };
}
// Potencia de cada toma (0 a 1) y potencia total cubierta en un canal. Una toma de carga parcial no hace de plena carga
export function pesos(T, canal, rpm, par) {
  const c = cargaDe(par), B = [0, 1, 2].map((z) => banda(T, canal, z, rpm)), m = B[1].c, K = [(1 - c) * (1 - m) + Math.max(0, 1 - 2 * c) * m, (1 - Math.abs(2 * c - 1)) * m, c * (1 - m) + Math.max(0, 2 * c - 1) * m], P = T.map(() => 0); let cubre = 0;
  B.forEach((b, z) => { const k = z === 1 ? (m > 0 ? K[1] / m : 0) : K[z]; for (const [i, p] of b.R) { P[i] += p * k; cubre += p * k; } }); return { P, cubre: cl(cubre) };
}
// Punto peor cubierto por grabaciones en cada canal, de ralentí a corte y en tres cargas. Basta un hueco para no ser «real»
export function cobertura(T, ralenti, corte) {
  const R = {}; for (const c of CANALES4) { let s = 1; for (let k = 0; k <= 24; k++) for (const par of [-0.15, 0.25, 0.95]) s = Math.min(s, pesos(T, c, ralenti * (corte / ralenti) ** (k / 24), par).cubre); R[c] = s; } return R;
}
