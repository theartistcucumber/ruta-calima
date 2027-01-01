// Con ?prueba en la dirección, la partida y los ajustes se guardan aparte: sirve para probar sin tocar los tuyos.
// Con ?cuenta=ana, bea o caro (solo en este equipo) cada cuenta de prueba tiene su propia partida.
const L = globalThis.location, Q = new URLSearchParams(L?.search || ''), C = Q.get('cuenta');
// la versión de la página web (npm run build:pagina) va sin servidor: ni salas, ni mensajes, ni mercado entre personas
export const sinServidor = import.meta.env?.MODE === 'pagina';
export const local = ['localhost', '127.0.0.1', '[::1]'].includes(L?.hostname);
export const llave = (k) => k + (Q.has('prueba') ? '-prueba' : '') + (local && /^[a-z]{2,12}$/.test(C || '') ? '-cuenta-' + C : '');
