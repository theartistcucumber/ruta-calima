import { curvaPar, ENCENDIDO, cierre } from './util.js';
// n9: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'n9', version: 1, real: false, referencia: null,
  motor: { arq: 'i3', texto: 'Tres cilindros en línea, 890 cm³', encendido: ENCENDIDO.i3, ralenti: 1250, corte: 11800, zonaRoja: 11400, kw: 87.5, rpmKw: 10000, nm: 93, rpmNm: 7000, par: curvaPar({ nm: 93, rpmNm: 7000, kw: 87.5, rpmKw: 10000, corte: 11800, bajo: 0.68, ralenti: 1250 }), inercia: 0.033, freno: [6.3, 15.8] },
  trans: { primaria: 1.68, final: cierre(10900, 225, 0.3149, 1.68, 0.96), marchas: [2.85, 2.13, 1.63, 1.3, 1.09, 0.96], rendimiento: 0.93, embrague: 181, antirrebote: 51, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 193, batalla: 1.43, lanzamiento: 24.8, avance: 0.108, del: 0.49, h: 0.63, inclinacion: 53 },
  susp: { del: { rec: 0.13, k: 18000, sag: 0.037, comp: 882, ext: 1674 }, tras: { rec: 0.12, k: 23500, sag: 0.037, comp: 1105, ext: 2186 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.43, m: 15.2 }, tras: { medida: '180/55 ZR17', R: 0.3149, I: 0.64, m: 18 }, goma: 'deportiva' },
  frenos: { del: 830, tras: 300, integral: 0 }, aero: { cda: 0.5, bajo: 0.41, sube: 0.045 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: true, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
