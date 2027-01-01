// Comprueba la configuración de una moto que viene de fuera: otro jugador, el servicio o una partida guardada. Lo usan el juego y el servicio.
import { BIKES, PARTS, GEAR, defaultCfg } from './catalog.js';
import { sanaUnidad } from './unidad.js';
import { clamp } from '../world/noise.js';
export const num = (v, a, b, d = 0) => (Number.isFinite(v) ? clamp(v, a, b) : d), hex = (v, d) => (/^#[0-9a-f]{6}$/i.test(v) ? v : d), str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
export function cleanCfg(c) { // nunca confiar en datos de otros jugadores
  const b = BIKES.find((x) => x.id === c?.id) || BIKES[0], o = defaultCfg(b.id); o.color = hex(c?.color, o.color); o.accent = hex(c?.accent, o.accent); o.rim = hex(c?.rim, o.rim); o.finish = ['metal', 'mate', 'solido'].includes(c?.finish) ? c.finish : 'metal'; for (const k of Object.keys(PARTS)) o.parts[k] = num(Math.floor(c?.parts?.[k]), 0, PARTS[k].opts.length - 1); o.gear = (Array.isArray(c?.gear) ? c.gear : []).filter((g, i, L) => L.indexOf(g) === i && GEAR.some((q) => q.id === g && (!q.cats || q.cats.includes(b.cat)))).slice(0, 12); return o;
}
// Ficha completa de una unidad para anunciarla o entregarla: lo que es de la moto, nunca lo que alguien llevaba dentro
export function fichaDe(c) {
  if (!BIKES.some((b) => b.id === c?.id) || typeof c.uid !== 'string') return null; const o = { ...cleanCfg(c), fuel: num(c.fuel, 0, 1, 0.5), own: {}, carga: { izq: [], der: [], top: [] } }; sanaUnidad(c, o, null); if (o.uid !== c.uid) return null;
  for (const [k, L] of Object.entries(c.own || {})) if (PARTS[k] && Array.isArray(L)) o.own[k] = [...new Set(L.filter((i) => Number.isInteger(i) && i >= 0 && i < PARTS[k].opts.length))]; o.hist = o.hist.map((h) => ({ f: h.f, m: num(h.m, 0, 1e10), k: str(h.k, 12), x: str(h.x, 160), ...(Number.isFinite(h.e) ? { e: num(h.e, 0, 1e6) } : {}) }));
  const j = {}; for (const [k, v] of Object.entries(c.juegos || {}).slice(0, 8)) if (JSON.stringify(v ?? null).length < 400) j[str(k, 16)] = v; o.juegos = j; o.lugar = 'garaje'; o.inc = null; if (c.cort) o.cort = 1; return o;
}
export const llevaCosas = (c) => ['izq', 'der', 'top'].some((k) => (c?.carga?.[k] || []).length > 0);
