import { curvaPar, ENCENDIDO } from './util.js';
// Velsara Corsa 4: superdeportiva ficticia. Referencia: Ducati Panigale V4 de 1.103 cm³. La web de Ducati no permitió la lectura directa: datos marcados R salen del resumen de un buscador.
const DU = 'https://www.ducati.com/us/en/bikes/panigale/panigale-v4/engine', EN = 'Encargo del usuario';
export default {
  id: 'velsara', version: 1, real: false, referencia: 'Ducati Panigale V4 1.103 cm³ (generación por confirmar)',
  motor: { arq: 'v4', texto: 'V4 a 90° con encendidos agrupados, 1.103 cm³', encendido: ENCENDIDO.v4, ralenti: 1400, corte: 14300, zonaRoja: 13800, kw: 158.9, rpmKw: 13500, nm: 121, rpmNm: 11250, par: curvaPar({ nm: 121, rpmNm: 11250, kw: 158.9, rpmKw: 13500, corte: 14300, bajo: 0.56, forma: 1.45, ralenti: 1400 }), inercia: 0.027, contrarrotante: true, freno: [8, 27] },
  trans: { primaria: 1.8, final: 41 / 16, marchas: [36 / 15, 34 / 17, 33 / 19, 32 / 21, 30 / 22, 27 / 22], rendimiento: 0.93, embrague: 225, antirrebote: 55, corteMs: 45, golpeMs: 80 },
  chasis: { masa: 198, batalla: 1.469, lanzamiento: 24, avance: 0.098, del: 0.505, h: 0.615, inclinacion: 58 },
  susp: { del: { rec: 0.125, k: 20000, sag: 0.034, comp: 1050, ext: 1950 }, tras: { rec: 0.13, k: 27500, sag: 0.034, comp: 1300, ext: 2600 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.4, m: 14.5 }, tras: { medida: '200/60 ZR17', R: 0.3359, I: 0.68, m: 18.5 }, goma: 'deportiva' },
  frenos: { del: 980, tras: 250, integral: 0 }, aero: { cda: 0.42, bajo: 0.33, sube: -0.03 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: true, modos: true },
  origen: {
    'V4 a 90°, 1.103 cm³ y cigüeñal contrarrotante': ['R', DU], 'Encendidos en 0°, 90°, 290° y 380°': ['R', EN], 'Primaria 1,80, seis marchas y 41/16': ['R', DU, 'El desarrollo final cambia según la generación'], 'Potencia 216 CV a 13.500 rpm': ['R', DU], 'Par 121 Nm a 11.250 rpm': ['E'], 'Masa, batalla y geometría': ['E'], 'Curva completa de par': ['C'], 'Inercias, muelles y aerodinámica': ['E'],
  },
};
