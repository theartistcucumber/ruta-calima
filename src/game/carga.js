// Lo que se lleva encima y en la moto: qué ocupa cada cosa, qué admite cada maleta y cómo se pasa de un sitio a otro.
// Todo son cambios sobre las mismas listas, de una vez: un objeto está en un sitio o en otro, nunca en los dos ni en ninguno.
export const DENS = 0.745; // kg por litro de gasolina
// h: huecos que ocupa, pila: cuántos caben en un hueco, cap: litros de gasolina que admite, e: energía que da
export const OBJ = {
  kit: { n: 'Kit antipinchazos', kg: 0.9, l: 1.4, h: 1, pila: 2, p: 39, c: 'util', usos: 3, d: 'Lezna, mechas y aire para tres pinchazos. Es un arreglo provisional.' },
  bidon: { n: 'Bidón de emergencia', kg: 0.6, l: 6.2, h: 2, pila: 1, p: 24, c: 'gas', cap: 5, d: 'Cinco litros. Se rellena en las gasolineras.' },
  botella: { n: 'Botella de gasolina', kg: 0.25, l: 1.9, h: 1, pila: 1, p: 16, c: 'gas', cap: 1.5, d: 'Litro y medio en aluminio. Cabe en la mochila.' },
  bocadillo: { n: 'Bocadillo', kg: 0.32, l: 0.7, h: 1, pila: 3, p: 6, c: 'comida', e: 0.3, d: 'De tortilla. Recupera un tercio de la energía.' },
  barrita: { n: 'Barrita de cereales', kg: 0.05, l: 0.08, h: 1, pila: 6, p: 2, c: 'comida', e: 0.12, d: 'Un empujón para el último puerto.' },
  fruta: { n: 'Manzana', kg: 0.18, l: 0.3, h: 1, pila: 3, p: 1, c: 'comida', e: 0.08, d: 'Fresca, de la vega.' },
  agua: { n: 'Botella de agua', kg: 0.52, l: 0.6, h: 1, pila: 2, p: 1, c: 'comida', e: 0.06, d: 'Medio litro.' },
};
export const SITIO = {
  mochila: { n: 'Mochila', h: 6, kg: 8, l: 14, col: 3 }, izq: { n: 'Maleta izquierda', h: 6, kg: 10, l: 38, col: 3, moto: 1 }, der: { n: 'Maleta derecha', h: 6, kg: 10, l: 38, col: 3, moto: 1 }, top: { n: 'Baúl', h: 8, kg: 8, l: 46, col: 4, moto: 1 },
};
// kits: cada unidad da varios usos y solo una puede estar empezada. s.u son los que le quedan a esa
export const usos = (s) => { const t = OBJ[s.id].usos; return t ? (s.n - 1) * t + (s.u ?? t) : 0; };
const ponUsos = (s, U) => { const t = OBJ[s.id].usos; s.n = Math.ceil(U / t); s.u = U - (s.n - 1) * t; };
export function gasta(L, s) { const U = usos(s); if (!L.includes(s) || U < 1) return false; if (U === 1) L.splice(L.indexOf(s), 1); else ponUsos(s, U - 1); return true; }
const r3 = (v) => Math.round(v * 1000) / 1000;
export const pesoDe = (s) => OBJ[s.id].kg * s.n + (s.l || 0) * DENS;
export const peso = (L) => r3((L || []).reduce((a, s) => a + pesoDe(s), 0));
export const litros = (L) => r3((L || []).reduce((a, s) => a + OBJ[s.id].l * s.n, 0));
export const huecos = (L) => (L || []).reduce((a, s) => a + OBJ[s.id].h, 0);
export const cuantos = (L, id) => (L || []).reduce((a, s) => a + (s.id === id ? s.n : 0), 0);
export const en = (L, h) => (L || []).find((s) => h >= s.s && h < s.s + OBJ[s.id].h) || null;
// qué maletas lleva montadas una moto
export const maletasDe = (cfg) => [...((cfg.gear || []).includes('laterales') ? ['izq', 'der'] : []), ...((cfg.gear || []).includes('top') ? ['top'] : [])];
export const cargaDe = (cfg) => { const c = (cfg.carga ||= {}); for (const k of ['izq', 'der', 'top']) c[k] ||= []; return c; };
export const pesoCarga = (cfg) => maletasDe(cfg).reduce((a, k) => a + peso(cfg.carga?.[k]), 0);
// un hueco libre para algo de h huecos. Lo que ocupa dos necesita una pareja: 0-1, 2-3…
function libre(L, c, h) { for (let s = 0; s + h <= c.h; s += h) { let ok = true; for (let i = 0; i < h; i++) if (en(L, s + i)) ok = false; if (ok) return s; } return -1; }
// ¿Se puede meter una unidad? Devuelve null si cabe o el motivo si no
export function pega(L, k, id, l = 0, hueco) {
  const c = SITIO[k], o = OBJ[id]; if (!c || !o) return 'Eso no se puede guardar';
  if (c.moto) { if (o.c === 'gas' && L.some((s) => OBJ[s.id].c === 'comida')) return 'La gasolina no va en la misma maleta que la comida'; if (o.c === 'comida' && L.some((s) => OBJ[s.id].c === 'gas')) return 'La comida no va en la misma maleta que la gasolina'; }
  if (peso(L) + o.kg + l * DENS > c.kg + 1e-6) return `${c.n}: máximo ${c.kg} kg`; if (litros(L) + o.l > c.l + 1e-6) return `${c.n}: no queda volumen`;
  if (hueco !== undefined) { const q = en(L, hueco); if (q) return q.id === id && q.n < o.pila && !o.cap ? null : 'Ese hueco está ocupado'; const s = o.h > 1 ? hueco - (hueco % o.h) : hueco; for (let i = 0; i < o.h; i++) if (s + i >= c.h || en(L, s + i)) return 'Ahí no cabe: necesita dos huecos juntos'; return null; }
  if (!o.cap && L.some((s) => s.id === id && s.n < o.pila)) return null; return libre(L, c, o.h) < 0 ? `${c.n}: no quedan huecos${o.h > 1 ? ' juntos' : ''}` : null;
}
// mete una unidad que ya se ha comprobado
function mete(L, k, id, l, hueco, u) { const o = OBJ[id], q = hueco !== undefined ? en(L, hueco) : o.cap ? null : L.find((s) => s.id === id && s.n < o.pila); if (q) { if (o.usos) ponUsos(q, usos(q) + (u ?? o.usos)); else q.n++; return q; } const s = { id, n: 1, s: hueco !== undefined ? (o.h > 1 ? hueco - (hueco % o.h) : hueco) : libre(L, SITIO[k], o.h) }; if (o.cap) s.l = r3(l || 0); if (o.usos) s.u = u ?? o.usos; L.push(s); return s; }
export function guarda(L, k, id, n = 1, l = 0) { let q = 0, por = null; while (q < n) { por = pega(L, k, id, l); if (por) break; mete(L, k, id, l); q++; } return { n: q, por }; }
// quita n unidades de un montón
export function quita(L, st, n = 1) { if (!L.includes(st) || st.n < n) return false; st.n -= n; if (st.n <= 0) L.splice(L.indexOf(st), 1); return true; }
// pasa unidades de un sitio a otro; lo que no cabe se queda donde estaba
export function pasa(A, B, kb, st, n = 1, hueco) {
  if (!A.includes(st)) return { n: 0, por: 'Eso ya no está ahí' }; let q = 0, por = null; n = Math.min(n, st.n);
  if (A === B) { if (hueco === undefined || (hueco >= st.s && hueco < st.s + OBJ[st.id].h)) return { n: 0, por: null }; const s0 = st.s; st.s = -99; const o = OBJ[st.id], d = en(A, hueco); if (d && d.id === st.id && !o.cap && d.n < o.pila) { const m = Math.min(st.n, o.pila - d.n), U = o.usos && (m === st.n ? usos(st) : m * o.usos); if (o.usos) ponUsos(d, usos(d) + U); else d.n += m; st.n -= m; st.s = s0; if (!st.n) A.splice(A.indexOf(st), 1); return { n: m, por: null }; } const s = o.h > 1 ? hueco - (hueco % o.h) : hueco; let ok = !d; for (let i = 0; i < o.h; i++) if (s + i >= SITIO[kb].h || en(A, s + i)) ok = false; st.s = ok ? s : s0; return { n: ok ? st.n : 0, por: ok ? null : 'Ahí no cabe' }; }
  while (q < n) { por = pega(B, kb, st.id, st.l, hueco); if (por) break; const t = OBJ[st.id].usos; mete(B, kb, st.id, st.l, hueco, t && (st.n > 1 ? t : st.u ?? t)); quita(A, st, 1); q++; } return { n: q, por };
}
// Repone una lista guardada. Lo que venga mal colocado se recoloca; solo se descarta lo que no existe
export function sana(L, k) {
  const out = [], tarde = [], c = SITIO[k]; if (!Array.isArray(L)) return out;
  for (const s of L) { const o = OBJ[s?.id]; if (!o) continue; const n = Math.floor(+s.n) || 0; if (n < 1) continue; const q = { id: s.id, n: Math.min(n, o.pila), s: Math.floor(+s.s) }; if (o.cap) q.l = r3(Math.min(o.cap, Math.max(0, +s.l || 0))); if (o.usos) q.u = Math.min(o.usos, Math.max(1, Math.floor(+s.u) || o.usos)); let ok = Number.isFinite(q.s) && q.s >= 0 && q.s % o.h === 0 && q.s + o.h <= c.h; for (let i = 0; ok && i < o.h; i++) if (en(out, q.s + i)) ok = false; (ok ? out : tarde).push(q); }
  for (const q of tarde) { q.s = libre(out, c, OBJ[q.id].h); if (q.s >= 0) out.push(q); } return out;
}
// el almacén no tiene huecos: solo se comprueba que las cosas existen
export const sanaAlmacen = (L) => (Array.isArray(L) ? L : []).slice(0, 80).flatMap((s) => { const q = sana([{ ...s, s: 0 }], 'top')[0]; return q ? [q] : []; });
export const sanaCarga = (c) => ({ izq: sana(c?.izq, 'izq'), der: sana(c?.der, 'der'), top: sana(c?.top, 'top') });
// litros que pasan del bidón al depósito: ni más de los que hay ni más de los que caben
export const trasvase = (st, fuel, tank) => r3(Math.max(0, Math.min(st?.l || 0, tank * (1 - fuel))));
// Una maleta con cosas dentro no se desmonta: lo que lleva no puede quedarse en el aire
export function ocupada(cfg, gear) { const C = cargaDe(cfg), k = gear === 'laterales' ? ['izq', 'der'] : gear === 'top' ? ['top'] : []; const q = k.find((x) => maletasDe(cfg).includes(x) && C[x].length); return q ? 'Vacía antes ' + { izq: 'la maleta izquierda', der: 'la maleta derecha', top: 'el baúl' }[q] : null; }
