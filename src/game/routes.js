// Rutas moteras: recorridos con puntos de paso, sello en el pasaporte y premio.
export const ROUTES = [
  { id: 'costera', name: 'La Costera del Faro', stops: ['gas1', 'faro'], pay: 450, lvl: 1, d: 'Curvas amplias junto al mar, el puente atirantado de la ría y llegada al faro. Perfecta al atardecer.', surf: 'Asfalto' },
  { id: 'aguila', name: 'Puerto del Águila', stops: ['tienda', 'mir1', 'bar2'], pay: 900, lvl: 3, d: 'El puerto de referencia de la sierra: horquillas encadenadas, mirador en la cima y almuerzo en la venta.', surf: 'Asfalto' },
  { id: 'lago', name: 'Vuelta al Lago Espejo', stops: ['bar3', 'camp1', 'bar1', 'mir2'], pay: 850, lvl: 2, d: 'Subida entre pinares hasta el lago de montaña y su pueblo de piedra.', surf: 'Asfalto' },
  { id: 'ribera', name: 'Villa Espejo y la Ribera', stops: ['mir5', 'plaza', 'mir6', 'camp1', 'mir5'], pay: 650, lvl: 2, d: 'Del mirador al pueblo blanco, regreso por la pista junto al agua con parada en el embarcadero y vuelta por el asfalto.', surf: 'Mixto' },
  { id: 'barranco', name: 'Barranco Rojo', stops: ['bar2', 'mir3', 'faro'], pay: 700, lvl: 2, d: 'Del cruce de la venta al mar por un cañón de roca roja.', surf: 'Asfalto' },
  { id: 'buitres', name: 'Pista de los Buitres', stops: ['bar1', 'camp3', 'mir4', 'camp4', 'gas3'], pay: 1400, lvl: 4, d: 'Nueve kilómetros de pista por la cumbre. Pide una trail, neumáticos mixtos y ganas de acampar.', surf: 'Tierra' },
  { id: 'travesia', name: 'La Gran Travesía', stops: ['gas1', 'camp2', 'camp1', 'bar1', 'mir1', 'bar2', 'mir3', 'faro'], pay: 2600, lvl: 5, d: 'La vuelta completa a la región. Llena el depósito y lleva la tienda: se hace de noche por el camino.', surf: 'Mixto' },
];
