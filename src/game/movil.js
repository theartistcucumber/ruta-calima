// El móvil de quien pilota: se saca parado o a pie, el mundo sigue y la mano lo sostiene. Cada aplicación registra su pantalla en APPS.
import * as THREE from 'three';
import { std } from '../gfx/core.js';
import { canvasTex } from '../gfx/textures.js';
import { rbox } from '../bikes/shape.js';
import { damp, smooth } from '../world/noise.js';
import { manos } from '../bikes/posturas.js';
import { UI, ACT, $, eur, esc } from './ui.js';
import { BIKES, bikeById } from '../bikes/catalog.js';
import { kmTxt, revisionTxt, fecha } from '../bikes/unidad.js';
import { EJES, alerta } from '../bikes/ruedas.js';
import { danadas } from '../bikes/danos.js';
import { KIND } from '../world/pois.js';
import { NOMBRE } from './asistencia.js';
import { tecla } from './input.js';

const I = {
  contactos: 'M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zm0 2.200c-4 0-8 2-8 5V21h16v-1.800c0-3-4-5-8-5z', mensajes: 'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm3 5v2h10V9zm0 4v2h7v-2z', rutas: 'M12 2a6 6 0 0 0-6 6c0 4.300 6 11 6 11s6-6.700 6-11a6 6 0 0 0-6-6zm0 8.300A2.300 2.300 0 1 1 12 5.700a2.300 2.300 0 0 1 0 4.600zM4 21h16v1.500H4z',
  garaje: 'M12 3L2 9v12h3v-9h14v9h3V9zM7 14v2h10v-2zm0 4v3h10v-3z', asistencia: 'M3 6h11v5h4l3 3.500V18h-2.100a2.600 2.600 0 0 1-5 0H9.100a2.600 2.600 0 0 1-5 0H3zm12 6.500V15h4.200l-1.900-2.500zM6.600 18.500a1.100 1.100 0 1 0 0-2.200 1.100 1.100 0 0 0 0 2.200zm9.800 0a1.100 1.100 0 1 0 0-2.200 1.100 1.100 0 0 0 0 2.200z', mercado: 'M4 4h16l1.500 6a3 3 0 0 1-2 2.800V20H4.500v-7.200a3 3 0 0 1-2-2.800zm3 10v4h6v-4zm8 0v6h3v-6z',
};
const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`, km = (m) => (m < 950 ? Math.round(m / 10) * 10 + ' m' : (m / 1000).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' km'), hora = (f) => new Date(f).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
export const APPS = {}; // { nombre, icono, color, html(m, v), cuenta?(m), tras?(m, v), tick?(m, dt) }
export const boton = (a, v, t, d = '', e = '', x = '') => `<button class="opt ${x}" data-a="${a}" ${v !== undefined && v !== null ? `data-v="${esc(v)}"` : ''}><b>${t}</b>${d ? `<span>${d}</span>` : ''}${e ? `<em>${e}</em>` : ''}</button>`;
const ojo = new THREE.Vector3(), aa = new THREE.Vector3(), bb = new THREE.Vector3(), cc = new THREE.Vector3(), dd = new THREE.Vector3(); let MESH = null; const modelo = () => { if (MESH) return MESH; const G = new THREE.Group(), T = canvasTex(256, 512, (g) => { g.fillStyle = '#0f1417'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#f3efe6'; g.font = '700 44px "Barlow Condensed"'; g.fillText('Calima', 22, 74); ['#5fb0ff', '#8bd450', '#ff5a3c', '#ffd23f', '#ffb02e', '#37c6b0'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(22 + (i % 2) * 112, 112 + Math.floor(i / 2) * 118, 98, 98, 20); g.fill(); }); }); G.add(new THREE.Mesh(rbox(0.074, 0.154, 0.0085, 0, 0, 0, 0, 0.004), std({ color: 0x121315, roughness: 0.35, metalness: 0.4 }))); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.146), std({ color: 0x000000, emissive: 0xffffff, emissiveMap: T, emissiveIntensity: 1.1, roughness: 0.12 })); p.position.z = 0.0046; G.add(p); G.visible = false; return (MESH = G); };

export class Movil {
  constructor(g) { this.g = g; this.k = 0; this.pila = []; this.t = 0; this.g.save.avisos = Array.isArray(g.save.avisos) ? g.save.avisos.slice(-60) : []; }
  get on() { return this.g.state === 'movil'; }
  // ---- avisos ----
  // Parado se leen al momento; en marcha solo cambia el contador y el texto espera
  toque(de, txt) { const g = this.g; g.audio.sfx('aviso'); if (this.on) return; if (Math.abs(g.sim.v) < 0.8 || g.pie.on) g.ui.toast(de + ': ' + (txt.length > 90 ? txt.slice(0, 88) + '…' : txt)); }
  avisa({ de, txt, app = 'mensajes', auto = 1 }) { const g = this.g, L = g.save.avisos; g.save.avisoN = (g.save.avisoN || 0) + 1; L.push({ id: g.save.avisoN, f: Date.now(), de, txt, app, auto, l: 0 }); while (L.length > 60) L.shift(); this.toque(de, txt); if (this.on) this.pinta(); g.persist(); }
  get nuevos() { return this.g.save.avisos.filter((a) => !a.l).length + (this.g.com?.sinLeer() || 0); }
  leidos(de) { for (const a of this.g.save.avisos) if (a.de === de) a.l = 1; }
  // ---- abrir y cerrar ----
  puede2() { const g = this.g; if (g.pie.on || Math.abs(g.sim.v) < 0.8) return false; g.ui.toast('Para la moto para pagar'); return true; }
  puede() { const g = this.g; if (g.state !== 'play' || g.zona || g.med || g.recovering || (g.pie.on && (!g.pie.libre || g.pie.obra))) return 'no'; return !g.pie.on && !g.caido && Math.abs(g.sim.v) > 0.8 ? 'marcha' : ''; }
  // con «local» se atiende en el mostrador de una tienda: las mismas pantallas del mercado, sin el teléfono en la mano
  abre(app, v, local) {
    const g = this.g; if (this.on) { if (g.ui.cur === 'map') g.ui.alMarcar = null; this.va(app || 'inicio', v); return true; } const no = this.puede(); if (no) { if (no === 'marcha') { g.audio.sfx('no'); g.ui.toast('Para la moto para usar el móvil'); } return false; }
    g.state = 'movil'; this.local = local || null; g.input.enabled = false; g.sim.v = 0; g.persist(); const p = g.pie.p, d = g.input.drag; if (local) { p.v = 0; g.pie.encara = undefined; this.plano(); d.x = d.y = 0; d.zoom = 1; } else if (g.pie.on) { p.v = 0; g.rig.orbit = { x: p.x, y: p.y + 1.28, z: p.z, a: p.yaw + 0.85, d: 2.3, e: 0.1, side: -0.5, fov: 40, spin: 0, choca: true }; d.x = d.y = 0; d.zoom = 1; } this.pila = []; g.audio.sfx('ui'); this.va(app || 'inicio', v); return true;
  }
  plano() { const g = this.g, o = g.ocasion.o, [x, z] = o.centro; const q = g.pie.on && g.atencion.charla(this.local); g.rig.orbit = q ? { ...q, side: -0.5 } : { x, y: o.p.y + 1.3, z, a: o.p.yaw, d: 7.5, e: 0.1, side: -1.6, fov: 46, spin: 0, choca: true }; }
  // Lo que se estaba pulsando en la pantalla no llega a la moto: hay que soltarlo antes
  cierra(luego) { const g = this.g; g.retrato?.cierra(); if (!this.on) { luego?.(); return; } this.app = null; this.local = null; g.ocasion?.suelta(); g.state = 'play'; g.ui.close(); g.input.suelta(); g.input.enabled = true; if (g.rig.orbit) { g.rig.orbit = null; g.input.drag.x = g.input.drag.y = 0; g.input.drag.zoom = 1; g.rig.mezcla(0.6); } g.sinAcumular(); g.persist(); luego?.(); }
  // el foco del mando se recuerda por pantalla: al volver atrás está donde se dejó
  get mf() { return this.g.input.menus?.foco || {}; }
  va(app, v) { if (this.app) this.pila.push([this.app, this.v, this.mf.movil]); this.mf.movil = undefined; this.app = app; this.v = v; this.pinta(true); }
  atras() { const a = this.pila.pop(); if (!a) { this.cierra(); return; } [this.app, this.v, this.mf.movil] = a; this.pinta(true); }
  casa() { this.pila = []; this.mf.movil = undefined; this.app = this.local ? 'mercado' : 'inicio'; this.v = undefined; this.pinta(true); }
  pinta(nueva) {
    if (nueva) { this.hn = null; this.g.ui.ant = null; }
    if (!['anuncio', 'mpublicar'].includes(this.app)) this.g.retrato?.cierra(); if (this.local && this.app !== 'anuncio' && this.g.ocasion.foco) { this.g.ocasion.suelta(); this.plano(); }
    const g = this.g, A = APPS[this.app] || APPS.inicio, sc = !nueva && $('.movil .scroll')?.scrollTop, a = g.input.menus?.activo(), k = !nueva && a ? g.input.menus.clave(a) : null, tit = typeof A.nombre === 'function' ? A.nombre(this, this.v) : A.nombre; g.ui.cur = null; g.ui.show('movil', `<div class="movil ${this.local ? 'mostrador' : ''}"><div class="mbar"><b>${this.local ? esc(this.local.name) : g.clock()}</b><span>${eur(g.save.money)}</span></div>${this.app === 'inicio' ? '' : `<header><h2>${esc(tit)}</h2></header>`}<div class="scroll">${A.html(this, this.v)}</div><footer><button data-a="back" aria-label="Atrás">${this.pila.length ? 'Atrás' : this.local ? 'Salir' : 'Guardar el móvil'}</button><button data-a="mcasa" aria-label="Inicio" ${this.app === (this.local ? 'mercado' : 'inicio') ? 'disabled' : ''}>Inicio</button></footer></div>`);
    if (sc) $('.movil .scroll').scrollTop = sc; A.tras?.(this, this.v); if (k) { const e = g.input.menus.lista().find((x) => g.input.menus.clave(x) === k); if (e) { if (document.body.classList.contains('conmando')) g.input.menus.pon(e); else e.focus({ preventScroll: true }); } }
  }
  tick(dt) { if (!this.on) return; this.t += dt; APPS[this.app]?.tick?.(this, dt); }
  // ---- la mano y el aparato ----
  postura(P, dt, r, moto) {
    const on = this.on && !this.local ? 1 : 0; this.k = damp(this.k, on, on ? 7 : 11, dt); const m = modelo(); if (this.k < 0.01) { m.visible = false; return; } const k = smooth(0, 1, this.k);
    if (!moto || !this.g.rig.casco) { P[13] += 0.3 * k; if (moto) P[14] += 0.1 * k; } r.tronco(P); // con la cámara dentro del casco la cabeza no se mueve: se vería el casco por dentro
    ojo.set(0, 1.66, 0.1).applyMatrix4(r.at.head); const x = ojo.x + 0.1, y = ojo.y - 0.4, z = ojo.z + 0.2, M = { L: [x, y, z, k, 0.34, [-0.3, 0.8, 0.5], [0.86, 0.42, -0.1]] }; if (!moto) M.R = [-0.075, y + 0.02 + Math.sin(this.t * 5) * 0.01, z - 0.03, k * (this.on ? 1 : 0.6), 0.45, [0.5, 0.62, 0.55], [0.4, 0.5, -0.7]]; manos(r, P, M);
    // el aparato va sobre la palma, mirando a los ojos
    if (m.parent !== r.root) r.root.add(m); m.visible = this.k > 0.35; const J = r.J, H = r.at.hdL; dd.copy(J.f31L).applyMatrix4(H); aa.subVectors(ojo, dd).normalize(); bb.set(0, 1, 0).addScaledVector(aa, -aa.y).normalize(); cc.crossVectors(bb, aa); m.matrixAutoUpdate = false; m.matrix.makeBasis(cc, bb, aa).setPosition(dd.x + aa.x * 0.03 - 0.006, dd.y + aa.y * 0.03 + 0.02, dd.z + aa.z * 0.03); m.matrixWorldNeedsUpdate = true;
  }
}
// ---------------- aplicaciones ----------------
APPS.inicio = { nombre: 'Inicio', html(m) { const g = m.g; return `<div class="mapps">${['contactos', 'mensajes', 'rutas', 'garaje', 'asistencia', 'mercado'].filter((k) => APPS[k]).map((k) => { const A = APPS[k], n = A.cuenta?.(m) || 0; return `<button data-a="mapp" data-v="${k}"><i style="background:${A.color}">${svg(I[k])}${n ? `<u>${n}</u>` : ''}</i><b>${A.nombre}</b></button>`; }).join('')}</div>${g.gps ? `<p class="nota">GPS: ${esc(g.gps.name || 'punto marcado')}, a ${km(g.gpsLen())}.</p>` : ''}${g.asistencia.S ? `<p class="nota">Grúa: ${g.asistencia.estado().toLowerCase()}.</p>` : ''}`; } };
APPS.hilo = { nombre: (m, v) => v, html(m, v) { m.leidos(v); const L = m.g.save.avisos.filter((a) => a.de === v); return `${L[0]?.auto ? '<p class="nota">Servicio automático del juego. No hay nadie al otro lado.</p>' : ''}<div class="hilo">${L.map((a) => `<p><time>${fecha(a.f)}, ${hora(a.f)}</time>${esc(a.txt)}</p>`).join('')}</div>${v === NOMBRE ? boton('mapp', 'asistencia', 'Abrir Asistencia') : ''}`; }, tras() { const s = $('.movil .scroll'); s.scrollTop = 1e6; } };
APPS.garaje = { nombre: 'Garaje', color: '#c9ccd0', html(m) { const g = m.g, dn = (c) => { if (c.venta) return 'Anunciada en el mercado'; if (c.uid === g.cfg.uid) return 'Contigo, en ' + g.place(); const p = g.w.pois.find((q) => q.id === c.lugar); return p ? 'En ' + p.name : 'En el garaje'; }; return g.save.garage.map((c, i) => { const b = bikeById(c.id), A = EJES.some((e) => alerta(c.ru[e], c.id, e)), d = danadas(c).length; return boton('munidad', i, esc(b.brand + ' ' + b.name), `${esc(dn(c))}. ${kmTxt(c)}. ${revisionTxt(c)}${d ? `. ${d} ${d > 1 ? 'piezas con marcas' : 'pieza con marcas'}` : ''}${A ? '. Mira las ruedas' : ''}`, i === g.save.cur ? 'En uso' : '', i === g.save.cur ? 'on' : ''); }).join('') || '<p class="nota">No tienes ninguna moto. En el mercado hay motos nuevas y de otras personas.</p>'; } };
APPS.unidad = { nombre: (m, i) => { const b = bikeById(m.g.save.garage[i].id); return b.brand + ' ' + b.name; }, html(m, i) { const g = m.g, c = g.save.garage[i]; return `${c.venta ? boton('mver', c.venta, 'Ver el anuncio') : g.sinMoto ? boton('mcoge', i, 'Coger esta moto', 'Te la dejan aquí al lado', '', 'fuerte') : ''}${g.ui.lineas(c)}`; } };
APPS.asistencia = { nombre: 'Asistencia', color: '#ffb02e', html(m) {
  const g = m.g, A = g.asistencia, S = A.S; if (S) { const p = g.w.pois.find((q) => q.id === S.dest), c = g.save.garage.find((q) => q.uid === S.uid), b = c && bikeById(c.id); return `<div class="seg"><canvas width="640" height="420"></canvas></div><p class="grande" id="aest">${A.estado()}</p><ul class="partes"><li>${b ? esc(b.brand + ' ' + b.name) + ', ' : ''}${esc(S.uid)}</li><li>Destino: ${esc(p.name)}</li><li>${S.gratis ? 'Rescate básico, sin coste' : `${eur(S.eur)}, se cobran al cargar la moto`}</li></ul>${S.fase === 'camino' && !A.furgo ? boton('aespera', null, 'Esperar aquí', 'El tiempo pasa hasta que asome la furgoneta') : ''}${S.fase === 'espera' && A.puede ? boton('acarga', null, 'Cargar la moto', S.gratis ? 'Rescate básico' : `Se cobran ${eur(S.eur)}`) : ''}${S.fase === 'espera' && !S.gratis && g.save.money < S.eur ? boton('abasico', null, 'Cambiar a rescate básico', 'No te llega para este servicio') : ''}${S.pag ? '' : boton('acancela', null, 'Cancelar el servicio', 'Antes de cargar la moto no cuesta nada')}`; }
  if (g.sinMoto) return '<p class="nota">Ahora vas a pie y no hay ninguna moto que llevar.</p>'; if (g.zona) return '<p class="nota">En la pista de pruebas no hace falta grúa.</p>'; m.des = A.destinos(); const pobre = m.des.every((q) => g.save.money < q.eur), av = A.averia();
  return `<p class="nota">${av.length ? 'Tu moto: ' + av.join(', ') + '.' : 'Tu moto puede rodar, pero también te la llevamos.'} Los kilómetros en grúa no cuentan.</p>${m.des.map((q, i) => boton('apide', i, esc(q.p.name), `${KIND[q.p.type].label}, a ${km(q.km * 1000)}. Llegamos en ${q.min} min y el viaje dura ${q.viaje}`, `<span class="pr ${g.save.money < q.eur ? 'no' : ''}">${eur(q.eur)}</span>`)).join('')}${pobre && av.length ? `<p class="lab">Si no te llega el dinero</p>${boton('agratis', null, 'Rescate básico', `Tarda más y te deja en ${esc(m.des.reduce((a, b) => (b.km < a.km ? b : a)).p.name)} con lo justo para seguir. No incluye reparaciones`, 'Gratis')}` : ''}`; },
  tras(m) { m.tm = 0; this.tick(m, 1); }, tick(m, dt) { const g = m.g, A = g.asistencia; if (!A.S) { if (m.tuvo) { m.tuvo = false; m.pinta(); } return; } const f = A.S.fase + !!A.furgo; if (m.tuvo && m.tuvo !== f) { m.tuvo = f; m.pinta(); return; } m.tuvo = f; if ((m.tm = (m.tm || 0) - dt) > 0) return; m.tm = 0.25; const e = $('#aest'); if (e) e.textContent = A.estado(); const c = $('.seg canvas'); if (c) mapa(c, g, { P: A.camino().P, furgo: A.sitio(), moto: [A.S.x, A.S.z] }); } };
// mapa pequeño ajustado a un recorrido
export function mapa(c, g, { P, furgo, moto, puntos = [], color = '#ffb02e', otra }) {
  const x = c.getContext('2d'), W = c.width, H = c.height; let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of [...P, ...(otra || []), ...(moto ? [moto] : []), ...puntos.map((q) => [q.x, q.z])]) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); d = Math.min(d, p[1]); e = Math.max(e, p[1]); } const k = Math.min((W - 90) / Math.max(260, b - a), (H - 90) / Math.max(200, e - d)), cx = (a + b) / 2, cz = (d + e) / 2, X = (v) => W / 2 + (v - cx) * k, Z = (v) => H / 2 + (v - cz) * k; x.fillStyle = '#143846'; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; const M = g.ui.mapC; x.drawImage(M, X(-3072), Z(-3072), 6144 * k, 6144 * k);
  const tra = (Q, col, w, g2) => { x.lineJoin = x.lineCap = 'round'; for (const [s, l] of [['rgba(16,18,20,.85)', w + 5], [col, w]]) { x.strokeStyle = s; x.lineWidth = l; x.setLineDash(g2 || []); x.beginPath(); for (const p of Q) x.lineTo(X(p[0]), Z(p[1])); x.stroke(); } x.setLineDash([]); }; if (otra) tra(otra, '#8d9aa3', 4); tra(P, color, 6);
  const dot = (p, col, t, r = 13) => { x.fillStyle = col; x.strokeStyle = '#14171a'; x.lineWidth = 4; x.beginPath(); x.arc(X(p[0]), Z(p[1]), r, 0, 7); x.fill(); x.stroke(); if (t) { x.fillStyle = '#14171a'; x.font = '800 18px "Barlow Condensed"'; x.textAlign = 'center'; x.fillText(t, X(p[0]), Z(p[1]) + 6); } }; for (const q of puntos) dot([q.x, q.z], q.color || '#f3efe6', q.t, q.r); if (moto) dot(moto, '#f3efe6', 'M'); if (furgo) dot(furgo, '#ffb02e', 'G', 15);
}
const ir = (ui, x, z, n) => { const g = ui.g; g.setGps(x, z, n); g.audio.sfx('check'); ui.toast('GPS: ' + n); g.movil.pinta(); };
Object.assign(ACT, {
  mapp(v) { this.g.movil.va(v); }, mcasa() { this.g.movil.casa(); }, mhilo(v) { this.g.movil.va('hilo', v); }, munidad(v) { this.g.movil.va('unidad', +v); },
  mir(id) { const p = this.g.w.pois.find((q) => q.id === id); ir(this, p.rx, p.rz, p.name); }, mjug(id) { const r = [...this.g.net.R.entries()].find(([k]) => String(k) === id)?.[1]; if (r?.pos) ir(this, r.pos[0], r.pos[2], r.name); },
  apide(i) { const g = this.g, q = g.movil.des?.[+i]; if (!q) return; if (g.save.money < q.eur) { g.audio.sfx('no'); this.toast('Te faltan ' + eur(q.eur - g.save.money)); return; } g.asistencia.alSuelo(() => { g.asistencia.pide(q); }); }, agratis() { const g = this.g, q = g.movil.des?.reduce((a, b) => (b.km < a.km ? b : a)); if (q) g.asistencia.alSuelo(() => { g.asistencia.pide(q, true); }); },
  acarga() { this.g.movil.cierra(() => this.g.asistencia.carga()); }, acancela() { this.g.asistencia.cancela(); this.g.movil.pinta(); }, aespera() { this.g.asistencia.espera(); }, abasico() { const S = this.g.save.grua; if (S && !S.pag) { S.gratis = 1; S.eur = 0; this.g.persist(); this.g.movil.pinta(); } },
});
UI.prototype.avisos = function () { const g = this.g, n = g.movil?.nuevos || 0, e = (this.h.avi ||= $('.avi', this.hud)), t = n ? (g.input.pad ? g.input.mandos.boton(g.input.boton('movil'), g.input.pref.simbolos) : tecla(g.input.teclas('movil')[0])) + '  ' + (n === 1 ? 'Un mensaje' : n + ' mensajes') : ''; if (e._t !== t) { e._t = t; e.hidden = !t; e.textContent = t; } };
