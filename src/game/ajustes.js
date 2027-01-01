// Preferencias de este dispositivo, separadas de la partida: pilotaje, sonido, mando, cámara y gráficos.
import { MEZCLA } from './audio.js';
import { PERFILES } from '../bikes/sim/piloto.js';
import { llave } from './llave.js';
const K = llave('ruta-calima-ajustes-v1');
export const DEF = () => ({
  v: 2, sonido: { ...MEZCLA },
  mando: { zona: 0.12, sens: 1, gatillo: 1, vib: 0.8, simbolos: 'auto', teclas: {}, pad: {} },
  camara: { vista: 5, rutas: {}, horizonte: 0.38, mirar: 0.5, fov: 57, fovCasco: 74, movimiento: 1 }, // rutas: altura, distancia, fov y anticipación de «Ruta elevada» en cada perfil de pilotaje
  pantalla: { premios: true }, juego: { pinchazos: 'normales' },
  pilotaje: { perfil: 'arcade', motos: {}, modo: {} },
  graficos: { perfil: null, propio: {} }, ayudas: { telemetria: false, linea: false, desarrollo: false },
});
const mezcla = (a, b) => { const o = Array.isArray(a) ? [...a] : { ...a }; for (const [k, v] of Object.entries(b || {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && o[k] && typeof o[k] === 'object' ? mezcla(o[k], v) : v; return o; };
export function cargarAjustes(partida) { // la partida anterior guardaba volumen y calidad: se copian una vez y no se borran de allí
  let s = null; try { s = JSON.parse(localStorage.getItem(K) || 'null'); } catch {} const a = mezcla(DEF(), s || {}); if (!s) { const v = partida?.settings; if (Number.isFinite(v?.vol)) a.sonido.general = v.vol; if (v?.quality) a.graficos.perfil = v.quality; a.migrado = !!partida?.garage?.length; } if (!PERFILES[a.pilotaje.perfil] && a.pilotaje.perfil !== 'clasico') a.pilotaje.perfil = 'arcade'; if (s && (s.v || 1) < 2) versionDos(a); return a;
}
// Versión 2: R3 pasa a ser solo el saludo. Se conservan los demás cambios que hubiera hecho cada cual
function versionDos(a) { const P = a.mando.pad; delete P.saludo; for (const k of Object.keys(P)) if (P[k] === 11) delete P[k]; const usados = new Set(Object.values(P).filter((i) => i !== null)); for (const [k, i] of [['embrague', 10], ['claxon', 14]]) if (!(k in P) && usados.has(i)) P[k] = null; a.v = 2; }
export function guardarAjustes(a) { try { localStorage.setItem(K, JSON.stringify(a)); } catch {} }
export const pilotajeDe = (a, id) => ({ perfil: a.pilotaje.perfil, ajustes: { ...(a.pilotaje.motos[id] || {}), ...(a.pilotaje.modo[id] ? { modo: a.pilotaje.modo[id] } : {}) } });
