// Las maletas en el mundo: abrirlas y cerrarlas con las manos, ver y mover lo que llevan, comer y repostar con el bidón.
import * as THREE from 'three';
import { clamp, smooth, lerp, wrapPi } from '../world/noise.js';
import { bikeById } from '../bikes/catalog.js';
import { malla } from '../bikes/objetos.js';
import { OBJ, SITIO, maletasDe, cargaDe, peso, litros, huecos, en, pasa, quita, trasvase, usos } from './carga.js';
import { UI, ACT } from './ui.js';

const V = THREE.Vector3, v = new V(), w = new V(), q0 = new THREE.Quaternion(), E = new THREE.Euler(), TAPA = { izq: 'tapaI', der: 'tapaD', top: 'tapaT' }, num = (n, d = 1) => n.toLocaleString('es-ES', { maximumFractionDigits: d });
const BRAZO = { izq: [-0.05, 0.62], der: [-0.05, 0.62], top: [0.12, 0.98] }; // dónde pesa cada maleta: detrás del eje trasero y altura
export class Cofre {
  constructor(g) { this.g = g; this.v = { izq: 0, der: 0, top: 0 }; }
  get F() { return this.g.bike?.cofres || {}; }
  lista(k) { return k === 'mochila' ? (this.g.save.mochila ||= []) : cargaDe(this.g.cfg)[k]; }
  abiertas() { return Object.keys(this.F).filter((k) => this.v[k] > 0); }
  // después de montar otra moto o cambiar sus maletas
  puesta() { for (const k of Object.keys(this.v)) if (!this.F[k]) this.v[k] = 0; for (const [k, f] of Object.entries(this.F)) { f.abre(this.v[k]); if (this.v[k]) f.llena(this.lista(k)); } this.pesa(); }
  cerradas() { for (const k of Object.keys(this.v)) { this.v[k] = 0; this.F[k]?.abre(0); } }
  pon(k, x) { this.v[k] = x; this.F[k]?.abre(x); }
  // el peso de lo guardado cuenta donde está: cada maleta en su sitio y la mochila con el piloto
  pesa() { const g = this.g, c = g.cfg, s = g.nueva, C = c.carga || {}; s.bultos = [...maletasDe(c).map((k) => [peso(C[k]), ...BRAZO[k]]), [peso(g.save.mochila), -0.36, 1.2]].filter((x) => x[0] > 0); s.masas(c.fuel); if (g.st) g.st.carga = s.bultos.reduce((a, x) => a + x[0], 0); const ll = !!g.save.mochila?.length; if (g.rider && !!g.rider.look?.pack !== ll) { g.viste(); g.net.sendAll(); } }

