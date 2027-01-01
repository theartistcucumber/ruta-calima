// Tu cuenta en el servicio de comunidad: saldo, motos a tu nombre, anuncios y mensajes con otras personas.
// La partida sigue funcionando sola. Aquí se concilia con el servicio y, si se corta, lo pendiente se repite con la misma clave para que nunca cuente dos veces.
import { fichaDe, str } from '../bikes/limpia.js';
import { bikeById } from '../bikes/catalog.js';
import { local, sinServidor } from './llave.js';

const ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', al = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => ABC[b & 31]).join(''), P = new URLSearchParams(location.search), TOPE = 250000;
export const TIENDA = 'Segunda Vuelta'; // nombre de quien avisa de ventas y caducidades: es un servicio automático del juego
export const nombreMoto = (id) => { const b = bikeById(id); return b.brand + ' ' + b.name; };

export class Comunidad {
  constructor(g) {
    this.g = g; this.i = 0; this.w = new Map(); this.con = new Map(); this.hilos = new Map(); this.mios = []; this.just = []; this.L = null; this.est = 'cerrada'; this.oye = new Set(); this.n = 0; const c = g.save.com, cta = local && P.get('cuenta');
    if (c && typeof c === 'object' && (c.llave || c.prueba)) { this.d = g.save.com; this.d.cola = Array.isArray(c.cola) ? c.cola.slice(-100) : []; } else this.d = g.save.com = null;
    if (cta && /^[a-z]{2,12}$/.test(cta) && this.d?.prueba !== cta) this.d = g.save.com = { prueba: cta, nombre: '', cola: [] };
    this.cada = setInterval(() => this.late(), 3000); addEventListener('online', () => this.abre());
  }
  // el servicio va con el servidor del juego. La versión de una sola página no lo tiene
  get hay() { return location.protocol.startsWith('http') && !globalThis.claude && !sinServidor; }
  get lista() { return this.est === 'lista'; }
  get yo() { return this.d?.id; }
  estado() { return !this.hay ? 'Esta versión del juego no tiene servicio de comunidad' : { cerrada: 'Sin conexión', conectando: 'Conectando…', lista: 'Conectado', caida: 'Sin conexión con el servicio', otra: 'Cuenta abierta en otra ventana', perdida: 'El servicio no conoce esta cuenta', error: this.txt }[this.est]; }
  cambia(q) { for (const f of this.oye) f(q); }

