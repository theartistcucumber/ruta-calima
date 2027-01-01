// Genera las fichas de las ocho motos de diseño propio (una por archivo). Uso: node tools/fichas-propias.mjs (sobrescribe las ocho)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/bikes/fichas');
const SP = { a: [2.6, 2.09, 1.76, 1.52, 1.36, 1.24], p: [2.85, 2.13, 1.63, 1.3, 1.09, 0.96], t: [2.44, 1.71, 1.32, 1.08, 0.92, 0.79] };
const L = [
  ['fuga', 'i4', 'Cuatro cilindros en línea, 999 cm³', 1300, 14500, 14000, 157.4, 13500, 113, 12400, 0.55, 0.028, 1.65, SP.a, [13800, 299], 199, 1.42, 24, 0.1, 0.51, 0.61, 58, [0.12, 20500, 0.033, 0.125, 27500, 0.033], ['120/70 ZR17', 0.3, 0.4, 14.5, '200/55 ZR17', 0.3259, 0.67, 18.5, 'deportiva'], [980, 250], [0.41, 0.32, -0.03], [1, 1, 1, 1, 1, 1, 1, 1]],
  ['ss7', 'p2', 'Bicilíndrico en paralelo a 270°, 755 cm³', 1350, 10800, 10400, 69.9, 10000, 72, 8000, 0.66, 0.034, 1.85, SP.p, [9900, 235], 189, 1.42, 24.1, 0.099, 0.5, 0.62, 55, [0.12, 18500, 0.036, 0.13, 24000, 0.037], ['120/70 ZR17', 0.3, 0.43, 15.2, '180/55 ZR17', 0.3149, 0.64, 18, 'deportiva'], [820, 280], [0.42, 0.34, 0], [1, 1, 1, 0, 1, 0, 1, 1]],
  ['toro', 'p2', 'Bicilíndrico en paralelo a 270°, 947 cm³', 1400, 10800, 10400, 90.5, 9500, 103, 6750, 0.68, 0.037, 1.8, SP.p, [9900, 238], 190, 1.43, 24.3, 0.099, 0.49, 0.635, 54, [0.14, 18000, 0.038, 0.15, 23500, 0.04], ['120/70 ZR17', 0.3, 0.43, 15.2, '180/55 ZR17', 0.3149, 0.64, 18, 'deportiva'], [860, 300], [0.5, 0.41, 0.04], [1, 1, 1, 1, 1, 1, 0, 1]],
  ['n9', 'i3', 'Tres cilindros en línea, 890 cm³', 1250, 11800, 11400, 87.5, 10000, 93, 7000, 0.68, 0.033, 1.68, SP.p, [10900, 225], 193, 1.43, 24.8, 0.108, 0.49, 0.63, 53, [0.13, 18000, 0.037, 0.12, 23500, 0.037], ['120/70 ZR17', 0.3, 0.43, 15.2, '180/55 ZR17', 0.3149, 0.64, 18, 'deportiva'], [830, 300], [0.5, 0.41, 0.045], [1, 1, 1, 1, 1, 1, 1, 1]],
  ['travesia', 'boxer', 'Dos cilindros opuestos, 1.300 cm³', 1100, 9000, 8700, 106.6, 7750, 149, 6500, 0.74, 0.062, 1.65, SP.t, [8500, 222], 240, 1.54, 25.5, 0.112, 0.485, 0.68, 46, [0.21, 14500, 0.055, 0.22, 20500, 0.06], ['120/70 R19', 0.3253, 0.56, 18, '170/60 R17', 0.3179, 0.74, 22, 'mixta'], [900, 340], [0.58, 0.48, 0.055], [1, 1, 1, 1, 1, 1, 1, 1]],
  ['duna', 'p2', 'Bicilíndrico en paralelo a 270°, 889 cm³', 1400, 9800, 9400, 77.2, 8000, 100, 6500, 0.7, 0.038, 1.8, SP.p, [9100, 200], 200, 1.54, 26.3, 0.11, 0.47, 0.71, 47, [0.24, 11500, 0.07, 0.24, 17000, 0.075], ['90/90-21', 0.3477, 0.56, 16.5, '150/70 R18', 0.3336, 0.7, 19.5, 'mixta'], [760, 330], [0.57, 0.48, 0.05], [1, 1, 1, 1, 1, 1, 1, 1]],
  ['urbia', 's1', 'Monocilíndrico, 125 cm³', 1700, 9700, 9200, 10.3, 8500, 12, 6500, 0.72, 0.011, 1, [1], [9000, 103], 131, 1.35, 26.5, 0.09, 0.42, 0.6, 41, [0.09, 12500, 0.032, 0.09, 19000, 0.032], ['110/70-12', 0.2294, 0.18, 9.5, '120/70-12', 0.2364, 0.21, 14, 'carretera'], [300, 170], [0.56, 0.5, 0.03], [1, 0, 0, 0, 0, 0, 0, 0]],
  ['tmaxi', 'p2', 'Bicilíndrico en paralelo a 270°, 562 cm³', 1250, 8200, 7900, 35.3, 7500, 55, 5250, 0.72, 0.034, 1, [1], [7800, 164], 218, 1.57, 26, 0.098, 0.46, 0.6, 44, [0.12, 15500, 0.04, 0.117, 23000, 0.04], ['120/70 R15', 0.2745, 0.36, 14.5, '160/60 R15', 0.2865, 0.52, 19, 'carretera'], [690, 330], [0.56, 0.48, 0.035], [1, 0, 1, 0, 0, 0, 0, 1]],
];
for (const [id, arq, texto, ral, corte, roja, kw, rpmKw, nm, rpmNm, bajo, ine, prim, mar, cie, masa, wb, lz, av, del, h, inc, s, r, fr, ae, eq] of L) {
  const cvt = mar.length === 1, cc = nm; const t = `import { curvaPar, ENCENDIDO, cierre } from './util.js';
// ${id}: moto ficticia de diseño propio. No representa a ningún modelo real, así que todas sus cifras son decisiones de diseño.
export default {
  id: '${id}', version: 1, real: false, referencia: null,
  motor: { arq: '${arq}', texto: '${texto}', encendido: ENCENDIDO.${arq}, ralenti: ${ral}, corte: ${corte}, zonaRoja: ${roja}, kw: ${kw}, rpmKw: ${rpmKw}, nm: ${nm}, rpmNm: ${rpmNm}, par: curvaPar({ nm: ${nm}, rpmNm: ${rpmNm}, kw: ${kw}, rpmKw: ${rpmKw}, corte: ${corte}, bajo: ${bajo}, ralenti: ${ral} }), inercia: ${ine}, freno: [${(3 + cc * 0.035).toFixed(1)}, ${(cc * (arq === 'i4' ? 0.2 : 0.17)).toFixed(1)}] },
  trans: { ${cvt ? `variador: [${id === 'urbia' ? '21, 7.7' : '13.5, 4.9'}], acople: ${id === 'urbia' ? '[2900, 4300]' : '[1700, 2900]'}, ` : ''}primaria: ${prim}, final: ${cvt ? 1 : `cierre(${cie[0]}, ${cie[1]}, ${r[5]}, ${prim}, ${mar.at(-1)})`}, marchas: [${mar.join(', ')}], rendimiento: ${cvt ? 0.86 : id === 'travesia' ? 0.92 : 0.93}, embrague: ${Math.round(nm * 1.95)}, antirrebote: ${Math.round(nm * 0.55)}, corteMs: ${cvt ? 0 : 60}, golpeMs: 95 },
  chasis: { masa: ${masa}, batalla: ${wb}, lanzamiento: ${lz}, avance: ${av}, del: ${del}, h: ${h}, inclinacion: ${inc} },
  susp: { del: { rec: ${s[0]}, k: ${s[1]}, sag: ${s[2]}, comp: ${Math.round(s[1] * 0.049)}, ext: ${Math.round(s[1] * 0.093)} }, tras: { rec: ${s[3]}, k: ${s[4]}, sag: ${s[5]}, comp: ${Math.round(s[4] * 0.047)}, ext: ${Math.round(s[4] * 0.093)} } },
  ruedas: { del: { medida: '${r[0]}', R: ${r[1]}, I: ${r[2]}, m: ${r[3]} }, tras: { medida: '${r[4]}', R: ${r[5]}, I: ${r[6]}, m: ${r[7]} }, goma: '${r[8]}' },
  frenos: { del: ${fr[0]}, tras: ${fr[1]}, integral: ${id === 'travesia' ? 0.35 : id === 'urbia' ? 0.5 : 0} }, aero: { cda: ${ae[0]}, bajo: ${ae[1]}, sube: ${ae[2]} },
  equipo: { ${['abs', 'absCurva', 'tc', 'tcCurva', 'caballito', 'frenoMotor', 'rapido', 'modos'].map((k, i) => `${k}: ${!!eq[i]}`).join(', ')} },
  origen: { 'Todas las cifras': ['P', '', 'Moto ficticia sin modelo real detrás'] },
};
`; fs.writeFileSync(path.join(D, id + '.js'), t);
}
