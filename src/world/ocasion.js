// Segunda Vuelta: la nave donde se ven de cerca las motos que venden otras personas. Aquí solo está el edificio; las motos las pone game/ocasion.js.
import * as THREE from 'three';
import { std } from '../gfx/core.js';
import { canvasTex } from '../gfx/textures.js';
import { mover } from './malla.js';
import { E, P } from './enseres.js';
import { Insignia, suelo, caseta } from './insignia.js';
import { colliders } from './town.js';

const BC = '"Barlow Condensed", "Arial Narrow", sans-serif';
export function ocasion(town, p) {
  const W = 19, D = 11.5, H = 4.7, T = 5.6, X = W / 2, Z = 4 - p.r * 0.2, I = new Insignia(town, p, Z), C = '#e6dcc6', AZ = '#2a4c62', M = '#c98a2b', u = (x) => x + X; town.spots[p.id] = { ...p, W, D, H };
  I.muro(0, 0, W, 0, C, 0, [[0, -0.25, u(-8.8), T], [u(-8.8), 3.7, u(-5), T], [u(-8.8), -0.25, u(-5), 0.7], [u(-5), -0.25, u(-4.2), T], [u(-4.2), 3.75, u(4.2), T], [u(4.2), -0.25, u(5), T], [u(5), 3.7, u(8.8), T], [u(5), -0.25, u(8.8), 0.7], [u(8.8), -0.25, W, T]], T);
  I.muro(0, -D, W, Math.PI, C, 0, null, T); I.muro(X, -D / 2, D, Math.PI / 2, C, 0, null, T); I.muro(-X, -D / 2, D, -Math.PI / 2, C, 0, null, T);
  I.obra((m) => {
    m.col('#8d877c', 0.85); m.box(W - 0.5, 0.2, D - 0.5, 0, H + 0.1, -D / 2, 0.02); m.col('#d8cfba', 0.8); for (const [w, d, x, z] of [[W + 0.3, 0.42, 0, 0], [W + 0.3, 0.42, 0, -D], [0.42, D, X, -D / 2], [0.42, D, -X, -D / 2]]) m.box(w, 0.14, d, x, T + 0.05, z, 0.02);
    // zócalo y faja azules, marquesina de chapa sobre la entrada
    m.col(AZ, 0.6); for (const s of [-1, 1]) { m.box(5.3, 0.72, 0.06, s * 6.85, 0.34, 0.03, 0.01); m.box(5.2, 0.14, 0.16, s * 6.9, 3.78, 0.05, 0.01); m.box(5.2, 0.1, 0.34, s * 6.9, 0.74, 0.08, 0.01); }
    m.col(AZ, 0.55); m.box(8.7, 1.2, 0.08, 0, 4.86, 0.05, 0.015); m.col('#23292d', 0.45, 0.5); m.box(9.2, 0.16, 1.7, 0, 3.86, 0.78, 0.02); m.col(M, 0.5, 0.2); m.box(9.24, 0.07, 1.74, 0, 3.75, 0.78, 0.01); for (const s of [-1, 1]) m.tubo([[s * 4.48, 5.1, 0.05], [s * 4.48, 3.95, 1.5]], 0.022, 6); m.col('#fff2d6', 0.4, 0, 0, 1.5); for (let k = 0; k < 6; k++) m.cil(0.1, 0.1, 0.02, -3.75 + k * 1.5, 3.705, 0.85, 16, 2);
    // ventanales de cuarterones y puertas plegadas a los lados del hueco
    m.col('#23292d', 0.4, 0.6); for (const s of [-1, 1]) { for (let k = 0; k <= 4; k++) m.box(k % 4 ? 0.045 : 0.09, 2.95, 0.09, s * (5.04 + k * 0.93), 2.24, -0.12); for (const y of [0.8, 2.9, 3.68]) m.box(3.8, 0.07, 0.09, s * 6.9, y, -0.12); for (let k = 0; k < 4; k++) { const x = s * (4.08 - k * 0.13); for (const z of [-0.18, -1.1]) m.box(0.05, 3.55, 0.05, x, 1.85, z); for (const y of [0.12, 1.2, 3.6]) m.box(0.05, 0.06, 0.95, x, y, -0.64); } } m.box(8.5, 0.12, 0.2, 0, 3.7, -0.1, 0.01);
    m.col('#7d8082', 0.8); m.box(W + 0.3, 0.3, 0.9, 0, -0.1, 0.2, 0.02, 'y'); m.col('#5f6466', 0.8); m.tela((a, v) => [-4.2 + a * 8.4, 0.055 - (1 - v) * 0.07, 1.2 - v * 1.0], 1, 1);
    for (const x of [-7, 7]) { m.col('#1b1d1f', 0.45, 0.5); m.tubo([[x, 4.35, 0.1], [x, 4.72, 0.3], [x, 4.66, 0.66]], 0.02, 6); m.torno([[0.22, -0.12], [0.18, 0], [0.06, 0.1], [0, 0.12]], x, 4.56, 0.68, 16); m.col('#ffe9bd', 0.4, 0, 0, 1.6); m.esf(0.065, x, 4.49, 0.68, 8); }
    // banderola perpendicular y maceteros hechos con ruedas viejas
    m.col('#23292d', 0.45, 0.5); m.box(0.05, 0.05, 1.0, 9.1, 3.42, 0.55); m.box(0.05, 0.05, 1.0, 9.1, 2.42, 0.55); for (const s of [-1, 1]) { for (let k = 0; k < 2; k++) E.rueda(m, s * 5.9, 0.12 + k * 0.155, 0.95, k, { w: 0.075, plana: 1 }); }
  });
  I.vidrio([[-8.75, 0.8, -5.05, 3.65, -0.13], [5.05, 0.8, 8.75, 3.65, -0.13]]);
  // plazas: tres a cada lado, en batería y mirando al pasillo
  const pl = []; for (const s of [-1, 1]) for (const z of [-2.35, -5.0, -7.65]) pl.push([s * 6.55, z, -s * 1.02]);
  I.interior((m, r) => {
    suelo(m, W - 0.1, D, '#a3a39e', 0.22); caseta(m, W - 0.3, D - 0.15, H - 0.05, { pared: '#efe9dc', fondo: '#e9e2d2', bajo: AZ, techo: '#8f9391', hb: 1.1 }); m.col('#efe9dc', 0.85); for (const [a, b, y0, y1] of [[-X + 0.1, X - 0.1, 3.72, H], [-X + 0.1, -8.78, 0, 3.72], [-5.02, -4.22, 0, 3.72], [4.22, 5.02, 0, 3.72], [8.78, X - 0.1, 0, 3.72], [-8.8, -5, 0, 0.72], [5, 8.8, 0, 0.72]]) m.box(b - a, y1 - y0, 0.06, (a + b) / 2, (y0 + y1) / 2, -0.24, 0); m.col(M, 0.6); m.box(W - 0.32, 0.05, 0.02, 0, 1.2, -D + 0.17); for (const s of [-1, 1]) m.box(0.02, 0.05, D - 0.2, s * (X - 0.165), 1.2, -D / 2);
    // rayas de cada plaza
    m.col('#f1ead8', 0.6); for (const s of [-1, 1]) for (const z of [-1.05, -3.7, -6.35, -9.0]) m.en(mover(s * 6.5, 0.0635, z, -s * 0.55), () => m.box(4.3, 0.002, 0.08, 0, 0, 0, 0, 'Y')); m.col(M, 0.6); for (const s of [-1, 1]) m.box(0.07, 0.002, 9.6, s * 3.5, 0.063, -4.95, 0, 'Y');
    // vigas y pantallas de luz
    m.col('#23292d', 0.5, 0.4); for (const z of [-1.6, -4.4, -7.2, -10]) m.box(W - 0.3, 0.22, 0.14, 0, H - 0.2, z, 0.01); for (const x of [-6.6, 0, 6.6]) for (const z of [-3.0, -5.8, -8.6]) { m.col('#23292d', 0.5, 0.4); m.box(2.2, 0.07, 0.26, x, H - 0.55, z, 0.01); for (const s of [-1, 1]) m.tubo([[x + s * 0.9, H - 0.52, z], [x + s * 0.9, H - 0.08, z]], 0.006, 3, 0); m.col('#fff8ea', 0.5, 0, 0, 2.5); m.box(2.1, 0.02, 0.18, x, H - 0.592, z, 0, 'Y'); }
    // mostrador de tablones, con lo de siempre encima
    m.en(mover(0, 0.06, -9.35), () => { m.col('#8a6240', 0.6); for (let k = 0; k < 5; k++) m.box(3.4, 0.19, 0.05, 0, 0.12 + k * 0.2, 0.33, 0.006); m.box(3.4, 1.0, 0.6, 0, 0.5, 0, 0.01); m.col('#3a2c20', 0.5); m.box(3.6, 0.06, 0.82, 0, 1.03, 0.02, 0.012); E.caja_reg(m, 0.95, 1.06, 0, 3.1); E.maceta(m, -1.45, 1.06, 0.05, 1.2, r, { c: '#c98a2b', n: 24 }); E.casco(m, -0.75, 1.06, 0.04, 0.5, '#d9560c', { franja: '#f2f2ee' }); });
    // pared del fondo: ruedas, cascos usados y estantería
    m.en(mover(-6.4, 0.06, -10.95), () => E.estante(m, 0, 0, 3.6, 2.2, 4, { c: '#8a6240', d: 0.42, y0: 0.2, r: 0.6 }, (x, y, w) => { for (let i = 0; i < 5; i++) r() < 0.6 ? E.casco(m, x + 0.34 + i * 0.68, y, 0.02, (r() - 0.5) * 0.9, P(['#c4121f', '#f2f2ee', '#17191b', '#1846c9', '#d9560c', '#8fc7bd'], r), { franja: P(['#f2f2ee', '#17191b', null], r) }) : E.caja(m, x + 0.34 + i * 0.68, y, 0, 0.42, 0.32, 0.22); }));
    m.col('#3a3e41', 0.4, 0.5); for (const y of [1.6, 2.5]) for (const q of [-0.13, 0.13]) m.box(3.4, 0.04, 0.04, 6.6, y, -11.05 + q); for (const y of [1.87, 2.77]) for (let k = 0; k < 7; k++) m.en(mover(5.15 + k * 0.48, y, -11.05, Math.PI / 2 + 0.16), () => E.rueda(m, 0, 0, 0, 0, { R: 0.3, w: 0.075 }));
    E.sillon(m, 2.75, -10.4, -0.5, '#234a6b'); E.maceta(m, -3.2, 0.06, -10.7, 4, r, { c: '#e6e0d4', n: 56, alto: 1.5 }); E.maceta(m, 8.8, 0.06, -0.8, 3.6, r, { c: '#c98a2b', n: 50, alto: 1.4 });
    // peana de cada cartel
    for (const [x, z] of pl) { const s = Math.sign(x); m.en(mover(x - s * 2.15, 0.06, z + 1.15), () => { m.col('#23292d', 0.4, 0.5); m.cil(0.17, 0.17, 0.02, 0, 0, 0, 20, 1); m.box(0.035, 1.0, 0.035, 0, 0.5, 0); }); }
  }, { x0: -X + 0.1, x1: X - 0.1, y0: 0, y1: H, z0: -D - 0.1, z1: 0.2, h: 0.12 }, 170, 2.6);
  I.letras('SEGUNDA VUELTA', '#f6ecd4', 7.6, 0.98, 0, 4.88, 0.1, { night: 2.2, luz: 0.3, canto: '#c98a2b', font: 'italic 800' }); I.letras('MOTOS DE OCASIÓN', AZ, 3.5, 0.34, -6.9, 4.12, 0.07, { font: '700', night: 0, luz: 0, canto: AZ }); I.letras('ENTRE PARTICULARES', AZ, 3.5, 0.34, 6.9, 4.12, 0.07, { font: '700', night: 0, luz: 0, canto: AZ });
  const bd = canvasTex(256, 256, (g, w, h) => { g.fillStyle = AZ; g.fillRect(0, 0, w, h); g.strokeStyle = '#f6ecd4'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h * 0.43, 66, 0.55, 5.7); g.stroke(); g.fillStyle = '#f6ecd4'; g.beginPath(); g.moveTo(w / 2 + 40, h * 0.43 - 62); g.lineTo(w / 2 + 78, h * 0.43 - 22); g.lineTo(w / 2 + 26, h * 0.43 - 14); g.fill(); g.textAlign = 'center'; g.font = `italic 800 62px ${BC}`; g.fillText('2.ª', w / 2 - 2, h * 0.51); g.font = `700 36px ${BC}`; g.fillText('OCASIÓN', w / 2, h * 0.9); });
  for (const s of [-1, 1]) I.plano(bd, 0.92, 0.96, 9.1 + s * 0.012, 2.92, 0.6, (s * Math.PI) / 2, { luz: 0.15, night: 0.5 });
  I.piso(-X, X, -D, 0.5, 0.06, 'cemento'); I.alguien('ocasion', 0.1, -10.15, 0); I.punto('atiende', 0, 1.2, -9.2, 1.9, { txt: 'Hablar con Segunda Vuelta' });
  I.choque(0, -D, X, 0.25); I.choque(-X, -D / 2, 0.25, D / 2); I.choque(X, -D / 2, 0.25, D / 2); for (const s of [-1, 1]) { I.choque(s * 6.85, -0.05, 2.65, 0.2); I.choque(s * 3.95, -0.6, 0.3, 0.55); I.choque(s * 5.9, 0.95, 0.3, 0.3, 0.6); } I.choque(0, -9.35, 1.75, 0.42, 1.2); I.choque(-6.4, -10.95, 1.85, 0.3, 2.4); I.choque(6.6, -11.05, 1.75, 0.3, 3);
  // las plazas vacías se pueden pisar: el choque solo cuenta cuando hay una moto
  const dl = (cw, ch) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const slots = pl.map(([x, z, a], i) => { const [wx, wz] = I.L(x, z), s = Math.sign(x), t = dl(384, 512), q = I.plano(t, 0.42, 0.56, x - s * 2.15, 1.3, z + 1.15, -s * 0.55, { luz: 0.35, night: 0.3 }); q.rotation.x = -0.12; I.choque(x, z, 0.62, 0.62, -9); return { n: i + 1, x: wx, z: wz, y: p.y + 0.063, yaw: p.yaw + a, t, cartel: q, choque: colliders.list.at(-1) }; });
  const tb = dl(1024, 512), tab = I.plano(tb, 3.5, 1.75, 0, 2.55, -D + 0.22, 0, { luz: 0.4, night: 0.4 }); I.obra((m) => { m.col('#3a2c20', 0.6); for (const s of [-1, 1]) { m.box(3.66, 0.08, 0.06, 0, 2.55 + s * 0.91, -D + 0.21); m.box(0.08, 1.9, 0.06, s * 1.79, 2.55, -D + 0.21); } });
  town.ocasion = { p, I, slots, tablon: tb, tab, centro: I.L(0, -4.6) }; I.luz(-7, 4.3, 0.9, false); I.luz(7, 4.3, 0.9, false); I.luz(0, 3.6, 1.6, false);
}