  // ---- conexión ----
  registra(nombre) { const g = this.g; if (this.d) return; this.d = g.save.com = { llave: al(40), nombre: str(nombre, 16).trim() || 'Motero', cola: [] }; g.save.name = this.d.nombre; g.persist(); this.abre(); }
  abre() {
    if (!this.hay || !this.d || this.s) return; clearTimeout(this.re); this.est = 'conectando'; this.cambia('estado'); const s = (this.s = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/comunidad'));
    s.onopen = () => this.entra(); s.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch { return; } if (m.ev) this.llega(m); else { const f = this.w.get(m.i); this.w.delete(m.i); f?.(m); } };
    s.onclose = () => { if (this.s !== s) return; this.s = null; const W = [...this.w.values()]; this.w.clear(); for (const f of W) f({ ok: 0, e: 'corte', x: 'Se ha cortado la conexión' }); for (const c of this.con.values()) c.linea = false; if (this.est === 'conectando' || this.est === 'lista') { this.est = 'caida'; this.re = setTimeout(() => this.abre(), Math.min(30000, 1200 * 2 ** Math.min(5, this.n++))); } this.cambia('estado'); };
  }
  cierra() { clearTimeout(this.re); const s = this.s; this.est = 'cerrada'; s?.close(); }
  pide(q, d = {}) { return new Promise((ok) => { if (this.s?.readyState !== 1) return ok({ ok: 0, e: 'corte', x: 'Sin conexión con el servicio' }); const i = ++this.i, t = setTimeout(() => { if (this.w.delete(i)) { ok({ ok: 0, e: 'corte', x: 'El servicio no responde' }); this.s?.close(); } }, 9000); this.w.set(i, (m) => { clearTimeout(t); ok(m); }); this.s.send(JSON.stringify({ ...d, i, q })); }); }
  async entra(otra) {
    const g = this.g, d = this.d, G = g.save.garage, r = await this.pide('entra', { ...(d.prueba ? { prueba: d.prueba } : { llave: d.llave }), nombre: d.nombre, uids: G.map((c) => c.uid), ...(!d.id || otra ? { nueva: { saldo: Math.max(0, Math.round(g.save.money)), motos: G.filter((c) => !c.cort).map(fichaDe).filter(Boolean) } } : {}) });
    if (!r.ok) { if (r.e === 'corte') return; this.est = r.e === 'desconocida' ? 'perdida' : 'error'; this.txt = r.x; this.s?.close(); this.cambia('estado'); return; } this.n = 0; this.est = 'lista'; const F = r.r;
    if (F.estrena) d.saldo = F.saldo; else if (!Number.isFinite(d.saldo)) { d.saldo = F.saldo; g.save.money = F.saldo; } else this.base(F.saldo);
    d.id = F.yo.id; d.cod = F.yo.cod; d.nombre = F.yo.nombre; if (d.prueba) g.save.name = d.nombre; for (const c of F.contactos) this.con.set(c.id, c); this.mios = F.anuncios; this.just = F.just; this.concilia(F);
    for (const j of F.just) if (!j.visto) this.aviso(j); for (const m of F.msj) this.mete(m); const N = F.msj.filter((m) => m.nuevo); if (N.length) { this.pide('recibido', { ids: N.map((m) => m.id) }); this.toca(N); } g.persist(); this.cambia('todo');
    if (d.pend) { const q = d.pend, vieja = Date.now() - q.f > 120000; let p; if (vieja) { d.pend = null; const j = this.just.find((x) => x.uid === q.uid && x.soy === 'compra' && x.f >= q.f - 5000); p = j ? { ok: 1, r: { just: j } } : { ok: 0, x: 'La compra no llegó a hacerse' }; } else p = await this.opera(); if (p.e !== 'corte') { if (this.fin) this.fin(p); else g.ui.toast(p.ok ? 'La compra que estaba a medias se hizo bien' : 'La compra que estaba a medias no se hizo: ' + p.x); this.fin = null; } } this.vacia(); this.cuadra();
  }
  vuelve() { this.est = 'cerrada'; this.abre(); }
  async reabre() { this.d.id = undefined; this.d.saldo = undefined; this.d.ps = this.d.pend = null; this.est = 'cerrada'; this.abre(); }

  // ---- lo que llega sin pedirlo ----
  llega(m) {
    const g = this.g; if (m.ev === 'msj') { if (m.de) this.con.set(m.de.id, m.de); this.mete(m.m); this.pide('recibido', { ids: [m.m.id] }); this.toca([m.m]); this.cambia('msj'); }
    else if (m.ev === 'ent' || m.ev === 'leido') { for (const L of this.hilos.values()) for (const q of L) if (m.ids.includes(q.id)) { q.ent = true; if (m.ev === 'leido') q.leido = true; } this.cambia('msj'); }
    else if (m.ev === 'linea') { const c = this.con.get(m.id); if (c) { c.linea = m.on; this.cambia('msj'); } }
    else if (m.ev === 'venta') { this.base(m.saldo); this.mios = this.mios.filter((a) => a.uid !== m.just.uid); this.just.unshift(m.just); this.sale(m.just.uid); this.aviso(m.just); g.persist(); this.cambia('todo'); }
    else if (m.ev === 'caducado') { this.mios = this.mios.filter((a) => a.id !== m.anuncio); this.suelta(m.uid); g.movil.avisa({ de: TIENDA, txt: `El anuncio de tu ${nombreMoto(m.moto)} ha caducado. La moto vuelve a tu garaje.`, app: 'mercado' }); this.cambia('todo'); }
    else if (m.ev === 'mercado') this.cambia('mercado'); else if (m.ev === 'otra') { this.est = 'otra'; this.s?.close(); this.cambia('estado'); }
  }
  aviso(j) { const g = this.g; if (j.soy === 'vende') g.movil.avisa({ de: TIENDA, txt: `${j.compra?.nombre || 'Alguien'} ha comprado tu ${nombreMoto(j.moto)}. Tienes ${j.precio.toLocaleString('es-ES')} € en tu cuenta. Justificante ${j.id}.`, app: 'mercado' }); else g.movil.avisa({ de: TIENDA, txt: `La ${nombreMoto(j.moto)} de ${j.vende?.nombre || 'otra persona'} es tuya por ${j.precio.toLocaleString('es-ES')} €. Está en tu garaje. Justificante ${j.id}.`, app: 'mercado' }); j.visto = true; this.pide('visto', { id: j.id }); }

