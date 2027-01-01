# Registro de fases

## Fase 1. Cámara, R3, caídas y noche

**Cambiado**
- Cámara «Ruta elevada» de serie, con altura, distancia, campo de visión y anticipación regulables por perfil. Módulo propio en `src/game/camaraRuta.js`, adaptado de la referencia del encargo.
- R3 es el saludo. El embrague pasa a L3 y el claxon a la cruceta izquierda. Las teclas que cada persona hubiera cambiado se respetan.
- El saludo es un gesto continuo de la mano izquierda, con prioridad para maneta, caída y menús. La red envía cada saludo una sola vez.
- Retirada la explicación de las caídas. Queda en la telemetría de desarrollo, que no se compila.
- Tras una caída: levantar la moto, volver a la carretera o grúa con precio y tiempo.
- El disco naranja era el accesorio «Luz bajo chasis»: un plano de luz pegado al suelo. Retirado; quedan los tubos bajo el motor.
- Faro con corte de cruce y reparto por la calzada, piloto rojo que crece al frenar y con el suelo mojado, vegetación nocturna sin verdes brillantes.
- Avisos de recompensa bajo el dinero, con opción de ocultarlos.
- Diagnóstico de arranque, recuperación de la gráfica y primera carga en paralelo. Ver `docs/arquitectura.md`.
- Corregido: tras un corte de cámara la exposición tardaba en adaptarse.

**Comprobado**
- Encuadre en llano, las once motos: casco entre 52,0 y 54,2 % y rueda en el 89,4 % de la altura.
- Unos 33 minutos de juego recorridos por el piloto automático en ocho carreteras y calles: la cámara no queda nunca bajo el terreno, el horizonte no se inclina y la rueda se mantiene entre 86,6 y 91,8 % en carretera.
- Mismo resultado a 30, 60 y 120 imágenes por segundo (diferencia de unos 0,4 m en curva).
- R3 con mando simulado: pulsar, mantener 6 s, mirar con el stick, pulsar mirando, reconectar pulsado, cerrar el menú pulsado, embrague y caída. Un saludo por pulsación y ninguno fantasma.
- Caída con teclado y mando: levantar, volver a la carretera, grúa (87 €, sin sumar km), rescate gratuito sin dinero y caída al agua.
- Bancos de física de las once motos: todos pasan.
- Dos ventanas en la misma sala: un saludo llega una vez y una caída lo corta en las dos.
- Ajustes antiguos con otros botones: se conservan y R3 queda para el saludo.
- Chrome y Edge con la versión exportada.
- Comparaciones en `docs/comparacion/fase1`.

**Pendiente**
- Que alguien conduzca con un mando físico y confirme la cámara y el saludo.
- Firefox, Safari y el PC de referencia.

## Fase 2. Puerto, Lago Espejo, desvío y moto de viaje

**Cambiado**
- Dos carreteras nuevas en `src/data/roads.json`: la travesía de Villa Espejo (0,8 km) y la Pista de la Ribera (2,2 km). Salen de la carretera del lago y vuelven a ella, en los dos sentidos. Las demás conservan trazado e identificador. Se generan con `tools/camino.mjs`.
- El lago tiene agua en toda su cuenca. Peralte continuo (hasta 6,5 % en carretera y 3,5 % en pista), que también nota la moto.
- 10,1 km de desmontes con frente de roca, liquen, coronación vegetal y cuneta de hormigón (`src/world/taludes.js`). La roca y los muretes chocan de verdad.
- `src/world/obras.js`: puente de piedra de tres arcos, puente de madera, muretes, mirador con aparcamiento, plaza con iglesia, embarcadero con botes y carteles de los desvíos.
- Pueblo encalado con zócalo de piedra, pinos inclinados, brezo y flores de cuneta.
- Maletas de aluminio con cierres, bisagras, cantoneras remachadas, asas, argollas, catadióptricos y placa (`src/bikes/maletas.js`). Las tres tapas ya giran sobre su bisagra; se abrirán en la fase 3.
- Piloto con inercia: se echa adelante al acelerar, se yergue al frenar, absorbe baches, abre codos y desplaza la cadera en curva, y mira a la salida de la curva que viene. Parado, mira a los lados.
- Sonido: el escape rebota en la roca cercana y las maletas repican con el recorrido de la suspensión.
- Ruta nueva «Villa Espejo y la Ribera».
- Una partida guardada donde ahora hay agua o un edificio aparece en la carretera más cercana.

**Corregido**
- La pendiente lateral se quedaba con el último valor de fuera de la carretera al volver al asfalto.
- El terreno tapaba hasta 17 cm de asfalto a la entrada de un puente.

