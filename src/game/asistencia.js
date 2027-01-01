// Asistencia en carretera. Una petición es un expediente guardado en la partida: sale, llega, carga y descarga. Se cobra una sola vez, al subir la moto al remolque.
import { gfx } from '../gfx/core.js';
import { post } from '../gfx/post.js';
import { Grua } from '../world/grua.js';
import { STEP } from '../world/data.js';
import { clamp } from '../world/noise.js';
import { apunta } from '../bikes/unidad.js';
import { EJES, EJE, nominal, alerta, GRACIA } from '../bikes/ruedas.js';
import { apana, mecanicas } from '../bikes/presupuesto.js';
import { resume } from '../bikes/danos.js';
import { bikeById } from '../bikes/catalog.js';

const VER = 150, CERCA = 26; // metros de carretera en los que la furgoneta se ve llegar; distancia a la que se puede cargar
const largo = (P) => { let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return L; };
export const NOMBRE = 'Asistencia Calima';
export class Asistencia {
  constructor(g) { this.g = g; this.ocup = false; this.T = 0; }
  get S() { return this.g.save.grua || null; }
  // tras unos segundos esperando con los rotativos encendidos, quien viene de frente se detiene y le deja rodear la moto
  get ceden() { const p = this.par, f = this.furgo; if (!p?.cede || !f || f.b || f.largo - f.u < 9) return []; const R = p.R, i = clamp(Math.round((p.s + p.dir * 27) / STEP), 1, R.m - 2), o = R.hw * 0.5 * p.dir; return [{ x: R.xs[i] + R.tz[i] * o, z: R.zs[i] - R.tx[i] * o, y: R.ys[i], yaw: 0, v: 0, hw: 0.9, hl: 0.6, cede: true }]; }
  get cuerpos() { return this.furgo && !this.furgo.b ? this.furgo.cuerpos : []; }
  // segundos reales por minuto de juego: con el día de 24 minutos, uno
  get ritmo() { const D = this.g.save.settings.day; return clamp(D ? D / 24 : 1, 0.5, 1.25); }
  // ---- qué se puede pedir desde aquí ----
  destino(p) { const s = this.g.sim, P = this.g.w.path(p.rx, p.rz, s.x, s.z), km = (largo(P) + Math.hypot(P.at(-1)[0] - s.x, P.at(-1)[1] - s.z)) / 1000; return { p, km, eur: Math.round((p.type === 'taller' ? 45 : 38) + km * 9), min: Math.round(9 + km * 2.4), viaje: Math.round(6 + km * 1.8) }; }
  destinos() { const s = this.g.sim, G = this.g.w.pois.filter((p) => p.type === 'gas').sort((a, b) => Math.hypot(a.x - s.x, a.z - s.z) - Math.hypot(b.x - s.x, b.z - s.z)).slice(0, 2); return [...this.g.w.pois.filter((p) => p.type === 'taller'), ...G].map((p) => this.destino(p)); }
  // ¿la moto está para seguir? Sirve para decir por qué hace falta la grúa
  averia(c = this.g.cfg) { const L = []; for (const e of EJES) if (alerta(c.ru[e], c.id, e) > 1) L.push('rueda ' + EJE[e] + ' sin aire'); if (c.fuel <= 0.001) L.push('sin gasolina'); if (mecanicas(c).length) L.push('avería mecánica'); return L; }
  // ---- pedir y cancelar ----
  pide(q, gratis) {
    const g = this.g, s = g.sim; if (this.S || g.zona || g.camp) return false; if (!gratis && g.save.money < q.eur) return false;
    this.fuera(); const min = Math.round(q.min * (gratis ? 1.6 : 1)); g.save.grua = { id: (g.save.gruaN = (g.save.gruaN || 0) + 1), uid: g.cfg.uid, dest: q.p.id, eur: gratis ? 0 : q.eur, gratis: gratis ? 1 : 0, fase: 'camino', t: 0, T: min * this.ritmo, min, viaje: q.viaje, x: s.x, z: s.z, pag: 0 }; this.camino_ = null; g.persist();
    g.movil.avisa({ de: NOMBRE, app: 'asistencia', txt: `${gratis ? 'Rescate básico' : 'Grúa'} en camino hacia ${g.place()}. Llega en unos ${min} minutos. Destino: ${q.p.name}. ${gratis ? 'Sin coste' : 'Se cobran ' + q.eur + ' € al cargar la moto'}.` }); return true;
  }
  // si la moto está tirada, primero se levanta donde está (o se lleva a la carretera si no se puede) y luego se pide
  alSuelo(f) { const g = this.g; if (!g.caido) { f(); g.movil.pinta(); return; } g.movil.cierra(); g.levantar(); const ya = () => { if (g.recovering) { setTimeout(ya, 60); return; } f(); }; setTimeout(ya, 60); }
  cancela(por) { const g = this.g, S = this.S; if (!S || S.pag || S.fase === 'traslado') return false; g.save.grua = null; this.fuera(); g.persist(); g.movil.avisa({ de: NOMBRE, app: 'asistencia', txt: por || 'Servicio cancelado antes de la recogida. No se cobra nada.' }); return true; }
  fuera() { this.furgo?.quita(); this.furgo?.carga(null); this.furgo = null; this.camino_ = null; }
  // ---- dónde está ahora la furgoneta ----
  camino() { const S = this.S; if (this.camino_?.id !== S.id) { const p = this.g.w.pois.find((q) => q.id === S.dest), P = this.g.w.path(p.rx, p.rz, S.x, S.z), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.camino_ = { id: S.id, P, L }; } return this.camino_; }
  sitio() { const S = this.S; if (!S) return null; if (this.furgo) return [this.furgo.x, this.furgo.z]; const { P, L } = this.camino(), u = clamp(S.t / S.T) * Math.max(0, L.at(-1) - VER); let i = 1; while (i < P.length - 1 && L[i] < u) i++; const t = clamp((u - L[i - 1]) / Math.max(1e-3, (L[i] ?? 0) - L[i - 1])); const a = P[i - 1], b = P[i] || a; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
  minutos() { const S = this.S; return S ? Math.max(1, Math.ceil((S.T - S.t) / this.ritmo)) : 0; }
  estado() { const S = this.S; if (!S) return null; if (S.fase === 'camino') return this.furgo ? 'Está llegando' : `Llega en ${this.minutos()} min`; return S.fase === 'espera' ? 'Te espera junto a la moto' : 'Llevando la moto'; }
  // se monta una sola vez, al pedirla o al volver a una partida con el servicio en marcha, para que no haya tirón cuando asoma
  prepara() { if (this.hecha) return this.hecha; const f = (this.hecha = new Grua(this.g.w)), r = gfx.renderer, t = r.getRenderTarget(); r.setRenderTarget(post.composer?.inputBuffer || t); r.compileAsync(f.root, gfx.camera, gfx.scene).catch(() => {}); r.setRenderTarget(t); return f; }
  // la furgoneta aparece por la carretera que lleva a la moto, por el lado del que viene
  llega() {
    const g = this.g, S = this.S, w = g.w; let R = null, i = 0, b = 1e18; for (const r of w.roads) if (r.type !== 'track' || !R) for (let k = 2; k < r.m - 2; k += 2) { const d = (r.xs[k] - S.x) ** 2 + (r.zs[k] - S.z) ** 2 + (r.type === 'track' ? 900 : 0); if (d < b) { b = d; R = r; i = k; } }
    const { P } = this.camino(), a = P[Math.max(0, P.length - 3)], ux = R.xs[i] - a[0], uz = R.zs[i] - a[1]; let dir = R.tx[i] * ux + R.tz[i] * uz >= 0 ? 1 : -1; const s = i * STEP, F = (R.m - 1) * STEP; if (dir > 0 ? s < 40 : s > F - 40) dir = -dir; const lat = (S.x - R.xs[i]) * -R.tz[i] * dir + (S.z - R.zs[i]) * R.tx[i] * dir, fin = clamp(s + dir * 14.5, 8, F - 8), ini = clamp(fin - dir * VER, 0, F);
    this.furgo = this.prepara(); this.furgo.via(R, ini, fin, dir, { s, o: lat - 2.5 }); this.par = { R, dir, s, t: 0 }; if (S.fase === 'espera') { this.furgo.u = this.furgo.largo; this.furgo.pon(0); } gfx.scene.add(this.furgo.root);
  }
  // Rodea la moto por el otro carril y para delante, con el remolque hacia ella. Antes de invadirlo espera a que no venga nadie de frente
  libre(dt) { const f = this.furgo, g = this.g, S = this.S, p = this.par, s = Math.sin(f.yaw), k = Math.cos(f.yaw), q = f.largo - f.u; if (p && q > 30 && q < 52) for (const c of g.traffic.list) if (c.r === p.R && c.dir !== p.dir) { const a = (c.s - p.s) * p.dir; if (a > -34 && a < 24 + c.v * 5) return this.tope(dt); } const quieta = Math.hypot(g.sim.x - S.x, g.sim.z - S.z) < 1.5; for (const o of [...(quieta ? [] : [g.sim]), ...(g.pie.on ? [g.pie.p] : []), ...g.traffic.list]) { const dx = o.x - f.x, dz = o.z - f.z, a = dx * s + dz * k, l = Math.abs(dx * k - dz * s); if (a > f.hl && a < f.hl + 3.2 + f.v * f.v / 9 && l < f.hw + 0.7 && Math.abs((o.y || 0) - f.y) < 3) return o === g.pie.p ? false : this.tope(dt); } if (p) p.t = 0; return true; }
  // atascada demasiado tiempo: se retira lo que estorba, que nadie se quede tirado por culpa del tráfico
  tope(dt) { const p = this.par; if (p && (p.t += dt || 0) > 4) p.cede = true; if (p && p.t > 14) { this.g.traffic.clear(this.furgo, 30); p.t = 0; } return false; }
  // ---- cada fotograma, salvo con el juego en pausa ----
  tick(dt) {
    const g = this.g, S = this.S; if (this.ocup) return; if (this.viaje) return this.enRuta(dt); if (!S || !g.w || g.med || g.zona || g.camp || g.caido || g.recovering) return;
    if (S.pag) return this.acaba(); // la partida se cerró con la moto ya cargada y pagada: solo queda entregarla
    if (g.cfg.uid !== S.uid) { this.cancela('Has cambiado de moto y la que había que recoger ya está en el garaje. Servicio cancelado, no se cobra nada.'); return; }
    if (S.fase === 'camino') {
      S.t += dt; const d = Math.hypot(g.sim.x - S.x, g.sim.z - S.z); if (g.cfg.uid === S.uid && d > 2 && !this.furgo && Math.abs(g.sim.v) < 0.5) { if (d > 220) { const q = this.destino(g.w.pois.find((p) => p.id === S.dest)); S.x = g.sim.x; S.z = g.sim.z; S.T = Math.max(S.T, S.t + 12); this.camino_ = null; if (!S.gratis) S.eur = q.eur; } else { S.x = g.sim.x; S.z = g.sim.z; } }
      this.prepara(); if (!this.furgo && S.T - S.t < 13) this.llega(); if (this.furgo && this.furgo.paso(dt, 14, !this.libre(dt))) { S.fase = 'espera'; S.t = S.T; S.esp = 0; g.persist(); g.audio.sfx('check'); g.movil.avisa({ de: NOMBRE, app: 'asistencia', txt: 'La grúa ha llegado. Acércate con la moto para cargarla.' }); } return;
    }
    if (S.fase === 'espera') { if (!this.furgo) this.llega(); this.furgo.paso(dt, 0); S.esp = (S.esp || 0) + dt; if (S.esp > 240) this.cancela('La grúa se ha ido: la moto no estaba en el punto de recogida. No se cobra nada.'); }
  }
  // ---- cargar ----
  get puede() { const g = this.g, S = this.S, f = this.furgo; if (!S || S.fase !== 'espera' || !f || g.cfg.uid !== S.uid) return false; const t = f.trasera, y = g.yo; return Math.hypot(g.sim.x - t.x, g.sim.z - t.z) < CERCA && Math.hypot(y.x - t.x, y.z - t.z) < CERCA; }
  get aviso() { const S = this.S; if (!this.puede || Math.abs(this.g.sim.v) > 1) return null; return S.gratis ? 'Cargar la moto, rescate básico' : `Cargar la moto, ${S.eur} €`; }
  puntos(L) { if (!this.aviso) return; const t = this.furgo.trasera; L.push({ x: t.x, y: t.y + 0.7, z: t.z, r: 2.4, k: -0.3, txt: this.aviso, f: () => this.carga() }); }
  carga() {
    const g = this.g, S = this.S; if (!this.puede || this.viaje || this.ocup) return false; if (!S.gratis && g.save.money < S.eur) { g.audio.sfx('no'); g.ui.toast(`Te faltan ${S.eur - g.save.money} €. En Asistencia puedes cambiarlo por el rescate básico`); return false; }
    // el pago y el paso a «cargada» se guardan juntos: si se cierra el juego ahora, al volver solo falta entregarla
    if (!S.gratis) g.save.money -= S.eur; S.pag = 1; S.fase = 'traslado'; g.persist(); g.audio.sfx(S.gratis ? 'check' : 'buy'); this.ocup = true; g.cofre.cerradas?.(); g.input.enabled = false;
    g.ui.fade(() => { g.pie.fuera(); g.sim.v = 0; this.viaje = { t: 0 }; g.state = 'grua'; g.ui.hud.hidden = true; g.rider.root.visible = false; const f = this.furgo, R = g.w; f.carga(g.bike); const s = Math.sin(f.yaw), k = Math.cos(f.yaw), P = []; for (let a = -9; a <= 0; a += 1.5) P.push([f.x + s * (a + f.hl), f.z + k * (a + f.hl), f.y]); this.sale(P); g.rig.orbit = { x: f.x + s * 3, y: f.y + 1.1, z: f.z + k * 3, a: f.yaw + Math.PI - 0.62, d: 9.5, e: 0.13, side: 0, fov: 44, spin: 0, choca: true }; g.rig.cut(); this.ocup = false; }, 420); return true;
  }
  // tramo de carretera por el que se aleja: desde donde está parada, 70 metros más
  sale(P) { const f = this.furgo, w = this.g.w, n = w.nearRoad(f.x, f.z, f.y + 1, 3), R = n?.road; if (R) { const dir = R.tx[n.i] * Math.sin(f.yaw) + R.tz[n.i] * Math.cos(f.yaw) >= 0 ? 1 : -1, F = (R.m - 1) * STEP, ini = clamp(n.i * STEP - dir * 9, 0, F), fin = clamp(n.i * STEP + dir * 80, 0, F); f.via(R, ini, fin, dir); f.u = Math.min(f.largo, Math.abs(n.i * STEP - ini) + f.hl); f.pon(0); } else f.sigue(P); f.carga(this.g.bike); }
  enRuta(dt) { const v = this.viaje, f = this.furgo; v.t += dt; f.paso(dt, 11); f.carga(this.g.bike); if (v.t > 4.2 && !v.fin) { v.fin = true; this.g.ui.fade(() => this.acaba(), 420); } }
  // ---- entregar: piloto y unidad, con su equipaje, sin sumar un metro ----
  acaba() {
    const g = this.g, S = this.S; if (!S || S.hecho) return; S.hecho = 1; const p = g.w.pois.find((q) => q.id === S.dest), G = g.save.garage, k = G.findIndex((c) => c.uid === S.uid), c = G[k]; this.viaje = null; this.fuera(); g.pie.fuera(); if (!c) { g.save.grua = null; g.persist(); return; }
    if (g.save.cur !== k) { g.save.cur = k; g.setBike(); } const [x, z] = g.town.loc(p)(-3.5, p.r * 0.45); g.sim.place(x, z, p.yaw - 0.6); g.sinAcumular(); const L = S.gratis ? this.remedia(c) : []; c.lugar = p.id; apunta(c, S.gratis ? 'rescate' : 'grua', S.gratis ? `Rescate básico hasta ${p.name}${L.length ? ': ' + L.join(', ') : ''}` : `En grúa hasta ${p.name}`, S.gratis ? undefined : { e: S.eur }); g.save.grua = null; g.averias.av = {}; g.averias.pinta();
    g.setHour(g.sky.hour + (S.viaje * (S.gratis ? 1.6 : 1)) / 60, true); if (!g.net.on) g.traffic.clear(g.sim, 45); g.enPie(); g.rider.root.visible = true; g.sim.crash = 0; g.enAgua = false; g.state = 'pause'; g.play(); g.persist(); g.net.sendAll();
    g.movil.avisa({ de: NOMBRE, app: 'asistencia', txt: S.gratis ? `Tu moto está en ${p.name}. ${L.length ? 'Va con arreglos provisionales: ' + L.join(', ') + '. ' : ''}Las reparaciones del taller van aparte.` : `Tu moto está en ${p.name}. Servicio cobrado: ${S.eur} €.` });
  }
  // Rescate básico: lo justo para que se pueda seguir. No repara nada: deja mechas, un fondo de gasolina y lo mecánico sujeto
  remedia(c) {
    const L = []; if (c.fuel < 0.12) { c.fuel = 0.12; L.push(`${Math.round(bikeById(c.id).tank * 0.12)} litros de gasolina`); } for (const e of EJES) { const q = c.ru[e]; if (!q.pin && q.p > nominal(c.id, e) * 0.6) continue; if (q.pin && q.pin.k !== 'clavo') { q.w = Math.max(q.w, 0.7); L.push('cubierta usada en la rueda ' + EJE[e]); } else if (q.pin) L.push('mecha en la rueda ' + EJE[e]); else L.push('aire en la rueda ' + EJE[e]); if (q.pin) q.rep = 1; q.pin = null; q.ll = Math.min(q.ll, 0.44); q.p = nominal(c.id, e) * 0.88; c.ru.gr = GRACIA; } if (apana(c)) L.push('mecánica sujeta'); resume(c); return L;
  }
  // esperar sin hacer nada: pasa el tiempo hasta que la furgoneta asoma
  espera() { const g = this.g, S = this.S; if (!S || S.fase !== 'camino' || this.furgo) return; g.movil.cierra(); g.ui.fade(() => { const r = S.T - S.t - 12.5; if (r > 0) { g.setHour(g.sky.hour + r / this.ritmo / 60, true); S.t += r; } g.persist(); }, 420); }
  abre() { this.g.movil.abre('asistencia'); }
}
