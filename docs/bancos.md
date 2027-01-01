# Bancos de prueba

Física a 120 Hz con cuatro subpasos, sin dibujar. Equipo: AMD Ryzen 9 9955HX 16-Core Processor, Node v26.13.1. Se repite con `npm run bancos`.

## ARVENA GT 1000

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 9000 rpm, rueda a velocidad fija | 7433 rpm | 7433 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 7988 rpm | 7989 rpm, con la velocidad de rueda al acoplar | -0,01 % |
| Tiempo hasta acoplar del todo | 158 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 7400 rpm | -20,7 | -41,3 | -25,2 | -120,0 | 0,27 |
| A plena carga, 7400 rpm | -7,6 | -15,5 | -25,1 | -31,7 | 0,79 |
| Reteniendo, 7400 rpm | -23,2 | -52,3 | -25,2 | -35,8 | 0,26 |
| Marcha corta, velocidad constante, 7400 rpm | -18,5 | -37,7 | -25,2 | -38,6 | 0,27 |
| Marcha larga, velocidad constante, 7400 rpm | -15,7 | -32,1 | -25,2 | -32,6 | 0,35 |
| Carga frente a retención, mismo régimen | 15,5 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,75× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -59,6 / -43,5 / -43,6 / -5,9 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 43,3 m | 0 / 0 ms | 100 % | 133 mm | se detiene recta |
| Seco sin ABS | 41,5 m | 0 / 0 ms | 100 % | 143 mm | se detiene recta |
| Mojado con ABS | 58,4 m | 0 / 0 ms | 87 % | 118 mm | se detiene recta |
| Mojado sin ABS | 65,1 m | 4275 / 0 ms | 86 % | 120 mm | se detiene recta |
| Grava, Pro | 94,4 m | 0 / 0 ms | 100 % | 90 mm | se detiene recta |
| Seco, Arcade | 41,1 m | 0 / 0 ms | 100 % | 138 mm | se detiene recta |
| La rueda trasera entra en el agua | 92 ms después |  |  |  | 85 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 50 % | se abre 0,8 m | 37° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 143 % | se abre 0,8 m | 39° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 755 % | se abre 0,8 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 100 / 122 mm | 77 % | 350 ms en el aire | ninguna |
| Franja mojada | Arcade | 90 / 43 mm | 114 % | las dos ruedas | tracción |
| Grava | Arcade | 41 / 46 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 41 / 46 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 99 / 122 mm | 71 % | 350 ms en el aire | ninguna |
| Franja mojada | Pro | 86 / 43 mm | 37 % | las dos ruedas | ninguna |
| Grava | Pro | 41 / 46 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 41 / 46 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,2 km/h | 12 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,2 km/h | 12 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,2 km/h | 12 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,2 km/h | 12 | 4800 |

## NAYORI N7

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 8000 rpm, rueda a velocidad fija | 6142 rpm | 6142 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 7127 rpm | 7123 rpm, con la velocidad de rueda al acoplar | 0,06 % |
| Tiempo hasta acoplar del todo | 175 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0002 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5200 rpm | -25,7 | -44,0 | -33,0 | -120,0 | 0,15 |
| A plena carga, 5200 rpm | -11,9 | -18,1 | -32,5 | -31,7 | 0,84 |
| Reteniendo, 5200 rpm | -27,5 | -54,9 | -33,0 | -35,8 | 0,24 |
| Marcha corta, velocidad constante, 5200 rpm | -23,6 | -40,3 | -33,0 | -38,6 | 0,21 |
| Marcha larga, velocidad constante, 5200 rpm | -20,8 | -34,7 | -32,9 | -32,6 | 0,31 |
| Carga frente a retención, mismo régimen | 15,6 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,91× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -33,9 / -20,1 / -12,7 / -36,3 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 44,3 m | 0 / 0 ms | 100 % | 122 mm | se detiene recta |
| Seco sin ABS | 43,2 m | 75 / 0 ms | 100 % | 128 mm | se detiene recta |
| Mojado con ABS | 55,6 m | 0 / 0 ms | 92 % | 118 mm | se detiene recta |
| Mojado sin ABS | 63,9 m | 4317 / 0 ms | 93 % | 119 mm | se detiene recta |
| Grava, Pro | 93,2 m | 0 / 0 ms | 100 % | 92 mm | se detiene recta |
| Seco, Arcade | 42,5 m | 0 / 0 ms | 100 % | 121 mm | se detiene recta |
| La rueda trasera entra en el agua | 75 ms después |  |  |  | 76 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 48 % | se abre 0,8 m | 37° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 172 % | se abre 0,8 m | 40° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 563 % | se abre 0,8 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 101 / 120 mm | 89 % | 317 ms en el aire | tracción |
| Franja mojada | Arcade | 86 / 40 mm | 100 % | las dos ruedas | tracción |
| Grava | Arcade | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 101 / 120 mm | 85 % | 325 ms en el aire | ninguna |
| Franja mojada | Pro | 79 / 40 mm | 39 % | las dos ruedas | ninguna |
| Grava | Pro | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 64,9 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 64,9 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 64,9 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 64,9 km/h | 11 | 4800 |

