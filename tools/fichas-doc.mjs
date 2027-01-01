// Escribe docs/motos.md: ficha breve de cada moto con procedencia de datos, sonido, tomas que faltan y rutas. Uso: npm run fichas
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { FICHAS, ORIGEN, relacion } from '../src/bikes/fichas/index.js'; import { cargarBanco, BANCOS } from '../src/bikes/sonido/bancos.js'; import { bikeById } from '../src/bikes/catalog.js';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), es = (v, d = 0) => Number(v).toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: d, useGrouping: 'always' }), existe = (f) => (fs.existsSync(path.join(R, f)) ? '`' + f + '`' : '**no existe** `' + f + '`');
let t = `# Fichas de las motos

Las once motos son **de ficción**: marca, nombre, silueta, cuadro y gráficos propios. Ninguna es oficial ni está aprobada por un fabricante. Tres toman como referencia los datos técnicos públicos de un modelo real.

Este archivo lo escribe \`npm run fichas\` a partir de los datos que usa el juego. No lo edites a mano.

Procedencia de cada dato: ${Object.values(ORIGEN).map((x) => x.toLowerCase()).join(' · ')}.
`;
let falta = '';
for (const f of Object.values(FICHAS)) {
  const b = bikeById(f.id), s = await cargarBanco(f.id, async () => null), m = f.motor, c = f.chasis, e = f.equipo, n = f.trans.marchas.length;
  const eq = [['abs', e.absCurva ? 'ABS sensible a la inclinación' : 'ABS'], ['tc', e.tcCurva ? 'control de tracción sensible a la inclinación' : 'control de tracción'], ['caballito', 'control de caballito'], ['frenoMotor', 'control de freno motor'], ['rapido', 'cambio rápido'], ['modos', 'modos de motor']].filter(([k]) => e[k]).map(([, x]) => x);
  t += `\n## ${b.brand} ${b.name}\n\n${b.label}. ${f.referencia ? 'Referencia técnica: ' + f.referencia + '.' : 'Diseño propio, sin modelo real detrás.'}\n\n| | |\n|---|---|\n| Identificador | \`${f.id}\`, versión ${f.version} |\n| Motor | ${m.texto} |\n| Encendidos | ${m.encendido.map((x) => x + '°').join(', ')} en un ciclo de 720° |\n| Potencia y par | ${es(m.kw, 1)} kW a ${es(m.rpmKw)} rpm, ${es(m.nm, 1)} Nm a ${es(m.rpmNm)} rpm |\n| Corte de encendido | ${es(m.corte)} rpm |\n| Desarrollo total | ${f.trans.variador ? 'variador continuo' : Array.from({ length: n }, (_, i) => es(relacion(f, i + 1), 2)).join(' / ')} |\n| Masa, batalla | ${es(c.masa)} kg, ${es(c.batalla * 1000)} mm |\n| Lanzamiento, avance | ${es(c.lanzamiento, 1)}°, ${es(c.avance * 1000)} mm |\n| Neumáticos | ${f.ruedas.del.medida} y ${f.ruedas.tras.medida} |\n| Electrónica de serie | ${eq.join(', ') || 'ninguna'} |\n| Sonido | **${s.etiqueta}**. ${s.procedencia} |\n| Grabaciones reales | ${s.tomas.length} de ${s.tomas.length + s.faltan.length} |\n| Ficha | ${existe(`src/bikes/fichas/${f.id}.js`)} |\n| Banco de sonido | ${existe('src/bikes/sonido/bancos.js')}, entrada \`${f.id}\` |\n| Modelo | ${existe(`tools/mallas/motos/${f.id}.mjs`)} → ${existe(`public/a/motos/${f.id}.json`)} |\n`;
  if (f.referencia) { t += '\n| Dato | Procedencia | Nota |\n|---|---|---|\n' + Object.entries(f.origen).map(([k, [o, u, x]]) => `| ${k} | ${ORIGEN[o]}${/^https?:/.test(u || '') ? ` ([enlace](${u}))` : u ? ` (${u.toLowerCase()})` : ''} | ${x || ''} |`).join('\n') + '\n'; }
  falta ||= s.faltan.map((x) => '- ' + x).join('\n');
}
t += `\n## Grabaciones que faltan\n\nLa lista es la misma para las once motos: no hay ninguna toma real todavía.\n\n${falta}\n\nPara sustituir la recreación por una toma autorizada, añade sus datos en \`tomas\` dentro de \`src/bikes/sonido/bancos.js\` (archivo, toma, canal, rpm, carga, fuente, permiso, modelo, escape y micrófono). Sin fuente y permiso, el juego la rechaza y sigue con la recreación. La etiqueta cambia sola a «Audio híbrido» o «Grabación real del modelo». La física no se toca.\n`;
fs.writeFileSync(path.join(R, 'docs/motos.md'), t); console.log('docs/motos.md', Object.keys(FICHAS).length, 'motos');
