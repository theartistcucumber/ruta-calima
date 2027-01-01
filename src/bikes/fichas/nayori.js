import { curvaPar, ENCENDIDO } from './util.js';
// Nayori N7: naked compacta ficticia. Magnitudes de referencia: Yamaha MT-07 2024 de potencia completa.
const YP = 'https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf', YM = 'https://manualslib.com/manual/837941/Yamaha-Mt-07.html?page=97', YU = 'https://yamahamotorsports.com/models/24-mt-07/specs';
export default {
  id: 'nayori', version: 1, real: false, referencia: 'Yamaha MT-07 (2024, potencia completa)',
  motor: { arq: 'p2', texto: 'Bicilíndrico en paralelo a 270°, 689 cm³', encendido: ENCENDIDO.p2, ralenti: 1350, corte: 10200, zonaRoja: 9800, kw: 54, rpmKw: 8750, nm: 67, rpmNm: 6500, par: curvaPar({ nm: 67, rpmNm: 6500, kw: 54, rpmKw: 8750, corte: 10200, bajo: 0.7, forma: 1.8, ralenti: 1350 }), inercia: 0.036, freno: [6, 11] },
  trans: { primaria: 77 / 40, final: 43 / 16, marchas: [37 / 13, 34 / 16, 31 / 19, 26 / 20, 24 / 22, 27 / 28], rendimiento: 0.93, embrague: 135, antirrebote: 200, corteMs: 62, golpeMs: 110 },
  chasis: { masa: 184, batalla: 1.4, lanzamiento: 24.83, avance: 0.09, del: 0.485, h: 0.615, inclinacion: 49 },
  susp: { del: { rec: 0.13, k: 15500, sag: 0.04, comp: 720, ext: 1250 }, tras: { rec: 0.13, k: 21500, sag: 0.04, comp: 900, ext: 1650 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.45, m: 15.5 }, tras: { medida: '180/55 ZR17', R: 0.3149, I: 0.64, m: 18 }, goma: 'carretera' },
  frenos: { del: 700, tras: 330, integral: 0 }, aero: { cda: 0.51, bajo: 0.42, sube: 0.045 },
  equipo: { abs: true, absCurva: false, tc: false, tcCurva: false, caballito: false, frenoMotor: false, rapido: false, modos: false },
  origen: {
    'Potencia 54 kW a 8.750 rpm': ['F', YP], 'Par 67 Nm a 6.500 rpm': ['F', YP], 'Diámetro por carrera 80,0 × 68,6 mm': ['F', YP], 'Batalla 1.400 mm, avance 90 mm, recorridos 130 mm': ['F', YP], 'Discos de 298 y 245 mm': ['F', YP], 'Masa llena 184 kg': ['F', YU, '406 lb convertidas'], 'Relaciones de cambio, primaria 77/40 y final 43/16': ['R', YM, 'Manual del propietario sin año visible: contrastar con el de 2024'],
    'Cambio rápido': ['F', YP, 'La ficha dice «preparada para instalarlo»: no es de serie'], 'Control de tracción': ['E', '', 'No aparece en la ficha de 2024: se trata como ausente'], 'Curva completa de par': ['C', '', 'Interpolada entre los dos máximos publicados'], 'Régimen de corte y ralentí': ['E'], 'Inercias, centro de gravedad y muelles': ['E'], 'Área frontal (CdA)': ['E'],
  },
};