  // ---- dónde ponerse y qué tocar ----
  // sitio de cada maleta en coordenadas de la moto: [x, z, giro]
  pies(k) { const f = this.F[k], o = f.o; return k === 'top' ? [0, o.z - (f.tipo === 'tp' ? 0.6 : 0.62), 0] : [Math.sign(o.x) * (Math.abs(o.x) + 0.105 + 0.4), o.z, -Math.sign(o.x) * Math.PI / 2]; }
  mundo(x, y, z, tapa) { const b = this.g.bike; v.set(x, y, z); (tapa ? b.tapas[tapa].i : b.chassis).localToWorld(v); return [v.x, v.y, v.z]; }
  // manos en los cierres (k < .3) y luego en el borde de la tapa, que sube con ellas
  manos(k, t, cierra) {
    const f = this.F[k], o = f.o, lat = k !== 'top', s = Math.sign(o.x) || 1, tp = f.tipo === 'tp', r = {}; const cie = smooth(0.24, 0.42, t), sol = cierra ? 0 : smooth(0.62, 0.92, t);
    for (const [e, q] of [['L', 1], ['R', -1]]) { let A, B; if (lat) { const z = o.z + q * s * 0.125, z2 = o.z + q * s * 0.1; A = this.mundo(o.x + s * 0.128, o.y + 0.112, z); B = this.mundo(o.x + s * 0.112, o.y + 0.172, z2, TAPA[k]); } else { A = this.mundo(q * (tp ? 0.055 : 0.125), o.y + (tp ? 0.0 : 0.09), o.z - (tp ? 0.2 : 0.21)); B = this.mundo(q * 0.12, o.y + (tp ? 0.075 : 0.148), o.z - 0.2, TAPA[k]); } r[e] = { w: [0, 1, 2].map((i) => lerp(A[i], B[i], cie)), c: lerp(0.35, 0.6, cie), k: 1 - sol }; } return r;
  }
  puntos(L) {
    for (const [k, f] of Object.entries(this.F)) { const o = f.o, P = k === 'top' ? this.mundo(0, o.y + 0.1, o.z - 0.12) : this.mundo(o.x + Math.sign(o.x) * 0.05, o.y + 0.12, o.z), n = SITIO[k].n.toLowerCase(), ab = this.v[k] > 0; L.push({ x: P[0], y: P[1], z: P[2], r: 1.25, k: -0.08, id: k, txt: (ab ? 'Ver ' : 'Abrir ') + n, txt2: ab ? 'Cerrar' : null, f: () => (ab ? this.ver(k) : this.abre(k)), f2: ab ? () => this.cierra(k) : null }); }
    const g = this.g, c = g.cfg, st = this.lista('mochila').find((s) => s.l > 0.05); if (st && c.fuel < 0.97) { const T = this.tapon(); for (const q of [1, -1]) { const P = this.mundo(q * 0.12, T[1], T[2]); L.push({ x: P[0], y: P[1], z: P[2], r: 1.1, k: 0.02, txt: 'Repostar con ' + (st.id === 'bidon' ? 'el bidón' : 'la botella'), f: () => this.reposta(st, this.lista('mochila')) }); } }
  }
  // lleva al personaje hasta la maleta y hace algo allí
  ve(k, luego) { const g = this.g, p = g.pie, [x, z, a] = this.pies(k), R = p.rodea(x, z); if (!R) { g.ui.toast(`No llegas ${{ izq: 'a la maleta izquierda', der: 'a la maleta derecha', top: 'al baúl' }[k]}. Separa la moto de lo que tiene al lado`); g.audio.sfx('no'); return false; } return p.lleva(R, g.sim.yaw + a, luego); }
  abre(k, luego) { return this.ve(k, () => { const g = this.g, f = this.F[k]; if (!f) return; f.llena(this.lista(k)); g.pie.haz({ T: 1.5, manos: (t) => this.manos(k, t), cada: (t) => this.pon(k, smooth(0.34, 0.95, t)), en: [[0.16, () => g.audio.sfx('cierre')], [0.24, () => g.audio.sfx('cierre')], [0.4, () => g.audio.sfx('tapa')]], fin: () => { this.pon(k, 1); luego ? luego() : this.ver(k); } }); }); }
  cierra(k, luego) { return this.ve(k, () => { const g = this.g; g.pie.haz({ T: 1.35, manos: (t) => this.manos(k, 1 - t * 0.999, true), cada: (t) => this.pon(k, 1 - smooth(0.12, 0.62, t)), en: [[0.6, () => g.audio.sfx('tapa')], [0.74, () => g.audio.sfx('cierre')], [0.84, () => g.audio.sfx('cierre')]], fin: () => { this.pon(k, 0); luego?.(); } }); }); }
  // cierra todas, una detrás de otra, y después lo que toque (montar)
  cierraTodo(luego) { const L = this.abiertas(); if (!L.length) return luego?.(); const p = this.g.pie, d = (k) => { const [x, z] = this.pies(k), o = p.B(x, z); return Math.hypot(o.x - p.p.x, o.z - p.p.z); }; L.sort((a, b) => d(a) - d(b)); return this.cierra(L[0], () => this.cierraTodo(luego)); }

