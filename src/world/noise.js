// Ruido determinista (mismo resultado en el navegador y en Node).
const P = new Uint8Array(512);
{
  let s = 1337;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
}
const G = [];
for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; G.push(Math.cos(a), Math.sin(a)); }
const g = (h, x, y) => { const i = (h & 15) * 2; return G[i] * x + G[i + 1] * y; };

export function noise(x, y) {
  const X = Math.floor(x), Y = Math.floor(y);
  const fx = x - X, fy = y - Y, xi = X & 255, yi = Y & 255;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = P[xi] + yi, b = P[xi + 1] + yi;
  const n0 = g(P[a], fx, fy), n1 = g(P[b], fx - 1, fy);
  const n2 = g(P[a + 1], fx, fy - 1), n3 = g(P[b + 1], fx - 1, fy - 1);
  const p = n0 + (n1 - n0) * u, q = n2 + (n3 - n2) * u;
  return (p + (q - p) * v) * 1.5;
}
export function fbm(x, y, oct = 5, gain = 0.5, lac = 2.03) {
  let s = 0, a = 1, n = 0;
  for (let i = 0; i < oct; i++) { s += a * noise(x + i * 17.3, y - i * 9.1); n += a; a *= gain; x *= lac; y *= lac; }
  return s / n;
}
export function ridged(x, y, oct = 5) {
  let s = 0, a = 1, n = 0, prev = 1;
  for (let i = 0; i < oct; i++) {
    let v = 1 - Math.abs(noise(x + i * 31.7, y + i * 11.3)); v *= v;
    s += v * a * prev; n += a; prev = v; a *= 0.5; x *= 2.07; y *= 2.07;
  }
  return s / n;
}
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const wrapPi = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const hash2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
