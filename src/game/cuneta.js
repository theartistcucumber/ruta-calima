// Arreglar una rueda en la cuneta: agacharse a mirarla, sacar el kit de donde esté y ponerle una mecha con las manos.
import * as THREE from 'three';
import { gfx, std } from '../gfx/core.js';
import { clamp, lerp, smooth } from '../world/noise.js';
import { malla } from '../bikes/objetos.js';
import { rod, rbox } from '../bikes/shape.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EJES, EJE, CUB, nominal, inspecciona, arreglable, parchea, alerta, bar, gastado, AVERIA } from '../bikes/ruedas.js';
import { apunta } from '../bikes/unidad.js';
import { SITIO, maletasDe, usos, gasta, cuantos } from './carga.js';
import { UI, ACT } from './ui.js';

const ALZA = 0.42; // ángulo sobre la horizontal al que se deja el pinchazo para trabajar
const M = {}; const mats = () => { if (!M.met) { M.met = std({ color: 0xb9bdc1, roughness: 0.32, metalness: 0.9 }); M.goma = std({ color: 0x2a1a12, roughness: 0.95 }); M.corte = std({ color: 0x050506, roughness: 1 }); M.rojo = std({ color: 0xc3231c, roughness: 0.42 }); M.neg = std({ color: 0x17181a, roughness: 0.6 }); } return M; };
const une = (...L) => mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
const mesh = (g, m) => { const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; };
export class Cuneta {
  constructor(g) { this.g = g; this.v = {}; }
  D() { return this.g.bike.D; }
  radio(e) { const D = this.D(); return e === 'd' ? D.rf : D.rr; }
  eje(e) { return ((e === 'd' ? 1 : -1) * this.D().wb) / 2; }
  // ---- lo que se ve en la goma: el clavo, el corte o la mecha ----
  puesta() { const b = this.g.bike; this.v = {}; if (!b) return; const m = mats(); for (const e of EJES) { const r = this.radio(e), G = new THREE.Group(), clavo = mesh(une(rod([0, 0, r - 0.004], [0, 0, r + 0.0032], 0.0058, 0.0052, 12), rod([0, 0, r + 0.003], [0, 0, r + 0.0046], 0.0034, 0.0026, 8)), m.met), mecha = mesh(une(rod([-0.003, 0, r - 0.003], [-0.0075, 0.004, r + 0.009], 0.0033, 0.0026, 8), rod([0.003, 0, r - 0.003], [0.0085, -0.003, r + 0.0075], 0.0033, 0.0026, 8)), m.goma), corte = mesh(rbox(0.003, 0.034, 0.01, 0.0, 0.01, 0, 0.4, 0.0012), m.corte); corte.position.set((e === 'd' ? this.D().tf : this.D().tr) / 2 - 0.004, 0, r - 0.034); G.add(clavo, mecha, corte); (e === 'd' ? b.wheelF : b.wheelR).add(G); this.v[e] = { G, clavo, mecha, corte }; } this.ve(); }
  ve() { const c = this.g.cfg; for (const e of EJES) { const v = this.v[e], q = c.ru?.[e]; if (!v || !q) continue; v.clavo.visible = q.pin?.k === 'clavo'; v.corte.visible = q.pin?.k === 'corte'; v.mecha.visible = !!q.rep; } }

