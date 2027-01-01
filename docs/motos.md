# Fichas de las motos

Las once motos son **de ficción**: marca, nombre, silueta, cuadro y gráficos propios. Ninguna es oficial ni está aprobada por un fabricante. Tres toman como referencia los datos técnicos públicos de un modelo real.

Este archivo lo escribe `npm run fichas` a partir de los datos que usa el juego. No lo edites a mano.

Procedencia de cada dato: dato del fabricante · referencia secundaria · cálculo · estimación por validar · diseño propio.

## ARVENA GT 1000

Crossover deportiva. Referencia técnica: BMW S 1000 XR (2024).

| | |
|---|---|
| Identificador | `arvena`, versión 1 |
| Motor | Cuatro cilindros en línea, 999 cm³ |
| Encendidos | 0°, 180°, 360°, 540° en un ciclo de 720° |
| Potencia y par | 125 kW a 11.000 rpm, 114 Nm a 9.250 rpm |
| Corte de encendido | 12.000 rpm |
| Desarrollo total | 11,57 / 9,14 / 7,55 / 6,45 / 5,7 / 5,1 |
| Masa, batalla | 227 kg, 1.552 mm |
| Lanzamiento, avance | 24,9°, 117 mm |
| Neumáticos | 120/70 ZR17 y 190/55 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/arvena.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `arvena` |
| Modelo | `tools/mallas/motos/arvena.mjs` → `public/a/motos/arvena.json` |

