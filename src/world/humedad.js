// Un solo mapa de humedad para todo: agarre, reflejos, agua que levanta la rueda y sonido de rodadura.
// La misma textura de ruido se lee en la tarjeta gráfica y en la física, así que un charco que se ve es un charco que resbala.
import { clamp } from './noise.js';
const N = 256;
export const DATOS = (() => { // ruido periódico: cuatro octavas de rejilla que cierran en los bordes
  const f = new Float32Array(N * N), h = (x, y, s) => { let n = Math.imul(x * 374761393 + y * 668265263 + s * 1442695041, 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  let amp = 0.5; for (const [k, s] of [[8, 1], [16, 2], [32, 3], [64, 4]]) { const c = N / k; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / c, y = j / c, a = Math.floor(x), b = Math.floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const q = (p, r) => h(p % k, r % k, s); f[j * N + i] += amp * ((q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v); } amp *= 0.5; }
  const o = Float32Array.from(f).sort(), rango = new Uint8Array(N * N); // se reparte por igual: el umbral equivale a la fracción de suelo
  for (let i = 0; i < f.length; i++) { let a = 0, b = o.length; while (a < b) { const m = (a + b) >> 1; if (o[m] < f[i]) a = m + 1; else b = m; } rango[i] = Math.round((a / o.length) * 255); } return rango;
})();
const leer = (u, v) => { u = (u - Math.floor(u)) * N - 0.5; v = (v - Math.floor(v)) * N - 0.5; const a = Math.floor(u), b = Math.floor(v), f = u - a, g = v - b, q = (i, j) => DATOS[((j + N) % N) * N + ((i + N) % N)] / 255; return (q(a, b) * (1 - f) + q(a + 1, b) * f) * (1 - g) + (q(a, b + 1) * (1 - f) + q(a + 1, b + 1) * f) * g; };
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// agua: película sobre el suelo (0 seco, 1 empapado). charco: cuánta agua queda en los hoyos; tarda más en irse.
export const lluvia = { value: { x: 0.12, y: 0.1, z: 0 } }, secos = { value: [], n: { value: 0 } };
export function ponerAgua(a, c = a) { lluvia.value.x = clamp(a); lluvia.value.y = clamp(c); }
// borde: 0 en el centro de la calzada, 1 en la cuneta. rodada: 1 en la huella de los coches, que seca antes.
export function humedadEn(x, z, borde = 0, rodada = 0, techo = 0, fuerza = -1) {
  const a = leer(x / 96, z / 96), b = leer(x / 21 + 0.37, z / 21 + 0.37), A = fuerza >= 0 ? fuerza : lluvia.value.x, C = fuerza >= 0 ? fuerza : lluvia.value.y, h = (a * 0.5 + b * 0.3 + 0.2 * borde - 0.12 * rodada) , film = clamp((A * 1.5 - 1 + h) / 0.5) * (1 - techo), e = a * 0.35 + b * 0.55 + 0.14 * borde, t = 1.02 - C * 0.42; return { film, charco: sm(t, t + 0.07, e) * (1 - techo) };
}
export const nivel = (q) => Math.max(q.film * 0.72, q.charco);
export const HUM_GLSL = /* glsl */`
uniform sampler2D tHum; uniform vec3 uAgua; uniform vec4 uSeco[8]; uniform vec4 uSecoT[8]; uniform int nSeco;
float riego;
float techo(vec2 p){ float t=0.; riego=0.; for(int i=0;i<8;i++){ if(i>=nSeco)break; vec2 d=p-uSeco[i].xy; vec2 q=abs(vec2(d.x*uSeco[i].w-d.y*uSeco[i].z,d.x*uSeco[i].z+d.y*uSeco[i].w)); float k=smoothstep(.35,-.35,max(q.x-uSecoT[i].x,q.y-uSecoT[i].y)); if(uSecoT[i].z>.5) riego=max(riego,k); else t=max(t,k); } return t; }
vec2 humedad(vec2 p,float borde,float rodada){ float a=texture(tHum,p/96.).r,b=texture(tHum,p/21.+.37).r,s=1.-techo(p); float h=a*.5+b*.3+.2*borde-.12*rodada; float e=a*.35+b*.55+.14*borde,t=1.02-uAgua.y*.42; vec2 r=vec2(clamp((uAgua.x*1.5-1.+h)/.5,0.,1.),smoothstep(t,t+.07,e))*s; return max(r,vec2(1.,smoothstep(.68,.75,e))*riego); }
`;
// zonas a cubierto: rectángulos girados [x, z, yaw, semiancho, semilargo]
// tipo 0: techo (nunca se moja). tipo 1: riego de la pista de pruebas (siempre mojado)
export const techos = [];
const R = { t: 0, r: 0 }; export function techoEn(x, z) { R.t = R.r = 0; for (const q of techos) { if (Math.abs(x - q[0]) > 200 || Math.abs(z - q[1]) > 200) continue; const dx = x - q[0], dz = z - q[1], c = Math.cos(q[2]), s = Math.sin(q[2]), m = Math.max(Math.abs(dx * c - dz * s) - q[3], Math.abs(dx * s + dz * c) - q[4]); const k = 1 - sm(-0.35, 0.35, m); if (q[5]) R.r = Math.max(R.r, k); else R.t = Math.max(R.t, k); } return R; }
// humedad en un punto del suelo: near es la carretera más cercana (posición lateral), si la hay
export function humedadSuelo(x, z, near) { let borde = 0.3, rod = 0; if (near && near.d < near.road.hw + 0.5) { const al = Math.abs(near.lat), hw = near.road.hw; borde = clamp(al / hw) ** 3; rod = sm(0.75, 0.15, Math.abs(al - hw * 0.5) - 0.55); } const t = techoEn(x, z), q = humedadEn(x, z, borde, rod, t.t); let w = nivel(q); if (t.r > 0) { const e = humedadEn(x, z, borde, rod, 0, 0.8); w = Math.max(w, t.r * Math.max(0.72, e.charco)); } return w; }
export function techosCerca(x, z) { const L = techos.map((q) => [Math.hypot(q[0] - x, q[1] - z) - q[4], q]).filter((e) => e[0] < 260).sort((a, b) => a[0] - b[0]).slice(0, 8); return L.map((e) => e[1]); }
