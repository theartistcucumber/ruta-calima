// Mando: elige el que se está usando de verdad, traduce los que no siguen el orden estándar y recorre los menús.
// Programas como DS4Windows crean un segundo mando virtual: el primero de la lista puede ser justo el que no responde.
const SONY = /054c|dualsense|dualshock|playstation/i;
const XBOX = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Vista', 'Menú', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'Guía', 'Panel'], PLAY = ['Cruz', 'Círculo', 'Cuadrado', 'Triángulo', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'Cruceta ↑', 'Cruceta ↓', 'Cruceta ←', 'Cruceta →', 'PS', 'Panel táctil'];
const CRUDO = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11, -1, -1, -1, -1, 12, 13]; // mando de Sony sin traducir: posición de cada botón estándar
const val = (b) => (b ? Math.max(b.value || 0, b.pressed ? 1 : 0) : 0);
export function normal(p) { // siempre 18 botones y 4 ejes, en el orden estándar de los navegadores
  const e = p.axes, B = p.buttons; if (p.mapping === 'standard') return { b: Array.from({ length: 18 }, (_, i) => (i === 6 || i === 7 ? B[i]?.value || 0 : val(B[i]))), a: [e[0] || 0, e[1] || 0, e[2] || 0, e[3] || 0] };
  const s = SONY.test(p.id), b = Array.from({ length: 18 }, (_, i) => val(B[s ? CRUDO[i] : i])); let a = [e[0] || 0, e[1] || 0, e[2] || 0, e[3] || 0];
  if (s && e.length >= 6) { a = [e[0], e[1], e[2], e[5]]; for (const [i, k] of [[6, 3], [7, 4]]) if (b[i]) b[i] = Math.max(0.05, (e[k] + 1) / 2); }
  if (e.length > 9) { const n = (e[9] + 1) * 3.5, r = Math.round(n); if (e[9] <= 1.05 && Math.abs(n - r) < 0.12) { b[12] = +[7, 0, 1].includes(r); b[15] = +[1, 2, 3].includes(r); b[13] = +[3, 4, 5].includes(r); b[14] = +[5, 6, 7].includes(r); } }
  return { b, a };
}
export class Mandos {
  constructor() { this.fotos = {}; this.i = -1; this.bloqueado = false; this.actual = null; }
  lee(t = performance.now()) {
    let L; try { L = navigator.getGamepads?.() || []; this.bloqueado = false; } catch { this.bloqueado = true; return (this.actual = null); }
    const hay = []; for (const p of L) {
      if (!p || p.connected === false) continue; const m = normal(p), v = [...m.b, ...m.a], q = this.fotos[p.index]; if (!q || q.id !== p.id) this.fotos[p.index] = { id: p.id, v, t: m.b.some((x) => x > 0.5) ? t : -1e9 }; else if (v.some((x, k) => Math.abs(x - q.v[k]) > 0.25)) { q.v = v; q.t = t; }
      hay.push({ p, ...m, i: p.index, t: this.fotos[p.index].t });
    }
    let c = hay.find((h) => h.i === this.i); const o = hay.filter((h) => h !== c).sort((a, b) => b.t - a.t || (b.p.mapping === 'standard') - (a.p.mapping === 'standard'))[0]; if (o && (!c || o.t > c.t + 400)) c = o; // solo cambia si el otro se mueve y este no
    this.i = c ? c.i : -1; this.actual = c || null; this.vistos = hay.length; return this.actual;
  }
  nombre() { return this.actual ? this.actual.p.id.replace(/\s*\(.*\)\s*$/, '').trim() || 'Mando' : ''; }
  boton(i, modo = 'auto') { return ((modo === 'ps' || (modo !== 'xbox' && SONY.test(this.actual?.p.id || ''))) ? PLAY : XBOX)[i] || 'Botón ' + (i + 1); }
}
// Recorre botones, deslizadores y listas del panel abierto. También lo usan las flechas del teclado
export class Menus {
  constructor(g) { this.g = g; this.prev = []; this.rep = 0; this.dir = ''; this.foco = {}; }
  lista() { return [...this.g.ui.el.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled)')].filter((e) => e.offsetParent !== null || e.getClientRects().length); }
  clave(e) { return e.id || (e.dataset.a ? e.dataset.a + ':' + (e.dataset.v ?? '') : ''); }
  pon(e) { if (!e) return; document.body.classList.add('conmando'); this.g.ui.el.querySelector('.foco')?.classList.remove('foco'); e.classList.add('foco'); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); this.foco[this.g.ui.cur] = this.clave(e); }
  // Tras redibujar un panel, el foco vuelve a donde estaba
  vuelve() { const L = this.lista(), k = this.foco[this.g.ui.cur]; this.pon((k && L.find((e) => this.clave(e) === k)) || L.find((e) => e.dataset.foco !== undefined) || L.find((e) => e.matches('.opt.on')) || L.find((e) => !e.closest('.tabs')) || L[0]); }
  activo() { const e = document.activeElement; return e && this.g.ui.el.contains(e) && e !== this.g.ui.el && e.matches('button,input,select') ? e : null; }
  mueve(d) {
    const a = this.activo(); if (!a) return this.vuelve(); const h = d === 'izq' ? -1 : d === 'der' ? 1 : 0;
    if (h && a.type === 'range') { const s = +a.step || 0.01, n = Math.max(1, Math.round((a.max - a.min) / s / 20)); a.value = +a.value + h * n * s; this.avisa(a); return; } if (h && a.tagName === 'SELECT') { const i = Math.min(a.options.length - 1, Math.max(0, a.selectedIndex + h)); if (i !== a.selectedIndex) { a.selectedIndex = i; this.avisa(a); } return; }
    const L = this.lista(), S = a.closest('.scroll,.tabs'), q = a.getBoundingClientRect(), cx = q.x + q.width / 2, cy = q.y + q.height / 2, v = d === 'sube' ? -1 : d === 'baja' ? 1 : 0; let m = null, b = 1e9;
    for (const zona of [true, false]) { for (const e of L) {
      const Z = e.closest('.scroll,.tabs'); if (e === a || (zona ? Z !== S : Z === S)) continue; const r = e.getBoundingClientRect(); let x = r.x + r.width / 2, y = r.y + r.height / 2; if (!zona && Z) { const R = Z.getBoundingClientRect(); if (y < R.top || y > R.bottom) continue; }
      const dx = Math.max(0, Math.max(r.left - q.right, q.left - r.right)), dy = Math.max(0, Math.max(r.top - q.bottom, q.top - r.bottom)), av = h ? (x - cx) * h : (y - cy) * v; if (av < 4 || (h ? dy > r.height || (dy > 0 && Math.min(r.right, q.right) - Math.max(r.left, q.left) > q.width * 0.5) : false)) continue; const c = (h ? Math.abs(x - cx) + dy * 4 + Math.abs(y - cy) : Math.abs(y - cy) + dx * 2 + Math.abs(x - cx) * 0.15) - (!zona && v && e.matches('.btn:not(.alt)') ? 40 : 0); if (c < b) { b = c; m = e; }
    } if (m) break; }
    if (m) { this.pon(m); this.g.audio.on && this.g.audio.sfx('ui'); }
  }
  avisa(e) { const k = this.clave(e); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); if (!e.isConnected) { this.foco[this.g.ui.cur] = k; this.vuelve(); } }
  pestana(d) { const T = [...this.g.ui.el.querySelectorAll('.tabs button')], i = T.findIndex((t) => t.classList.contains('on')); if (i < 0) return; delete this.foco[this.g.ui.cur]; T[(i + d + T.length) % T.length].click(); }
  atras() { const g = this.g, b = g.ui.el.querySelector('[data-a=back]'); if (b) b.click(); else if (g.ui.cur !== 'menu' && g.state !== 'camp') g.pauseGame(); }
  tick(m, dt) { // m: { b, a } ya normalizado
    const p = this.prev, ya = (i) => m.b[i] > 0.5 && !(p[i] > 0.5), g = this.g; if (g.ui.cur === 'map') { g.ui.mapaMando?.(m, dt, ya(0)); if (ya(1)) this.atras(); this.prev = [...m.b]; return; }
    const x = m.a[0], y = m.a[1], d = m.b[12] > 0.5 || y < -0.6 ? 'sube' : m.b[13] > 0.5 || y > 0.6 ? 'baja' : m.b[14] > 0.5 || x < -0.6 ? 'izq' : m.b[15] > 0.5 || x > 0.6 ? 'der' : '';
    if (!d) this.dir = ''; else if (d !== this.dir) { this.dir = d; this.rep = 0.36; this.mueve(d); } else if ((this.rep -= dt) <= 0) { this.rep = 0.1; this.mueve(d); }
    const a = this.activo(), gas = a?.id === 'gasb'; if (ya(0)) { if (!a) this.vuelve(); else if (gas) a.dispatchEvent(new Event('pointerdown')); else if (a.tagName === 'SELECT') { a.selectedIndex = (a.selectedIndex + 1) % a.options.length; this.avisa(a); } else a.click(); } else if (gas && p[0] > 0.5 && !(m.b[0] > 0.5)) a.dispatchEvent(new Event('pointerup'));
    if (ya(1)) this.atras(); else if (ya(4)) this.pestana(-1); else if (ya(5)) this.pestana(1); this.prev = [...m.b];
  }
}
