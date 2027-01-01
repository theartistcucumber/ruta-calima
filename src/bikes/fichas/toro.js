import { curvaPar, ENCENDIDO, cierre } from './util.js';
// toro: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'toro', version: 1, real: false, referencia: null,
  motor: { arq: 'p2', texto: 'Bicilíndrico en paralelo a 270°, 947 cm³', encendido: ENCENDIDO.p2, ralenti: 1400, corte: 10800, zonaRoja: 10400, kw: 90.5, rpmKw: 9500, nm: 103, rpmNm: 6750, par: curvaPar({ nm: 103, rpmNm: 6750, kw: 90.5, rpmKw: 9500, corte: 10800, bajo: 0.68, ralenti: 1400 }), inercia: 0.037, freno: [6.6, 17.5] },
  trans: { primaria: 1.8, final: cierre(9900, 238, 0.3149, 1.8, 0.96), marchas: [2.85, 2.13, 1.63, 1.3, 1.09, 0.96], rendimiento: 0.93, embrague: 201, antirrebote: 57, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 190, batalla: 1.43, lanzamiento: 24.3, avance: 0.099, del: 0.49, h: 0.635, inclinacion: 54 },
  susp: { del: { rec: 0.14, k: 18000, sag: 0.038, comp: 882, ext: 1674 }, tras: { rec: 0.15, k: 23500, sag: 0.04, comp: 1105, ext: 2186 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.43, m: 15.2 }, tras: { medida: '180/55 ZR17', R: 0.3149, I: 0.64, m: 18 }, goma: 'deportiva' },
  frenos: { del: 860, tras: 300, integral: 0 }, aero: { cda: 0.5, bajo: 0.41, sube: 0.04 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: false, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
