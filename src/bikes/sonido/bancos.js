// Banco de sonido de cada moto: parámetros de la recreación, procedencia, tomas reales (ninguna todavía) y lista de lo que falta por grabar.
import { ENCENDIDO } from '../fichas/util.js';
import { FICHAS } from '../fichas/index.js';
import { cobertura } from './tomas.js';
export const ETIQUETA = { real: 'Grabación real del modelo', hibrido: 'Audio híbrido', provisional: 'Recreación provisional' };
// Tomas necesarias para sustituir la recreación por grabaciones autorizadas. canal: escape | admision | mecanica
export const TOMAS = [['arranque', 'Arranque en frío y en caliente', 1], ['ralenti', 'Ralentí estable', 1], ['vacio', 'Aceleración en vacío', 1], ['parcial', 'Carga parcial en banco, regímenes fijos', 1], ['plena', 'Plena carga en banco, regímenes fijos', 1], ['cerrado', 'Gas cerrado a régimen fijo', 1], ['retencion', 'Retención en marcha', 1], ['sube', 'Cambio ascendente', 0], ['baja', 'Reducción', 0], ['limitador', 'Limitador', 0], ['parada', 'Parada del motor', 0], ['paso', 'Paso exterior', 0]];
// Datos de cada toma real: { archivo, toma, canal, rpm, carga, util:[rpmMin,rpmMax], fuente, permiso, modelo, escape, micro }
// canal: escape · admision · mecanica · transmision · moto (la moto entera en una sola toma). Los archivos van en public/a/sonido/<moto>/
const B = {
  // tubos: longitud de colectores (m) · cola (m) · silenciador: corte (Hz) · cuerpo: resonancia grave (Hz) · admision: caja de aire (Hz) · abierto: 0 a 1
  i4: { colector: [0, 0, 0, 0], tubos: [0.62], cola: 0.44, reflejo: 0.52, silenciador: 2200, cuerpo: 165, admision: 285, valvulas: 5200, abierto: 0.55, petardeo: 0.05, dispar: [0, -0.07, 0.05, -0.04], dientes: 46, corona: 45, nEsc: 1, nAdm: 1, nVal: 0.9, nEng: 1, nTr: 1 },
  i3: { colector: [0, 0, 0], tubos: [0.7], cola: 0.5, reflejo: 0.55, silenciador: 2000, cuerpo: 140, admision: 240, valvulas: 4700, abierto: 0.6, petardeo: 0.08, dispar: [0, -0.1, 0.07], dientes: 44, corona: 45, nEsc: 1, nAdm: 1.15, nVal: 0.9, nEng: 1.2, nTr: 1 },
  p2: { colector: [0, 0], tubos: [0.82], cola: 0.6, reflejo: 0.6, silenciador: 1550, cuerpo: 98, admision: 205, valvulas: 4100, abierto: 0.5, petardeo: 0.07, dispar: [0, -0.12], dientes: 40, corona: 43, nEsc: 1.12, nAdm: 1, nVal: 0.85, nEng: 0.9, nTr: 1 },
  boxer: { colector: [0, 1], tubos: [0.95, 0.88], cola: 0.7, reflejo: 0.6, silenciador: 1350, cuerpo: 82, admision: 170, valvulas: 3600, abierto: 0.45, petardeo: 0.06, dispar: [0, -0.05], dientes: 36, corona: 32, nEsc: 1.12, nAdm: 0.9, nVal: 1.25, nEng: 0.7, nTr: 0.35 },
  s1: { colector: [0], tubos: [0.55], cola: 0.35, reflejo: 0.5, silenciador: 1650, cuerpo: 190, admision: 330, valvulas: 4300, abierto: 0.35, petardeo: 0.02, dispar: [0], dientes: 24, corona: 20, nEsc: 0.95, nAdm: 0.8, nVal: 1, nEng: 0.6, nTr: 0.8 },
  v4: { colector: [0, 0, 1, 1], tubos: [0.55, 0.74], cola: 0.4, reflejo: 0.5, silenciador: 2300, cuerpo: 118, admision: 250, valvulas: 5600, abierto: 0.72, petardeo: 0.11, dispar: [0.04, -0.05, 0.06, -0.08], dientes: 48, corona: 41, nEsc: 1.08, nAdm: 1.1, nVal: 1, nEng: 1.3, nTr: 1.05 },
};
const M = { // carácter de cada modelo sobre su arquitectura
  arvena: { silenciador: 2000, cuerpo: 172, admision: 300, abierto: 0.5 }, fuga: { tubos: [0.52], cola: 0.34, silenciador: 3000, cuerpo: 205, abierto: 0.85, petardeo: 0.13, admision: 330 },
  nayori: {}, ss7: { tubos: [0.74], silenciador: 1850, abierto: 0.62, cuerpo: 112 }, toro: { tubos: [0.9], cuerpo: 88, silenciador: 1750, abierto: 0.72, petardeo: 0.14 }, duna: { tubos: [0.98], cuerpo: 92, silenciador: 1450, admision: 185 }, tmaxi: { silenciador: 1100, abierto: 0.3, nAdm: 0.7, nTr: 0.8, corona: 60 },
  velsara: {}, n9: {}, travesia: {}, urbia: {},
};
export const BANCOS = Object.fromEntries(Object.values(FICHAS).map((f) => [f.id, { id: f.id, version: 1, tomas: [], procedencia: 'Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos.', permiso: 'No hace falta: no hay material de terceros', voz: { ...B[f.motor.arq], ...M[f.id], encendido: ENCENDIDO[f.motor.arq], corte: f.motor.corte } }]));
// Resuelve qué se oye: grabaciones si están y cargan; si falta alguna, la recreación provisional cubre el hueco y la etiqueta lo dice.
export async function cargarBanco(id, leer, banco = BANCOS[id]) {
  const b = banco || { ...BANCOS.fuga, id }, buenas = [], fallos = []; for (const t of b.tomas) { try { if (!t.permiso || !t.fuente) throw new Error('sin permiso o fuente'); const d = await leer(t); if (!d) throw new Error('vacía'); buenas.push({ ...t, datos: d }); } catch (e) { fallos.push({ toma: t.toma, archivo: t.archivo, motivo: e.message }); } }
  const hay = new Set(buenas.map((t) => t.toma)), nec = TOMAS.filter((t) => t[2]).map((t) => t[0]), m = (FICHAS[id] || FICHAS.fuga).motor, cubre = cobertura(buenas, m.ralenti, m.corte), estado = !hay.size ? 'provisional' : nec.every((n) => hay.has(n)) && Object.values(cubre).every((x) => x > 0.9) ? 'real' : 'hibrido';
  return { ...b, tomas: buenas, fallos, cubre, estado, etiqueta: ETIQUETA[estado], faltan: TOMAS.filter((t) => !hay.has(t[0])).map((t) => t[1]) };
}