## VELSARA Corsa 4

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 9000 rpm, rueda a velocidad fija | 7816 rpm | 7816 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 8120 rpm | 8120 rpm, con la velocidad de rueda al acoplar | -0,01 % |
| Tiempo hasta acoplar del todo | 58 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 9000 rpm | -24,2 | -39,9 | -22,5 | -120,0 | 0,36 |
| A plena carga, 9000 rpm | -8,5 | -14,0 | -22,4 | -31,3 | 0,89 |
| Reteniendo, 9000 rpm | -26,4 | -50,9 | -22,5 | -35,4 | 0,40 |
| Marcha corta, velocidad constante, 9000 rpm | -21,9 | -36,2 | -22,5 | -38,2 | 0,36 |
| Marcha larga, velocidad constante, 9000 rpm | -18,8 | -30,7 | -22,5 | -32,2 | 0,43 |
| Carga frente a retención, mismo régimen | 17,8 dB | 36,9 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,98× |  |  |  |  |
| Órdenes 1,0 / 2,0 / 3,0 / 4,0 del cigüeñal, a plena carga | -12,4 / -43,8 / -31,3 / -33,1 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 39,8 m | 0 / 0 ms | 100 % | 116 mm | se detiene recta |
| Seco sin ABS | 37,9 m | 2283 / 0 ms | 100 % | 124 mm | se detiene recta |
| Mojado con ABS | 52,2 m | 0 / 0 ms | 95 % | 111 mm | se detiene recta |
| Mojado sin ABS | 57,9 m | 3817 / 0 ms | 91 % | 110 mm | se detiene recta |
| Grava, Pro | 96,9 m | 0 / 0 ms | 100 % | 74 mm | se detiene recta |
| Seco, Arcade | 38,8 m | 0 / 0 ms | 100 % | 116 mm | se detiene recta |
| La rueda trasera entra en el agua | 100 ms después |  |  |  | 96 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 49 % | se abre 0,6 m | 36° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 174 % | se abre 0,6 m | 38° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 926 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 90 / 104 mm | 115 % | 400 ms en el aire | tracción |
| Franja mojada | Arcade | 81 / 35 mm | 37 % | las dos ruedas | ninguna |
| Grava | Arcade | 34 / 36 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 34 / 36 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 90 / 104 mm | 105 % | 417 ms en el aire | ninguna |
| Franja mojada | Pro | 75 / 36 mm | 35 % | las dos ruedas | ninguna |
| Grava | Pro | 34 / 36 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 34 / 36 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |

