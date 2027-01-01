// Utilidades de las fichas. Origen de cada dato: F fabricante · R referencia secundaria · C cálculo · E estimación de diseño · P diseño propio (moto ficticia sin modelo real detrás)
export const ORIGEN = { F: 'Dato del fabricante', R: 'Referencia secundaria', C: 'Cálculo', E: 'Estimación por validar', P: 'Diseño propio' };
export const parDe = (kw, rpm) => (kw * 9549.3) / rpm; // P (kW) = par (Nm) × rpm / 9549,3
export const kwDe = (nm, rpm) => (nm * rpm) / 9549.3;
// Curva de par que pasa por el máximo de par y por el de potencia, con la potencia máxima justo en su régimen (interpolación C, por validar en banco)
export function curvaPar({ nm, rpmNm, kw, rpmKw, corte, bajo = 0.62, forma = 1.7, ralenti = 1200 }) {
  const tk = parDe(kw, rpmKw), out = [], d = rpmKw - rpmNm, m1 = (-tk / rpmKw) * d;
  for (let r = 500; r <= corte + 600; r += 250) {
    let t;
    if (r <= rpmNm) t = nm * (1 - (1 - bajo) * Math.pow(Math.min(1.25, (rpmNm - r) / (rpmNm - ralenti)), forma));
    else if (r <= rpmKw) { const s = (r - rpmNm) / d, s2 = s * s, s3 = s2 * s; t = (2 * s3 - 3 * s2 + 1) * nm + (-2 * s3 + 3 * s2) * tk + (s3 - s2) * m1; }
    else { const e = r - rpmKw; t = tk - (tk / rpmKw) * e - tk * 0.9 * (e / 2600) ** 2; }
    out.push([r, Math.max(0, t)]);
  }
  return out;
}
// Relación final para alcanzar kmh a rpm en la última marcha
export const cierre = (rpm, kmh, R, primaria, ultima) => ((rpm / 60) * 2 * Math.PI * R) / (kmh / 3.6) / (primaria * ultima);
export const ENCENDIDO = { i4: [0, 180, 360, 540], i3: [0, 240, 480], p2: [0, 270], boxer: [0, 360], s1: [0], v4: [0, 90, 290, 380] };
