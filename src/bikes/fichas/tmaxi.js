import { curvaPar, ENCENDIDO, cierre } from './util.js';
// tmaxi: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'tmaxi', version: 1, real: false, referencia: null,
  motor: { arq: 'p2', texto: 'Bicilíndrico en paralelo a 270°, 562 cm³', encendido: ENCENDIDO.p2, ralenti: 1250, corte: 8200, zonaRoja: 7900, kw: 35.3, rpmKw: 7500, nm: 55, rpmNm: 5250, par: curvaPar({ nm: 55, rpmNm: 5250, kw: 35.3, rpmKw: 7500, corte: 8200, bajo: 0.72, ralenti: 1250 }), inercia: 0.034, freno: [4.9, 9.4] },
  trans: { variador: [13.5, 4.9], acople: [1700, 2900], primaria: 1, final: 1, marchas: [1], rendimiento: 0.86, embrague: 107, antirrebote: 30, corteMs: 0, golpeMs: 95 },
  chasis: { masa: 218, batalla: 1.57, lanzamiento: 26, avance: 0.098, del: 0.46, h: 0.6, inclinacion: 44 },
  susp: { del: { rec: 0.12, k: 15500, sag: 0.04, comp: 760, ext: 1442 }, tras: { rec: 0.117, k: 23000, sag: 0.04, comp: 1081, ext: 2139 } },
  ruedas: { del: { medida: '120/70 R15', R: 0.2745, I: 0.36, m: 14.5 }, tras: { medida: '160/60 R15', R: 0.2865, I: 0.52, m: 19 }, goma: 'carretera' },
  frenos: { del: 690, tras: 330, integral: 0 }, aero: { cda: 0.56, bajo: 0.48, sube: 0.035 },
  equipo: { abs: true, absCurva: false, tc: true, tcCurva: false, caballito: false, frenoMotor: false, rapido: false, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