| Dato | Procedencia | Nota |
|---|---|---|
| Potencia 125 kW a 11.000 rpm | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/emea/es/bmw-motorrad-presenta-la-nueva-bmw-s-1000-xr)) |  |
| Par 114 Nm a 9.250 rpm | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/emea/es/bmw-motorrad-presenta-la-nueva-bmw-s-1000-xr)) |  |
| Cilindrada 999 cm³ | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) |  |
| Relación primaria y seis marchas | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) |  |
| Relación final 2,647 | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) | La nota la publica igual que la primera marcha; coincide con un 45/17 |
| Masa en orden de marcha 227 kg | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) | 500 lb convertidas |
| Batalla 1.552 mm, lanzamiento 24,9°, avance 117 mm | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) |  |
| Suspensión 150/150 mm y neumáticos | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) |  |
| Control de tracción, ABS en curva y freno motor de serie | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) |  |
| Cambio rápido | Dato del fabricante ([enlace](https://newsroom.bmwgroup.com/americas/the-new-2024-bmw-s-1000-xr)) | Opcional en el paquete Premium: se monta en el taller |
| Curva completa de par | Cálculo | Interpolada entre los dos máximos publicados |
| Régimen de corte 12.000 rpm y ralentí | Estimación por validar |  |
| Inercias, centro de gravedad y muelles | Estimación por validar |  |
| Área frontal (CdA) | Estimación por validar |  |

## NAYORI N7

Naked compacta. Referencia técnica: Yamaha MT-07 (2024, potencia completa).

| | |
|---|---|
| Identificador | `nayori`, versión 1 |
| Motor | Bicilíndrico en paralelo a 270°, 689 cm³ |
| Encendidos | 0°, 270° en un ciclo de 720° |
| Potencia y par | 54 kW a 8.750 rpm, 67 Nm a 6.500 rpm |
| Corte de encendido | 10.200 rpm |
| Desarrollo total | 14,72 / 10,99 / 8,44 / 6,73 / 5,64 / 4,99 |
| Masa, batalla | 184 kg, 1.400 mm |
| Lanzamiento, avance | 24,8°, 90 mm |
| Neumáticos | 120/70 ZR17 y 180/55 ZR17 |
| Electrónica de serie | ABS |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/nayori.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `nayori` |
| Modelo | `tools/mallas/motos/nayori.mjs` → `public/a/motos/nayori.json` |

| Dato | Procedencia | Nota |
|---|---|---|
| Potencia 54 kW a 8.750 rpm | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) |  |
| Par 67 Nm a 6.500 rpm | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) |  |
| Diámetro por carrera 80,0 × 68,6 mm | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) |  |
| Batalla 1.400 mm, avance 90 mm, recorridos 130 mm | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) |  |
| Discos de 298 y 245 mm | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) |  |
| Masa llena 184 kg | Dato del fabricante ([enlace](https://yamahamotorsports.com/models/24-mt-07/specs)) | 406 lb convertidas |
| Relaciones de cambio, primaria 77/40 y final 43/16 | Referencia secundaria ([enlace](https://manualslib.com/manual/837941/Yamaha-Mt-07.html?page=97)) | Manual del propietario sin año visible: contrastar con el de 2024 |
| Cambio rápido | Dato del fabricante ([enlace](https://cdn2.yamaha-motor.eu/prod/product-assets/2024/MT07A/Factsheets/2024-MT07A_es-ES.pdf)) | La ficha dice «preparada para instalarlo»: no es de serie |
| Control de tracción | Estimación por validar | No aparece en la ficha de 2024: se trata como ausente |
| Curva completa de par | Cálculo | Interpolada entre los dos máximos publicados |
| Régimen de corte y ralentí | Estimación por validar |  |
| Inercias, centro de gravedad y muelles | Estimación por validar |  |
| Área frontal (CdA) | Estimación por validar |  |

## VELSARA Corsa 4

Superdeportiva V4. Referencia técnica: Ducati Panigale V4 1.103 cm³ (generación por confirmar).

| | |
|---|---|
| Identificador | `velsara`, versión 1 |
| Motor | V4 a 90° con encendidos agrupados, 1.103 cm³ |
| Encendidos | 0°, 90°, 290°, 380° en un ciclo de 720° |
| Potencia y par | 158,9 kW a 13.500 rpm, 121 Nm a 11.250 rpm |
| Corte de encendido | 14.300 rpm |
| Desarrollo total | 11,07 / 9,23 / 8,01 / 7,03 / 6,29 / 5,66 |
| Masa, batalla | 198 kg, 1.469 mm |
| Lanzamiento, avance | 24°, 98 mm |
| Neumáticos | 120/70 ZR17 y 200/60 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/velsara.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `velsara` |
| Modelo | `tools/mallas/motos/velsara.mjs` → `public/a/motos/velsara.json` |

| Dato | Procedencia | Nota |
|---|---|---|
| V4 a 90°, 1.103 cm³ y cigüeñal contrarrotante | Referencia secundaria ([enlace](https://www.ducati.com/us/en/bikes/panigale/panigale-v4/engine)) |  |
| Encendidos en 0°, 90°, 290° y 380° | Referencia secundaria (encargo del usuario) |  |
| Primaria 1,80, seis marchas y 41/16 | Referencia secundaria ([enlace](https://www.ducati.com/us/en/bikes/panigale/panigale-v4/engine)) | El desarrollo final cambia según la generación |
| Potencia 216 CV a 13.500 rpm | Referencia secundaria ([enlace](https://www.ducati.com/us/en/bikes/panigale/panigale-v4/engine)) |  |
| Par 121 Nm a 11.250 rpm | Estimación por validar |  |
| Masa, batalla y geometría | Estimación por validar |  |
| Curva completa de par | Cálculo |  |
| Inercias, muelles y aerodinámica | Estimación por validar |  |

## KAIRO Fuga RR

Deportiva. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `fuga`, versión 1 |
| Motor | Cuatro cilindros en línea, 999 cm³ |
| Encendidos | 0°, 180°, 360°, 540° en un ciclo de 720° |
| Potencia y par | 157,4 kW a 13.500 rpm, 113 Nm a 12.400 rpm |
| Corte de encendido | 14.500 rpm |
| Desarrollo total | 11,89 / 9,56 / 8,05 / 6,95 / 6,22 / 5,67 |
| Masa, batalla | 199 kg, 1.420 mm |
| Lanzamiento, avance | 24°, 100 mm |
| Neumáticos | 120/70 ZR17 y 200/55 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/fuga.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `fuga` |
| Modelo | `tools/mallas/motos/fuga.mjs` → `public/a/motos/fuga.json` |

## VOLTA SS 750

Deportiva. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `ss7`, versión 1 |
| Motor | Bicilíndrico en paralelo a 270°, 755 cm³ |
| Encendidos | 0°, 270° en un ciclo de 720° |
| Potencia y par | 69,9 kW a 10.000 rpm, 72 Nm a 8.000 rpm |
| Corte de encendido | 10.800 rpm |
| Desarrollo total | 14,85 / 11,1 / 8,49 / 6,77 / 5,68 / 5 |
| Masa, batalla | 189 kg, 1.420 mm |
| Lanzamiento, avance | 24,1°, 99 mm |
| Neumáticos | 120/70 ZR17 y 180/55 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción, control de caballito, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/ss7.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `ss7` |
| Modelo | `tools/mallas/motos/ss7.mjs` → `public/a/motos/ss7.json` |

## BRENN 990 Toro

Naked. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `toro`, versión 1 |
| Motor | Bicilíndrico en paralelo a 270°, 947 cm³ |
| Encendidos | 0°, 270° en un ciclo de 720° |
| Potencia y par | 90,5 kW a 9.500 rpm, 103 Nm a 6.750 rpm |
| Corte de encendido | 10.800 rpm |
| Desarrollo total | 14,66 / 10,96 / 8,38 / 6,69 / 5,61 / 4,94 |
| Masa, batalla | 190 kg, 1.430 mm |
| Lanzamiento, avance | 24,3°, 99 mm |
| Neumáticos | 120/70 ZR17 y 180/55 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/toro.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `toro` |
| Modelo | `tools/mallas/motos/toro.mjs` → `public/a/motos/toro.json` |

## KAIRO N-9 SP

Naked. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `n9`, versión 1 |
| Motor | Tres cilindros en línea, 890 cm³ |
| Encendidos | 0°, 240°, 480° en un ciclo de 720° |
| Potencia y par | 87,5 kW a 10.000 rpm, 93 Nm a 7.000 rpm |
| Corte de encendido | 11.800 rpm |
| Desarrollo total | 17,07 / 12,76 / 9,76 / 7,79 / 6,53 / 5,75 |
| Masa, batalla | 193 kg, 1.430 mm |
| Lanzamiento, avance | 24,8°, 108 mm |
| Neumáticos | 120/70 ZR17 y 180/55 ZR17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/n9.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `n9` |
| Modelo | `tools/mallas/motos/n9.mjs` → `public/a/motos/n9.json` |

## NORDKAP 1300 Travesía

Trail. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `travesia`, versión 1 |
| Motor | Dos cilindros opuestos, 1.300 cm³ |
| Encendidos | 0°, 360° en un ciclo de 720° |
| Potencia y par | 106,6 kW a 7.750 rpm, 149 Nm a 6.500 rpm |
| Corte de encendido | 9.000 rpm |
| Desarrollo total | 14,17 / 9,93 / 7,67 / 6,27 / 5,34 / 4,59 |
| Masa, batalla | 240 kg, 1.540 mm |
| Lanzamiento, avance | 25,5°, 112 mm |
| Neumáticos | 120/70 R19 y 170/60 R17 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/travesia.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `travesia` |
| Modelo | `tools/mallas/motos/travesia.mjs` → `public/a/motos/travesia.json` |

## BRENN 890 Duna Rally

Trail. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `duna`, versión 1 |
| Motor | Bicilíndrico en paralelo a 270°, 889 cm³ |
| Encendidos | 0°, 270° en un ciclo de 720° |
| Potencia y par | 77,2 kW a 8.000 rpm, 100 Nm a 6.500 rpm |
| Corte de encendido | 9.800 rpm |
| Desarrollo total | 16,99 / 12,7 / 9,72 / 7,75 / 6,5 / 5,72 |
| Masa, batalla | 200 kg, 1.540 mm |
| Lanzamiento, avance | 26,3°, 110 mm |
| Neumáticos | 90/90-21 y 150/70 R18 |
| Electrónica de serie | ABS sensible a la inclinación, control de tracción sensible a la inclinación, control de caballito, control de freno motor, cambio rápido, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/duna.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `duna` |
| Modelo | `tools/mallas/motos/duna.mjs` → `public/a/motos/duna.json` |

## VESPERA Urbia 125

Scooter. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `urbia`, versión 1 |
| Motor | Monocilíndrico, 125 cm³ |
| Encendidos | 0° en un ciclo de 720° |
| Potencia y par | 10,3 kW a 8.500 rpm, 12 Nm a 6.500 rpm |
| Corte de encendido | 9.700 rpm |
| Desarrollo total | variador continuo |
| Masa, batalla | 131 kg, 1.350 mm |
| Lanzamiento, avance | 26,5°, 90 mm |
| Neumáticos | 110/70-12 y 120/70-12 |
| Electrónica de serie | ABS |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/urbia.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `urbia` |
| Modelo | `tools/mallas/motos/urbia.mjs` → `public/a/motos/urbia.json` |

## KAIRO T-560 Maxi

Scooter. Diseño propio, sin modelo real detrás.

| | |
|---|---|
| Identificador | `tmaxi`, versión 1 |
| Motor | Bicilíndrico en paralelo a 270°, 562 cm³ |
| Encendidos | 0°, 270° en un ciclo de 720° |
| Potencia y par | 35,3 kW a 7.500 rpm, 55 Nm a 5.250 rpm |
| Corte de encendido | 8.200 rpm |
| Desarrollo total | variador continuo |
| Masa, batalla | 218 kg, 1.570 mm |
| Lanzamiento, avance | 26°, 98 mm |
| Neumáticos | 120/70 R15 y 160/60 R15 |
| Electrónica de serie | ABS, control de tracción, modos de motor |
| Sonido | **Recreación provisional**. Síntesis propia por orden de encendido, hecha para este juego. Sin grabaciones ni sonido de otros juegos. |
| Grabaciones reales | 0 de 12 |
| Ficha | `src/bikes/fichas/tmaxi.js` |
| Banco de sonido | `src/bikes/sonido/bancos.js`, entrada `tmaxi` |
| Modelo | `tools/mallas/motos/tmaxi.mjs` → `public/a/motos/tmaxi.json` |

## Grabaciones que faltan

La lista es la misma para las once motos: no hay ninguna toma real todavía.

- Arranque en frío y en caliente
- Ralentí estable
- Aceleración en vacío
- Carga parcial en banco, regímenes fijos
- Plena carga en banco, regímenes fijos
- Gas cerrado a régimen fijo
- Retención en marcha
- Cambio ascendente
- Reducción
- Limitador
- Parada del motor
- Paso exterior

Para sustituir la recreación por una toma autorizada, añade sus datos en `tomas` dentro de `src/bikes/sonido/bancos.js` (archivo, toma, canal, rpm, carga, fuente, permiso, modelo, escape y micrófono). Sin fuente y permiso, el juego la rechaza y sigue con la recreación. La etiqueta cambia sola a «Audio híbrido» o «Grabación real del modelo». La física no se toca.