  // ---- dinero ----
  // S es lo que dice el servicio. Lo ganado o gastado desde la última vez se conserva aparte
  base(S, ya = 0) { const g = this.g, d = this.d, U = g.save.money - (d.saldo ?? g.save.money) - ya; d.saldo = S; g.save.money = Math.max(0, S + U); }
  cuadra() {
    const g = this.g, d = this.d; if (this.cu) return this.cu; if (!this.lista || !Number.isFinite(d.saldo)) return Promise.resolve(); return (this.cu = (async () => {
      while (this.lista) { if (!d.ps) { const U = Math.round(g.save.money - d.saldo); if (!U) break; d.ps = { clave: 'S' + al(20), delta: Math.max(-TOPE * 20, Math.min(TOPE, U)) }; g.persist(); } const q = d.ps, r = await this.pide('saldo', q); if (r.e === 'corte') break; if (r.e === 'ritmo') { await new Promise((f) => setTimeout(f, 400)); continue; } d.ps = null; if (!r.ok) break; this.base(r.r.saldo, q.delta); g.persist(); }
    })().finally(() => (this.cu = null)));
  }
  late() { if (this.lista && Math.round(this.g.save.money - this.d.saldo)) this.cuadra(); }

  // ---- motos ----
  moto(uid) { return this.g.save.garage.find((c) => c.uid === uid); }
  // las cosas montadas viajan con la moto anunciada: dejan de estar en tu armario de equipaje hasta que se retira
  equipo(c, tuyo) { const S = this.g.save; for (const k of c.gear) if (tuyo) { if (!S.gear.includes(k)) S.gear.push(k); } else if (!S.garage.some((q) => q !== c && !q.venta && q.gear.includes(k))) S.gear = S.gear.filter((x) => x !== k); }
  entrega(f, callado) { const g = this.g, c = fichaDe(f); if (!c || this.moto(c.uid)) return null; c.dueno = g.save.yo; c.lugar = 'garaje'; g.save.garage.push(c); this.equipo(c, true); if (!callado) g.persist(); return c; }
  sale(uid) { const g = this.g, G = g.save.garage, k = G.findIndex((c) => c.uid === uid); if (k < 0) return; const c = G[k]; if (!c.venta) this.equipo(c, false); const era = g.save.cur === k; G.splice(k, 1); if (era) g.sueltaMoto(); else if (g.save.cur > k) g.save.cur--; }
  bloquea(uid, id) { const g = this.g, c = this.moto(uid); if (!c || c.venta === id) return; const nueva = !c.venta; c.venta = id; if (nueva) this.equipo(c, false); if (g.save.garage[g.save.cur] === c) g.sueltaMoto(); }
  suelta(uid) { const c = this.moto(uid); if (!c?.venta) return; delete c.venta; c.lugar = 'garaje'; this.equipo(c, true); this.g.persist(); }
  concilia(F) { for (const u of F.fuera) this.sale(u); for (const m of F.motos) { if (!this.moto(m.uid)) this.entrega(m.ficha, true); if (m.anuncio) this.bloquea(m.uid, m.anuncio); } for (const c of this.g.save.garage) if (c.venta && !F.motos.some((m) => m.uid === c.uid && m.anuncio)) this.suelta(c.uid); }