  // ---- panel ----
  // a qué se llega ahora mismo: la mochila siempre; una maleta, solo abierta y al lado
  alcance(k) { if (k === 'mochila') return true; const f = this.F[k], p = this.g.pie; if (!f || !(this.v[k] > 0.9) || !p.on) return false; const P = this.mundo(f.o.x, f.o.y, f.o.z); return Math.hypot(P[0] - p.p.x, P[2] - p.p.z) < 1.5; }
  cerca() { let B = null, b = 9; const p = this.g.pie.p; for (const k of Object.keys(this.F)) if (this.alcance(k)) { const f = this.F[k], P = this.mundo(f.o.x, f.o.y, f.o.z), d = Math.hypot(P[0] - p.x, P[2] - p.z); if (d < b) { b = d; B = k; } } return B; }
  ver(k = this.cerca()) {
    const g = this.g; if (!g.pie.libre || g.pie.obra) return false; if (k && !this.alcance(k)) k = null; this.k = k; this.sel = null; g.audio.sfx('ropa'); const s = g.sim; let O; if (k) { const f = this.F[k], P = this.mundo(f.o.x, f.o.y + 0.02, f.o.z), a = k === 'top' ? s.yaw + Math.PI + 0.95 : s.yaw + (k === 'izq' ? 0.4 : -0.4); O = { x: P[0], y: P[1], z: P[2], a, d: 1.8, e: k === 'top' ? 0.95 : 0.8, side: 0.42, fov: 40, spin: 0 }; } else { const p = g.pie.p; const a = g.probador.claro(p); g.pie.encara = a - 0.3; O = { x: p.x, y: p.y + 1.0, z: p.z, a, d: 3, e: 0.1, side: 0.75, fov: 40, spin: 0, choca: true }; } g.pie.panel(O); g.ui.carga(); return true;
  }
  sale(luego) { const g = this.g; if (g.state !== 'cofre') return; g.probador.cierra(); g.pie.encara = undefined; g.state = 'play'; g.ui.close(); g.input.enabled = true; g.rig.orbit = null; g.input.drag.x = g.input.drag.y = 0; g.input.drag.zoom = 1; g.rig.mezcla(0.7); g.persist(); luego?.(); }
  // cambia algo de sitio y lo deja guardado en el mismo paso
  mueve(de, st, a, n, hueco) { const g = this.g; if (!this.alcance(de) || !this.alcance(a)) return { n: 0, por: 'Abre antes la maleta' }; const r = pasa(this.lista(de), this.lista(a), a, st, n, hueco); if (r.n) { this.pesa(); g.persist(); for (const k of [de, a]) this.F[k]?.llena(this.lista(k)); g.audio.sfx('ropa'); } else if (r.por) g.audio.sfx('no'); return r; }