**Comprobado**
- Piloto automático que frena antes de las curvas, sin caídas ni golpes: travesía y pista en los dos sentidos, carretera del lago entera en los dos, puerto y barranco completos.
- Ningún punto del terreno por encima de la calzada. Escalón máximo en los cruces nuevos: 0,14 m, repartido en varios metros.
- GPS: calcula por el pueblo, recalcula al pasarse el cruce y al entrar en la pista, y al cancelarlo se sigue rodando. Ruta nueva completada parada a parada, con premio y sello.
- Tráfico en la travesía del pueblo.
- Bancos de física de las once motos: todos pasan, con las mismas cifras que en la fase 1.
- Chrome y Edge con la versión exportada.
- 60 s a 2560 × 1440 en Alto: ver `docs/rendimiento.md`.
- Comparaciones en `docs/comparacion/fase2`: misma cámara, hora, tiempo y resolución.

**Pendiente**
- Nadie ha escuchado todavía el sonido nuevo; solo está comprobado que suena cuando debe. Siguen faltando grabaciones reales de motor.
- Subir y bajar de la moto, y el sendero a pie del mirador: van con el recorrido a pie de la fase 3.
- La pista se corta en seco contra la grava del embarcadero.

## Fase 3. A pie, comercios, personas, mirador y maletas

**Cambiado**
- **A pie** (`src/game/pie.js`): bajar con apoyo, pata de cabra y elección de lado según el sitio libre; andar, correr, girar, sentarse, entrar en locales y volver a la misma moto. La moto conserva posición, orientación, daños y carga.
- **Tienda de equipación** (`probador.js`, `atiende.js`, `src/bikes/ropa.js`): cascos, chaquetas, pantalones, guantes y botas con forma propia. Se prueban sobre el piloto, se compran, se ponen y se quitan. Cancelar devuelve lo anterior sin cobrar. Armario en el garaje.
- **Maletas** (`src/game/carga.js`, `cofre.js`, `src/bikes/cofres.js`): izquierda, derecha, baúl y mochila por separado, con huecos, peso, volumen y compatibilidad. El cierre y la tapa se accionan a pie. Las tapas se cierran antes de arrancar. El peso y su reparto llegan a la física.
- **Consumibles**: kit antipinchazos, bidón de 5 l, agua y comida, cada uno en el comercio que le corresponde. El bidón descuenta solo los litros que caben. La comida recupera energía.
- **Personas** (`src/game/gente.js`, `src/world/aceras.js`): unas 316, con casa, destino y horario. Cruzan por los pasos, entran en tiendas, se sientan en terrazas y bancos, hacen senderismo y paran con su moto. De noche o con lluvia hay menos.
- **Tráfico**: cede en los pasos y en los cruces, frena ante una persona y rodea una moto parada si el carril contrario está libre.
- **Mirador del lago**: catalejo, panel, bancos y un sendero de 390 m hasta el pueblo (`src/world/sendero.js`).
- **Varios jugadores**: quien va a pie se ve a pie, con sus animaciones y tapas (`src/game/remoto.js`). `ws-rooms.mjs` cambia: hay que reiniciar el servidor si estaba abierto.

**Corregido**
- El suelo de la plaza se dibujaba 17 cm por encima del que pisaban la moto y las personas.
- La mochila y el chat usaban la misma clave en la red.
- Precios con céntimos en combustible y reparaciones.

**Comprobado**

| Prueba | Resultado | Evidencia |
|---|---|---|
| 4. Aparcar, probar y cancelar, comprar, repartir en las maletas, guardar y volver | Superada, con pulsaciones de teclado y a 1920 × 1080 | Saldo 1.500 → 1.500 al cancelar → 1.110 casco → 770 chaqueta → 731 kit → 707 bidón. Al recargar: 707 €, la misma ropa, kit en la izquierda, bidón en el baúl, moto en su sitio y 0 km añadidos |
| Bidón con más litros de los que caben | Superada | Con 5 l y sitio para 2,8 quedan 2,2 en el bidón |
| Comprar y llenar en la gasolinera, bar, taller y concesionario a pie | Superada | Todos los paneles se abren con la tecla E |
| Objetos al interrumpir | Superada | 40.000 movimientos y 40 interrupciones: ninguno duplicado ni perdido |
| Lado ocupado al bajar | Superada | Izquierda, derecha y ambos: elige el otro lado o avisa |
| Dos jugadores en la misma sala, servidor local | Superada | Se ven bajar, abrir una maleta, andar, sentarse y montar; chat recibido |
| Mando simulado en probador, mochila y catalejo | Superada | Navegar, cambiar de pestaña, girar la vista, acercar y salir |
| Suelo dibujado y suelo pisado | Superada | 2.609 puntos de paso: 5 con más de 4 cm, en bordes de acera |
| Simulación de calle | Superada con reservas | Nadie aparece ni desaparece a la vista y ningún atropello. Quedan roces breves con papeleras y esquinas |
| Travesía, Pista de la Ribera y carretera del lago con piloto automático | Superada | Sin caídas ni golpes, con los mismos tiempos que en la fase 2 |