## KAIRO Fuga RR

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 9000 rpm, rueda a velocidad fija | 7579 rpm | 7579 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 8193 rpm | 8191 rpm, con la velocidad de rueda al acoplar | 0,02 % |
| Tiempo hasta acoplar del todo | 67 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 9900 rpm | -21,6 | -39,0 | -22,3 | -120,0 | 0,36 |
| A plena carga, 9900 rpm | -7,3 | -13,1 | -22,3 | -31,7 | 0,82 |
| Reteniendo, 9900 rpm | -23,5 | -50,0 | -22,4 | -35,8 | 0,35 |
| Marcha corta, velocidad constante, 9900 rpm | -19,3 | -35,3 | -22,3 | -38,6 | 0,36 |
| Marcha larga, velocidad constante, 9900 rpm | -16,3 | -29,7 | -22,3 | -32,6 | 0,46 |
| Carga frente a retención, mismo régimen | 16,2 dB | 36,9 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,92× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -63,4 / -39,4 / -39,9 / -9,0 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 42,1 m | 0 / 0 ms | 100 % | 111 mm | se detiene recta |
| Seco sin ABS | 38,5 m | 2042 / 0 ms | 100 % | 122 mm | se detiene recta |
| Mojado con ABS | 53,2 m | 0 / 0 ms | 95 % | 104 mm | se detiene recta |
| Mojado sin ABS | 58,7 m | 3867 / 0 ms | 89 % | 101 mm | se detiene recta |
| Grava, Pro | 101,6 m | 0 / 0 ms | 100 % | 72 mm | se detiene recta |
| Seco, Arcade | 41,6 m | 0 / 0 ms | 100 % | 113 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 86 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 49 % | se abre 0,6 m | 36° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 170 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 925 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 91 / 105 mm | 108 % | 392 ms en el aire | ninguna |
| Franja mojada | Arcade | 79 / 34 mm | 38 % | las dos ruedas | ninguna |
| Grava | Arcade | 33 / 35 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 33 / 35 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 91 / 105 mm | 68 % | 417 ms en el aire | ninguna |
| Franja mojada | Pro | 73 / 34 mm | 35 % | las dos ruedas | ninguna |
| Grava | Pro | 33 / 35 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 33 / 35 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,3 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,3 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,3 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,3 km/h | 11 | 4800 |

## VOLTA SS 750

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 8500 rpm, rueda a velocidad fija | 6505 rpm | 6505 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 7662 rpm | 7660 rpm, con la velocidad de rueda al acoplar | 0,02 % |
| Tiempo hasta acoplar del todo | 83 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 6400 rpm | -23,3 | -43,2 | -31,3 | -120,0 | 0,20 |
| A plena carga, 6400 rpm | -10,1 | -17,3 | -30,9 | -31,7 | 0,87 |
| Reteniendo, 6400 rpm | -25,4 | -54,1 | -31,3 | -35,8 | 0,28 |
| Marcha corta, velocidad constante, 6400 rpm | -21,2 | -39,5 | -31,3 | -38,6 | 0,27 |
| Marcha larga, velocidad constante, 6400 rpm | -18,5 | -34,0 | -31,2 | -32,6 | 0,40 |
| Carga frente a retención, mismo régimen | 15,3 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,99× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -34,1 / -19,0 / -9,8 / -38,5 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 42,4 m | 0 / 0 ms | 100 % | 112 mm | se detiene recta |
| Seco sin ABS | 39,5 m | 158 / 0 ms | 100 % | 121 mm | se detiene recta |
| Mojado con ABS | 52,6 m | 0 / 0 ms | 97 % | 110 mm | se detiene recta |
| Mojado sin ABS | 59,7 m | 4025 / 0 ms | 89 % | 108 mm | se detiene recta |
| Grava, Pro | 102,4 m | 0 / 0 ms | 100 % | 77 mm | se detiene recta |
| Seco, Arcade | 42,1 m | 0 / 0 ms | 100 % | 113 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 79 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 46 % | se abre 0,6 m | 36° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 141 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 717 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 94 / 113 mm | 74 % | 383 ms en el aire | tracción |
| Franja mojada | Arcade | 77 / 37 mm | 170 % | las dos ruedas | tracción |
| Grava | Arcade | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 94 / 113 mm | 83 % | 400 ms en el aire | ninguna |
| Franja mojada | Pro | 73 / 37 mm | 36 % | las dos ruedas | ninguna |
| Grava | Pro | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,0 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,0 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,0 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,0 km/h | 11 | 4800 |

