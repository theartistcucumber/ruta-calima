// Saludo motero con la mano izquierda. Un solo gesto a la vez: suelta el puño, saluda y vuelve a él sin saltos.
const SUELTA = 0.34, MANTIENE = 0.95, VUELVE = 0.42, sm = (x) => { const t = x < 0 ? 0 : x > 1 ? 1 : x; return t * t * (3 - 2 * t); };
export class Gesto {
  constructor() { this.t = -1; this.k = 0; this.n = 0; } // k: cuánto se ha separado la mano del puño (0 a 1). n: número de saludo, para la red
  get activo() { return this.t >= 0; }
  empieza() { if (this.activo) return false; this.t = 0; this.n = (this.n + 1) & 255; return true; }
  // La maneta, una caída o bajarse de la moto tienen prioridad: la mano vuelve ya, desde donde esté
  corta() { if (this.activo && this.t < SUELTA + MANTIENE) { this.t = SUELTA + MANTIENE + VUELVE * (1 - inversa(this.k)); this.prisa = true; } }
  anula() { this.t = -1; this.k = 0; this.prisa = false; }
  paso(dt) {
    if (!this.activo) return 0; this.t += dt * (this.prisa ? 1.9 : 1); const t = this.t; this.k = t < SUELTA ? sm(t / SUELTA) : t < SUELTA + MANTIENE ? 1 : sm(1 - (t - SUELTA - MANTIENE) / VUELVE); if (t >= SUELTA + MANTIENE + VUELVE) this.anula(); return this.k;
  }
}
const inversa = (k) => { let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (sm(m) < k) a = m; else b = m; } return (a + b) / 2; }; // qué momento de la vuelta tiene la mano en k