Rendimiento en `docs/rendimiento.md`. Capturas en `docs/comparacion/fase3`.

**Pendiente**
- Usar el kit en un pinchazo: los pinchazos llegan en la fase 4.
- Cuatro cortes de acera en la avenida se quedan sin rebaje.
- El embarcadero solo tiene dos asientos y pueden estar ocupados.
- Nadie ha escuchado los pasos, cierres y tapas, ni ha probado a pie con un mando físico.
- Firefox, Safari y el PC de referencia.

Los habitantes son personajes del juego y cada navegador simula los suyos. No son jugadores.

## Fase 4. Daños, pinchazos, taller, móvil, rutas y grúa

**Cambiado**
- **Daños por pieza** (`src/bikes/danos.js`, `marcas.js`): cada golpe afecta a las piezas que tocan el suelo o la pared, según el lado, la inclinación, la velocidad y las maletas que lleve la moto. Arañazos, pintura perdida, grietas, retrovisores e intermitentes rotos y manetas dobladas. Un radiador, una maneta, una horquilla o un faro dañados cambian la conducción.
- **Ruedas** (`ruedas.js`): presión, desgaste y pinchazos por kilómetros y firme, con frecuencia regulable en Ajustes, Mundo. La presión baja poco a poco y se nota al conducir.
- **Kit antipinchazos** (`src/game/cuneta.js`): se usa a pie, junto a la rueda, con el piloto arrodillado. Tiene tres usos, se puede interrumpir sin gastarlo y no sirve para un corte de flanco ni una llanta doblada.
- **Unidad propia** (`unidad.js`): cada moto tiene matrícula interna, cuentakilómetros, revisiones e historial. La grúa y las recolocaciones no suman kilómetros.
- **Taller** (`presupuesto.js`, `taller.js`): presupuesto por piezas; se elige qué reparar y se paga una vez.
- **Móvil** (`movil.js`): J o Vista, parado o a pie. Contactos, mensajes, mapa y rutas, garaje, asistencia y acceso al mercado. Se ve en la mano del piloto.
- **Asistencia** (`asistencia.js`, `src/world/grua.js`): la furgoneta llega por carretera, adelanta a la moto, espera a que se le acerque y se la lleva en el remolque. Se cobra al cargar. Sin dinero hay un rescate básico gratuito.
- **Rutas** (`planes.js`, `rutas.js`): destino y hasta diez paradas, de la lista o del mapa; comparación de panorámica y directa con kilómetros, desnivel, firme, curvas, talleres, gasolineras, miradores y combustible; favoritas; código para compartir; recálculo al desviarse. No necesita conexión.
- El mando baja al botón principal al salir de una lista.

**Comprobado**

| Prueba | Resultado | Evidencia |
|---|---|---|
| 5. Pinchazo sin kit y con kit | Superada, con teclado y con mando simulado | Sin kit: el panel lo explica y ofrece asistencia. Con kit: de 0,8 a 2,55 bar y quedan 2 usos de 3 |
| 5. Avería grave y grúa | Superada | 113 € cobrados una sola vez con tres pulsaciones seguidas; misma unidad, mismos kilómetros y mismo equipaje; entrada en el historial |
| Recargar la página con la grúa en camino o recién pagada | Superada | Sigue donde estaba, sin cobrar de más |
| Sin dinero | Superada | Con 12 €: rescate gratuito hasta la gasolinera, 2 litros y una cubierta usada |
| 6. Cuentakilómetros | Superada, repetida con la grúa nueva | 1.000,31 m reales y 1.000,06 m contados. Patinar, volver a la carretera, ir a pie y viajar en grúa: 0 m |
| 7. Reparar solo lo elegido | Superada | 98 € una vez con teclado; 66 € por la maneta con mando, y la estribera sigue dañada |
| Rutas: comparar, compartir, guardar | Superada | Dos códigos alterados y un texto con HTML, rechazados. La favorita se conserva |
| Rutas: desviarse de verdad | Superada | Pasado el cruce, «Ruta recalculada» y se mantienen las dos paradas. Todo el trazado va por caminos del mapa |
| Rutas: recargar en marcha, pausar y retomar | Superada | Vuelve a la parada 2 de 2 |
| Daños vistos por otro jugador, servidor local | Superada | Misma caída en las dos pantallas |
| Móvil al cerrarlo | Superada | Con el acelerador o B pulsados, la moto no se mueve hasta soltarlos |
| Bancos de física de las once motos | Superada | Todos pasan |
| 9. Navegadores | Chrome y Edge superada; Firefox, Safari y Brave pendientes | No están instalados en este equipo |

Rendimiento en `docs/rendimiento.md`. Capturas en `docs/comparacion/fase4`.