  // punto de la rueda en el mundo: la delantera gira con el manillar y la trasera va con el basculante
  mundo(e, x, y, z) { const b = this.g.bike; w0.set(x, y, z); (e === 'd' ? b.off : b.swing).localToWorld(w0); return [w0.x, w0.y, w0.z]; }
  // ---- dónde ponerse ----
  // el pinchazo se trabaja por el extremo libre de la rueda; con maletas, la trasera se alcanza desde atrás
  sitio(e) { const g = this.g, r = this.radio(e), z = this.eje(e), f = e === 'd' ? 1 : -1, zp = z + f * r * Math.cos(ALZA), c = g.cfg.gear.includes('laterales'); return e === 't' && c ? { P: [[0, zp - 0.5, 0]], y: r * (1 + Math.sin(ALZA)), z: zp } : { P: [1, -1].map((s) => [s * 0.58, zp + f * 0.08, (-s * Math.PI) / 2 + s * f * 0.12]), y: r * (1 + Math.sin(ALZA)), z: zp }; }
  puntos(L) { const g = this.g, c = g.cfg; if (!c.ru) return; for (const e of EJES) { const a = alerta(c.ru[e], c.id, e), r = this.radio(e), f = e === 'd' ? 1 : -1, z = this.eje(e) + f * r * 0.72; for (const s of [1, -1]) { const P = this.mundo(e, s * 0.12, r * 1.1, z); L.push({ x: P[0], y: P[1], z: P[2], r: 1.05, k: a ? -0.22 : 0.16, txt: 'Mirar la rueda ' + EJE[e], f: () => this.mira(e) }); } } }
  ve_a(e, luego) { const g = this.g, p = g.pie, q = this.sitio(e), a = p.enMoto(p.p.x, p.p.z); const L = q.P.map((o) => [o, p.rodea(o[0], o[1])]).filter((o) => o[1]).sort((A, B) => Math.hypot(A[0][0] - a[0], A[0][1] - a[1]) - Math.hypot(B[0][0] - a[0], B[0][1] - a[1])); if (!L.length) { g.ui.toast('No llegas a la rueda ' + EJE[e] + '. Separa la moto de lo que tiene al lado'); g.audio.sfx('no'); return false; } return p.lleva(L[0][1], g.sim.yaw + L[0][0][2], () => luego(q)); }
  // gira la rueda despacio hasta dejar el pinchazo a mano
  gira(e, k, de) { const w = e === 'd' ? this.g.bike.wheelF : this.g.bike.wheelR, a = e === 'd' ? -ALZA : -(Math.PI - ALZA); if (k === undefined) return w.rotation.x; const d = Math.atan2(Math.sin(a - de), Math.cos(a - de)); w.rotation.x = de + d * k; }
  mira(e) {
    return this.ve_a(e, (q) => { const g = this.g, b = this.gira(e), s = q; let son = 0; g.pie.haz({ T: 1.9, agacha: true, inc: 0.6, manos: (k) => this.dos(e, s, 0.05, 0.13 * Math.sin(k * 5), smooth(0.2, 0.42, k)), cada: (k) => { this.gira(e, smooth(0.42, 0.9, k), b); if (k > 0.42 && !son++) g.audio.sfx('ropa'); }, fin: () => this.panel(e) }); });
  }
  // las dos manos sobre la goma, a los lados del pinchazo
  dos(e, q, sep, dy, k = 1) { const at = (s) => this.mundo(e, s * 0.02, q.y + 0.02 + dy * 0.2, q.z), A = at(1), B = at(-1), p = this.g.pie.p, rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw); return { L: { w: [A[0] + rx * sep, A[1] - 0.02 + dy * 0.25, A[2] + rz * sep], c: 0.35, k }, R: { w: [B[0] - rx * sep, B[1] - 0.02 - dy * 0.25, B[2] - rz * sep], c: 0.35, k } }; }
  panel(e) { const g = this.g, r = this.radio(e), P = this.mundo(e, 0, r, this.eje(e)), p = g.pie.p, a = Math.atan2(p.x - P[0], p.z - P[2]); this.e = e; g.pie.panel(this.plano(e, 0.6)); g.audio.sfx('ui'); g.ui.rueda(e); }

  // cámara por el extremo libre de la rueda, un poco del lado de quien trabaja
  plano(e, side) { const g = this.g, r = this.radio(e), P = this.mundo(e, 0, r * 1.25, this.eje(e)), q = g.pie.enMoto(g.pie.p.x, g.pie.p.z), f = e === 'd' ? 1 : -1, l = Math.sign(q[0]) || 1, atras = Math.abs(q[0]) < 0.3; return { x: P[0], y: P[1], z: P[2], a: g.sim.yaw + (f > 0 ? 0 : Math.PI) + f * l * (atras ? 1.15 : -0.42), d: 2.15, e: 0.2, side, fov: 34, spin: 0, choca: true }; }
  // ---- el kit: primero la mochila y luego las maletas ----
  kit() { const g = this.g; for (const k of ['mochila', ...maletasDe(g.cfg)]) { const L = g.cofre.lista(k), st = L.find((s) => s.id === 'kit' && usos(s) > 0); if (st) return { k, L, st, n: L.filter((s) => s.id === 'kit').reduce((a, s) => a + usos(s), 0) }; } return null; }
  repara(e) {
    const g = this.g, q = g.cfg.ru[e], K = this.kit(); if (!arreglable(q) || !K) return false; const sigue = () => this.ve_a(e, (s) => this.mecha(e, s)); if (K.k === 'mochila') return sigue();
    const coge = () => { g.pie.haz({ T: 0.9, manos: () => { const f = g.bike.cofres[K.k], P = g.cofre.mundo(f.o.x, f.o.y + 0.05, f.o.z); return { R: { w: P, c: 0.7 } }; }, en: [[0.5, () => g.audio.sfx('ropa')]], fin: sigue }); }; return g.cofre.v[K.k] > 0.9 ? g.cofre.ve(K.k, coge) : g.cofre.abre(K.k, coge);
  }
  // Raspa, mete la mecha y da aire. Nada cambia hasta el final: si se deja a medias, ni se gasta el kit ni se arregla la rueda
  mecha(e, s) {
    const g = this.g, c = g.cfg, m = mats(), O = new THREE.Group(), caja = malla('kit'), lez = new THREE.Group(), bom = new THREE.Group(), b = this.gira(e), giro0 = c.ru[e], p = g.pie.p; lez.add(mesh(rod([-0.045, 0, 0], [0.045, 0, 0], 0.0105, 0.0105, 14), m.rojo), mesh(rod([0, 0, 0], [0, 0, 0.085], 0.0032, 0.0022, 8), m.met)); bom.add(mesh(une(rod([0, -0.035, 0], [0, 0.03, 0], 0.0118, 0.0118, 16), rod([0, 0.03, 0], [0, 0.043, 0], 0.0105, 0.005, 16)), m.met), mesh(une(rod([0, 0.043, 0], [0, 0.066, 0], 0.0085, 0.0085, 12), rod([0, 0.056, 0], [0, 0.056, 0.026], 0.0055, 0.0045, 10)), m.neg)); O.add(caja, lez, bom);
    const F = new THREE.Vector3(Math.sin(p.yaw), 0, Math.cos(p.yaw)), RX = new THREE.Vector3(Math.cos(p.yaw), 0, -Math.sin(p.yaw)), suelo = [p.x - RX.x * 0.3 + F.x * 0.2, p.y + 0.002, p.z - RX.z * 0.3 + F.z * 0.2], a = ALZA, f = e === 'd' ? 1 : -1, r = this.radio(e), z0 = this.eje(e), U = new THREE.Vector3(), Q = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), Y = new THREE.Vector3(0, 1, 0);
    const poro = (d) => this.mundo(e, 0, r + Math.sin(a) * (r + d), z0 + f * Math.cos(a) * (r + d)), valv = () => this.mundo(e, 0.03 * (s.P[0][0] ? Math.sign(g.pie.enMoto(p.x, p.z)[0]) : 1), r - 0.02, z0 + f * r * 0.62), mano = (x, y, z) => [p.x + RX.x * x + F.x * z, p.y + y, p.z + RX.z * x + F.z * z];
    // fases: 0-.1 deja la caja · .12-.34 raspa · .38-.6 mete la mecha · .66-.92 da aire · .94-1 recoge
    const libre = () => { const d = g.input.drag; d.x = d.y = 0; d.zoom = 1; }, suelta = () => { g.rig.orbit = null; libre(); g.rig.mezcla(0.6); }; g.rig.orbit = this.plano(e, 0); libre();
    const T = 10.5, mix = (A, B, k) => A.map((v, i) => lerp(v, B[i], k)); let rs = 0, pst = 0;
    const herr = (k) => { const en = poro(0.1), dn = poro(0.028), out = mano(-0.16, 0.42, 0.3); if (k < 0.12) return out; if (k < 0.36) { const u = smooth(0.12, 0.17, k) * (1 - smooth(0.33, 0.36, k)), bom = 0.5 + 0.5 * Math.sin(k * T * 7); return mix(out, mix(en, dn, 0.25 + 0.75 * bom), u); } if (k < 0.62) { const u = smooth(0.38, 0.42, k) * (1 - smooth(0.58, 0.62, k)), h = smooth(0.42, 0.52, k) * (1 - smooth(0.545, 0.565, k)); return mix(out, mix(en, dn, h), u); } return out; };
    const aire = (k) => { const v = valv(), out = mano(-0.18, 0.44, 0.28), u = smooth(0.645, 0.68, k) * (1 - smooth(0.92, 0.95, k)); return mix(out, [v[0], v[1] - 0.05, v[2]], u); };
    g.pie.haz({
      T, objeto: O, cancela: true, agacha: true, inc: 0.62, txt: 'Reparando la rueda ' + EJE[e],
      pone: (k) => { const cae = smooth(0.0, 0.08, k) * (1 - smooth(0.95, 0.99, k)), mn = mano(-0.24, 0.62, 0.3); caja.position.set(...mix(mn, suelo, cae)); caja.rotation.set(0, p.yaw + 0.5, 0); U.fromArray(poro(0)).sub(v0.fromArray(poro(0.1))).normalize(); Q.setFromUnitVectors(Z, U); lez.visible = k > 0.1 && k < 0.63; lez.position.fromArray(herr(k)); lez.quaternion.copy(Q); lez.rotateZ(k < 0.36 ? Math.sin(k * T * 7) * 0.9 : 0.3); bom.visible = k > 0.64 && k < 0.955; bom.position.fromArray(aire(k)); bom.rotation.set(0, p.yaw, 0); },
      manos: (k) => { const R = k < 0.09 ? mix(mano(-0.24, 0.62, 0.3), suelo, smooth(0, 0.08, k)) : k < 0.635 ? herr(k) : k < 0.95 ? aire(k) : mix(aire(k), mano(-0.24, 0.6, 0.3), smooth(0.95, 1, k)), q = this.mundo(e, 0, s.y + 0.015, s.z), w = [q[0] + RX.x * 0.12, q[1], q[2] + RX.z * 0.12]; return { R: { w: [R[0], R[1] + (k < 0.09 || k > 0.95 ? 0.05 : 0), R[2]], c: 0.8 }, L: { w, c: 0.35 } }; },
      cada: (k, dt) => { this.gira(e, smooth(0, 0.08, k), b); if ((rs -= dt) <= 0) { if (k > 0.16 && k < 0.33) { rs = 0.42; g.audio.sfx('raspa'); } else if (k > 0.69 && k < 0.9) { rs = 0.5; g.audio.sfx('aire'); } else rs = 0.1; } const V = this.v[e]; if (V) { V.clavo.visible = k < 0.13; V.mecha.visible = k > 0.55; } },
      en: [[0.05, () => g.audio.sfx('cierre')], [0.125, () => g.audio.sfx('muerde')], [0.97, () => g.audio.sfx('cierre')]],
      corta: () => { suelta(); this.ve(); g.ui.toast('Lo dejas para luego. El kit sigue entero'); },
      fin: () => { suelta(); const K = this.kit(); if (!K || c.ru[e] !== giro0 || !parchea(c.ru, c.id, e)) { this.ve(); return; } gasta(K.L, K.st); g.cofre.pesa(); for (const k of Object.keys(g.cofre.F)) if (g.cofre.v[k]) g.cofre.F[k].llena(g.cofre.lista(k)); apunta(c, 'parche', `Rueda ${EJE[e]}: mecha provisional con el kit`, { r: e }); this.ve(); g.averias.av = {}; g.persist(); g.audio.sfx('check'); const n = K.n - 1; g.ui.toast(`Rueda ${EJE[e]} a ${bar(c.ru[e].p)}. ${n ? (n === 1 ? 'Queda una reparación' : `Quedan ${n} reparaciones`) + ' en el kit' : 'Kit agotado'}. Pasa por el taller`); },
    });
  }
}
const v0 = new THREE.Vector3(), w0 = new THREE.Vector3();

