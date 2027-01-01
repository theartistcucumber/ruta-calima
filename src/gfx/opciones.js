// Opciones gráficas: tres perfiles y ajustes sueltos. Cada opción cambia algo de verdad; las marcadas con «carga» necesitan volver a abrir el juego.
import { gfx, QUALITY } from './core.js';
import { post, resize } from './post.js';
export const PERFIL = { bajo: 'Equipo modesto', medio: 'Rendimiento', alto: 'Alto', ultra: 'Ultra' };
// clave: [nombre, valores, explicación, carga]
export const OPC = {
  escala: ['Resolución interna', { 0.6: '60 %', 0.7: '70 %', 0.85: '85 %', 1: '100 %, nativa', 1.25: '125 %' }],
  dinamica: ['Bajar la resolución si no llega', { 1: 'Sí', 0: 'No' }],
  fps: ['Límite de imágenes por segundo', { 0: 'Sin límite', 120: '120', 60: '60', 30: '30' }],
  sombras: ['Sombras', { 1024: 'Bajas', 1536: 'Medias', 2048: 'Altas', 3072: 'Muy altas' }],
  alcance: ['Distancia de las sombras', { 160: '160 m', 260: '260 m', 420: '420 m', 620: '620 m' }],
  reflejos: ['Reflejos en el suelo mojado', { 0: 'Solo cielo', 1: 'Normales', 2: 'Precisos' }],
  ao: ['Sombra de contacto', { 0: 'No', Performance: 'Rápida', Medium: 'Media', High: 'Alta' }],
  rayos: ['Rayos de sol', { 0: 'No', 1: 'Sí' }],
  desenfoque: ['Desenfoque de movimiento', { 0: 'No', 0.5: 'Suave', 1: 'Normal' }],
  bloom: ['Resplandor de las luces', { 0: 'No', 0.5: 'Suave', 1: 'Normal' }],
  arboles: ['Distancia de los árboles', { 70: '70 m', 105: '105 m', 150: '150 m', 210: '210 m' }],
  densidad: ['Cantidad de vegetación', { 0.55: 'Baja', 0.8: 'Media', 1: 'Alta' }, 1],
  texturas: ['Texturas', { 512: 'Medias', 1024: 'Altas', 2048: 'Muy altas' }, 1],
  grano: ['Grano de película', { 0: 'No', 1: 'Sí' }], vineta: ['Viñeta', { 0: 'No', 1: 'Sí' }],
};
export const DE_PERFIL = {
  bajo: { escala: 0.7, dinamica: 1, fps: 0, sombras: 1024, alcance: 160, reflejos: 0, ao: 0, rayos: 0, desenfoque: 0, bloom: 0.5, arboles: 70, densidad: 0.55, texturas: 512, grano: 0, vineta: 0 },
  medio: { escala: 0.85, dinamica: 1, fps: 0, sombras: 1536, alcance: 260, reflejos: 1, ao: 'Performance', rayos: 0, desenfoque: 0.5, bloom: 1, arboles: 105, densidad: 0.8, texturas: 1024, grano: 0, vineta: 0 },
  alto: { escala: 1, dinamica: 1, fps: 0, sombras: 2048, alcance: 420, reflejos: 1, ao: 'Medium', rayos: 1, desenfoque: 0.5, bloom: 1, arboles: 150, densidad: 1, texturas: 1024, grano: 0, vineta: 0 },
  ultra: { escala: 1.25, dinamica: 1, fps: 0, sombras: 2048, alcance: 620, reflejos: 2, ao: 'High', rayos: 1, desenfoque: 1, bloom: 1, arboles: 210, densidad: 1, texturas: 2048, grano: 0, vineta: 0 },
};
const num = (v) => (v !== '' && !isNaN(+v) ? +v : v);
export const efectivo = (p, propio) => { const o = { ...DE_PERFIL[p] }; for (const [k, v] of Object.entries(propio || {})) if (OPC[k] && String(v) in OPC[k][1]) o[k] = num(v); return o; };
// Antes de crear el renderer: fija lo que solo se puede elegir al arrancar
export function alArrancar(p, propio) { const e = (gfx.o = efectivo(p, propio)), q = (gfx.q = { ...QUALITY[p] }); q.shadow = e.sombras; q.far = e.alcance; q.treeR = e.arboles; q.treeDensity = e.densidad; q.tex = e.texturas; gfx.arranque = { p, densidad: e.densidad, texturas: e.texturas }; }
export function aplicar(propio, p = gfx.qName) {
  const e = (gfx.o = efectivo(p, propio)), q = gfx.q, c = gfx.csm; q.treeR = e.arboles; if (q.shadow !== e.sombras) { q.shadow = c.shadowMapSize = e.sombras; for (const l of c.lights) { l.shadow.mapSize.set(e.sombras, e.sombras); l.shadow.map?.dispose(); l.shadow.map = null; } } if (q.far !== e.alcance) { q.far = c.maxFar = e.alcance; } c.updateFrustums();
  post.aplicar?.(e); resize(innerWidth, innerHeight, gfx.dyn || 1);
}
export const hayQueRecargar = (p, propio) => { const e = efectivo(p, propio), a = gfx.arranque; return !a || a.p !== p || a.densidad !== e.densidad || a.texturas !== e.texturas; };
export function resoluciones() { const r = gfx.renderer, d = window.devicePixelRatio || 1; return { interna: [r.domElement.width, r.domElement.height], salida: [Math.round(innerWidth * d), Math.round(innerHeight * d)] }; }
