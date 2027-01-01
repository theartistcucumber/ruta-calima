import { curvaPar, ENCENDIDO, cierre } from './util.js';
// ss7: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: 'ss7', version: 1, real: false, referencia: null,
  motor: { arq: 'p2', texto: 'Bicilíndrico en paralelo a 270°, 755 cm³', encendido: ENCENDIDO.p2, ralenti: 1350, corte: 10800, zonaRoja: 10400, kw: 69.9, rpmKw: 10000, nm: 72, rpmNm: 8000, par: curvaPar({ nm: 72, rpmNm: 8000, kw: 69.9, rpmKw: 10000, corte: 10800, bajo: 0.66, ralenti: 1350 }), inercia: 0.034, freno: [5.5, 12.2] },
  trans: { primaria: 1.85, final: cierre(9900, 235, 0.3149, 1.85, 0.96), marchas: [2.85, 2.13, 1.63, 1.3, 1.09, 0.96], rendimiento: 0.93, embrague: 140, antirrebote: 40, corteMs: 60, golpeMs: 95 },
  chasis: { masa: 189, batalla: 1.42, lanzamiento: 24.1, avance: 0.099, del: 0.5, h: 0.62, inclinacion: 55 },
  susp: { del: { rec: 0.12, k: 18500, sag: 0.036, comp: 907, ext: 1721 }, tras: { rec: 0.13, k: 24000, sag: 0.037, comp: 1128, ext: 2232 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.43, m: 15.2 }, tras: { medida: '180/55 ZR17', R: 0.3149, I: 0.64, m: 18 }, goma: 'deportiva' },
  frenos: { del: 820, tras: 280, integral: 0 }, aero: { cda: 0.42, bajo: 0.34, sube: 0 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: false, caballito: true, frenoMotor: false, rapido: true, modos: true },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
