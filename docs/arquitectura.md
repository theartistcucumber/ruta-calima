# ¿Limita el navegador a Ruta Calima?

Medido el 30 de diciembre de 2026 en el equipo donde se prueba: portátil con Ryzen 9 9955HX, RTX 5060 Laptop y Windows 11. **El PC de referencia (Ryzen 9 5900X y RTX 3080) sigue sin medirse.**

**Conclusión:** hoy no hace falta migrar. A 2560 × 1440 en Alto la imagen cuesta de 7 a 10 ms de los 16,7 disponibles. Lo que separa el juego de la imagen objetivo es el contenido (rocas, vegetación, sombra de los árboles, relieve, pueblo), no el motor. El primer límite que aparecerá es el procesador en zonas con muchos objetos distintos, y tiene arreglo dentro del navegador.

## Qué es el proyecto

- Web con módulos ES compilada con Vite. Biblioteca: three.js 0.187 sobre **WebGL 2**, con postprocessing y n8ao.
- Texturas y mallas en archivos aparte: 46,7 MB en la primera visita. No hay recursos incrustados en el HTML.
- La partida se guarda en `localStorage` del navegador. El multijugador usa WebSocket.
- Funciona como servidor de desarrollo (`npm run dev`), versión exportada (`npm run build` y `Jugar.cmd`) y enlace privado.

## Navegadores probados con la versión exportada

`npm run navegadores` abre cada navegador instalado con un perfil vacío y sin ventana, y recorre lo mismo en todos: menú, elegir moto, cargar la ruta, conducir con teclado, mando simulado, sonido, guardar y volver a cargar.

| | Chrome 159 | Edge 159 |
|---|---|---|
| API gráfica | WebGL 2, Direct3D 11 | WebGL 2, Direct3D 11 |
| Menú y ruta | Sí | Sí |
| Conducir (teclado, 6 s) | 111 km/h | 112 km/h |
| Imagen interna | 2560 × 1440 | 2560 × 1440 |
| FPS y p95 en esa recta | 148, 12,1 ms | 154, 11,0 ms |
| Mando (simulado) | Gas y R3 responden | Gas y R3 responden |
| Sonido | Activo, 48 kHz | Activo, 48 kHz |
| Guardar y recargar | Dinero y posición iguales | Dinero y posición iguales |
| Errores o recursos que falten | Ninguno | Ninguno |

**Sin probar:** Firefox y Safari (no están instalados en este equipo), móviles y mando físico en Edge. El mando físico solo se ha usado en Chrome.

## En qué se va el tiempo

Vista fija, 2560 × 1440, Alto. Mediana de 50 imágenes, en milisegundos.

| Lugar | Gráfica | Procesador | Llamadas de dibujo | Triángulos |
|---|---|---|---|---|
| Bosque del puerto | 10,1 | 4,1 | 839 | 4,0 M |
| Cañón | 7,0 | 3,6 | 570 | 2,1 M |
| Ciudad de día | 8,0 | 7,9 | 1537 | 8,1 M |
| Ciudad de noche | 8,1 | 7,8 | 1689 | 8,5 M |
| Lago de noche | 8,8 | 4,0 | 780 | 2,6 M |

En el bosque, quitando una parte cada vez: árboles 3,3 ms; sombras 2,0; hierba 1,1; oclusión ambiental 1,0; atmósfera 0,6. Todo el posproceso junto, 1,8. Con la mitad de resolución baja de 9,8 a 3,8 ms: ahí manda la cantidad de píxeles.

## Límites encontrados

| Límite | Medida | Qué se ha hecho o se puede hacer |
|---|---|---|
| Primera carga lenta por los sombreadores | 26 s con el navegador vacío, 16 de ellos compilando uno a uno | **Corregido:** se piden todos a la vez y la gráfica compila en paralelo. Ahora 11,4 s la primera vez y 6 las siguientes |
| Reinicio de la tarjeta gráfica | El juego se quedaba en negro | **Corregido:** guarda, lo explica y permite seguir en el mismo punto |
| Navegador sin lo necesario | Solo mostraba un error técnico | **Corregido:** se mide al arrancar, sin mirar el nombre del navegador, y se dice qué falta y qué hacer |
| Procesador en la ciudad | 7,9 ms con 1537 llamadas, todo en un hilo | Agrupar mallas por zona antes de añadir más gente y coches. Es el primer límite real para las fases 3 y 4 |
| Sin DLSS ni trazado de rayos por hardware | La web no da acceso | No impide el objetivo. El juego ya baja la resolución interna si hace falta |
| Las salas no guardan nada | Solo reparten posiciones y chat | **Resuelto en local (fase 5):** servicio propio en `servicio/`, con registro en disco. Para jugar por internet haría falta alojarlo; no se ha contratado nada |

## Si más adelante no bastara

1. **WebGPU con la misma biblioteca.** Está disponible en Chrome y Edge de este equipo. Reduce el coste de procesador por objeto. Se conservan física, mapa, datos, sonido, interfaz y modelos. Hay que reescribir los sombreadores propios y sustituir oclusión, reflejos y sombras en cascada. Es el siguiente paso lógico si la ciudad se queda corta después de agrupar mallas.
2. **Motor nativo.** Aporta trazado de rayos, reescalado y carga de mundo por zonas ya hechos. Se conservarían los datos (trazados, fichas de motos, precios, textos), las mallas y las texturas, y la física como referencia. Se rehacen interfaz, sombreadores, animación, sonido, red y herramientas, y se pierde abrir el juego con un enlace. Solo tendría sentido con un límite medido que lo anterior no resuelva.

No se ha cambiado de motor ni contratado ningún servicio.
