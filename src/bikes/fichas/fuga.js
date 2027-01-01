import { curvaPar, ENCENDIDO, cierre } from './util.js';
// fuga: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'fuga', version: 1, real: false, referencia: null,
  motor: { arq: 'i4', texto: 'Cuatro cilindros en línea, 999 cm³', encendido: ENCENDIDO.i4, ralenti: 1300, corte: 14500, zonaRoja: 14000, kw: 157.4, rpmKw: 13500, nm: 113, rpmNm: 12400, par: curvaPar({ nm: 113, rpmNm: 12400, kw: 157.4, rpmKw: 13500, corte: 14500, bajo: 0.55, ralenti: 1300 }), inercia: 0.028, freno: [7.0, 22.6] },
  trans: { primaria: 1.65, final: cierre(13800, 299, 0.3259, 1.65, 1.24), marchas: [2.6, 2.09, 1.76, 1.52, 1.36, 1.24], rendimiento: 0.93, embrague: 220, antirrebote: 62, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 199, batalla: 1.42, lanzamiento: 24, avance: 0.1, del: 0.51, h: 0.61, inclinacion: 58 },
  susp: { del: { rec: 0.12, k: 20500, sag: 0.033, comp: 1005, ext: 1907 }, tras: { rec: 0.125, k: 27500, sag: 0.033, comp: 1293, ext: 2558 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.4, m: 14.5 }, tras: { medida: '200/55 ZR17', R: 0.3259, I: 0.67, m: 18.5 }, goma: 'deportiva' },
  frenos: { del: 980, tras: 250, integral: 0 }, aero: { cda: 0.41, bajo: 0.32, sube: -0.03 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: true, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
