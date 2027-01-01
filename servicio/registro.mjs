// Registro en disco del servicio. Cada transacción es una sola línea del diario: o se escribe entera o no ha ocurrido.
// Al arrancar se lee la última copia completa y se repiten las líneas posteriores; una línea cortada por un apagón se descarta.
import fs from 'node:fs'; import path from 'node:path';
export class Registro {
  constructor(dir, tablas) {
    this.dir = dir; fs.mkdirSync(dir, { recursive: true }); this.foto = path.join(dir, 'comunidad.json'); this.diario = path.join(dir, 'comunidad.log'); this.n = 0; this.T = Object.fromEntries(tablas.map((t) => [t, new Map()])); this.lineas = 0;
    if (fs.existsSync(this.foto)) { const o = JSON.parse(fs.readFileSync(this.foto, 'utf8')); this.n = o.n; for (const [t, L] of Object.entries(o.t)) if (this.T[t]) this.T[t] = new Map(L); }
    if (fs.existsSync(this.diario)) { const B = fs.readFileSync(this.diario, 'utf8'); let ok = 0; for (const l of B.split('\n')) { if (!l) { ok += 1; continue; } let o; try { o = JSON.parse(l); } catch { break; } if (o.n > this.n) { this.aplica(o.w); this.n = o.n; } ok += Buffer.byteLength(l) + 1; } if (ok < Buffer.byteLength(B)) fs.truncateSync(this.diario, ok); }
    this.compacta();
  }
  aplica(W) { for (const [t, k, v] of W) v === null ? this.T[t].delete(k) : this.T[t].set(k, v); }
  // copia completa: archivo nuevo, volcado a disco y cambio de nombre. Si se corta a medias vale la anterior con su diario
  compacta() { fs.closeSync(this.fd ?? fs.openSync(this.diario, 'a')); const tmp = this.foto + '.tmp', f = fs.openSync(tmp, 'w'); fs.writeSync(f, JSON.stringify({ n: this.n, t: Object.fromEntries(Object.entries(this.T).map(([t, M]) => [t, [...M]])) })); fs.fsyncSync(f); fs.closeSync(f); fs.renameSync(tmp, this.foto); fs.writeFileSync(this.diario, ''); this.fd = fs.openSync(this.diario, 'a'); this.lineas = 0; }
  lee(t, k) { return this.T[t].get(k); }
  *todo(t) { yield* this.T[t].values(); }
  // fn lee y escribe sobre un borrador. Si lanza un error, o el disco falla, no cambia nada
  tx(fn) {
    const W = new Map(), id = (t, k) => t + '\0' + k; const b = { lee: (t, k) => { const q = id(t, k); if (W.has(q)) return W.get(q)[2]; const v = this.T[t].get(k); if (v === undefined) return undefined; const c = structuredClone(v); W.set(q, [t, k, c, true]); return c; }, pon: (t, k, v) => (W.set(id(t, k), [t, k, v]), v), quita: (t, k) => W.set(id(t, k), [t, k, null]) };
    const r = fn(b), L = [...W.values()].filter(([t, k, v, leido]) => !leido || JSON.stringify(v) !== JSON.stringify(this.T[t].get(k))).map(([t, k, v]) => [t, k, v]);
    if (L.length) { this.escribe(JSON.stringify({ n: this.n + 1, w: L }) + '\n'); this.n++; this.aplica(L); if (++this.lineas > 3000) this.compacta(); } return r;
  }
  escribe(s) { const antes = fs.fstatSync(this.fd).size; try { fs.writeSync(this.fd, s); fs.fsyncSync(this.fd); } catch (e) { try { fs.ftruncateSync(this.fd, antes); } catch {} throw e; } }
  cierra() { if (this.fd !== undefined) { fs.closeSync(this.fd); this.fd = undefined; } }
}
