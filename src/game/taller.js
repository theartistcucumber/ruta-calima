// Taller Ruiz: presupuesto por trabajos, se elige qué se hace y se paga una vez. También el historial de la unidad y el aire de las gasolineras.
import { UI, ACT, eur, esc } from './ui.js';
import { bikeById } from '../bikes/catalog.js';
import { trabajos, depura, total, realiza, mecanicas, apana, estadoRueda } from '../bikes/presupuesto.js';
import { kmTxt, revisionTxt, fecha, CADA } from '../bikes/unidad.js';
import { EJES, EJE, infla, nominal, bar } from '../bikes/ruedas.js';
import { danadas } from '../bikes/danos.js';

const P = UI.prototype, GR = { rev: 'Mantenimiento', d: 'Rueda delantera', t: 'Rueda trasera', dan: 'Daños' };
// hacia dónde se gira la moto para enseñar lo que se elige: ángulo de la cámara respecto a la moto
const ANG = { ret: 0.8, int: 0.9, man: 0.8, con: 0.8, est: 1.5, car: 1.1, dep: 1.3, tap: 1.4, esc: 1.9, col: 2.2, bas: 2, mal: 2.2, def: 1, top: -2.4, cup: -0.6, far: -0.35, gua: -0.7, rad: -0.6, hor: -0.6 };
P.reparar = function () {
  const g = this.g, c = g.cfg, T = trabajos(c); this.pre = depura(c, this.preDe === c.uid ? this.pre || [] : []); this.preDe = c.uid; const S = new Set(this.pre);
  const uno = (t) => `<button class="opt marca ${S.has(t.id) ? 'on' : ''}" role="checkbox" aria-checked="${S.has(t.id)}" data-a="tmarca" data-v="${t.id}"><b>${esc(t.n)}</b><span>${esc(t.d)}</span><em>${eur(t.e)}</em></button>`;
  return `<p class="nota">${kmTxt(c)} recorridos. Elige los trabajos y confirma el presupuesto.</p><div class="fila2"><button class="btn alt" data-a="timpre" ${T.some((t) => t.ya) ? '' : 'disabled'}>Lo imprescindible</button><button class="btn alt" data-a="ttodo" ${danadas(c).length ? '' : 'disabled'}>Todos los daños</button><button class="btn alt" data-a="tnada" ${S.size ? '' : 'disabled'}>Quitar todo</button></div>` + (danadas(c).length ? ['dan', 'd', 't', 'rev'] : ['rev', 'd', 't', 'dan']).map((k) => { const n = GR[k], L = T.filter((t) => t.g === k); return `<p class="lab">${n}</p>${EJES.includes(k) ? `<p class="nota">${estadoRueda(c, k)}.</p>` : ''}${L.length ? L.map(uno).join('') : '<p class="nota">No hay nada que reparar.</p>'}`; }).join('') + this.venta('taller');
};
P.historial = function (i) { const c = i === undefined ? this.g.cfg : this.g.save.garage[i]; return this.lineas(c); };
P.lineas = (c) => `<p class="nota">Unidad ${esc(c.uid)}. ${kmTxt(c)}. ${revisionTxt(c)}. Revisión cada ${CADA[c.id] || 100} km de juego.</p><ol class="hist">${[...c.hist].reverse().map((h) => `<li><time>${fecha(h.f)}</time><b>${esc(h.x)}</b><span>${kmTxt({ m: h.m })}${h.e ? ', ' + eur(h.e) : ''}</span></li>`).join('')}</ol>`;
P.fichaUnidad = function (i) { const g = this.g, c = g.save.garage[i], b = bikeById(c.id); this.show('unidad', `<div class="panel"><header><div><h2>${esc(b.brand + ' ' + b.name)}</h2><p>Historial de esta moto</p></div></header><div class="scroll">${this.lineas(c)}<p class="lab">Estado</p>${EJES.map((e) => `<p class="nota">Rueda ${EJE[e]}: ${estadoRueda(c, e)}.</p>`).join('')}<p class="nota">${danadas(c).length ? danadas(c).length + ' piezas con marcas' : 'Sin daños'}.</p></div><footer><button class="btn alt" data-a="mygarage">Volver al garaje</button></footer></div>`); };
// lo que añade la gasolinera: aire gratis y, si hay algo mecánico roto, un apaño
P.aireYapano = function (lejos) { const c = this.g.cfg, falta = EJES.filter((e) => c.ru[e].p < nominal(c.id, e) * 0.97), M = mecanicas(c), pin = EJES.some((e) => c.ru[e].pin); return `<button class="opt" data-a="aire" ${falta.length && !lejos ? '' : 'disabled'}><b>Aire para las ruedas</b><span>${EJES.map((e) => (e === 'd' ? 'Delantera ' : 'trasera ') + bar(c.ru[e].p)).join(', ')}${pin ? '. La pinchada volverá a perder' : ''}</span><em>Gratis</em></button>${M.length ? `<button class="opt" data-a="patch" ${lejos ? 'disabled' : ''}><b>Apaño de carretera</b><span>Para poder seguir. Las piezas hay que arreglarlas en el taller</span><em>${eur(60)}</em></button>` : ''}`; };
const gira = (ui, id) => { const S = ui.g.stage, o = ui.g.rig.orbit; if (!S || !o) return; const [x, y] = id.split(':'); let r = null; if (x === 'd') r = -0.95; else if (x === 't') r = -2.05; else if (x === 'p') { const [k, l] = y.split('.'); r = l ? ANG[k] * (l === 'I' ? 1 : -1) : ANG[k]; } if (r !== null) S.meta = o.a - r; };
const pinta = (ui) => ui.taller('rep');
Object.assign(ACT, {
  tmarca(id) { const c = this.g.cfg, L = this.pre || []; this.pre = L.includes(id) ? L.filter((x) => x !== id) : depura(c, [...L, id]); if (this.pre.includes(id)) gira(this, id); this.g.audio.sfx('ui'); pinta(this); },
  timpre() { this.pre = trabajos(this.g.cfg).filter((t) => t.ya).map((t) => t.id); pinta(this); }, ttodo() { const c = this.g.cfg; this.pre = depura(c, [...(this.pre || []), ...trabajos(c).filter((t) => t.g === 'dan').map((t) => t.id)]); pinta(this); }, tnada() { this.pre = []; pinta(this); },
  tpaga() { const g = this.g, c = g.cfg, L = depura(c, this.pre || []), n = total(c, L); if (!L.length) return; if (this.cobra(n, () => { realiza(c, L); this.pre = []; })) { g.audio.sfx('tool'); g.averias.av = {}; g.averias.pinta(); g.net.sendAll(); this.toast(L.length === 1 ? 'Trabajo hecho' : L.length + ' trabajos hechos'); } pinta(this); },
  aire() { const g = this.g, c = g.cfg; for (const e of EJES) infla(c.ru, c.id, e); g.averias.av = {}; g.audio.sfx('aire'); g.persist(); this.gas(); },
  patch() { const g = this.g, c = g.cfg; if (mecanicas(c).length && this.cobra(60, () => { apana(c); })) { g.audio.sfx('tool'); g.averias.pinta(); } this.gas(); },
  unidad(i) { this.fichaUnidad(+i); },
});