**Pendiente**
- El mercado del móvil solo lleva al concesionario: la compraventa entre jugadores es la fase 5. Tampoco hay todavía mensajes privados entre personas.
- La grúa puede esperar hasta unos 14 segundos si viene tráfico de frente.
- Nadie ha escuchado los sonidos nuevos ni ha usado el móvil con un mando físico.
- Firefox, Safari y el PC de referencia.

## Fase 5. Mensajes y compraventa entre personas

**Cambiado**
- **Servicio de comunidad** (`servicio/`): guarda en el ordenador que abre el juego las cuentas, el saldo, quién es dueño de cada moto, los anuncios, los mensajes y los justificantes. Escucha solo dentro de ese ordenador; el servidor del juego le pasa las conexiones.
- **Mensajes** (`src/game/comunidad.js`, `charlas.js`): contactos por código, mensajes privados con «Entregado» y «Leído», respuestas rápidas, ubicación, rutas e invitación a rodar. Silenciar, bloquear y denunciar.
- **Mercado** (`mercado.js`): anuncios de siete días con los kilómetros, el historial, las mejoras y los daños reales de la moto. Filtros, orden, foto de la unidad, resumen antes de pagar y justificante. El equipaje que se quede quien vende va a su almacén.
- **Segunda Vuelta** (`src/world/ocasion.js`, `src/game/ocasion.js`): tienda nueva en Puerto Calima donde se ven a pie, giran y compran esas mismas motos. Las seis plazas se reparten entre quienes venden.
- **Zonas** (`src/world/vegetation.js`): monte bajo, esparto y piedra en el tramo árido del puerto, el Barranco Rojo y la Pista de los Buitres; hierba suelta con forma de mata en los campos. Las once motos se revisaron en la misma toma y no hizo falta retocar ninguna.

**Corregido**
- La moto caída y el piloto atravesaban las paredes.
- Con el mando no se llegaba a las respuestas rápidas y el foco se perdía al volver atrás.
- En los campos, las matas anchas parecían tablas flotando sobre el suelo.

**Comprobado**

| Prueba | Resultado | Evidencia |
|---|---|---|
| 8. Dos personas compran a la vez la misma moto | Superada, con tres cuentas en el mismo ordenador | Solo compra una: 9.000 → 4.500 €. La otra conserva 9.000 y lee «No se te ha cobrado nada». Quien vende pasa de 800 a 5.300. Igual tras recargar las tres |
| 8. Precio cambiado mientras se decide | Superada | Se rechaza el precio viejo y se enseña el nuevo |
| Corte de conexión al pagar | Superada | Respuesta perdida: se comprueba y consta una sola compra (8.000 → 4.900). Corte antes de enviar y página recargada: se completa una vez |
| Mensajes sin conexión | Superada | El escrito sin conexión llega una sola vez al volver. Silencio, bloqueo y denuncia, comprobados |
| Reglas del servicio (`npm run servicio:pruebas`) | Superada, 43 de 43 | Incluye apagar el proceso en mitad de los ingresos: no se pierde nada confirmado |
| Versión compilada, dos cuentas, solo con botones | Superada | Mensaje, ruta, venta por 4.000 €, servidor apagado y encendido: saldos y motos intactos |
| Entrar por la dirección de red, con cuenta nueva | Superada, desde el mismo ordenador | Alta con nombre, mensaje, ruta y venta |
| 7. Daños reales de una moto en venta | Superada | El golpe sale en el texto del anuncio y en la moto expuesta |
| Visita a la tienda a pie: entrar, girar, comprar, vender y salir | Superada con reservas | Seis repeticiones seguidas correctas. Antes hubo dos fallos: uno porque no quedaban motos ajenas; el otro no se ha repetido y no se conoce su causa |
| Mando simulado en tienda, mercado, filtros y mensajes | Superada | Todo se alcanza y se confirma |
| Bancos de física de las once motos | Superada | Todos pasan |
| 9. Navegadores | Chrome y Edge superada; Firefox, Safari y Brave pendientes | No están instalados en este equipo |

Rendimiento en `docs/rendimiento.md`. Capturas en `docs/comparacion/fase5`.

**Pendiente**
- Dos ordenadores distintos: todo se ha probado con varias sesiones en uno solo.
- No hay ningún servicio en internet. Mensajes y mercado funcionan mientras esté abierto el juego en el ordenador que lo sirve.
- El servicio no puede comprobar el dinero ganado jugando en solitario: vale entre personas de confianza.
- La copia de una sola página no tiene servicio, y el juego lo dice.
- Al llegar a la tienda por primera vez hay de 5 a 8 imágenes sueltas de 25 a 46 ms mientras se montan las motos.
- Nadie ha usado el móvil, el mercado ni el juego a pie con un mando físico, ni ha escuchado los sonidos.
- Firefox, Safari y el PC de referencia.
