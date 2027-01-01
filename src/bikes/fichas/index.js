// Registro de fichas: cada moto carga la suya por identificador. No importa nada de Three.js: también lo usan las pruebas en Node.
import arvena from './arvena.js'; import nayori from './nayori.js'; import velsara from './velsara.js'; import fuga from './fuga.js'; import ss7 from './ss7.js'; import toro from './toro.js'; import n9 from './n9.js'; import travesia from './travesia.js'; import duna from './duna.js'; import urbia from './urbia.js'; import tmaxi from './tmaxi.js';
export { ORIGEN, kwDe, parDe } from './util.js';
export const FICHAS = { arvena, nayori, velsara, fuga, ss7, toro, n9, travesia, duna, urbia, tmaxi };
export const ficha = (id) => FICHAS[id] || FICHAS.fuga;
// Reglajes que cambian algo real: clics de -5 a +5 sobre el valor de serie
export const REGLAJES = { preDel: ['Precarga delantera', 'mm', 2], compDel: ['Compresión delantera', '%', 9], extDel: ['Extensión delantera', '%', 9], preTras: ['Precarga trasera', 'mm', 2], compTras: ['Compresión trasera', '%', 9], extTras: ['Extensión trasera', '%', 9] };
export const DE_SERIE = () => ({ preDel: 0, compDel: 0, extDel: 0, preTras: 0, compTras: 0, extTras: 0 });
export const parA = (f, rpm) => { const P = f.motor.par, x = (rpm - P[0][0]) / 250; if (x <= 0) return P[0][1] * Math.max(0, rpm / P[0][0]); const i = Math.min(P.length - 2, x | 0), t = Math.min(1, x - i); return P[i][1] + (P[i + 1][1] - P[i][1]) * t; };
export const relacion = (f, marcha) => (f.trans.variador ? f.trans.variador[1] : f.trans.primaria * f.trans.final * f.trans.marchas[marcha - 1]);
