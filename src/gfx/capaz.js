// Qué puede hacer este navegador, medido al arrancar y sin mirar su nombre. Si falta algo imprescindible se explica qué es y cómo seguir sin perder la partida.
const $ = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
export function capacidades() {
  const c = document.createElement('canvas'), gl = c.getContext('webgl2', { powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }), R = { seguro: isSecureContext, webgl2: !!gl, webgpu: !!navigator.gpu, mando: !!navigator.getGamepads, sonido: !!(globalThis.AudioContext || globalThis.webkitAudioContext), sala: !!globalThis.WebSocket, guarda: false, falta: [], aviso: [] };
  try { localStorage.setItem('calima.prueba', '1'); R.guarda = localStorage.getItem('calima.prueba') === '1'; localStorage.removeItem('calima.prueba'); } catch { /* almacenamiento cerrado */ }
  if (gl) {
    const p = (k) => gl.getParameter(gl[k]), d = gl.getExtension('WEBGL_debug_renderer_info'); R.gpu = String(d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : p('RENDERER')); R.textura = p('MAX_TEXTURE_SIZE'); R.capas = p('MAX_ARRAY_TEXTURE_LAYERS'); R.unidades = p('MAX_TEXTURE_IMAGE_UNITS'); R.volumen = p('MAX_3D_TEXTURE_SIZE'); R.flotante = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); R.programa = /SwiftShader|Basic Render|llvmpipe|Software/i.test(R.gpu);
    if (!R.flotante) R.falta.push(['La gráfica no puede dibujar en color de alto rango', 'Actualiza el controlador de la tarjeta gráfica o prueba otro navegador.']);
    if (R.textura < 4096) R.falta.push([`La gráfica admite texturas de ${R.textura} píxeles y hacen falta 4096`, 'Prueba en otro equipo.']);
    if (R.unidades < 16) R.falta.push([`La gráfica usa ${R.unidades} texturas a la vez y hacen falta 16`, 'Prueba en otro equipo.']);
    if (R.programa) R.aviso.push('El navegador dibuja sin la tarjeta gráfica: irá muy lento. Activa la aceleración por hardware en los ajustes del navegador.');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } else R.falta.push(['Este navegador no ha podido iniciar los gráficos 3D (WebGL 2)', 'Actualiza el navegador, activa la aceleración por hardware en sus ajustes y vuelve a cargar.']);
  if (!R.guarda) R.aviso.push('Este navegador no deja guardar la partida: puede ser una ventana privada.');
  return R;
}
// Pantalla de fallo. La partida nunca se borra: se puede copiar antes de cambiar de navegador
export function fallo(titulo, lista, { clave, sigue } = {}) {
  document.getElementById('fallo')?.remove(); const e = $('div'); e.id = 'fallo'; e.setAttribute('role', 'alertdialog'); const c = $('div', 'fcaja', '<h2></h2>'); c.firstChild.textContent = titulo;
  for (const [t, q] of lista) { const p = $('p', '', '<b></b><span></span>'); p.children[0].textContent = t; p.children[1].textContent = q || ''; c.append(p); }
  const f = $('footer'), b = (t, fn, alt) => { const x = $('button', 'btn' + (alt ? ' alt' : '')); x.textContent = t; x.onclick = () => fn(x); f.append(x); return x; }; let datos = null; try { datos = clave && localStorage.getItem(clave); } catch { /* sin almacenamiento */ }
  b(sigue || 'Volver a cargar', () => location.reload()).autofocus = true; if (datos) b('Copiar mi partida', async (x) => { try { await navigator.clipboard.writeText(datos); x.textContent = 'Partida copiada'; } catch { const t = $('textarea'); t.value = datos; t.readOnly = true; c.insertBefore(t, f); t.select(); x.textContent = 'Selecciona y copia el texto'; } }, true);
  c.append(f); e.append(c); document.body.append(e); return e;
}
// Si el sistema reinicia la tarjeta gráfica se pierden las texturas creadas al arrancar: se guarda, se avisa y se vuelve al mismo punto
export function vigila(canvas, { guarda, para, clave }) {
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); guarda(); para(); fallo('La tarjeta gráfica se ha reiniciado', [['Tu partida está guardada en este punto.', 'Al volver a cargar sigues donde estabas.']], { clave, sigue: 'Seguir la partida' }); });
}