  // ---- mercado ----
  async mercado() { const r = await this.pide('mercado'); if (r.ok) { this.base(r.r.saldo); this.hora = r.r.hora - Date.now(); this.L = r.r.L; this.mios = this.L.filter((a) => a.mio); } return r; }
  async anuncia(uid, precio, nota) { const c = this.moto(uid), f = fichaDe(c); if (!f) return { ok: 0, x: 'Esta moto no se puede anunciar' }; const r = await this.pide('anuncia', { clave: 'A' + al(20), ficha: { ...f, carga: c.carga }, precio, nota }); if (r.ok) { this.mios.push(r.r.anuncio); this.bloquea(uid, r.r.anuncio.id); this.g.persist(); this.cambia('todo'); } return r; }
  async retira(a) { const r = await this.pide('retira', { clave: 'R' + al(20), anuncio: a.id }); if (r.ok) { this.mios = this.mios.filter((x) => x.id !== a.id); this.suelta(a.uid); this.cambia('todo'); } return r; }
  async precio(a, precio) { const r = await this.pide('precio', { clave: 'P' + al(20), anuncio: a.id, precio }); if (r.ok) { a.precio = precio; this.cambia('todo'); } return r; }
  // la compra confirmada se guarda antes de enviarla: si se corta a mitad, al volver se repite con la misma clave
  async compra(a) { const d = this.d; if (d.pend) return { ok: 0, x: 'Hay otra operación en marcha' }; await this.cuadra(); if (!this.lista) return { ok: 0, x: 'Sin conexión con el servicio' }; d.pend = { q: 'compra', f: Date.now(), d: { clave: 'C' + al(20), anuncio: a.id, precio: a.precio }, uid: a.uid }; this.g.persist(); const r = await this.opera(); if (r.e !== 'corte') return r; this.cambia('estado'); return new Promise((f) => (this.fin = f)); } // si se corta, la respuesta llega al volver la conexión
  async opera() {
    const g = this.g, d = this.d, p = d.pend, r = await this.pide(p.q, p.d); if (r.e === 'corte') return { ...r, x: 'Se ha cortado la conexión. Al volver se comprobará si la compra llegó a hacerse' }; d.pend = null;
    if (r.ok) { this.base(r.r.saldo); if (r.r.ficha) this.entrega(r.r.ficha, true); if (!this.just.some((j) => j.id === r.r.just.id)) { this.just.unshift(r.r.just); this.aviso(r.r.just); } } else if (Number.isFinite(r.saldo)) this.base(r.saldo); g.persist(); this.cambia('todo'); return r;
  }

  // ---- mensajes ----
  mete(m) { const q = m.de === this.yo ? m.a : m.de, L = this.hilos.get(q) || this.hilos.set(q, []).get(q), v = L.find((x) => x.id === m.id); if (v) Object.assign(v, m); else { L.push(m); L.sort((a, b) => a.f - b.f); } }
  hilo(id) { const L = this.hilos.get(id) || []; return [...L, ...(this.d?.cola || []).filter((m) => m.a === id && !L.some((x) => x.id === m.id)).map((m) => ({ ...m, de: this.yo, espera: true }))]; }
  async trae(id) { const r = await this.pide('hilo', { con: id }); if (!r.ok) return; if (r.r.con) this.con.set(id, r.r.con); this.hilos.set(id, r.r.L); this.leidos(id); this.cambia('msj'); }
  leidos(id) { const L = (this.hilos.get(id) || []).filter((m) => m.de === id && !m.leido); if (L.length && this.lista) { for (const m of L) m.leido = true; this.pide('leido', { ids: L.map((m) => m.id) }); } }
  sinLeer(id) { let n = 0; for (const [k, L] of this.hilos) if ((!id || k === id) && !this.con.get(k)?.silencio) n += L.filter((m) => m.de === k && !m.leido).length; return n; }
  manda(a, t, d) { const g = this.g; if (!this.d) return; this.d.cola.push({ id: 'M' + al(20), a, t, d, f: Date.now() }); g.persist(); this.cambia('msj'); this.vacia(); }
  async vacia() { if (this.va || !this.lista) return; this.va = true; const C = this.d.cola; while (C.length && this.lista) { const m = C[0], r = await this.pide('envia', { id: m.id, a: m.a, t: m.t, d: m.d }); if (r.e === 'corte') break; if (r.e === 'ritmo') { await new Promise((f) => setTimeout(f, 500)); continue; } C.shift(); if (r.ok) this.mete(r.r.m); else { this.mete({ ...m, de: this.yo, mal: r.x }); this.g.ui.toast(r.x); } this.g.persist(); this.cambia('msj'); } this.va = false; }
  toca(L) { const g = this.g, m = L.at(-1), c = this.con.get(m.de); if (!c || c.silencio || (g.movil.on && g.movil.app === 'charla' && g.movil.v === m.de)) return; g.movil.toque(c.nombre, resumen(m)); }
  async busca(cod) { const r = await this.pide('busca', { cod }); if (r.ok) { this.con.set(r.r.con.id, r.r.con); this.cambia('msj'); } return r; }
  async persona(id, q) { const r = await this.pide('persona', { id, ...q }); if (r.ok) { if (r.r.con) this.con.set(id, r.r.con); this.cambia('msj'); } return r; }
}
export const resumen = (m) => (m.t === 'txt' ? m.d.x : m.t === 'ubi' ? 'Ubicación: ' + (m.d.n || 'punto del mapa') : m.t === 'ruta' ? 'Ruta: ' + (m.d.n || 'sin nombre') : 'Te invita a rodar');
