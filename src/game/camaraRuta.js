// Cámara «Ruta elevada» y pulsación de R3. Adaptado de una referencia entregada con el encargo.
// Sin dependencias. Metros, segundos y m/s; Y vertical; vectores {x,y,z}.
// Cambios respecto a la referencia: mirar alrededor con el stick, ajustes en vivo y punto de apoyo filtrado.
const rad = Math.PI / 180, limitar = (x, a, b) => Math.min(b, Math.max(a, x)), arco = (a) => Math.atan2(Math.sin(a), Math.cos(a)), mezclar = (a, b, t) => a + (b - a) * t;
const punto = (v) => v && Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z);
export const RUTA = { altura: 3.15, distancia: 5.2, fov: 46, anticipacion: 0.32 }; // valores de serie
export const LIMITES = { altura: [2, 4.6, 0.05], distancia: [3.8, 8, 0.1], fov: [34, 62, 1], anticipacion: [0, 0.8, 0.02] };
const PIE = 0.89, GIRO = 7 * rad, SUAVIZADO = 0.115;

// Distancia de lectura de la carretera: 0,85 s por delante, entre 8 y 32 m
export const distanciaLectura = (v) => limitar(Math.abs(v) * 0.85, 8, 32);

export function crearCamaraRuta() {
  let inicial = true, yaw = 0, pendiente = 0, brazo = 1, respaldo = false, apoyo = 0, guino = 0;
  const posicion = { x: 0, y: 0, z: 0 }, objetivo = { x: 0, y: 0, z: 0 }, anclaje = { x: 0, y: 0, z: 0 }, libre = { x: 0, y: 0, z: 0 }, vista = { posicion, objetivo, fovY: 46, brazo: 1, yaw: 0, solicitarVistaAlternativa: false };
  return {
    reiniciar() { inicial = true; },
    // dt: segundos. rueda: contacto trasero interpolado. rumbo: vector hacia delante, tangente al firme y sin el cabeceo de la suspensión.
    // futuro: punto de la vía a distanciaLectura(v), o nada si no se sabe la salida. barrido(desde, hasta, radio): fracción libre de 0 a 1.
    // mirada: {x, y, zoom} del stick derecho o del ratón; gira alrededor de la moto sin tocar el seguimiento.
    actualizar({ dt, rueda, rumbo, futuro, velocidad = 0, barrido, corte = false, mirada, ajustes = RUTA }) {
      if (!punto(rueda) || !punto(rumbo) || !Number.isFinite(dt) || !Number.isFinite(velocidad)) return vista; // en una caída vale el último encuadre bueno
      const horizontal = Math.hypot(rumbo.x, rumbo.z); if (horizontal < 1e-6) return vista;
      const { altura, distancia, fov, anticipacion } = ajustes, salto = inicial || corte || dt > 0.3 || dt < 0, factor = (tau) => (salto ? 1 : -Math.expm1(-dt / Math.max(0.001, tau)));
      const eje = Math.atan2(rumbo.x, rumbo.z); let giro = 0;
      if (punto(futuro) && velocidad > 2) {
        const dx = futuro.x - rueda.x, dz = futuro.z - rueda.z, desvio = arco(Math.atan2(dx, dz) - eje);
        if (Math.hypot(dx, dz) > 1 && Math.abs(desvio) < Math.PI / 2) giro = limitar(desvio * limitar(anticipacion, 0, 1), -GIRO, GIRO) * limitar((velocidad - 2) / 8, 0, 1);
      }
      guino = mezclar(guino, giro, factor(0.22)); // entrar o salir de un cruce no mueve la vista de golpe
      yaw = arco(yaw + arco(eje + guino - yaw) * factor(SUAVIZADO));
      const rasante = limitar(Math.atan2(rumbo.y, horizontal), -35 * rad, 35 * rad); pendiente = mezclar(pendiente, rasante, factor(0.18));
      // El apoyo sigue la rasante a la velocidad de marcha y solo filtra lo que se aparta de ella: los baches no mueven la cámara y no hay retraso al subir un puerto
      apoyo = salto || Math.abs(rueda.y - apoyo) > 2.5 ? rueda.y : apoyo + velocidad * Math.sin(pendiente) * dt; apoyo = mezclar(apoyo, rueda.y, factor(0.16));
      const mx = mirada?.x || 0, my = mirada?.y || 0, cm = Math.cos(mx), vuelta = (1 - cm) / 2, a = yaw + mx, sx = Math.sin(a), sz = Math.cos(a), p = pendiente * cm;
      // de lado y de frente se gira alrededor del centro de la moto, no de la rueda trasera
      const cx = rueda.x + Math.sin(eje) * 0.75 * Math.min(1, vuelta * 2), cz = rueda.z + Math.cos(eje) * 0.75 * Math.min(1, vuelta * 2), L = Math.hypot(altura, distancia) * (mirada?.zoom || 1), e = limitar(Math.atan2(altura, distancia) + my, 4 * rad, 82 * rad), H = L * Math.sin(e), D0 = L * Math.cos(e);
      const h = Math.cos(p) * H - Math.sin(p) * D0, d = Math.cos(p) * D0 + Math.sin(p) * H;
      anclaje.x = cx; anclaje.y = apoyo + 1.15; anclaje.z = cz; libre.x = cx - d * sx; libre.y = apoyo + h; libre.z = cz - d * sz;
      const tope = limitar(barrido ? barrido(anclaje, libre, 0.22) : 1, 0, 1); brazo = salto || tope < brazo ? tope : mezclar(brazo, tope, factor(0.24)); // un muro recorta al momento; el espacio se recupera poco a poco
      posicion.x = mezclar(anclaje.x, libre.x, brazo); posicion.y = mezclar(anclaje.y, libre.y, brazo); posicion.z = mezclar(anclaje.z, libre.z, brazo);
      respaldo = brazo < (respaldo && !salto ? 0.58 : 0.43); // dos umbrales: una pared irregular no hace saltar de una cámara a otra
      const pie = PIE - vuelta * 0.07, encuadre = Math.atan((2 * pie - 1) * Math.tan((fov * rad) / 2)), angulo = respaldo ? p : Math.max(-78 * rad, Math.atan2(apoyo - posicion.y, Math.max(0.05, d * brazo)) + encuadre), avance = 18 * Math.cos(angulo);
      objetivo.x = posicion.x + avance * sx; objetivo.y = posicion.y + 18 * Math.sin(angulo); objetivo.z = posicion.z + avance * sz; inicial = false;
      vista.fovY = fov; vista.brazo = brazo; vista.yaw = yaw; vista.solicitarVistaAlternativa = respaldo; return vista;
    },
  };
}

// Un gesto por cada paso de suelto a pulsado. Se llama en todos los fotogramas, también con un menú abierto o sin mando (null):
// así ni mantener el botón, ni reconectar, ni volver de un menú con R3 hundido repiten el saludo.
export function crearSaludoR3() {
  let clave = null, anterior = false;
  return function pulsado(mando, habilitado = true, indiceCalibrado) {
    const indice = indiceCalibrado ?? (mando?.mapping === 'standard' ? 11 : undefined), boton = Number.isInteger(indice) && indice >= 0 ? mando?.buttons?.[indice] : null;
    if (!boton || mando.connected === false) { clave = null; anterior = false; return false; }
    const actual = String(mando.index) + '|' + mando.id + '|' + indice, presionado = Boolean(boton.pressed), disparar = clave === actual && habilitado && presionado && !anterior; clave = actual; anterior = presionado; return Boolean(disparar);
  };
}
