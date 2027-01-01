// Las motos de Segunda Vuelta: son los anuncios reales de otras personas (y los tuyos), con sus piezas y sus daños. Se fabrican poco a poco al acercarse y se quitan al irse.
import { gfx } from '../gfx/core.js';
import { aTrozos } from '../bikes/builder.js';
import { bikeById } from '../bikes/catalog.js';
import { kmTxt } from '../bikes/unidad.js';
import { eur } from './ui.js';
import { nombreMoto } from './comunidad.js';
import { resumenEstado } from './mercado.js';

const BC = '"Barlow Condensed", "Arial Narrow", sans-serif', CERCA = 120, LEJOS = 165;
export class Ocasion {
  constructor(g) {
    this.g = g; const o = (this.o = g.town.ocasion); this.S = o ? o.slots.map((s) => ({ ...s, a: null, b: null, k: '' })) : []; this.obra = null; this.t = 0; this.foco = null; if (!o) return; for (const s of this.S) { this.cartel(s); g.pie.puntos.push({ x: s.x, y: s.y + 0.9, z: s.z, r: 1.75, poi: o.p, que: 'ocasion', txt: () => (s.a ? `Ver la ${nombreMoto(s.a.ficha.id)}, ${eur(s.a.precio)}` : ''), si: () => !!s.a, f: () => this.mostrador(s.a?.id) }); } this.tablon();
    g.com.oye.add((q) => { if (q === 'mercado') this.viejo = true; if (q !== 'msj') this.toca = true; });
  }
  clave(a) { return a ? [a.id, a.ficha.color, a.ficha.accent, a.ficha.gear.join(), JSON.stringify(a.ficha.parts), JSON.stringify(a.ficha.dan)].join('|') : ''; }
  // abre el mostrador: el mismo mercado que en el móvil, pero con la moto delante
  mostrador(id) { const m = this.g.movil; if (!m.abre('mercado', undefined, this.o.p)) return false; if (id) { m.txt && delete m.txt.mprecio; m.va('anuncio', id); } return true; }
  // cámara alrededor de una moto expuesta; devuelve false si esa moto no está en la tienda
  enfoca(uid) {
    const g = this.g, s = this.S.find((q) => q.a?.uid === uid && q.b); if (!s) { this.foco = null; return false; } if (this.foco === s) return true; this.foco = s; const p = this.o.p, C = Math.cos(p.yaw), S = Math.sin(p.yaw), X = s.x - p.x, Z = s.z - p.z, lx = X * C - Z * S, lz = X * S + Z * C, F = this.o.I.Z, tope = (b, d) => { const u = Math.sin(b), v = Math.cos(b), x = u * C - v * S, z = u * S + v * C; return Math.min(d, x > 0 ? (9.1 - lx) / x : x < 0 ? (-9.1 - lx) / x : 99, z > 0 ? (F - 0.5 - lz) / z : z < 0 ? (F - 10.4 - lz) / z : 99); }, a = p.yaw + Math.atan2(-Math.sign(lx) * 0.94, -0.34); // sin salirse de la nave; se empieza por el lado contrario al cartel
    g.rig.orbit = { x: s.x, y: s.y + 0.6, z: s.z, a, d: 3.9, e: 0.2, side: -1.15, fov: 44, spin: 0, tope }; g.input.drag.x = g.input.drag.y = 0; g.input.drag.zoom = 1; g.rig.mezcla?.(0.5); return true;
  }
  suelta() { this.foco = null; }
  gira(d) { const o = this.g.rig.orbit; if (this.foco && o) { this.meta = (this.meta ?? o.a) + d; return true; } return false; }
  zoom(k) { const o = this.g.rig.orbit; if (this.foco && o) { o.d = Math.max(1.7, Math.min(4.6, o.d * k)); return true; } return false; }
  quita(s) { if (s.b) { gfx.scene.remove(s.b.root); s.b.dispose(); s.b = null; } if (this.obra?.s === s) { const b = this.obra.b; if (b) { gfx.scene.remove(b.root); b.dispose(); } this.obra = null; } s.choque.h = -9; if (this.foco === s) this.foco = null; }
  // reparte los anuncios: cada moto conserva su plaza mientras siga en venta
  reparte() {
    const N = new Map(), L = [...(this.g.com.L || [])].sort((a, b) => b.pub - a.pub).map((a) => { const k = a.mio ? 0 : a.vende.id ?? a.vende.nombre, n = N.get(k) || 0; N.set(k, n + 1); return [n + (a.mio ? 0.5 : 0), a]; }).sort((a, b) => a[0] - b[0]).map((e) => e[1]), ya = new Set(); // las plazas se reparten: la más nueva de cada persona, luego la segunda de cada una… for (const s of this.S) { const a = s.a && L.find((q) => q.id === s.a.id); if (s.a && !a) { this.quita(s); s.a = null; } else if (a) { if (this.clave(a) !== s.k) this.quita(s); s.a = a; ya.add(a.id); } }
    for (const a of L) { if (ya.has(a.id)) continue; const s = this.S.find((q) => !q.a); if (!s) break; s.a = a; } for (const s of this.S) { s.k = this.clave(s.a); this.cartel(s); } this.tablon();
  }
  cartel(s) {
    const c = s.t.image, x = c.getContext('2d'), a = s.a, W = c.width, H = c.height; x.fillStyle = a ? '#f6f0e0' : '#dcd4c2'; x.fillRect(0, 0, W, H); x.fillStyle = '#234a6b'; x.fillRect(0, 0, W, 74); x.fillStyle = '#f6ecd4'; x.font = `800 50px ${BC}`; x.fillText(String(s.n), 22, 55); x.textAlign = 'right'; x.font = `600 30px ${BC}`; x.fillText(a ? (a.mio ? 'Tu anuncio' : 'En venta') : 'Libre', W - 20, 49); x.textAlign = 'left'; x.fillStyle = '#17191b';
    if (a) { const f = a.ficha, b = bikeById(f.id), cabe = (t, y, px, w = 700) => { do { x.font = `${w} ${px}px ${BC}`; px -= 2; } while (x.measureText(t).width > W - 40); x.fillText(t, 20, y); }; cabe(b.brand, 128, 40, 600); cabe(b.name, 182, 54, 800); cabe(kmTxt(f), 246, 42, 600); cabe(resumenEstado(f), 294, 34, 500); if (!a.mio) cabe('De ' + a.vende.nombre, 340, 32, 500); x.fillStyle = '#b3321c'; cabe(eur(a.precio), 462, 92, 800); }
    else { x.fillStyle = '#8b8371'; x.font = `600 44px ${BC}`; x.fillText('Plaza libre', 20, 280); } s.t.needsUpdate = true;
  }
  tablon() {
    const C = this.g.com, t = this.o.tablon, c = t.image, x = c.getContext('2d'), L = C.L || []; x.fillStyle = '#1d3346'; x.fillRect(0, 0, 1024, 512); x.fillStyle = '#f6ecd4'; x.font = `italic 800 62px ${BC}`; x.fillText('En depósito', 36, 74); x.textAlign = 'right'; x.font = `600 34px ${BC}`; x.fillText(L.length ? (L.length > 1 ? L.length + ' motos' : 'Una moto') : '', 988, 70); x.textAlign = 'left'; x.fillRect(36, 94, 952, 3);
    if (!L.length) { x.font = `500 40px ${BC}`; const T = !C.hay ? ['Aquí se venden motos de otras personas.', 'Esta versión del juego no tiene ese servicio.'] : !C.lista ? ['Aquí se venden motos de otras personas.', 'Ahora no hay conexión con el servicio.'] : ['Ahora no hay ninguna moto en venta.', 'Puedes dejar aquí la tuya.']; T.forEach((q, i) => x.fillText(q, 36, 190 + i * 56)); }
    [...L].sort((a, b) => b.pub - a.pub).slice(0, 7).forEach((a, i) => { const y = 146 + i * 52; x.fillStyle = '#f6ecd4'; x.font = `600 38px ${BC}`; x.fillText(nombreMoto(a.ficha.id), 36, y, 480); x.fillStyle = '#a9bccb'; x.font = `500 34px ${BC}`; x.fillText(kmTxt(a.ficha), 540, y, 200); x.fillStyle = '#ffd23f'; x.font = `700 40px ${BC}`; x.textAlign = 'right'; x.fillText(eur(a.precio), 988, y); x.textAlign = 'left'; }); t.needsUpdate = true;
  }
  *monta(s) {
    const g = this.g, f = s.a.ficha, trozo = aTrozos(f, { danos: true, deco: 1024 }); let b; while (!(b = trozo(g.state === 'movil' ? 6 : 2.5))) yield; this.obra.b = b; g.retrato.monta(f, b); yield; yield* g.retrato.calienta(b); b.root.traverse((o) => o.layers.set(0)); b.root.position.set(s.x, s.y, s.z); b.root.rotation.y = s.yaw; { // sale a escena por partes, para que ningún fotograma cargue con toda la moto
      const M = []; b.root.traverse((o) => o.isMesh && M.push([o, o.visible])); for (const [o] of M) o.visible = false; b.root.visible = true; let i = 0; while (i < M.length) { let n = 0; const j = i; while (i < M.length && (i === j || n < 14000)) { M[i][0].visible = M[i][1]; n += M[i][0].geometry.attributes.position.count; i++; } yield; }
    } s.b = b; s.choque.h = 1.3; this.obra = null;
  }
  tick(dt) {
    if (!this.o) return; const g = this.g, y = g.yo, d = Math.hypot(this.o.p.x - y.x, this.o.p.z - y.z), C = g.com, cerca = d < (this.cerca ? LEJOS : CERCA);
    if (this.meta !== undefined) { const o = g.rig.orbit; if (!o || !this.foco) this.meta = undefined; else { const e = this.meta - o.a; o.a += e * Math.min(1, dt * 8); if (Math.abs(e) < 0.004) this.meta = undefined; } }
    if (cerca !== this.cerca) { this.cerca = cerca; if (cerca) { this.viejo = true; this.toca = true; } else for (const s of this.S) this.quita(s); } if (!cerca) return;
    this.t -= dt; if ((this.viejo || this.t < 0) && C.lista && !this.pide) { this.viejo = false; this.t = 45; this.pide = true; C.mercado().finally(() => { this.pide = false; this.toca = true; }); } if (this.toca) { this.toca = false; this.reparte(); }
    if (this.obra) { this.obra.it.next(); return; } if (g.retrato.arma) return; const s = this.S.find((q) => q.a && !q.b); if (s) { this.obra = { s, b: null, it: null }; this.obra.it = this.monta(s); }
  }
}