  // ---- comer y repostar ----
  come(st, L) {
    const g = this.g, o = OBJ[st.id]; if (!o.e || g.pie.obra) return false; if (g.save.energy > 0.985) { g.ui.toast('No tienes hambre'); g.audio.sfx('no'); return false; } if (!quita(L, st, 1)) return false; g.save.energy = Math.min(1, g.save.energy + o.e); this.pesa(); g.persist(); for (const k of Object.keys(this.F)) if (this.v[k]) this.F[k].llena(this.lista(k));
    const m = malla(st.id), beb = st.id === 'agua'; g.pie.haz({ T: 2.1, objeto: m, pone: (k, M) => { const h = this.boca(k); M.position.set(...h); M.quaternion.setFromEuler(E.set(beb ? -1.25 * smooth(0.2, 0.4, k) * (1 - smooth(0.75, 0.9, k)) : -0.25, g.pie.p.yaw, beb ? 0 : 0.35, 'YXZ')); v.set(beb ? 0 : { fruta: -0.02, barrita: -0.055 }[st.id] ?? -0.06, beb ? 0.07 : 0.0, beb ? 0 : -0.035).applyQuaternion(M.quaternion); M.position.sub(v); M.visible = k > 0.1 && k < (beb ? 0.93 : 0.8); }, manos: (k) => ({ R: { w: this.boca(k), c: 0.8 } }), en: [[0.36, () => g.audio.sfx(beb ? 'liquido' : 'muerde')], [0.58, () => g.audio.sfx(beb ? 'liquido' : 'muerde')]], fin: () => {} }); return true;
  }
  boca(k) { const p = this.g.pie.p, u = smooth(0.12, 0.34, k) * (1 - smooth(0.78, 0.95, k)), s = Math.sin(p.yaw), c = Math.cos(p.yaw), lx = lerp(-0.24, -0.05, u), ly = lerp(1.02, 1.5, u), lz = lerp(0.24, 0.235, u); return [p.x + lx * c + lz * s, p.y + ly, p.z - lx * s + lz * c]; }
  tapon() { const b = bikeById(this.g.cfg.id), D = { sport: [1.0, 0.06], naked: [1.035, 0.08], trail: [1.12, 0.1], scooter: [0.8, 0.02] }[b.cat]; return [0, D[0], D[1]]; }
  reposta(st, L) {
    const g = this.g, c = g.cfg, tk = bikeById(c.id).tank, p = g.pie, total = trasvase(st, c.fuel, tk), o = OBJ[st.id]; if (total < 0.02) { g.ui.toast(st.l > 0 ? 'El depósito está lleno' : 'Está vacío'); g.audio.sfx('no'); return false; }
    const T = this.tapon(), a = p.enMoto(p.p.x, p.p.z), s = a[0] >= 0 ? 1 : -1, X = g.cfg.gear.includes('laterales') ? 0.62 : 0.56, R = [s, -s].map((q) => [q, p.rodea(q * X, T[2])]).find((r) => r[1]); if (!R) { g.ui.toast('No llegas al depósito'); return false; } const q = R[0];
    return p.lleva(R[1], g.sim.yaw - q * Math.PI / 2, () => {
      const m = malla(st.id), gr = st.id === 'bidon', dur = 1.6 + total * 0.75, k0 = 0.75 / dur, k1 = 1 - 0.7 / dur; let hecho = 0, son = 0, sav = 0;
      const postura = (k) => { const u = smooth(0, k0, k) * (1 - smooth(k1, 1, k)), yaw = p.p.yaw - Math.PI / 2, inc = u * (gr ? 1.0 + 0.75 * smooth(k0, k1, k) : 2.25), C = this.mundo(0, T[1] + 0.045, T[2]); q0.setFromEuler(E.set(0, yaw, -inc, 'YXZ')); const boca = gr ? w.set(0.062, 0.262, 0) : w.set(0, 0.277, 0); boca.applyQuaternion(q0); const r = [p.p.x + Math.sin(p.p.yaw) * 0.3, p.p.y + 0.86, p.p.z + Math.cos(p.p.yaw) * 0.3]; return [lerp(r[0], C[0] - boca.x, u), lerp(r[1], C[1] - boca.y, u), lerp(r[2], C[2] - boca.z, u)]; };
      p.haz({ T: dur, objeto: m, pone: (k, M) => { const P = postura(k); M.position.set(...P); M.quaternion.copy(q0); }, manos: (k) => { const P = postura(k), at = (x, y, z) => { v.set(x, y, z).applyQuaternion(q0); return [P[0] + v.x, P[1] + v.y, P[2] + v.z]; }; return gr ? { R: { w: at(-0.02, 0.262, 0), c: 0.85 }, L: { w: at(-0.09, 0.03, 0), c: 0.4 } } : { R: { w: at(0, 0.12, 0), c: 0.75 } }; },
        // lo que sale del bidón es lo que entra en el depósito, a cada paso
        cada: (k, dt) => { const meta = total * clamp((k - k0) / (k1 - k0)), dl = Math.min(meta - hecho, st.l, tk * (1 - c.fuel)); if (dl > 0) { st.l = Math.max(0, st.l - dl); c.fuel = Math.min(1, c.fuel + dl / tk); hecho += dl; if ((son -= dt) <= 0) { son = 0.55; g.audio.sfx('liquido'); } if ((sav -= dt) <= 0) { sav = 1; g.persist(); } } },
        fin: () => { st.l = Math.round(st.l * 1000) / 1000; g.dry = false; this.pesa(); g.persist(); for (const k of Object.keys(this.F)) if (this.v[k]) this.F[k].llena(this.lista(k)); g.ui.toast(`Repostados ${num(hecho)} litros. ${st.l > 0.01 ? 'Quedan ' + num(st.l) + ' en ' : 'Vacío: '}${gr ? 'el bidón' : 'la botella'}`); } });
    });
  }
}

