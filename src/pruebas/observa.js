// Solo en desarrollo: cada 5 segundos deja en este PC un resumen de la partida (fluidez, caídas, avisos, errores).
// No se incluye en la versión compilada ni sale de localhost: lo recibe el servidor de Vite y lo escribe en node_modules/.cache/observa.jsonl
import { gfx } from '../gfx/core.js';
import { explica } from './telemetria.js';
export function observa(g) {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return; const t0 = performance.now(), T = () => +((performance.now() - t0) / 1000).toFixed(1); let q = null, est = '', seg = 0; const nuevo = () => (q = { dt: [], ev: [], v: [], max: {} }); nuevo();
  const ev = (...a) => q.ev.length < 60 && q.ev.push([T(), ...a]); addEventListener('error', (e) => ev('error', String(e.message).slice(0, 200))); addEventListener('unhandledrejection', (e) => ev('error', String(e.reason).slice(0, 200)));
  new MutationObserver((L) => { for (const m of L) for (const n of m.addedNodes) ev('aviso', n.textContent.slice(0, 100)); }).observe(document.querySelector('#toasts'), { childList: true });
  const caida = g.banco.caida; g.banco.caida = function (r) { const s = g.sim, k = q.v.slice(-3), R = caida.apply(this, arguments); ev('caida', r, Math.round(s.x), Math.round(s.z), k, s.avanzada ? explica(this.R, r)?.hechos : null); return R; };
  g.alPintar = (raw) => {
    const s = g.sim, i = g.input2 || {}, e = g.state + '/' + (g.ui.cur || '-') + (g.zona ? '/pista' : ''); if (e !== est) ev('pantalla', (est = e)); if (g.state !== 'play') return; q.dt.push(raw * 1000); if (raw > 0.04) ev('tiron', Math.round(raw * 1000), Math.round(s.x), Math.round(s.z));
    for (const [n, v] of [['kmh', s.v * 3.6], ['gas', i.gas], ['fd', i.brake], ['ft', i.hand], ['incl', Math.abs(s.lean) * 57.3]]) if (v > (q.max[n] || 0)) q.max[n] = +v.toFixed(2); const t = T(); if (t - seg >= 1) { seg = t; q.v.push([t, Math.round(s.v * 3.6), s.mot?.marcha, +(i.gas || 0).toFixed(1), +(i.brake || 0).toFixed(1), +(i.hand || 0).toFixed(1), +(i.steer || 0).toFixed(1), Math.round(s.lean * 57.3), s.surf, Math.round(s.x), Math.round(s.z), i.wheelie ? 1 : 0, Math.round((s.wheeling || 0) * 57.3), g.input.pad ? 'mando' : 'teclado']); }
  };
  setInterval(() => {
    const D = q.dt.sort((a, b) => a - b), n = D.length, p = (x) => +(D[Math.min(n - 1, Math.floor(n * x))] || 0).toFixed(1), o = { t: T(), nav: (navigator.userAgent.match(/(Claude|Electron|Chrome|Firefox)\/[\d]+/) || [''])[0], foco: document.hasFocus(), estado: est, moto: g.cfg.id, perfil: g.aj.pilotaje.perfil, ayudas: g.aj.pilotaje.perfil === 'personal' ? g.aj.pilotaje.ajustes : undefined, graf: g.aj.graficos.perfil, ajustes: g.aj.graficos.propio, escala: +g.scale.toFixed(2), lienzo: [gfx.renderer.domElement.width, gfx.renderer.domElement.height], gpu: gfx.gpu, horaJuego: +g.sky.hour.toFixed(1), mando: g.input.mandos.nombre(), audio: g.audio.c?.state, fps: n ? Math.round(1000 / (D.reduce((a, b) => a + b, 0) / n)) : 0, p95: p(0.95), peor: +(D[n - 1] || 0).toFixed(1), max: q.max, v: q.v, ev: q.ev }; nuevo();
    fetch('/__observa', { method: 'POST', body: JSON.stringify(o), keepalive: true }).catch(() => {});
  }, 5000);
}
