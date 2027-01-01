// Cada moto es una unidad con número propio, separado del modelo: dueño, metros, revisiones, historial, ruedas y daños.
import { bikeById, defaultCfg } from './catalog.js';
import { ruedasNuevas, sanaRuedas } from './ruedas.js';
import { sanaDanos, danosViejos, resume } from './danos.js';

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', azar = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((b) => ABC[b & 31]).join(''); };
export const nuevoJugador = () => 'J' + azar(11), numero = (id) => id.slice(0, 2).toUpperCase() + '-' + azar(4) + '-' + azar(4);
const esUid = (s) => typeof s === 'string' && /^[A-Z0-9]{2}-[2-9A-Z]{4}-[2-9A-Z]{4}$/.test(s);
// Kilómetros entre revisiones. Son parámetros del juego, a la escala de este mapa: no los publica ningún fabricante
export const CADA = { arvena: 100, nayori: 100, velsara: 80, fuga: 80, ss7: 90, toro: 90, n9: 100, travesia: 120, duna: 100, urbia: 60, tmaxi: 80 };
const TOPE = 60, FIJOS = new Set(['alta', 'migra', 'compra', 'venta']);
export function apunta(c, k, x, mas) { const H = (c.hist ||= []); H.push({ f: Date.now(), m: Math.round(c.m || 0), k, x, ...mas }); while (H.length > TOPE) { const i = H.findIndex((h) => !FIJOS.has(h.k)); H.splice(i < 0 ? 1 : i, 1); } return H.at(-1); }
// Moto recién estrenada
export function alta(id, dueno, x = 'Entregada nueva') { const c = defaultCfg(id); Object.assign(c, { uid: numero(id), dueno: dueno || null, m: 0, hist: [], rev: { m: 0, n: 0 }, ru: ruedasNuevas(id, 0), juegos: {}, dan: {}, lugar: 'contigo' }); apunta(c, 'alta', x); return c; }
// Completa una moto guardada. Si no tiene número es de una partida anterior: se le da uno, una sola vez, y se conserva lo que ya se sabía
export function sanaUnidad(v, o, dueno, usados = new Set()) { // v: lo guardado, o: la configuración ya comprobada
  const vieja = !esUid(v.uid), id = o.id; o.uid = vieja || usados.has(v.uid) ? numero(id) : v.uid; usados.add(o.uid); o.dueno = typeof v.dueno === 'string' ? v.dueno : dueno; const sabe = Number.isFinite(v.m) || (Number.isFinite(v.km) && v.km > 0);
  o.m = Math.max(0, Number.isFinite(v.m) ? v.m : Number.isFinite(v.km) ? v.km * 1000 : 0); o.hist = Array.isArray(v.hist) ? v.hist.filter((h) => h && Number.isFinite(h.f) && typeof h.x === 'string').slice(-TOPE) : []; o.rev = { m: Math.min(o.m, Math.max(0, +v.rev?.m || 0)), n: Math.max(0, Math.floor(+v.rev?.n || 0)) }; o.ru = sanaRuedas(v.ru, id, o.parts?.ruedas || 0); o.juegos = v.juegos && typeof v.juegos === 'object' ? v.juegos : {}; o.lugar = typeof v.lugar === 'string' ? v.lugar : 'garaje'; o.inc = v.inc && typeof v.inc === 'object' ? v.inc : null;
  if (vieja) { o.dan = danosViejos(Math.min(1, +v.damage || 0), o.uid.charCodeAt(3)); o.rev.m = o.m; apunta(o, 'migra', sabe ? 'Kilómetros conservados de la partida anterior. El historial empieza aquí' : 'Kilometraje anterior desconocido. El historial empieza aquí'); } else o.dan = sanaDanos(v.dan); resume(o); return o;
}
// ---- odómetro ----
export const kmDe = (c) => (c?.m || 0) / 1000;
export function kmTxt(c) { const k = kmDe(c), d = k < 100 ? 2 : k < 1000 ? 1 : 0; return (Math.floor(k * 10 ** d + 1e-6) / 10 ** d).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: true }) + ' km'; }
export function anda(c, metros) { if (metros > 0 && metros < 60) c.m = (c.m || 0) + metros; } // un paso nunca mide más: lo que pase de ahí es un salto de sitio
// ---- revisiones ----
export function revision(c) { const cada = (CADA[c.id] || 100) * 1000, d = (c.m || 0) - (c.rev?.m || 0), falta = cada - d; return { cada: cada / 1000, falta: falta / 1000, toca: falta <= 0, cerca: falta > 0 && falta < cada * 0.1, pasada: Math.max(0, -falta / cada) }; }
export const revisionTxt = (c) => { const r = revision(c), n = (v) => Math.ceil(v).toLocaleString('es-ES'); return r.toca ? (r.falta > -1 ? 'Toca revisión' : `Revisión pasada hace ${n(-r.falta)} km`) : `Próxima revisión en ${n(r.falta)} km`; };
export function revisa(c, eur) { c.rev = { m: c.m || 0, n: (c.rev?.n || 0) + 1 }; apunta(c, 'revision', `Revisión número ${c.rev.n}`, eur ? { e: eur } : undefined); }
export const precioRevision = (c) => Math.round(55 + bikeById(c.id).price * 0.0055);
export const fecha = (f) => new Date(f).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