// ---- panel de carga ----
const ICO = { kit: '<rect x="4" y="9" width="24" height="15" rx="3"/><path d="M11 9V6h10v3M4 15h24" fill="none" stroke-width="2"/>', bidon: '<path d="M6 10h15l5 5v13H6zM9 10V5h9v5" fill-rule="evenodd"/><path d="M10 16l11 9M21 16l-11 9" fill="none" stroke-width="2"/>', botella: '<path d="M13 3h6v5l3 4v17H10V12l3-4z"/><path d="M10 17h12" fill="none" stroke-width="2"/>', bocadillo: '<rect x="3" y="11" width="26" height="11" rx="5.5"/><path d="M10 11v11M16 11v11M22 11v11" fill="none" stroke-width="2"/>', barrita: '<path d="M3 11l3 2 3-2 3 2h14l3-2v11l-3-2H12l-3 2-3-2-3 2z"/>', fruta: '<path d="M16 10c-3-3-10-2-10 6 0 6 4 11 7 11 1.500 0 2-1 3-1s1.500 1 3 1c3 0 7-5 7-11 0-8-7-9-10-6z"/><path d="M16 10c0-3 1-5 4-6" fill="none" stroke-width="2"/>', agua: '<path d="M13 3h6v5c3 1 4 3 4 6v15H9V14c0-3 1-5 4-6z"/><path d="M9 17h14M9 22h14" fill="none" stroke-width="2"/>' };
export const icono = (id) => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICO[id]}</svg>`;
const P = UI.prototype, esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const medida = (l, v, max, u) => `<div class="${v / max > 0.9 ? 'low' : ''}"><span>${l}</span><i><u style="width:${clamp(v / max) * 100}%"></u></i><b>${num(v)} de ${num(max)}${u}</b></div>`;
P.sitioCarga = function (k) {
  const C = this.g.cofre, L = C.lista(k), S = SITIO[k], sel = C.sel; let h = '', i = 0; while (i < S.h) { const st = en(L, i), n = st ? OBJ[st.id].h : 1; h += st ? `<button class="hueco ${n > 1 ? 'doble' : ''} ${sel && sel.k === k && sel.st === st ? 'on' : ''}" data-a="csel" data-v="${k}:${i}" draggable="true" title="${OBJ[st.id].n}">${icono(st.id)}<b>${esc(OBJ[st.id].n)}</b><em>${st.l !== undefined ? num(st.l) + ' L' : OBJ[st.id].usos ? usos(st) + (usos(st) > 1 ? ' usos' : ' uso') : st.n > 1 ? '×' + st.n : ''}</em></button>` : `<button class="hueco vacio" data-a="cpon" data-v="${k}:${i}" aria-label="Hueco libre de ${S.n}" ${sel ? '' : 'disabled'}></button>`; i += n; }
  return `<section class="sitio" data-k="${k}"><h3>${S.n}</h3><div class="medidas">${medida('Peso', peso(L), S.kg, ' kg')}${medida('Volumen', litros(L), S.l, ' L')}${medida('Huecos', huecos(L), S.h, '')}</div><div class="huecos c${S.col}">${h}</div></section>`;
};
P.carga = function () {
  const g = this.g, C = g.cofre, k = C.k, sel = C.sel, st = sel?.st, o = st && OBJ[st.id], M = maletasDe(g.cfg), I = peso(g.cfg.carga?.izq), D = peso(g.cfg.carga?.der), tot = M.reduce((a, q) => a + peso(g.cfg.carga?.[q]), 0); const otro = sel && (sel.k === 'mochila' ? k : 'mochila');
  const det = !st ? `<p class="nota">${k ? 'Elige algo para pasarlo de un sitio a otro, o arrástralo a un hueco.' : maletasDe(g.cfg).length ? 'Para pasar cosas a la moto, acércate a una maleta y ábrela.' : 'Esta moto no lleva maletas ni baúl.'}</p>` : `<h3>${esc(o.n)}${st.n > 1 ? ' ×' + st.n : ''}</h3><p>${esc(o.d)} ${num(o.kg * st.n + (st.l || 0) * 0.745, 2)} kg.${o.cap ? ` Lleva ${num(st.l)} de ${num(o.cap)} litros.` : ''}${o.usos ? ` Le quedan ${usos(st)} usos.` : ''}</p><div class="fila2">${otro ? `<button class="btn sun" data-a="cmueve" data-v="1">${otro === 'mochila' ? 'A la mochila' : k === 'top' ? 'Al baúl' : 'A la maleta'}</button>${st.n > 1 ? `<button class="btn alt" data-a="cmueve" data-v="${st.n}">Pasar las ${st.n}</button>` : ''}` : ''}${o.e ? '<button class="btn alt" data-a="ccome">Comer</button>'.replace('Comer', st.id === 'agua' ? 'Beber' : 'Comer') : ''}${o.cap && st.l > 0 ? `<button class="btn alt" data-a="creposta" ${C.juntoMoto() ? '' : 'disabled'}>Echar al depósito</button>` : ''}</div>`;
  const y = this.el.querySelector('.scroll')?.scrollTop; this.show('carga', `<div class="panel carga"><header><div><h2>${k ? SITIO[k].n : 'Lo que llevas'}</h2><p>${esc(g.bikeDef.brand + ' ' + g.bikeDef.name)}</p><p>${num(tot)} kg en la moto${M.includes('izq') ? `: ${num(I)} a la izquierda y ${num(D)} a la derecha` : ''}</p></div></header><div class="scroll">${k ? this.sitioCarga(k) : ''}${this.sitioCarga('mochila')}${Math.abs(I - D) > 4 ? `<p class="note">Carga descompensada: ${num(Math.abs(I - D))} kg más a la ${I > D ? 'izquierda' : 'derecha'}.</p>` : ''}<div class="det">${det}</div>${k ? '' : `<button class="opt" data-a="rcasco"><b>${g.save.sinCasco ? 'Ponerte el casco' : 'Quitarte el casco'}</b><span>Para montar te lo pones siempre.</span></button>`}</div><footer>${k ? '<button class="btn" data-a="ccierra">Cerrar la tapa</button>' : ''}<button class="btn alt" data-a="back">${k ? 'Dejarla abierta' : 'Volver'}</button></footer></div>`); if (y) this.el.querySelector('.scroll').scrollTop = y;
  if (!this.arrastra) { this.arrastra = true; const de = (e) => e.target.closest?.('.hueco')?.dataset.v; this.el.addEventListener('dragstart', (e) => { const x = de(e); if (this.cur !== 'carga' || !x) return; this.lleva = x; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', x); }); this.el.addEventListener('dragover', (e) => { if (this.cur === 'carga' && this.lleva && e.target.closest?.('.hueco,.sitio')) e.preventDefault(); }); this.el.addEventListener('drop', (e) => { if (this.cur !== 'carga' || !this.lleva) return; e.preventDefault(); const [a, i] = this.lleva.split(':'), S = e.target.closest('.sitio')?.dataset.k, x = de(e)?.split(':'); this.lleva = null; const st = en(this.g.cofre.lista(a), +i); if (S && st) this.cambia(a, st, S, st.n, x ? +x[1] : undefined); }); this.el.addEventListener('dragend', () => (this.lleva = null)); }
};
P.cambia = function (de, st, a, n, hueco) { const C = this.g.cofre, r = C.mueve(de, st, a, n, hueco); if (r.por) this.toast(r.por); if (r.n) { const L = C.lista(a); C.sel = this.lleva ? null : C.lista(de).includes(st) ? { k: de, st } : null; if (!C.sel) { const q = hueco !== undefined ? en(L, hueco) : L.find((s) => s.id === st.id); C.sel = q ? { k: a, st: q } : null; } } this.carga(); };
Object.assign(ACT, {
  csel(v) { const [k, i] = v.split(':'), C = this.g.cofre, st = en(C.lista(k), +i); C.sel = C.sel?.st === st ? null : st ? { k, st } : null; this.carga(); },
  cpon(v) { const [k, i] = v.split(':'), s = this.g.cofre.sel; if (s) this.cambia(s.k, s.st, k, s.st.n, +i); },
  cmueve(v) { const C = this.g.cofre, s = C.sel; if (s) this.cambia(s.k, s.st, s.k === 'mochila' ? C.k : 'mochila', +v); },
  ccome() { const C = this.g.cofre, s = C.sel; if (s && C.alcance(s.k) && C.come(s.st, C.lista(s.k))) { if (!C.lista(s.k).includes(s.st)) C.sel = null; this.carga(); } },
  creposta() { const C = this.g.cofre, s = C.sel; if (s && C.alcance(s.k)) C.sale(() => C.reposta(s.st, C.lista(s.k))); },
  ccierra() { const C = this.g.cofre, k = C.k; C.sale(() => C.cierra(k)); },
});
Cofre.prototype.juntoMoto = function () { const p = this.g.pie.p, s = this.g.sim; return Math.hypot(p.x - s.x, p.z - s.z) < 2.6; };
