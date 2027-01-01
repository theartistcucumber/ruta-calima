import { curvaPar, ENCENDIDO, cierre } from './util.js';
// travesia: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'travesia', version: 1, real: false, referencia: null,
  motor: { arq: 'boxer', texto: 'Dos cilindros opuestos, 1.300 cm³', encendido: ENCENDIDO.boxer, ralenti: 1100, corte: 9000, zonaRoja: 8700, kw: 106.6, rpmKw: 7750, nm: 149, rpmNm: 6500, par: curvaPar({ nm: 149, rpmNm: 6500, kw: 106.6, rpmKw: 7750, corte: 9000, bajo: 0.74, ralenti: 1100 }), inercia: 0.062, freno: [8.2, 25.3] },
  trans: { primaria: 1.65, final: cierre(8500, 222, 0.3179, 1.65, 0.79), marchas: [2.44, 1.71, 1.32, 1.08, 0.92, 0.79], rendimiento: 0.92, embrague: 291, antirrebote: 82, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 240, batalla: 1.54, lanzamiento: 25.5, avance: 0.112, del: 0.485, h: 0.68, inclinacion: 46 },
  susp: { del: { rec: 0.21, k: 14500, sag: 0.055, comp: 711, ext: 1349 }, tras: { rec: 0.22, k: 20500, sag: 0.06, comp: 964, ext: 1907 } },
  ruedas: { del: { medida: '120/70 R19', R: 0.3253, I: 0.56, m: 18 }, tras: { medida: '170/60 R17', R: 0.3179, I: 0.74, m: 22 }, goma: 'mixta' },
  frenos: { del: 900, tras: 340, integral: 0.35 }, aero: { cda: 0.58, bajo: 0.48, sube: 0.055 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: true, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
