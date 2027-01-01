// Servicio de comunidad: cuentas, saldo, dueño de cada moto, mercado y mensajes. Solo moneda del juego.
// Escucha únicamente en este equipo (127.0.0.1). El servidor del juego le pasa las conexiones de /comunidad, así dos servidores abiertos comparten los mismos datos.
import http from 'node:http'; import net from 'node:net'; import path from 'node:path'; import fs from 'node:fs'; import { createHash, randomBytes } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Registro } from './registro.mjs';
import { fichaDe, str } from '../src/bikes/limpia.js';
import { apunta } from '../src/bikes/unidad.js';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), DIA = 864e5;
export const PUERTO = Number(process.env.PUERTO_COMUNIDAD) || 5185, DATOS = process.env.DATOS_COMUNIDAD || path.join(AQUI, '..', 'datos');
const TOPE_SALDO = 5e6, TOPE_AJUSTE = 250000, PRECIO = [1, 500000], CADUCA = 7 * DIA, ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const huella = (s) => createHash('sha256').update('calima:' + s).digest('hex'), azar = (n) => [...randomBytes(n)].map((b) => ABC[b & 31]).join(''), entero = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b, clave = (v) => typeof v === 'string' && /^[\w-]{8,40}$/.test(v);
class Fallo extends Error { constructor(c, x, mas) { super(x); this.c = c; this.mas = mas; } }
// texto escrito por una persona: se guarda tal cual, sin caracteres de control. El juego lo escapa al mostrarlo
const frase = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').slice(0, n).trim();
const falla = (c, x, mas) => { throw new Fallo(c, x, mas); };

