// Probar, comprar y cambiarse de ropa. Lo que se prueba se ve puesto, pero no se guarda ni se cobra hasta aceptar.
import { gfx } from '../gfx/core.js';
import { clamp, wrapPi } from '../world/noise.js';
import { buildRider } from '../bikes/rider.js';
import { nueva, quieto } from '../bikes/posturas.js';
import { PIEZAS, ROPA, prenda, media } from '../bikes/ropa.js';
import { UI, ACT, $, esc, eur } from './ui.js';

const PLANO = { casco: [1.6, 1.5, 0.04], chaqueta: [1.24, 2.3, 0.06], pantalon: [0.74, 2.3, 0.05], guantes: [1.0, 1.9, 0.1], botas: [0.3, 1.8, 0.3] };
export class Probador {
  constructor(g) { this.g = g; this.cat = 'casco'; this.modo = 'armario'; this.mod = null; this.P = nueva(); this.on = false; }
  get ropa() { return this.g.prueba || this.g.save.ropa; }
  // prendas probadas que todavía no son tuyas
  nuevas() { const W = this.ropa, A = this.g.save.armario; return PIEZAS.map(([t]) => prenda(t, W[t]) && !A[t].includes(W[t]) ? { t, ...prenda(t, W[t]) } : null).filter(Boolean); }
  total() { return this.nuevas().reduce((a, q) => a + q.m.p, 0); }
  cambia() { const W = this.ropa, R = this.g.save.ropa; return PIEZAS.some(([t]) => W[t] !== R[t]); }
  // dónde está la persona: a pie, ella misma; si has entrado con la moto, un modelo a su lado
  sitio() { const g = this.g; if (g.pie.on) return g.pie.p; const c = g.stage || g.sim, k = Math.cos(c.yaw), n = Math.sin(c.yaw), d = 1.15; return { x: c.x + d * k + 0.2 * n, z: c.z - d * n + 0.2 * k, y: c.y, yaw: c.yaw + 0.5 }; }
  abre(cat = 'casco', modo = 'armario', conjunto) {
    const g = this.g, a = g.pie.on; if (a && (!g.pie.libre || g.pie.obra)) return false; this.modo = modo; this.on = true; this.viene = a ? null : g.ui.cur; if (conjunto) { g.prueba = { ...conjunto }; g.viste(); }
    if (a) { const p = g.pie.p, b = this.claro(p); g.pie.panel(this.plano(cat, b)); g.pie.encara = wrapPi(b - 0.3); g.sinCascoAntes = g.save.sinCasco; }
    else { if (!this.mod) { this.mod = buildRider(g.look()); gfx.scene.add(this.mod.root); } this.mod.viste(g.look()); const p = this.sitio(); this.mod.root.position.set(p.x, p.y, p.z); this.mod.root.rotation.y = p.yaw; this.orb0 = g.rig.orbit; g.rig.orbit = this.plano(cat, p.yaw + 0.25); }
    g.audio.sfx('ropa'); g.ui.ropa(cat); return true;
  }
  plano(cat, a) { const p = this.sitio(), [y, d, e] = PLANO[cat]; return { x: p.x, y: p.y + y, z: p.z, a, d, e, side: 0.26 * d, fov: 40, spin: 0, choca: true }; }
  // de qué lado hay sitio para mirarse: se prefiere la espalda, que es de donde se viene andando
  claro(p) { const rig = this.g.rig, o = { x: p.x, y: p.y + 1.3, z: p.z }, q = { x: 0, y: o.y + 0.15, z: 0 }, K = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; q.x = o.x + Math.sin(a) * 2.5; q.z = o.z + Math.cos(a) * 2.5; K.push(rig.barrido(o, q, 0.2)); } let B = p.yaw, b = -9; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, v = Math.min(K[i], (K[(i + 1) % 24] + K[(i + 23) % 24]) / 2, 0.15 + (K[(i + 2) % 24] + K[(i + 22) % 24]) / 2) * 2 - Math.abs(wrapPi(a - p.yaw - Math.PI)) * 0.12; if (v > b) { b = v; B = a; } } return B; }
  enfoca(cat) { const g = this.g, o = g.rig.orbit; if (!o) return; const n = this.plano(cat, o.a); Object.assign(o, { x: n.x, y: n.y, z: n.z, d: n.d, e: n.e, side: n.side }); }
  prueba(t, k) { const g = this.g; if (k !== null && !prenda(t, k)) return; if (k === null && t === 'casco') return; if (this.modo === 'armario' && k && !g.save.armario[t].includes(k)) return; g.prueba = { ...this.ropa, [t]: k }; if (!this.cambia()) g.prueba = null; if (t === 'casco' && g.save.sinCasco) g.save.sinCasco = false; g.viste(); g.audio.sfx('ropa'); }
  // compra lo que falte y se lo deja puesto, todo en un paso: o se cobra y se entrega, o no pasa nada
  acepta() {
    const g = this.g, s = g.save, W = g.prueba; if (!W) return false; const N = this.nuevas(), da = () => { for (const q of N) s.armario[q.t] = [...s.armario[q.t], W[q.t]]; s.ropa = { ...W }; }; if (N.length) { if (!g.ui.cobra(this.total(), da)) return false; } else { da(); g.persist(); g.audio.sfx('cierre'); } g.prueba = null; g.viste(); g.net.sendAll(); return N.length || true;
  }
  deja() { const g = this.g; if (g.prueba) { g.prueba = null; g.viste(); } }
  // al salir de cualquier modo se recupera lo que llevabas
  cierra() { if (!this.on) return; this.on = false; this.deja(); this.g.pie.encara = undefined; if (this.mod) { this.mod.root.removeFromParent(); this.mod.dispose(); this.mod = null; } if (this.orb0) { this.g.rig.orbit = this.orb0; this.orb0 = null; } }
  tick() { if (this.mod) { quieto(this.mod, this.P, { t: gfx.time.value, id: 0 }); this.mod.aplica(this.P); } }
}

