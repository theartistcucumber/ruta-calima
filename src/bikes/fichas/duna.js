import { curvaPar, ENCENDIDO, cierre } from './util.js';
// duna: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'duna', version: 1, real: false, referencia: null,
  motor: { arq: 'p2', texto: 'Bicilíndrico en paralelo a 270°, 889 cm³', encendido: ENCENDIDO.p2, ralenti: 1400, corte: 9800, zonaRoja: 9400, kw: 77.2, rpmKw: 8000, nm: 100, rpmNm: 6500, par: curvaPar({ nm: 100, rpmNm: 6500, kw: 77.2, rpmKw: 8000, corte: 9800, bajo: 0.7, ralenti: 1400 }), inercia: 0.038, freno: [6.5, 17.0] },
  trans: { primaria: 1.8, final: cierre(9100, 200, 0.3336, 1.8, 0.96), marchas: [2.85, 2.13, 1.63, 1.3, 1.09, 0.96], rendimiento: 0.93, embrague: 195, antirrebote: 55, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 200, batalla: 1.54, lanzamiento: 26.3, avance: 0.11, del: 0.47, h: 0.71, inclinacion: 47 },
  susp: { del: { rec: 0.24, k: 11500, sag: 0.07, comp: 564, ext: 1070 }, tras: { rec: 0.24, k: 17000, sag: 0.075, comp: 799, ext: 1581 } },
  ruedas: { del: { medida: '90/90-21', R: 0.3477, I: 0.56, m: 16.5 }, tras: { medida: '150/70 R18', R: 0.3336, I: 0.7, m: 19.5 }, goma: 'mixta' },
  frenos: { del: 760, tras: 330, integral: 0 }, aero: { cda: 0.57, bajo: 0.48, sube: 0.05 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: true, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