## BRENN 990 Toro

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 8500 rpm, rueda a velocidad fija | 6505 rpm | 6505 rpm | -0,00 % |
| El mismo cambio en marcha, a pleno gas | 7568 rpm | 7567 rpm, con la velocidad de rueda al acoplar | 0,02 % |
| Tiempo hasta acoplar del todo | 167 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5400 rpm | -24,1 | -44,0 | -33,0 | -120,0 | 0,21 |
| A plena carga, 5400 rpm | -10,5 | -18,1 | -32,5 | -31,7 | 0,87 |
| Reteniendo, 5400 rpm | -26,2 | -54,7 | -33,2 | -35,8 | 0,26 |
| Marcha corta, velocidad constante, 5400 rpm | -22,0 | -40,3 | -33,0 | -38,6 | 0,29 |
| Marcha larga, velocidad constante, 5400 rpm | -19,2 | -34,7 | -32,9 | -32,6 | 0,43 |
| Carga frente a retención, mismo régimen | 15,8 dB | 36,6 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,80× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -33,6 / -19,2 / -11,3 / -41,8 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 41,0 m | 0 / 0 ms | 100 % | 127 mm | se detiene recta |
| Seco sin ABS | 37,6 m | 175 / 0 ms | 100 % | 138 mm | se detiene recta |
| Mojado con ABS | 53,0 m | 0 / 0 ms | 97 % | 122 mm | se detiene recta |
| Mojado sin ABS | 58,5 m | 3950 / 0 ms | 92 % | 122 mm | se detiene recta |
| Grava, Pro | 98,8 m | 0 / 0 ms | 100 % | 81 mm | se detiene recta |
| Seco, Arcade | 40,4 m | 0 / 0 ms | 100 % | 127 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 83 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 48 % | se abre 0,6 m | 36° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 149 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 880 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 95 / 117 mm | 55 % | 375 ms en el aire | ninguna |
| Franja mojada | Arcade | 82 / 39 mm | 145 % | las dos ruedas | tracción |
| Grava | Arcade | 37 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 37 / 42 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 95 / 118 mm | 64 % | 383 ms en el aire | ninguna |
| Franja mojada | Pro | 78 / 40 mm | 34 % | las dos ruedas | ninguna |
| Grava | Pro | 37 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 37 / 42 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |

## KAIRO N-9 SP

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 9000 rpm, rueda a velocidad fija | 6887 rpm | 6887 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 8159 rpm | 8160 rpm, con la velocidad de rueda al acoplar | -0,00 % |
| Tiempo hasta acoplar del todo | 75 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0005 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5600 rpm | -24,1 | -41,7 | -30,4 | -120,0 | 0,19 |
| A plena carga, 5600 rpm | -10,1 | -15,9 | -30,1 | -31,7 | 0,79 |
| Reteniendo, 5600 rpm | -26,2 | -52,7 | -30,3 | -35,8 | 0,27 |
| Marcha corta, velocidad constante, 5600 rpm | -21,9 | -38,1 | -30,4 | -38,6 | 0,25 |
| Marcha larga, velocidad constante, 5600 rpm | -19,1 | -32,5 | -30,4 | -32,6 | 0,37 |
| Carga frente a retención, mismo régimen | 16,1 dB | 36,9 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,99× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -60,9 / -47,1 / -10,7 / -33,4 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 42,5 m | 0 / 0 ms | 100 % | 120 mm | se detiene recta |
| Seco sin ABS | 40,0 m | 175 / 0 ms | 100 % | 130 mm | se detiene recta |
| Mojado con ABS | 53,9 m | 0 / 0 ms | 96 % | 117 mm | se detiene recta |
| Mojado sin ABS | 60,6 m | 4133 / 0 ms | 88 % | 114 mm | se detiene recta |
| Grava, Pro | 101,4 m | 0 / 0 ms | 100 % | 80 mm | se detiene recta |
| Seco, Arcade | 41,7 m | 0 / 0 ms | 100 % | 120 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 81 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 47 % | se abre 0,6 m | 36° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 148 % | se abre 0,6 m | 38° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 803 % | se abre 0,7 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 95 / 112 mm | 108 % | 392 ms en el aire | tracción |
| Franja mojada | Arcade | 78 / 37 mm | 44 % | las dos ruedas | tracción |
| Grava | Arcade | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 95 / 112 mm | 100 % | 408 ms en el aire | ninguna |
| Franja mojada | Pro | 78 / 36 mm | 37 % | las dos ruedas | ninguna |
| Grava | Pro | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 36 / 39 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |

## NORDKAP 1300 Travesía

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 7000 rpm, rueda a velocidad fija | 5404 rpm | 5404 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 6328 rpm | 6327 rpm, con la velocidad de rueda al acoplar | 0,02 % |
| Tiempo hasta acoplar del todo | 75 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0002 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5200 rpm | -25,8 | -42,8 | -29,3 | -120,0 | 0,22 |
| A plena carga, 5200 rpm | -11,7 | -16,9 | -29,2 | -40,8 | 0,79 |
| Reteniendo, 5200 rpm | -27,6 | -53,8 | -29,5 | -44,9 | 0,22 |
| Marcha corta, velocidad constante, 5200 rpm | -23,6 | -39,1 | -29,3 | -47,8 | 0,22 |
| Marcha larga, velocidad constante, 5200 rpm | -20,8 | -33,5 | -29,3 | -41,8 | 0,26 |
| Carga frente a retención, mismo régimen | 15,8 dB | 36,9 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,93× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -55,9 / -14,7 / -26,3 / -13,0 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 48,0 m | 0 / 0 ms | 96 % | 183 mm | se detiene recta |
| Seco sin ABS | 46,0 m | 0 / 0 ms | 100 % | 192 mm | se detiene recta |
| Mojado con ABS | 67,7 m | 0 / 0 ms | 86 % | 163 mm | se detiene recta |
| Mojado sin ABS | 75,4 m | 5233 / 0 ms | 87 % | 157 mm | se detiene recta |
| Grava, Pro | 81,5 m | 0 / 0 ms | 100 % | 136 mm | se detiene recta |
| Seco, Arcade | 44,7 m | 0 / 0 ms | 100 % | 187 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 82 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 54 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 145 % | se abre 0,6 m | 40° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 927 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 119 / 147 mm | 86 % | 267 ms en el aire | ninguna |
| Franja mojada | Arcade | 118 / 58 mm | 53 % | las dos ruedas | tracción |
| Grava | Arcade | 53 / 63 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 54 / 63 mm | 4 % | las dos ruedas | ninguna |
| Bache | Pro | 119 / 147 mm | 59 % | 275 ms en el aire | ninguna |
| Franja mojada | Pro | 116 / 58 mm | 44 % | las dos ruedas | ninguna |
| Grava | Pro | 53 / 63 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 54 / 63 mm | 4 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,2 km/h | 11 | 4800 |

## BRENN 890 Duna Rally

### A. Cambio (pasa)

| Medida | Valor | Esperado | Error |
|---|---|---|---|
| 2.ª a 3.ª a 7750 rpm, rueda a velocidad fija | 5931 rpm | 5931 rpm | 0,00 % |
| El mismo cambio en marcha, a pleno gas | 6983 rpm | 6981 rpm, con la velocidad de rueda al acoplar | 0,02 % |
| Tiempo hasta acoplar del todo | 75 ms |  |  |
| Diferencia entre motor, cuadro y sonido | 0,0002 | el mismo estado |  |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5200 rpm | -23,7 | -43,4 | -32,8 | -120,0 | 0,18 |
| A plena carga, 5200 rpm | -10,6 | -17,6 | -32,3 | -31,7 | 0,84 |
| Reteniendo, 5200 rpm | -25,6 | -54,4 | -32,8 | -35,8 | 0,26 |
| Marcha corta, velocidad constante, 5200 rpm | -21,6 | -39,8 | -32,8 | -38,6 | 0,23 |
| Marcha larga, velocidad constante, 5200 rpm | -18,9 | -34,2 | -32,7 | -32,6 | 0,33 |
| Carga frente a retención, mismo régimen | 14,9 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,87× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -33,8 / -18,7 / -9,6 / -41,6 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 50,6 m | 0 / 0 ms | 95 % | 208 mm | se detiene recta |
| Seco sin ABS | 49,3 m | 0 / 0 ms | 100 % | 217 mm | se detiene recta |
| Mojado con ABS | 63,3 m | 0 / 0 ms | 92 % | 197 mm | se detiene recta |
| Mojado sin ABS | 72,8 m | 4958 / 0 ms | 87 % | 188 mm | se detiene recta |
| Grava, Pro | 78,7 m | 0 / 0 ms | 100 % | 155 mm | se detiene recta |
| Seco, Arcade | 46,5 m | 0 / 0 ms | 100 % | 214 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 80 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 53 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 132 % | se abre 0,6 m | 39° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 921 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 133 / 164 mm | 81 % | 258 ms en el aire | ninguna |
| Franja mojada | Arcade | 149 / 73 mm | 46 % | las dos ruedas | ninguna |
| Grava | Arcade | 68 / 78 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 68 / 78 mm | 4 % | las dos ruedas | ninguna |
| Bache | Pro | 133 / 164 mm | 65 % | 258 ms en el aire | ninguna |
| Franja mojada | Pro | 136 / 73 mm | 43 % | las dos ruedas | ninguna |
| Grava | Pro | 68 / 78 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 68 / 78 mm | 4 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 65,1 km/h | 11 | 4800 |
| 60 | 40,000 s | 0,000000 m | 65,1 km/h | 11 | 4800 |
| 120 | 40,000 s | 0,000000 m | 65,1 km/h | 11 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 65,1 km/h | 11 | 4800 |