export class Comunidad {
  constructor({ dir = DATOS, caduca = CADUCA, ahora = Date.now, pruebas = null } = {}) {
    this.R = new Registro(dir, ['cuentas', 'llaves', 'motos', 'anuncios', 'ops', 'mensajes', 'justificantes', 'denuncias']); this.caduca = caduca; this.ahora = ahora; this.vivos = new Map(); this.hilos = new Map(); for (const m of this.R.todo('mensajes')) this.hila(m); this.pruebas = pruebas; if (pruebas) this.siembra(pruebas); this.vence(); this.limpia();
  }
  limpia() { const v = this.ahora() - 45 * DIA, L = []; for (const [k, o] of this.R.T.ops) if (o.f < v) L.push(['ops', k]); for (const a of this.R.todo('anuncios')) if (a.estado !== 'activo' && a.cierre < v) L.push(['anuncios', a.id]); if (L.length) this.R.tx((t) => L.forEach(([x, k]) => t.quita(x, k))); }
  // cuentas de prueba de servicio/cuentas-prueba.json. Solo se admiten desde este mismo equipo
  siembra(L) { for (const q of L) { const h = huella(q.llave); if (!this.R.lee('llaves', h)) this.crea(h, q.nombre, 0, [], true); } }
  crea(h, nombre, saldo, motos, prueba) {
    return this.R.tx((t) => { let id; do id = 'C' + azar(11); while (t.lee('cuentas', id)); const c = { id, nombre, cod: azar(5), saldo, desde: this.ahora(), ult: this.ahora(), silencio: [], bloqueo: [], contactos: [], ...(prueba ? { prueba: 1, virgen: 1 } : {}) }; t.pon('cuentas', id, c); t.pon('llaves', h, { id }); this.registra(t, id, motos); return id; });
  }
  registra(t, yo, L) { const mal = []; for (const f of L) { const d = fichaDe(f); if (!d || d.cort) continue; const M = t.lee('motos', d.uid); if (M && M.dueno !== yo) { mal.push(d.uid); continue; } if (M?.anuncio) continue; d.m = Math.max(d.m, M?.ficha.m || 0); t.pon('motos', d.uid, { uid: d.uid, dueno: yo, ficha: d, anuncio: null, rev: (M?.rev || 0) + 1 }); } return mal; }
  hila(m) { const k = [m.de, m.a].sort().join('|'); (this.hilos.get(k) || this.hilos.set(k, []).get(k)).push(m.id); }
  // ---- avisos a quien esté conectado ----
  avisa(id, m) { let n = 0; for (const c of this.vivos.get(id) || []) { c.envia(m); n++; } return n; }
  linea(id) { return this.vivos.has(id); }
  presencia(id) { for (const [q] of this.vivos) { const c = this.R.lee('cuentas', q); if (c.contactos.includes(id) && q !== id) this.avisa(q, { ev: 'linea', id, on: this.linea(id) }); } }
  // ---- fichas que ven los demás ----
  gente(id) { const c = this.R.lee('cuentas', id); return c && { id, nombre: c.nombre, cod: c.cod }; }
  contacto(yo, id) { const c = this.gente(id), m = this.R.lee('cuentas', yo); return c && { ...c, linea: this.linea(id) && !this.R.lee('cuentas', id).bloqueo.includes(yo), silencio: m.silencio.includes(id), bloqueo: m.bloqueo.includes(id), fijo: m.contactos.includes(id) }; }
  anuncio(a, yo) { return { id: a.id, uid: a.uid, precio: a.precio, nota: a.nota, pub: a.pub, caduca: a.caduca, estado: a.estado, vende: this.gente(a.vende), mio: a.vende === yo, ficha: a.ficha }; }
  // ---- entrada ----
  entra(con, q) {
    if (q.prueba) { const p = con.local && this.pruebas?.find((x) => x.quien === q.prueba); if (!p) falla('sesion', 'Las cuentas de prueba solo funcionan en este equipo'); q = { ...q, llave: p.llave }; }
    if (typeof q.llave !== 'string' || !/^[\w-]{20,64}$/.test(q.llave)) falla('sesion', 'Identificación no válida'); const h = huella(q.llave); let L = this.R.lee('llaves', h), estrena = false;
    if (!L) { if (!q.nueva) falla('desconocida', 'Esta cuenta no existe en este servicio'); if (!entero(q.nueva.saldo, 0, TOPE_SALDO)) falla('datos', 'Saldo no válido'); L = { id: this.crea(h, this.nombre(q.nombre), q.nueva.saldo, (Array.isArray(q.nueva.motos) ? q.nueva.motos : []).slice(0, 60)) }; estrena = true; }
    const c = this.R.lee('cuentas', L.id); if (c.prueba && !con.local) falla('sesion', 'Las cuentas de prueba solo funcionan en este equipo');
    if (c.virgen && q.nueva) estrena = true; if (estrena && c.virgen) this.R.tx((t) => { const d = t.lee('cuentas', L.id); if (!d.virgen) return; delete d.virgen; if (entero(q.nueva.saldo, 0, TOPE_SALDO)) d.saldo = q.nueva.saldo; t.pon('cuentas', d.id, d); this.registra(t, d.id, (q.nueva.motos || []).slice(0, 60)); });
    for (const o of this.vivos.get(L.id) || []) if (o !== con) { o.envia({ ev: 'otra' }); o.corta?.(); } con.yo = L.id; const antes = this.linea(L.id); (this.vivos.get(L.id) || this.vivos.set(L.id, new Set()).get(L.id)).add(con); this.R.tx((t) => { const d = t.lee('cuentas', L.id); d.ult = this.ahora(); if (q.nombre && !d.prueba) d.nombre = this.nombre(q.nombre); }); if (!antes) this.presencia(L.id); return { ...this.foto(L.id, q.uids), estrena };
  }
  nombre(n) { return str(n, 16).trim() || 'Motero'; }
  foto(yo, uids) {
    const c = this.R.lee('cuentas', yo), motos = [], anuncios = [], just = [], con = new Set(c.contactos), msj = []; for (const m of this.R.todo('motos')) if (m.dueno === yo) motos.push({ uid: m.uid, anuncio: m.anuncio, ficha: m.ficha }); for (const a of this.R.todo('anuncios')) if (a.vende === yo && a.estado === 'activo') anuncios.push(this.anuncio(a, yo)); for (const j of this.R.todo('justificantes')) if (j.vende === yo || j.compra === yo) just.push(this.recibo(j, yo));
    for (const m of this.R.todo('mensajes')) if ((m.a === yo && !m.oculto) || m.de === yo) { con.add(m.a === yo ? m.de : m.a); if (m.a === yo && !m.leido) msj.push(this.msj(m, yo)); }
    for (const id of con) { const u = this.hilo(yo, { con: id }).L.at(-1); if (u && !msj.some((m) => m.id === u.id)) msj.push(u); } // lo último de cada conversación, para que la lista salga completa al entrar
    return { yo: { id: yo, nombre: c.nombre, cod: c.cod, prueba: !!c.prueba, }, saldo: c.saldo, motos, anuncios, just: just.sort((a, b) => b.f - a.f).slice(0, 40), contactos: [...con].map((id) => this.contacto(yo, id)).filter(Boolean), msj, fuera: (Array.isArray(uids) ? uids.slice(0, 80) : []).filter((u) => { const m = typeof u === 'string' && this.R.lee('motos', u); return m && m.dueno !== yo; }) };
  }
  recibo(j, yo) { return { id: j.id, uid: j.uid, moto: j.moto, precio: j.precio, f: j.f, m: j.m, vende: this.gente(j.vende), compra: this.gente(j.compra), soy: j.vende === yo ? 'vende' : 'compra', visto: !!j.visto?.[yo] }; }
  sale(con) { const S = con.yo && this.vivos.get(con.yo); if (!S) return; S.delete(con); if (!S.size) { this.vivos.delete(con.yo); this.presencia(con.yo); } }
  // ---- operaciones con clave: repetir la misma devuelve el mismo resultado y no vuelve a hacerla ----
  opera(yo, que, k, fn) { if (!clave(k)) falla('datos', 'Falta la clave de la operación'); const id = yo + ':' + k, v = this.R.lee('ops', id); if (v) { if (v.q !== que) falla('clave', 'Esa clave ya se usó para otra cosa'); return { ...v.r, repetida: true }; } return this.R.tx((t) => { const r = fn(t); t.pon('ops', id, { q: que, r, f: this.ahora() }); return r; }); }
  // el dinero ganado o gastado jugando en solitario entra como una diferencia. El servicio no puede comprobar de dónde sale: solo le pone límites
  saldo(yo, q) { if (!entero(q.delta, -TOPE_SALDO, TOPE_AJUSTE)) falla('datos', 'Cantidad no válida'); this.opera(yo, 'saldo', q.clave, (t) => { const c = t.lee('cuentas', yo); c.saldo = Math.min(TOPE_SALDO, Math.max(0, c.saldo + q.delta)); return {}; }); return { saldo: this.R.lee('cuentas', yo).saldo }; }
  moto(yo, q) { const f = fichaDe(q.ficha); if (!f) falla('datos', 'Ficha no válida'); return this.R.tx((t) => { const M = t.lee('motos', f.uid); if (M && M.dueno !== yo) falla('ajena', 'Esta moto es de otra persona'); if (M?.anuncio) falla('bloqueada', 'La moto está anunciada'); this.registra(t, yo, [f]); return { uid: f.uid, m: t.lee('motos', f.uid).ficha.m }; }); }
  anuncia(yo, q) {
    if (!entero(q.precio, ...PRECIO)) falla('precio', `El precio tiene que estar entre ${PRECIO[0]} y ${PRECIO[1].toLocaleString('es-ES')} €`); const f = fichaDe(q.ficha); if (!f) falla('datos', 'Ficha no válida'); if (['izq', 'der', 'top'].some((k) => q.ficha.carga?.[k]?.length)) falla('carga', 'Vacía antes las maletas');
    const r = this.opera(yo, 'anuncia', q.clave, (t) => { const M = t.lee('motos', f.uid); if (M && M.dueno !== yo) falla('ajena', 'Esta moto es de otra persona'); if (M?.anuncio) falla('bloqueada', 'Esta moto ya está anunciada'); if (f.cort) falla('cortesia', 'La moto de cortesía no se puede vender'); this.registra(t, yo, [f]); const m = t.lee('motos', f.uid), h = this.ahora(), a = { id: 'A' + azar(9), uid: f.uid, vende: yo, precio: q.precio, nota: frase(q.nota, 140), pub: h, caduca: h + this.caduca, estado: 'activo', ficha: m.ficha }; m.anuncio = a.id; m.rev++; t.pon('motos', m.uid, m); t.pon('anuncios', a.id, a); return { anuncio: a.id }; });
    this.mercadoCambia(); return { ...r, anuncio: this.anuncio(this.R.lee('anuncios', r.anuncio), yo) };
  }
  vivo(t, id, yo) { const a = typeof id === 'string' && t.lee('anuncios', id); if (!a) falla('anuncio', 'Ese anuncio no existe'); if (yo && a.vende !== yo) falla('ajena', 'Ese anuncio no es tuyo'); if (a.estado === 'activo' && a.caduca <= this.ahora()) falla('caducado', 'El anuncio ha caducado'); if (a.estado !== 'activo') falla(a.estado, { vendido: 'Esta moto ya se ha vendido', retirado: 'El anuncio se ha retirado', caducado: 'El anuncio ha caducado' }[a.estado]); return a; }
  suelta(t, a, estado) { a.estado = estado; a.cierre = this.ahora(); t.pon('anuncios', a.id, a); const m = t.lee('motos', a.uid); if (m?.anuncio === a.id) { m.anuncio = null; m.rev++; t.pon('motos', m.uid, m); } }
  retira(yo, q) { const r = this.opera(yo, 'retira', q.clave, (t) => { const a = this.vivo(t, q.anuncio, yo); this.suelta(t, a, 'retirado'); return { anuncio: a.id, uid: a.uid }; }); this.mercadoCambia(); return r; }
  precio(yo, q) { if (!entero(q.precio, ...PRECIO)) falla('precio', 'Precio no válido'); const r = this.opera(yo, 'precio', q.clave, (t) => { const a = this.vivo(t, q.anuncio, yo); a.precio = q.precio; t.pon('anuncios', a.id, a); return { anuncio: a.id, precio: a.precio }; }); this.mercadoCambia(); return r; }
  // cargo, abono, cambio de dueño, cierre del anuncio y justificante: todo en una sola línea del registro
  compra(yo, q) {
    const r = this.opera(yo, 'compra', q.clave, (t) => {
      const a = this.vivo(t, q.anuncio); if (a.vende === yo) falla('propia', 'Es tu propio anuncio'); if (a.precio !== q.precio) falla('precio', 'El precio ha cambiado', { precio: a.precio }); const C = t.lee('cuentas', yo), V = t.lee('cuentas', a.vende), M = t.lee('motos', a.uid); if (V.bloqueo.includes(yo) || C.bloqueo.includes(V.id)) falla('bloqueo', 'No puedes comprar a esta persona'); if (C.saldo < a.precio) falla('saldo', 'No te llega el dinero', { saldo: C.saldo }); if (!M || M.dueno !== a.vende || M.anuncio !== a.id) falla('estado', 'La moto no está disponible');
      C.saldo -= a.precio; V.saldo = Math.min(TOPE_SALDO, V.saldo + a.precio); M.dueno = yo; M.anuncio = null; M.rev++; const f = M.ficha; apunta(f, 'venta', `Vendida por ${V.nombre} a ${C.nombre}`, { e: a.precio }); f.hist.at(-1).f = this.ahora(); a.estado = 'vendido'; a.compra = yo; a.cierre = this.ahora(); a.ficha = f; const j = { id: 'V' + azar(9), anuncio: a.id, uid: a.uid, moto: f.id, m: Math.round(f.m), precio: a.precio, vende: a.vende, compra: yo, f: this.ahora(), visto: {} };
      t.pon('cuentas', C.id, C); t.pon('cuentas', V.id, V); t.pon('motos', M.uid, M); t.pon('anuncios', a.id, a); t.pon('justificantes', j.id, j); return { just: j.id, uid: a.uid };
    });
    const j = this.R.lee('justificantes', r.just), M = this.R.lee('motos', r.uid); if (!r.repetida) { this.avisa(j.vende, { ev: 'venta', just: this.recibo(j, j.vende), saldo: this.R.lee('cuentas', j.vende).saldo }); this.mercadoCambia(); } return { ...r, saldo: this.R.lee('cuentas', yo).saldo, just: this.recibo(j, yo), ...(M.dueno === yo ? { ficha: M.ficha } : {}) };
  }
  visto(yo, q) { return this.R.tx((t) => { const j = t.lee('justificantes', String(q.id)); if (j && (j.vende === yo || j.compra === yo)) { (j.visto ||= {})[yo] = 1; t.pon('justificantes', j.id, j); } return {}; }); }
  mercado(yo) { this.vence(); const c = this.R.lee('cuentas', yo), L = []; for (const a of this.R.todo('anuncios')) if (a.estado === 'activo' && !c.bloqueo.includes(a.vende)) L.push(this.anuncio(a, yo)); return { L: L.sort((a, b) => b.pub - a.pub).slice(0, 200), saldo: c.saldo, hora: this.ahora() }; }
  mercadoCambia() { if (this.mc) return; this.mc = setTimeout(() => { this.mc = null; for (const id of this.vivos.keys()) this.avisa(id, { ev: 'mercado' }); }, 60); this.mc.unref?.(); }
  vence() { const h = this.ahora(), L = [...this.R.todo('anuncios')].filter((a) => a.estado === 'activo' && a.caduca <= h); for (const { id } of L) { this.R.tx((t) => this.suelta(t, t.lee('anuncios', id), 'caducado')); const a = this.R.lee('anuncios', id); this.avisa(a.vende, { ev: 'caducado', anuncio: a.id, uid: a.uid, moto: a.ficha.id }); } if (L.length) this.mercadoCambia(); return L.length; }
  // ---- mensajes ----
  msj(m, yo) { return { id: m.id, de: m.de, a: m.a, t: m.t, d: m.d, f: m.f, ...(m.de === yo ? { ent: !!m.ent, leido: !!m.leido } : { leido: !!m.leido, nuevo: !m.ent }) }; }
  cuerpo(t, d) {
    if (t === 'txt') { const x = frase(d?.x, 500); if (!x) falla('datos', 'El mensaje está vacío'); return { x }; } const n = (v) => Number.isFinite(v) && Math.abs(v) < 5000; if (t === 'ubi') { if (!n(d?.x) || !n(d?.z)) falla('datos', 'Lugar no válido'); return { x: Math.round(d.x), z: Math.round(d.z), n: str(d.n, 40) }; } if (t === 'ruta') { if (!/^rc1-[\w-]{6,400}$/.test(d?.c || '')) falla('datos', 'Ruta no válida'); return { c: d.c, n: str(d.n, 64) }; } if (t === 'rueda') { const s = str(d?.s, 24).trim(); if (!s) falla('datos', 'Sala no válida'); return { s }; } falla('datos', 'Tipo de mensaje desconocido');
  }
  envia(yo, q) { // el número del mensaje lo pone quien lo envía: si se repite al reconectar, es el mismo mensaje
    if (typeof q.id !== 'string' || !/^M[\w-]{10,40}$/.test(q.id)) falla('datos', 'Mensaje sin número'); const v = this.R.lee('mensajes', q.id); if (v) { if (v.de !== yo) falla('datos', 'Número de mensaje repetido'); return { m: this.msj(v, yo), repetida: true }; } const A = typeof q.a === 'string' && this.R.lee('cuentas', q.a); if (!A || A.id === yo) falla('persona', 'Esa persona no existe'); if (this.R.lee('cuentas', yo).bloqueo.includes(A.id)) falla('bloqueo', 'Has bloqueado a esta persona');
    const oculto = A.bloqueo.includes(yo), m = { id: q.id, de: yo, a: A.id, t: q.t, d: this.cuerpo(q.t, q.d), f: this.ahora(), ent: 0, leido: 0, ...(oculto ? { oculto: 1 } : {}) }; this.R.tx((t) => t.pon('mensajes', m.id, m)); this.hila(m); if (!oculto) this.avisa(A.id, { ev: 'msj', m: this.msj(m, A.id), de: this.contacto(A.id, yo) }); return { m: this.msj(m, yo) };
  }
  recibido(yo, q) { return this.marca(yo, Array.isArray(q.ids) ? q.ids : [], 'ent'); }
  leido(yo, q) { return this.marca(yo, Array.isArray(q.ids) ? q.ids : [], 'leido'); }
  marca(yo, ids, k) { const por = new Map(); this.R.tx((t) => { for (const id of ids.slice(0, 200)) { const m = this.R.lee('mensajes', String(id)); if (!m || m.a !== yo || m[k] || m.oculto) continue; const d = t.lee('mensajes', m.id); d.ent ||= this.ahora(); if (k === 'leido') d.leido = this.ahora(); t.pon('mensajes', m.id, d); (por.get(m.de) || por.set(m.de, []).get(m.de)).push(m.id); } }); for (const [de, L] of por) this.avisa(de, { ev: k, ids: L }); return {}; }
  hilo(yo, q) { const L = (this.hilos.get([yo, String(q.con)].sort().join('|')) || []).map((id) => this.R.lee('mensajes', id)).filter((m) => !(m.a === yo && m.oculto) && (!q.antes || m.f < q.antes)); return { con: this.contacto(yo, String(q.con)), L: L.slice(-60).map((m) => this.msj(m, yo)), mas: L.length > 60 }; }
  busca(yo, q) { const k = String(q.cod || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-5); if (k.length !== 5) falla('persona', 'El código tiene cinco letras o números'); for (const c of this.R.todo('cuentas')) if (c.cod === k && c.id !== yo) { this.R.tx((t) => { const d = t.lee('cuentas', yo); if (!d.contactos.includes(c.id)) d.contactos.push(c.id); }); return { con: this.contacto(yo, c.id) }; } falla('persona', 'No hay nadie con ese código'); }
  persona(yo, q) { const id = String(q.id); if (!this.R.lee('cuentas', id) || id === yo) falla('persona', 'Esa persona no existe'); this.R.tx((t) => { const c = t.lee('cuentas', yo); for (const k of ['silencio', 'bloqueo', 'contactos']) if (k in q) c[k] = q[k] ? [...new Set([...c[k], id])] : c[k].filter((x) => x !== id); t.pon('cuentas', yo, c); }); if ('bloqueo' in q) { this.mercadoCambia(); this.avisa(id, { ev: 'linea', id: yo, on: !q.bloqueo && this.linea(yo) }); } return { con: this.contacto(yo, id) }; }
  denuncia(yo, q) { const id = String(q.id), motivo = ['insultos', 'spam', 'estafa', 'otro'].includes(q.motivo) ? q.motivo : falla('datos', 'Elige un motivo'); if (!this.R.lee('cuentas', id) || id === yo) falla('persona', 'Esa persona no existe'); const { L } = this.hilo(yo, { con: id }); this.R.tx((t) => { const k = 'D' + azar(9); t.pon('denuncias', k, { id: k, f: this.ahora(), quien: yo, a: id, motivo, x: frase(q.x, 300), mensajes: L.slice(-20) }); }); return {}; }
}
const OPS = new Set(['saldo', 'moto', 'anuncia', 'retira', 'precio', 'compra', 'visto', 'mercado', 'envia', 'recibido', 'leido', 'hilo', 'busca', 'persona', 'denuncia']);

