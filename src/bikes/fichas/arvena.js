import { curvaPar, ENCENDIDO } from './util.js';
// Arvena GT 1000: crossover deportiva ficticia. Magnitudes de referencia: BMW S 1000 XR 2024 (solo datos técnicos públicos).
const NP = 'https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr', NE = 'https://newsroom.bmwgroup.com/emea/es/bmw-motorrad-presenta-la-nueva-bmw-s-1000-xr';
export default {
  id: 'arvena', version: 1, real: false, referencia: 'BMW S 1000 XR (2024)',
  motor: { arq: 'i4', texto: 'Cuatro cilindros en línea, 999 cm³', encendido: ENCENDIDO.i4, ralenti: 1250, corte: 12000, zonaRoja: 11500, kw: 125, rpmKw: 11000, nm: 114, rpmNm: 9250, par: curvaPar({ nm: 114, rpmNm: 9250, kw: 125, rpmKw: 11000, corte: 12000, bajo: 0.62, forma: 1.5 }), inercia: 0.031, freno: [7, 21] },
  trans: { primaria: 1.652, final: 2.647, marchas: [2.647, 2.091, 1.727, 1.476, 1.304, 1.167], rendimiento: 0.93, embrague: 215, antirrebote: 62, corteMs: 58, golpeMs: 95 },
  chasis: { masa: 227, batalla: 1.552, lanzamiento: 24.9, avance: 0.117, del: 0.485, h: 0.655, inclinacion: 50 },
  susp: { del: { rec: 0.15, k: 18500, sag: 0.042, comp: 900, ext: 1750 }, tras: { rec: 0.15, k: 24500, sag: 0.044, comp: 1150, ext: 2300 } },
  ruedas: { del: { medida: '120/70 ZR17', R: 0.3, I: 0.46, m: 16.5 }, tras: { medida: '190/55 ZR17', R: 0.3204, I: 0.72, m: 20 }, goma: 'carretera' },
  frenos: { del: 860, tras: 330, integral: 0.35 }, aero: { cda: 0.5, bajo: 0.43, sube: 0.05 },
  equipo: { abs: true, absCurva: true, tc: true, tcCurva: true, caballito: true, frenoMotor: true, rapido: false, modos: true },
  origen: {
    'Potencia 125 kW a 11.000 rpm': ['F', NE], 'Par 114 Nm a 9.250 rpm': ['F', NE], 'Cilindrada 999 cm³': ['F', NP], 'Relación primaria y seis marchas': ['F', NP], 'Relación final 2,647': ['F', NP, 'La nota la publica igual que la primera marcha; coincide con un 45/17'], 'Masa en orden de marcha 227 kg': ['F', NP, '500 lb convertidas'], 'Batalla 1.552 mm, lanzamiento 24,9°, avance 117 mm': ['F', NP], 'Suspensión 150/150 mm y neumáticos': ['F', NP],
    'Control de tracción, ABS en curva y freno motor de serie': ['F', NP], 'Cambio rápido': ['F', NP, 'Opcional en el paquete Premium: se monta en el taller'], 'Curva completa de par': ['C', '', 'Interpolada entre los dos máximos publicados'], 'Régimen de corte 12.000 rpm y ralentí': ['E'], 'Inercias, centro de gravedad y muelles': ['E'], 'Área frontal (CdA)': ['E'],
  },
};