// ---- panel de la rueda ----
const P = UI.prototype, barra = (l, k, t, bajo) => `<div class="${bajo ? 'low' : ''}"><span>${l}</span><i><u style="width:${clamp(k) * 100}%"></u></i><b>${t}</b></div>`;
P.rueda = function (e) {
  const g = this.g, c = g.cfg, q = c.ru[e], n = nominal(c.id, e), K = g.cuneta.kit(), ok = arreglable(q), donde = K && (K.k === 'mochila' ? 'en la mochila' : 'en ' + { izq: 'la maleta izquierda', der: 'la maleta derecha', top: 'el baúl' }[K.k]);
  const act = q.pin ? `<button class="opt" data-a="rkit" data-v="${e}" ${ok && K ? '' : 'disabled'}><b>Reparar con el kit</b><span>${!ok ? { corte: 'El corte está en el flanco: ahí una mecha no aguanta', llanta: 'El aire se va por la llanta. Hay que enderezarla o cambiarla' }[q.pin.k] : K ? `Lo llevas ${donde}, con ${K.n === 1 ? 'una reparación' : K.n + ' reparaciones'}` : 'No llevas ninguno. Se vende en las gasolineras, en el taller y en Ruta y Equipaje'}</span></button><button class="opt" data-a="rgrua"><b>Pedir asistencia</b><span>${ok && K ? 'Si prefieres que te lleven al taller' : 'Vienen a por ti y a por la moto'}</span></button>` : '';
  this.show('rueda', `<div class="panel carga"><header><div><h2>Rueda ${EJE[e]}</h2><p>${CUB[q.tipo].n}, ${(q.m / 1000).toLocaleString('es-ES', { maximumFractionDigits: 0 })} km de uso</p></div></header><div class="scroll"><section class="sitio"><div class="medidas">${barra('Presión', q.p / n, `${bar(q.p)} de ${bar(n)}`, q.p < n * 0.8)}${barra('Dibujo', 1 - q.w, Math.round((1 - q.w) * 100) + ' %', q.w > 0.75)}</div></section><ul class="partes">${inspecciona(q, c.id, e).map((t) => `<li>${t}</li>`).join('')}</ul>${act}</div><footer>${this.back()}</footer></div>`);
};
Object.assign(ACT, { rkit(e) { const g = this.g; g.cofre.sale(() => g.cuneta.repara(e)); }, rgrua() { const g = this.g; g.cofre.sale(() => g.asistencia?.abre()); } });