// Servidor propio en 127.0.0.1. Devuelve null si ya hay otro en ese puerto
export function arranca({ puerto = PUERTO, ...op } = {}) {
  return new Promise((ok, no) => {
    const srv = http.createServer((q, r) => r.writeHead(404).end()), wss = new WebSocketServer({ server: srv, maxPayload: 131072 });
    srv.once('error', (e) => { wss.close(); e.code === 'EADDRINUSE' || e.code === 'EACCES' ? ok(null) : no(e); }); wss.on('error', () => {});
    srv.listen(puerto, '127.0.0.1', () => {
      let C; try { if (op.pruebas === undefined) { const f = path.join(AQUI, 'cuentas-prueba.json'); op.pruebas = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).cuentas : null; } C = new Comunidad(op); } catch (e) { srv.close(); return no(e); }
      wss.on('connection', (ws, req) => {
        const con = { yo: null, local: req.headers['x-calima-origen'] !== 'fuera', envia: (m) => ws.readyState === 1 && ws.send(JSON.stringify(m)), corta: () => ws.close(4001) }; let fichas = 60, t = Date.now(); ws.vivo = true; ws.on('pong', () => (ws.vivo = true)); ws.on('error', () => {}); ws.on('close', () => C.sale(con));
        ws.on('message', (raw) => { const h = Date.now(); fichas = Math.min(60, fichas + ((h - t) / 1000) * 25); t = h; let m; try { m = JSON.parse(raw); } catch { return; } if (!m || !Number.isInteger(m.i)) return; const r = { i: m.i }; try { if (--fichas < 0) falla('ritmo', 'Demasiadas peticiones seguidas'); if (m.q === 'entra') r.r = C.entra(con, m); else { if (!con.yo) falla('sesion', 'Falta entrar'); if (!OPS.has(m.q)) falla('datos', 'Petición desconocida'); r.r = C[m.q](con.yo, m); } r.ok = 1; } catch (e) { r.ok = 0; if (e instanceof Fallo) Object.assign(r, { e: e.c, x: e.message, ...e.mas }); else { console.error('Comunidad:', e); r.e = 'servicio'; r.x = 'El servicio ha fallado. No se ha cambiado nada'; } } con.envia(r); });
      });
      const a = setInterval(() => { for (const c of wss.clients) { if (!c.vivo) { c.terminate(); continue; } c.vivo = false; c.ping(); } }, 20000), b = setInterval(() => { try { C.vence(); } catch (e) { console.error(e); } }, 30000); a.unref(); b.unref();
      ok({ C, puerto: srv.address().port, cierra: () => new Promise((f) => { clearInterval(a); clearInterval(b); for (const c of wss.clients) c.terminate(); wss.close(); srv.close(() => { C.R.cierra(); f(); }); }) });
    });
  });
}
// Lo usan "npm run dev" y Jugar.cmd: pasa /comunidad al servicio, y lo arranca si no lo ha hecho ya otro
let propio = null;
export function adjunta(server, op) {
  const listo = () => (propio ||= arranca(op).catch((e) => { propio = null; console.error('No se ha podido abrir el servicio de comunidad:', e.message); }).then((s) => { if (!s) propio = null; return s; })); listo();
  server.on('upgrade', async (req, sock, head) => {
    if (new URL(req.url, 'http://x').pathname !== '/comunidad') return; const O = req.headers.origin; if (O) { try { if (new URL(O).host !== req.headers.host) return sock.destroy(); } catch { return sock.destroy(); } } sock.on('error', () => {}); await listo(); const local = /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress || '');
    const s = net.connect(op?.puerto || PUERTO, '127.0.0.1', () => { let h = 'GET / HTTP/1.1\r\n'; for (const [k, v] of Object.entries(req.headers)) if (k !== 'x-calima-origen' && k !== 'cookie') h += `${k}: ${v}\r\n`; s.write(h + `x-calima-origen: ${local ? 'aqui' : 'fuera'}\r\n\r\n`); if (head?.length) s.write(head); s.pipe(sock).pipe(s); }); s.on('error', () => sock.destroy()); sock.on('close', () => s.destroy()); s.on('close', () => sock.destroy());
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const s = await arranca(); console.log(s ? `Servicio de comunidad en 127.0.0.1:${s.puerto}. Datos en ${path.resolve(DATOS)}` : `Ya hay un servicio abierto en el puerto ${PUERTO}.`); }
