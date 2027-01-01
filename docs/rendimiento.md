# Rendimiento medido

Recorrido de 60 segundos: avenida de Puerto Calima y carretera de la costa, conducido solo, siempre con la misma salida. Se repite desde el juego en **Pista de pruebas, Medir el rendimiento**. La resolución automática queda fija mientras mide.

Equipo de estas medidas: portátil con RTX 5060 Laptop, Ryzen 9 9955HX y Windows 11. **No es el equipo de destino** (Ryzen 9 5900X y RTX 3080), así que los 60 FPS allí siguen siendo un objetivo hasta que se mida.

| Perfil | Luz | Interna | Salida | FPS medios | p95 | Más lenta | Gráfica, media |
|---|---|---|---|---|---|---|---|
| Rendimiento | Hora dorada | 2176 × 1224 | 2560 × 1440 | 162 | 8,6 ms | 26,4 ms | 5,4 ms |
| Alto | Hora dorada | 2560 × 1440 | 2560 × 1440 | 147 | 9,5 ms | 22,9 ms | 6,5 ms |
| Alto | Noche mojada | 2560 × 1440 | 2560 × 1440 | 97 | 16,8 ms | 33,8 ms | 10,0 ms |
| Ultra | Hora dorada | 3200 × 1800 | 2560 × 1440 | 61 | 23,4 ms | 53,8 ms | 16,1 ms |

- La pantalla de este portátil limita a 165 imágenes por segundo: la cifra de Rendimiento está casi en ese tope.
- Ultra no mantiene 60 estables a esta resolución en este equipo: 53 imágenes pasaron de 34 ms. En los otros tres casos, ninguna.
- El tráfico aparece al azar y cambia un poco el recorrido de una medida a otra.

## Tirones corregidos

| Causa | Antes | Ahora |
|---|---|---|
| Motos del escaparate y del tráfico fabricadas en marcha | cuatro imágenes seguidas de 75 a 160 ms junto al concesionario | ninguna por encima de 34 ms en ese tramo |
| Imágenes acumuladas en la gráfica, de noche | un salto de unos 40 ms cada 0,43 s | ninguno en 60 s |

## Zona del Lago Espejo (fase 2)

60 segundos después de 8 de calentamiento, conducción automática, 2560 × 1440 interna y de salida, perfil Alto, 11:12, seco. Mismo portátil (Ryzen 9 9955HX y RTX 5060 Laptop); el PC de referencia sigue sin medir.

| Tramo | FPS medios | p95 | p99 | Más lenta | Por encima de 34 ms |
|---|---|---|---|---|---|
| Carretera del lago hasta el pueblo | 150 | 9,7 ms | 9,9 ms | 18,0 ms | 0 |
| Pueblo y Pista de la Ribera | 151 | 9,7 ms | 9,9 ms | 78,6 ms | 1 |

Reparto medido aparte en los mismos tramos: procesador 5,2 y 4,7 ms de media (p95 6,5 y 5,8); gráfica 8,3 y 7,1 ms (p95 10,4 y 8,8). El bosque del lago cuesta 10,0 ms de gráfica; antes de la fase eran 10,1.

## Personas y recorrido a pie (fase 3)

2560 × 1440 interna y de salida, perfil Alto, mediodía. Mismo portátil (Ryzen 9 9955HX y RTX 5060 Laptop); el PC de referencia sigue sin medir.

| Lugar | FPS medios | p95 | p99 | Más lenta | Por encima de 34 ms | Personas dibujadas |
|---|---|---|---|---|---|---|
| Puerto Calima, en moto | 141 | 9,8 ms | 15,1 ms | 19,4 ms | 0 | 27 |
| Plaza de Villa Espejo, a pie | 131 | 13,3 ms | 15,8 ms | 19,5 ms | 0 | 14 |
| Dentro de la tienda | 125 | 13,5 ms | 16,6 ms | 19,4 ms | 0 | 34 |
| Puerto de montaña | 150 | 9,7 ms | 9,8 ms | 112 ms | 1 | 0 |

La imagen lenta del puerto aparece una vez, al principio de la medida. Simular a los habitantes cuesta menos de 0,5 ms por imagen.

## Daños, móvil y grúa (fase 4)

2560 × 1440 interna y de salida, perfil Alto, mediodía. Mismo portátil (Ryzen 9 9955HX y RTX 5060 Laptop); el PC de referencia sigue sin medir.

| Lugar | FPS medios | p95 | p99 | Más lenta | Por encima de 34 ms |
|---|---|---|---|---|---|
| Puerto Calima, en moto | 146 | 9,8 ms | 15,5 ms | 19,6 ms | 0 |
| Plaza de Villa Espejo, a pie | 132 | 13,1 ms | 16,0 ms | 19,5 ms | 0 |
| Dentro de la tienda | 126 | 13,5 ms | 16,2 ms | 19,5 ms | 0 |
| Puerto de montaña | 151 | 9,8 ms | 9,8 ms | 41,5 ms | 1 |
| Parado junto a la moto dañada | 151 | 9,8 ms | 9,9 ms | 16,6 ms | 0 |
| Con el móvil abierto | 151 | 9,8 ms | 9,9 ms | 16,8 ms | 0 |
| Llegada de la grúa | 151 | 9,8 ms | 9,9 ms | 18,5 ms | 0 |

La furgoneta se montaba al aparecer y causaba una imagen de 73 ms. Ahora se prepara al pedirla. Calcular y comparar una ruta cuesta entre 1 y 4 ms.

## Tienda, mercado y zonas repobladas (fase 5)

2560 × 1440 interna y de salida, perfil Alto, mediodía. Mismo portátil (Ryzen 9 9955HX y RTX 5060 Laptop); el PC de referencia sigue sin medir.

| Lugar | FPS medios | p95 | p99 | Más lenta | Por encima de 34 ms |
|---|---|---|---|---|---|
| Puerto Calima, en moto | 145 | 9,8 ms | 15,1 ms | 19,4 ms | 0 |
| Plaza de Villa Espejo, a pie | 133 | 12,9 ms | 16,1 ms | 19,6 ms | 0 |
| Dentro de Ruta y Equipaje | 126 | 13,6 ms | 16,3 ms | 19,6 ms | 0 |
| Dentro de Segunda Vuelta, con seis motos | 125 | 13,9 ms | 16,3 ms | 19,9 ms | 0 |
| Puerto de montaña | 152 | 9,7 ms | 9,8 ms | 36,2 ms | 1 |

La primera llegada a Segunda Vuelta baja a unos 102-106 FPS durante cinco segundos, con 5 a 8 imágenes de 25 a 46 ms. La memoria no crece al repetir la visita.

Zonas repobladas, 25 segundos por tramo, antes y después:

| Tramo | Antes | Después | p95 antes | p95 después | Por encima de 34 ms, antes y después |
|---|---|---|---|---|---|
| Tramo árido del puerto | 150,5 | 150,8 | 9,8 ms | 9,8 ms | 0 y 0 |
| Barranco Rojo | 151,5 | 151,4 | 9,7 ms | 9,7 ms | 0 y 0 |
| Pista de los Buitres | 152,3 | 152,0 | 9,7 ms | 9,7 ms | 0 y 0 |
| Campos de la costa | 141,3 | 137,5 | 9,9 ms | 12,4 ms | 1 y 1 |

Una sola pasada por tramo. La diferencia de la costa puede venir del tráfico y de las personas a la vista, que cambian en cada pasada.