## VESPERA Urbia 125

### A. Cambio (dato)

| Medida | Valor |
|---|---|
| Transmisión | Variador: no tiene marchas |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 5200 rpm | -29,7 | -51,6 | -34,3 | -120,0 | 0,16 |
| A plena carga, 5200 rpm | -16,1 | -25,7 | -34,0 | -33,6 | 0,70 |
| Reteniendo, 5200 rpm | -32,2 | -62,5 | -34,2 | -37,8 | 0,18 |
| Marcha corta, velocidad constante, 5200 rpm | -27,5 | -47,9 | -34,3 | -40,6 | 0,20 |
| Marcha larga, velocidad constante, 5200 rpm | -24,7 | -42,3 | -34,3 | -34,6 | 0,30 |
| Carga frente a retención, mismo régimen | 16,1 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,85× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -35,7 / -32,9 / -28,5 / -23,6 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 54,9 m | 0 / 0 ms | 91 % | 89 mm | se detiene recta |
| Seco sin ABS | 54,8 m | 0 / 0 ms | 91 % | 89 mm | se detiene recta |
| Mojado con ABS | 56,9 m | 0 / 0 ms | 81 % | 84 mm | se detiene recta |
| Mojado sin ABS | 63,3 m | 3650 / 0 ms | 85 % | 89 mm | se detiene recta |
| Grava, Pro | 93,5 m | 0 / 0 ms | 100 % | 81 mm | se detiene recta |
| Seco, Arcade | 53,5 m | 0 / 0 ms | 89 % | 88 mm | se detiene recta |
| La rueda trasera entra en el agua | 75 ms después |  |  |  | 73 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 42 % | se abre 0,2 m | 34° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 127 % | se abre 0,3 m | 36° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 520 % | se abre 0,3 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 86 / 99 mm | 86 % | 383 ms en el aire | tracción |
| Franja mojada | Arcade | 61 / 32 mm | 28 % | las dos ruedas | ninguna |
| Grava | Arcade | 31 / 35 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 31 / 35 mm | 4 % | las dos ruedas | ninguna |
| Bache | Pro | 84 / 101 mm | 234 % | 425 ms en el aire | ninguna |
| Franja mojada | Pro | 60 / 32 mm | 26 % | las dos ruedas | ninguna |
| Grava | Pro | 31 / 35 mm | 4 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 31 / 35 mm | 4 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 62,1 km/h | 0 | 4800 |
| 60 | 40,000 s | 0,000000 m | 62,1 km/h | 0 | 4800 |
| 120 | 40,000 s | 0,000000 m | 62,1 km/h | 0 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 62,1 km/h | 0 | 4800 |

## KAIRO T-560 Maxi

### A. Cambio (dato)

| Medida | Valor |
|---|---|
| Transmisión | Variador: no tiene marchas |

### B. Sonido, comprobación técnica sin escucha (pasa)

| Caso | Escape | Admisión | Mecánica | Transmisión | Pico |
|---|---|---|---|---|---|
| En punto muerto, 4200 rpm | -25,7 | -48,1 | -34,1 | -120,0 | 0,14 |
| A plena carga, 4200 rpm | -12,3 | -22,2 | -33,5 | -33,6 | 0,76 |
| Reteniendo, 4200 rpm | -28,2 | -59,0 | -34,2 | -37,7 | 0,14 |
| Marcha corta, velocidad constante, 4200 rpm | -23,5 | -44,5 | -34,1 | -40,6 | 0,18 |
| Marcha larga, velocidad constante, 4200 rpm | -20,8 | -38,9 | -34,0 | -34,6 | 0,26 |
| Carga frente a retención, mismo régimen | 15,9 dB | 36,8 dB |  |  |  |
| Salto máximo en un cambio frente al sonido normal | 0,73× |  |  |  |  |
| Órdenes 0,5 / 1,0 / 1,5 / 2,0 del cigüeñal, a plena carga | -34,6 / -23,5 / -16,3 / -38,3 |  |  |  |  |

