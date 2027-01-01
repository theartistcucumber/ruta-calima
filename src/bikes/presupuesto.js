// Lo que el taller puede hacerle a una moto concreta y lo que cuesta. No sabe nada de la pantalla: recibe la ficha de la unidad y devuelve trabajos sueltos.
import { bikeById } from './catalog.js';
import { EJES, EJE, CUB, bar, nominal, vulcaniza, cambiaCubierta, arreglaLlanta, inspecciona, GRACIA } from './ruedas.js';
import { danadas, nombre, estado, trabajo, precio, repara, roto, PIEZA, resume } from './danos.js';
import { revisa, revision, revisionTxt, precioRevision, apunta } from './unidad.js';

const F = (c) => (bikeById(c.id).price / 10000) ** 0.45, MONTAR = 14, GAS = 1.59;
// trabajos de una misma rueda que se excluyen entre sí
const CHOCA = { vul: ['cub', 'rue'], cub: ['vul', 'rue'], lla: ['lln', 'rue'], lln: ['lla', 'rue'], rue: ['vul', 'cub', 'lla', 'lln'] };
export const chocan = (a, b) => { const [x, p] = a.split(':'), [y, q] = b.split(':'); return x === y && EJES.includes(x) && !!CHOCA[p]?.includes(q); };
// Cada trabajo: { id, g grupo, n nombre, d qué le pasa, e euros, ya: imprescindible para seguir }
export function trabajos(c) {
  const L = [], b = bikeById(c.id), r = revision(c), f = F(c); L.push({ id: 'rev', g: 'rev', n: 'Revisión', d: revisionTxt(c) + '. Aceite, filtros, frenos y tensión', e: precioRevision(c), ya: r.toca });
  if (c.fuel < 0.98) L.push({ id: 'gas', g: 'rev', n: 'Llenar el depósito', d: `${Math.round(c.fuel * b.tank)} de ${b.tank} litros`, e: Math.max(1, Math.round((1 - c.fuel) * b.tank * GAS)) });
  if (c.ru) for (const e of EJES) {
    const q = c.ru[e], cu = CUB[q.tipo], k = q.pin?.k, mal = q.w > 0.92 || k === 'corte'; const p = (id, n, d, eur, ya) => L.push({ id: e + ':' + id, g: e, n, d, e: Math.round(eur), ya: !!ya });
    if ((k === 'clavo' || q.rep) && !mal) p('vul', 'Vulcanizar el pinchazo', 'Parche por dentro, definitivo', 28, true);
    p('cub', 'Neumático nuevo', cu.n, cu.p + MONTAR, mal);
    if (q.ll > 0.02 && q.ll < 0.75) p('lla', 'Enderezar la llanta', q.ll > 0.45 ? 'Está doblada y pierde aire' : 'Tiene un golpe en el borde', 40 + 150 * q.ll, q.ll > 0.45);
    if (q.ll > 0.45) { p('lln', 'Llanta nueva', 'Se aprovecha el neumático', 285 * f + MONTAR, q.ll >= 0.75 && !mal); p('rue', 'Rueda completa', 'Llanta y neumático nuevos', 285 * f + cu.p + MONTAR, q.ll >= 0.75 && mal); }
  }
  for (const k of danadas(c)) L.push({ id: 'p:' + k, g: 'dan', n: nombre(k, c.id), d: estado(c, k) + '. ' + trabajo(c, k), e: precio(c, k), ya: !!PIEZA[k.split('.')[0]].mec && roto(c, k) }); return L;
}
// deja la selección sin trabajos que ya no existan ni que choquen: gana el último
export function depura(c, ids) { const T = new Set(trabajos(c).map((t) => t.id)), o = []; for (const id of ids) if (T.has(id) && !o.includes(id)) { for (let i = o.length - 1; i >= 0; i--) if (chocan(o[i], id)) o.splice(i, 1); o.push(id); } return o; }
export const total = (c, ids) => { const T = new Map(trabajos(c).map((t) => [t.id, t.e])); return depura(c, ids).reduce((a, id) => a + T.get(id), 0); };
// Hace los trabajos elegidos y los deja escritos en el historial. No cobra: quien llama cobra antes, una sola vez
export function realiza(c, ids, donde = 'Taller Ruiz') {
  const T = new Map(trabajos(c).map((t) => [t.id, t])), S = depura(c, ids), hechos = []; const ord = (id) => ['lla', 'lln', 'rue', 'cub', 'vul'].indexOf(id.split(':')[1]);
  for (const id of [...S].sort((a, b) => ord(a) - ord(b))) {
    const t = T.get(id), [x, y] = id.split(':'); if (id === 'rev') { revisa(c, t.e); continue; } if (id === 'gas') { c.fuel = 1; continue; } if (x === 'p') { repara(c, y); hechos.push([t, 'dan']); continue; }
    if (y === 'lla') arreglaLlanta(c.ru, c.id, x); else if (y === 'lln') arreglaLlanta(c.ru, c.id, x); else if (y === 'rue') { arreglaLlanta(c.ru, c.id, x); cambiaCubierta(c.ru, c.id, x); } else if (y === 'cub') cambiaCubierta(c.ru, c.id, x); else vulcaniza(c.ru, c.id, x);
    c.ru.gr = GRACIA; hechos.push([t, x]);
  }
  for (const e of EJES) { const h = hechos.filter((q) => q[1] === e); if (h.length) apunta(c, 'rueda', `Rueda ${EJE[e]}: ${h.map((q) => q[0].n.toLowerCase()).join(' y ')}`, { e: h.reduce((a, q) => a + q[0].e, 0), r: e }); }
  const d = hechos.filter((q) => q[1] === 'dan'); if (d.length) apunta(c, 'reparacion', `${donde}: ${d.map((q) => q[0].n.toLowerCase()).join(', ')}`, { e: d.reduce((a, q) => a + q[0].e, 0), p: d.map((q) => q[0].id.slice(2)) }); resume(c); return S.length;
}
// Otra clase de neumáticos: el juego que se quita se guarda tal como está y vuelve igual de gastado
export function montaJuego(c, tipo) {
  const ant = c.ru.d.tipo; if (ant === tipo) return; c.juegos ||= {}; const g = (q) => ({ w: q.w, m: q.m, pin: q.pin?.k === 'llanta' ? null : q.pin, rep: q.rep }); c.juegos[ant] = { d: g(c.ru.d), t: g(c.ru.t) }; const J = c.juegos[tipo]; delete c.juegos[tipo];
  for (const e of EJES) { cambiaCubierta(c.ru, c.id, e, tipo); if (J?.[e]) { const q = c.ru[e]; q.w = J[e].w; q.m = J[e].m; q.rep = J[e].rep; q.pin ||= J[e].pin; } } apunta(c, 'rueda', `Neumáticos ${CUB[tipo].n.toLowerCase()}${J ? ', los que tenías guardados' : ''}`);
}
// En la gasolinera: aire para las dos ruedas y un arreglo de urgencia para lo mecánico, que no lo deja como nuevo
export const mecanicas = (c) => danadas(c).filter((k) => PIEZA[k.split('.')[0]].mec && roto(c, k));
export function apana(c) { const L = mecanicas(c); for (const k of L) { const t = PIEZA[k.split('.')[0]].rot - 0.03; c.dan[k] = c.dan[k].map((v) => Math.min(v, t)); } if (L.length) apunta(c, 'apano', 'Apaño de carretera: ' + L.map((k) => nombre(k, c.id).toLowerCase()).join(', ')); resume(c); return L.length; }
export const estadoRueda = (c, e) => { const q = c.ru[e]; return `${bar(q.p)} de ${bar(nominal(c.id, e))}, dibujo al ${Math.round((1 - q.w) * 100)} %. ${inspecciona(q, c.id, e).join('. ')}`; };
