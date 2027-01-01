// Lo que venden los comercios: provisiones, bidones y kits. Se cobra y se entrega en el mismo paso, o no se hace ninguna de las dos cosas.
import { UI, ACT, eur, esc } from './ui.js';
import { bikeById } from '../bikes/catalog.js';
import { OBJ, SITIO, pega, guarda, peso, cuantos } from './carga.js';
import { icono } from './cofre.js';

const P = UI.prototype, num = (n, d = 1) => n.toLocaleString('es-ES', { maximumFractionDigits: d }), GAS = 1.59;
export const VENTA = { gas: ['kit', 'bidon', 'botella', 'bocadillo', 'barrita', 'agua'], bar: ['bocadillo', 'fruta', 'barrita', 'agua'], tienda: ['kit', 'bidon', 'botella', 'barrita'], taller: ['kit', 'botella'] };
// cobra solo si «da» entrega: comprueba antes, y guarda la partida una única vez
P.cobra = function (n, da) { const g = this.g; if (g.save.money < n) { g.audio.sfx('no'); this.toast('Te faltan ' + eur(n - g.save.money)); return false; } if (da() === false) { g.audio.sfx('no'); return false; } g.save.money = Math.round((g.save.money - n) * 100) / 100; g.audio.sfx('buy'); g.persist(); return true; };
// recipientes que lleva encima el piloto y no están llenos
P.recipientes = function () { return (this.g.save.mochila || []).filter((s) => OBJ[s.id].cap && s.l < OBJ[s.id].cap - 0.01); };
P.venta = function (t) {
  const g = this.g, L = (g.save.mochila ||= []), R = t === 'gas' ? this.recipientes() : [], falta = R.reduce((a, s) => a + OBJ[s.id].cap - s.l, 0);
  return `<p class="lab">Para llevar</p>${VENTA[t].map((id) => { const o = OBJ[id], por = pega(L, 'mochila', id), c = cuantos(L, id); return `<button class="opt prov" data-a="compra" data-v="${id}" ${por ? 'disabled' : ''}>${icono(id)}<b>${esc(o.n)}</b><span>${por ? 'No cabe en la mochila: deja algo en una maleta' : esc(o.d)}${c ? ` Llevas ${c}.` : ''}</span><em class="${g.save.money < o.p ? 'pr no' : 'pr'}">${eur(o.p)}</em></button>`; }).join('')}${R.length ? `<button class="opt prov" data-a="llenabidon">${icono(R[0].id)}<b>Llenar ${R.length > 1 ? 'los recipientes' : R[0].id === 'bidon' ? 'el bidón' : 'la botella'}</b><span>${num(falta)} litros</span><em class="pr">${eur(Math.max(1, falta * GAS))}</em></button>` : ''}<p class="nota">Mochila: ${num(peso(L))} de ${SITIO.mochila.kg} kg. Para pasar cosas a las maletas, ábrelas junto a la moto.</p>`;
};
const otra = function (ui) { const c = ui.cur; if (c === 'gas') ui.gas(); else if (c === 'bar') ui.barm(); else if (c === 'tienda') ui.tienda(); else if (c === 'taller') ui.taller(ui.tab); else ui.ropa?.(); };
Object.assign(ACT, {
  compra(id) { const g = this.g, o = OBJ[id], t = performance.now(); if (this.uc && this.uc[0] === id && t - this.uc[1] < 350) return; const ok = this.cobra(o.p, () => { const r = guarda(g.save.mochila, 'mochila', id, 1, o.cap ? 0 : undefined); if (r.n < 1) { this.toast(r.por || 'No cabe en la mochila'); return false; } g.cofre.pesa(); }); if (ok) { this.uc = [id, t]; this.toast(o.n + ', en la mochila'); } otra(this); },
  llenabidon() { const R = this.recipientes(), l = R.reduce((a, s) => a + OBJ[s.id].cap - s.l, 0); if (l > 0.01 && this.cobra(Math.max(1, Math.round(l * GAS)), () => { for (const s of R) s.l = OBJ[s.id].cap; this.g.cofre.pesa(); })) { this.g.audio.sfx('liquido'); this.toast(num(l) + ' litros'); } otra(this); },
});