const P = UI.prototype, n1 = (x) => x.toLocaleString('es-ES', { maximumFractionDigits: 1 }), raya = (l, v) => `<div class="stat"><span>${l}</span><i><u style="width:${v * 20}%"></u></i><b>${v} de 5</b></div>`;
P.ropa = function (cat) {
  const g = this.g, B = g.probador, W = B.ropa, A = g.save.armario, ar = B.modo === 'armario', N = B.nuevas(), tot = B.total(), llega = g.save.money >= tot, cam = B.cambia(); if (cat) { B.cat = cat; if (g.rig.orbit?.choca) B.enfoca(cat); } const t = B.cat, puesto = prenda(t, W[t]);
  const tarjeta = (m) => { const mio = m.cols.map((_, i) => A[t].includes(m.id + ':' + i)), C = m.cols.map((c, i) => [c, i]).filter(([, i]) => !ar || mio[i]); if (!C.length) return ''; const on = puesto?.m === m, tuyo = on ? A[t].includes(puesto.k) : mio.some(Boolean); return `<div class="prenda ${on ? 'on' : ''}"><header><b>${esc(m.n)}</b><em class="${!tuyo && g.save.money < m.p ? 'no' : ''}">${on && g.save.ropa[t] === puesto.k ? 'Lo llevas puesto' : tuyo ? 'Lo tienes' : eur(m.p)}</em></header><p>${esc(m.d)}</p>${raya('Protección', m.pro)}${raya('Comodidad', m.com)}<div class="muestras">${C.map(([c, i]) => `<button class="${on && puesto.c === i ? 'on' : ''}" data-a="rprueba" data-v="${m.id}:${i}" title="${esc(c[0])}" aria-label="${esc(m.n)}, ${esc(c[0].toLowerCase())}${mio[i] ? ', lo tienes' : ''}"><i style="background:linear-gradient(135deg,${c[1]} 50%,${c[2]} 50%)"></i>${mio[i] ? '<s></s>' : ''}</button>`).join('')}<span>${on ? esc(puesto.col[0]) : ''}</span></div></div>`; };
  const quitar = t === 'casco' ? (g.pie.on ? `<button class="opt" data-a="rcasco"><b>${g.save.sinCasco ? 'Ponerte el casco' : 'Quitarte el casco'}</b><span>Para montar te lo pones siempre.</span></button>` : '') : `<button class="opt ${W[t] ? '' : 'on'}" data-a="rnada"><b>Sin ${{ chaqueta: 'chaqueta', pantalon: 'pantalón de moto', guantes: 'guantes', botas: 'botas' }[t]}</b><span>${{ chaqueta: 'En camiseta.', pantalon: 'Con unos vaqueros de calle.', guantes: 'Con las manos al aire.', botas: 'Con unas zapatillas.' }[t]} No protege nada.</span></button>`;
  const sc = this.cur === 'ropa' && !cat ? $('.scroll', this.el)?.scrollTop : 0;
  this.show('ropa', `<div class="panel ropa"><header><div><h2>${ar ? 'Tu armario' : 'Equipación'}</h2><p>${ar ? 'Todo lo que has comprado' : 'Pulsa un color para probártelo'}</p></div><span class="cash">${eur(g.save.money)}</span></header><div class="tabs">${PIEZAS.map(([k, n]) => `<button class="${k === t ? 'on' : ''}" data-a="rtab" data-v="${k}">${n}</button>`).join('')}</div><div class="scroll">${ROPA[t].map(tarjeta).join('')}${quitar}<p class="nota">Conjunto: protección ${n1(media(W, 'pro'))} y comodidad ${n1(media(W, 'com'))} de 5. La protección quita daño y cansancio en las caídas; con ropa cómoda te cansas más despacio.</p></div><footer>${N.length ? `<p class="cuenta">${N.map((q) => `<span>${PIEZAS.find((x) => x[0] === q.t)[2]} ${esc(q.m.n)}, ${esc(q.col[0].toLowerCase())}</span><b>${eur(q.m.p)}</b>`).join('')}</p>` : ''}${cam ? `<button class="btn" data-a="racepta" ${llega ? '' : 'disabled'}>${N.length ? (llega ? `Comprar y ponérmelo, ${eur(tot)}` : `Te faltan ${eur(tot - g.save.money)}`) : 'Ponérmelo'}</button><button class="btn alt" data-a="rdeja">Volver a lo mío</button>` : ''}<button class="btn ${cam ? 'alt' : ''}" data-a="rsale">Salir</button></footer></div>`); if (sc) $('.scroll', this.el).scrollTop = sc;
};
Object.assign(ACT, {
  armario() { this.g.probador.abre('casco', 'armario'); }, ropa(v) { this.g.probador.abre(v || 'casco', 'tienda'); }, rtab(v) { this.ropa(v); },
  rprueba(v) { const B = this.g.probador; B.prueba(B.cat, v); this.ropa(); }, rnada() { const B = this.g.probador; B.prueba(B.cat, null); this.ropa(); },
  racepta() { const B = this.g.probador, r = B.acepta(); if (r) this.toast(r === true ? 'Equipación cambiada' : r > 1 ? r + ' prendas nuevas en tu armario' : 'Prenda nueva en tu armario'); this.ropa(); }, rdeja() { this.g.probador.deja(); this.ropa(); },
  rcasco() { const g = this.g; g.save.sinCasco = !g.save.sinCasco; g.viste(); g.persist(); g.net.sendAll(); g.audio.sfx('ropa'); this.cur === 'ropa' ? this.ropa() : this.carga(); },
  rsale() { const g = this.g, B = g.probador, v = B.viene; B.cierra(); if (g.pie.on) g.cofre.sale(); else if (v === 'taller') this.taller('est'); else if (v === 'mygarage') this.mygarage(); else if (v === 'tienda') this.tienda(); else g.leaveShop(); },
});
