// Encuadres fijos para comparar siempre lo mismo: tramo, moto, cámara y luz. Se usa en el modo de prueba.
export const ENCUADRES = { avenida: ['c1', 0.62, 1.1, -1], paseo: ['c2', 0.45, 1.1, -1], costa: ['costera', 0.62, 2.5], puerto: ['puerto', 0.4, 2.2], lago: ['lago', 0.5, 2] };
export function encuadre(g, k, { estado = null, giro = 0, alto = 1.62, dist = 4.6, fov = 60, piloto = true, cuadros = 40, trafico = false } = {}) {
  const [id, f, lat, ida = 1] = Array.isArray(k) ? k : ENCUADRES[k], r = g.w.roads.find((q) => q.id === id), i = Math.floor((r.xs.length - 1) * f), yaw = Math.atan2(r.tx[i] * ida, r.tz[i] * ida), s = g.sim;
  g.hold = true; g.lockScale = true; g.ponerEstado(estado); g.ui.hud.hidden = true; s.place(r.xs[i] - r.tz[i] * lat * ida, r.zs[i] + r.tx[i] * lat * ida, yaw);
  const o = { x: s.x, y: s.y + 0.95, z: s.z, a: yaw + Math.PI + giro, d: dist, e: Math.asin(Math.min(0.9, (alto - 0.95) / dist)), spin: 0, fov }; g.rig.orbit = o; g.rig.fov = fov;
  for (let n = 0; n < cuadros; n++) { g.rider.root.visible = piloto; if (!trafico) g.traffic.clear(s, 220); if (n < cuadros - 12) g.rig.cut(); g.tick(1 / 60, n > cuadros - 14); } return [id, +s.x.toFixed(1), +s.z.toFixed(1), g.estado, g.clock()];
}
export const suelta = (g) => { g.rig.orbit = null; g.rig.cut(); g.ponerEstado(null); g.ui.hud.hidden = false; g.hold = false; g.lockScale = false; };
