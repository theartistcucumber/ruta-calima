import { curvaPar, ENCENDIDO, cierre } from './util.js';
// urbia: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'urbia', version: 1, real: false, referencia: null,
  motor: { arq: 's1', texto: 'Monocilíndrico, 125 cm³', encendido: ENCENDIDO.s1, ralenti: 1700, corte: 9700, zonaRoja: 9200, kw: 10.3, rpmKw: 8500, nm: 12, rpmNm: 6500, par: curvaPar({ nm: 12, rpmNm: 6500, kw: 10.3, rpmKw: 8500, corte: 9700, bajo: 0.72, ralenti: 1700 }), inercia: 0.011, freno: [3.4, 2.0] },
  trans: { variador: [21, 7.7], acople: [2900, 4300], primaria: 1, final: 1, marchas: [1], rendimiento: 0.86, embrague: 23, antirrebote: 7, corteMs: 0, golpeMs: 95 },
  chasis: { masa: 131, batalla: 1.35, lanzamiento: 26.5, avance: 0.09, del: 0.42, h: 0.6, inclinacion: 41 },
  susp: { del: { rec: 0.09, k: 12500, sag: 0.032, comp: 613, ext: 1163 }, tras: { rec: 0.09, k: 19000, sag: 0.032, comp: 893, ext: 1767 } },
  ruedas: { del: { medida: '110/70-12', R: 0.2294, I: 0.18, m: 9.5 }, tras: { medida: '120/70-12', R: 0.2364, I: 0.21, m: 14 }, goma: 'carretera' },
  frenos: { del: 300, tras: 170, integral: 0.5 }, aero: { cda: 0.56, bajo: 0.5, sube: 0.03 },
  equipo: { abs: true, absCurva: false, tc: false, tcCurva: false, caballito: false, frenoMotor: false, rapido: false, modos: false },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