### C. Frenada y curva (pasa)

| Caso | Distancia desde 100 km/h | Bloqueo del. / tras. | Carga delantera | Horquilla | Final |
|---|---|---|---|---|---|
| Seco con ABS | 44,7 m | 0 / 0 ms | 95 % | 114 mm | se detiene recta |
| Seco sin ABS | 43,7 m | 0 / 0 ms | 93 % | 121 mm | se detiene recta |
| Mojado con ABS | 58,4 m | 0 / 0 ms | 79 % | 108 mm | se detiene recta |
| Mojado sin ABS | 64,6 m | 4058 / 0 ms | 79 % | 111 mm | se detiene recta |
| Grava, Pro | 92,7 m | 0 / 0 ms | 100 % | 94 mm | se detiene recta |
| Seco, Arcade | 42,0 m | 0 / 0 ms | 95 % | 117 mm | se detiene recta |
| La rueda trasera entra en el agua | 83 ms después |  |  |  | 86 ms por la distancia entre ejes |
| Frenar al 25 % inclinada, con ABS |  |  | uso del agarre 48 % | se abre 0,6 m | 37° de máxima |
| Frenar al 90 % inclinada, con ABS |  |  | uso del agarre 191 % | se abre 0,5 m | 39° de máxima |
| Frenar al 90 % inclinada, sin ABS |  |  | uso del agarre 704 % | se abre 0,6 m | cae: delantera |

### D. Superficies y perfil (pasa)

| Tramo | Perfil | Horquilla / amortiguador | Uso del agarre | Contacto | Ayudas |
|---|---|---|---|---|---|
| Bache | Arcade | 109 / 112 mm | 137 % | 317 ms en el aire | tracción |
| Franja mojada | Arcade | 87 / 40 mm | 42 % | las dos ruedas | ninguna |
| Grava | Arcade | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Arcade | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Bache | Pro | 110 / 112 mm | 179 % | 317 ms en el aire | tracción |
| Franja mojada | Pro | 82 / 40 mm | 44 % | las dos ruedas | ninguna |
| Grava | Pro | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Vuelta al asfalto | Pro | 39 / 42 mm | 3 % | las dos ruedas | ninguna |
| Ficha del motor y del chasis tras cambiar de perfil |  | sin cambios |  |  |  |

### E. Estabilidad (pasa)

| Imágenes por segundo | Tiempo simulado | Diferencia de posición | Velocidad final | Cambios | Muestras de sonido |
|---|---|---|---|---|---|
| 30 | 40,000 s | 0,000000 m | 64,5 km/h | 0 | 4800 |
| 60 | 40,000 s | 0,000000 m | 64,5 km/h | 0 | 4800 |
| 120 | 40,000 s | 0,000000 m | 64,5 km/h | 0 | 4800 |
| Irregulares, de 28 a 160 | 40,000 s | 0,000000 m | 64,5 km/h | 0 | 4800 |

## Catálogo

### F. Ficha y banco de sonido (pasa)

| Moto | Ficha | Banco | Etiqueta | Con una toma que falta | Tomas simuladas: todas / sin las altas |
|---|---|---|---|---|---|
| arvena | arvena v1 | arvena | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| nayori | nayori v1 | nayori | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| velsara | velsara v1 | velsara | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| fuga | fuga v1 | fuga | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| ss7 | ss7 v1 | ss7 | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| toro | toro v1 | toro | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| n9 | n9 v1 | n9 | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| travesia | travesia v1 | travesia | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| duna | duna v1 | duna | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| urbia | urbia v1 | urbia | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
| tmaxi | tmaxi v1 | tmaxi | Recreación provisional | avisa (ralenti) y usa la recreación | Grabación real del modelo / Audio híbrido |
