// Entrada: teclado con rampas, mando con zonas muertas y vibración, y teclas reasignables.
import { clamp, damp } from '../world/noise.js';
import { Mandos } from './mando.js';
import { crearSaludoR3 } from './camaraRuta.js';
// acción: [nombre, teclas por defecto, botón de mando]
export const ACCIONES = {
  gas: ['Acelerar', ['KeyW', 'ArrowUp']], freno: ['Freno delantero (parado: marcha atrás)', ['KeyS', 'ArrowDown']], izq: ['Inclinar a la izquierda', ['KeyA', 'ArrowLeft']], der: ['Inclinar a la derecha', ['KeyD', 'ArrowRight']], trasero: ['Freno trasero', ['Space'], 0],
  sube: ['Subir marcha', ['KeyE', 'KeyF'], 5], baja: ['Bajar marcha', ['KeyQ'], 4], embrague: ['Embrague', ['KeyZ'], 10], punto: ['Punto muerto', ['KeyN']], motor: ['Arrancar o parar el motor', ['KeyI']],
  atras: ['Peso atrás, caballito', ['ShiftLeft', 'ShiftRight'], 1], delante: ['Peso adelante', ['KeyX']], perfil: ['Cambiar de perfil de pilotaje', ['KeyU']],
  usar: ['Usar lo que tengas delante: local, moto, maleta, persona', ['KeyE'], 2], bajar: ['Bajar de la moto y montar (parado)', ['KeyG'], 1], correr: ['A pie: correr', ['ShiftLeft', 'ShiftRight'], 10], objetos: ['A pie: lo que llevas encima', ['Tab', 'KeyB'], 4], movil: ['Móvil (parado o a pie)', ['KeyJ'], 8], acampar: ['Acampar donde estés', ['KeyT'], 13], camara: ['Cambiar cámara (arrastra para girarla)', ['KeyC'], 3], mapa: ['Mapa y GPS', ['KeyM'], 8], saludo: ['Saludo motero en V', ['KeyV'], 11], claxon: ['Claxon', ['KeyH'], 14], luces: ['Luces', ['KeyL'], 12], foto: ['Modo foto', ['KeyP'], 15], volver: ['Volver a la carretera', ['KeyR']], telemetria: ['Telemetría', ['KeyO']], repeticion: ['Repetición', ['KeyK']], chat: ['Chat', ['Enter']], pausa: ['Pausa', ['Escape'], 9],
};
const NOM = { Space: 'Espacio', Escape: 'Esc', Enter: 'Intro', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Mayús', ShiftRight: 'Mayús der.', Tab: 'Tab' };
export const tecla = (c) => NOM[c] || c.replace(/^Key|^Digit/, '');
export class Input {
  constructor(el, pref) {
    this.pref = pref; this.k = new Set(); this.cb = {}; this.drag = { x: 0, y: 0, t: 99, on: false, zoom: 1 }; this.steerK = this.gasK = this.freK = this.traK = 0; this.enabled = true; this.pad = false; this.prev = []; this.manual = false; this.mandos = new Mandos(); this.veto = new Set(); this.vt = 0; this.pul = {}; this.r3 = crearSaludoR3(); this.foto = { index: 0, id: '', connected: true, buttons: Array.from({ length: 18 }, () => ({ pressed: false })) };
    addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; if (this.captura) { e.preventDefault(); const f = this.captura; this.captura = null; f(e.code); return; } if (!this.enabled && this.menus) { const d = { ArrowUp: 'sube', ArrowDown: 'baja', ArrowLeft: 'izq', ArrowRight: 'der' }[e.code]; if (d) { e.preventDefault(); this.menus.mueve(d); return; } if (e.code === 'Space' || e.code === 'Tab') return; } this.pad = false; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); if (!e.repeat) { this.k.add(e.code); this.dispara(e.code, e); } });
    addEventListener('keyup', (e) => this.k.delete(e.code)); addEventListener('blur', () => this.k.clear());
    el.addEventListener('pointerdown', (e) => { this.drag.on = true; this.lx = e.clientX; this.ly = e.clientY; el.setPointerCapture(e.pointerId); }); el.addEventListener('pointerup', () => (this.drag.on = false));
    el.addEventListener('pointermove', (e) => { if (!this.drag.on) return; this.drag.x -= (e.clientX - this.lx) * 0.0055; this.drag.y = clamp(this.drag.y + (e.clientY - this.ly) * 0.004, -0.5, 1.15); this.lx = e.clientX; this.ly = e.clientY; this.drag.t = 0; });
    el.addEventListener('wheel', (e) => { this.drag.zoom = clamp(this.drag.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.5, 2.6); }, { passive: true });
  }
  teclas(a) { return this.pref.teclas[a] || ACCIONES[a][1]; } boton(a) { return a in this.pref.pad ? this.pref.pad[a] ?? undefined : ACCIONES[a][2]; }
  // Cómo se llama el control de una acción en lo último que se ha usado: teclado o mando
  nombre(a) { const i = this.boton(a); return this.pad && i !== undefined ? this.mandos.boton(i, this.pref.simbolos) : tecla(this.teclas(a)[0] || ''); }
  on(a, f) { this.cb[a] = f; } accion(a, e = {}) { this.cb[a]?.(e); }
  // Una tecla puede servir para dos cosas (E entra en un local o sube marcha): decide la primera que devuelva true
  dispara(code, e) { for (const a of ['usar', 'bajar', 'objetos', ...Object.keys(ACCIONES)]) if (this.teclas(a).includes(code) && this.cb[a] && this.cb[a](e) === true) return; }
  // Lo pulsado hasta ahora no cuenta hasta que se suelte: teclas, botones y gatillos
  suelta() { this.k.clear(); this.pul = {}; this.steerK = this.gasK = this.freK = this.traK = 0; const b = this.mandos.actual?.b; if (b) for (let i = 0; i < 18; i++) if (b[i] > 0.12) this.veto.add(i); for (const a of Object.keys(ACCIONES)) this.prev[a] = true; }
  h(a) { return this.teclas(a).some((x) => this.k.has(x)); }
  read(dt) { dt = Math.max(0, dt);
    const o = { gas: 0, brake: 0, steer: 0, hand: 0, emb: 0, cuerpo: 0, wheelie: false }, P = this.pref; this.drag.t += dt; if (!this.enabled) { this.steerK = this.gasK = this.freK = this.traK = 0; const p = this.poll(dt); if (p) this.gira(p, dt); return o; }
    const ramp = (v, t, up, dn) => v + clamp(t - v, -dn * dt, up * dt), q = P.sens; this.gasK = ramp(this.gasK, this.h('gas') ? 1 : 0, 3.4 * q, 7); this.freK = ramp(this.freK, this.h('freno') ? 1 : 0, 2.9 * q, 9); this.traK = ramp(this.traK, this.h('trasero') ? 1 : 0, 3.6 * q, 9); o.gas = this.gasK; o.brake = this.freK; o.hand = this.traK; o.emb = this.h('embrague') ? 1 : 0; o.wheelie = this.h('atras'); o.cuerpo = this.h('delante') ? 1 : 0;
    const s = (this.h('der') ? 1 : 0) - (this.h('izq') ? 1 : 0); o.px = s; o.py = (this.h('gas') ? 1 : 0) - (this.h('freno') ? 1 : 0); o.corre = this.h('correr'); this.steerK = damp(this.steerK, s, 7 * q, dt); o.steer = Math.abs(this.steerK) < 0.01 ? 0 : this.steerK;
    const p = this.poll(dt); if (p) { const z = P.zona, dz = (v) => (Math.abs(v) < z ? 0 : (v - Math.sign(v) * z) / (1 - z)), g = (v) => { const x = clamp((v - 0.03) / 0.95); return Math.pow(x, P.gatillo); }, x = dz(p.a[0]), b = (a) => { const i = this.boton(a); return i === undefined ? 0 : p.b[i] || 0; }, G = g(p.b[7]), F = g(p.b[6]); { const y = -dz(p.a[1]); if (x || y) { o.px = x; o.py = y; } if (b('correr') > 0.5) this.trota = true; else if (Math.hypot(x, y) < 0.35) this.trota = false; o.corre ||= this.trota; } if (x) o.steer = Math.sign(x) * Math.min(1, Math.pow(Math.abs(x), 1.35 / Math.sqrt(q))); o.gas = Math.max(o.gas, G); o.brake = Math.max(o.brake, F); o.hand = Math.max(o.hand, b('trasero')); o.emb = Math.max(o.emb, b('embrague')); o.wheelie ||= b('atras') > 0.5; this.gira(p, dt); }
    if (this.pul.sube) o.sube = true; if (this.pul.baja) o.baja = true; this.pul = {}; return o;
  }
  gira(p, dt) { const z = this.pref.zona, dz = (v) => (Math.abs(v) < z ? 0 : (v - Math.sign(v) * z) / (1 - z)), rx = dz(p.a[2]), ry = dz(p.a[3]); if (rx || ry) { this.drag.x -= rx * dt * 2.6; this.drag.y = clamp(this.drag.y + ry * dt * 1.6, -0.5, 1.15); this.drag.t = 0; } }
  poll(dt = 0) {
    const M = this.mandos, m = M.lee(), foco = this.sinFoco || (globalThis.document?.hasFocus?.() ?? true);
    // El saludo mira su botón en todos los fotogramas, también en los menús y sin foco: solo cuenta el paso de suelto a pulsado mientras se conduce
    const F = this.foto; if (m) { F.index = m.p.index; F.id = m.p.id; for (let i = 0; i < 18; i++) F.buttons[i].pressed = m.b[i] > 0.5; } if (this.r3(m && foco ? F : null, this.enabled && !this.capturaPad, this.boton('saludo') ?? -1)) this.cb.saludo?.({ pad: true });
    // Con el juego abierto en dos ventanas, el mando solo manda en la que tiene el foco
    if (m && !foco) { if (this.menus) this.menus.prev = [...m.b]; for (const a of Object.keys(ACCIONES)) this.prev[a] = true; if (!this.avisado && m.b.some((x) => x > 0.5)) { this.avisado = true; this.alMando?.('foco'); } return null; } this.avisado = false;
    if (!m) { if (this.gp) { this.gp = null; const u = this.pad; this.pad = false; this.alMando?.(false, u); } return null; }
    if (!this.gp || this.gp.index !== m.p.index) this.nuevo = true; this.gp = m.p; const usa = m.b.some((x) => x > 0.5) || m.a.some((x) => Math.abs(x) > 0.5); if (usa) { this.pad = true; if (this.nuevo) { this.nuevo = false; this.alMando?.(true); } }
    if (this.capturaPad) { const i = m.b.findIndex((x, k) => x > 0.5 && !(this.menus?.prev[k] > 0.5)); if (this.menus) this.menus.prev = [...m.b]; if (i >= 0) { const f = this.capturaPad; this.capturaPad = null; m.b.forEach((x, k) => { if (x > 0.5) this.veto.add(k); }); for (const a of Object.keys(ACCIONES)) this.prev[a] = true; f(i); } return m; }
    // Lo que se pulsó en un menú no cuenta al volver a conducir hasta soltarlo, y al revés
    if (this.enabled !== this.antes) { this.antes = this.enabled; for (let i = 0; i < 18; i++) if (i !== 6 && i !== 7 && m.b[i] > 0.5) this.veto.add(i); } for (const i of this.veto) if (m.b[i] > (i === 6 || i === 7 ? 0.12 : 0.5)) m.b[i] = 0; else this.veto.delete(i);
    for (const a of Object.keys(ACCIONES)) { const i = this.boton(a); if (i === undefined || a === 'saludo' || !this.cb[a]) continue; const d = m.b[i] > 0.5; if (d && !this.prev[a]) this.cb[a]({ pad: true }); this.prev[a] = d; }
    if (this.menus) { if (!this.enabled && this.menus.g.ui.cur) this.menus.tick(m, dt); else this.menus.prev = [...m.b]; } return m;
  }
  // Vibración distinta para cada aviso: delantera fina y rápida, trasera grave, ABS a pulsos, bache seco
  vibra(s, dt) {
    const V = this.pref.vib, a = this.gp?.vibrationActuator; if (!a || !V || !this.pad) return; this.vt -= dt; if (this.golpe > 0) { const g = this.golpe; this.golpe = 0; this.vt = 0.12; a.playEffect('dual-rumble', { duration: 110, strongMagnitude: clamp(g * V), weakMagnitude: clamp(g * 0.6 * V) }).catch(() => {}); return; } if (this.vt > 0) return; this.vt = 0.06; this.fz = !this.fz;
    const abs = s.ab && (s.ab.nf > 0 || s.ab.nr > 0), F = clamp((s.slipF || 0) * 1.3), R = clamp((s.slipR ?? s.slip) * 0.9), lim = s.mot && s.mot.lim > 0 ? 0.25 : 0, st = clamp(R + (abs && this.fz ? 0.55 : 0)) * V, wk = clamp(F + (abs && !this.fz ? 0.35 : 0) + lim) * V; if (st > 0.02 || wk > 0.02) a.playEffect('dual-rumble', { duration: 75, strongMagnitude: st, weakMagnitude: wk }).catch(() => {});
  }
}
