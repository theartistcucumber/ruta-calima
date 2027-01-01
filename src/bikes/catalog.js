// Catálogo de motos (marcas ficticias inspiradas en los segmentos actuales), piezas de tuning y equipaje.
export const BIKES = [
  { id: 'arvena', brand: 'ARVENA', name: 'GT 1000', year: 2026, cat: 'trail', label: 'Crossover deportiva', price: 19400, hp: 170, kg: 227, vmax: 253, nm: 114, redline: 11500, eng: 'i4', cc: 999, gears: 6, agility: 0.95, brake: 1.08, lean: 50, offroad: 0.3, tank: 20, color: '#b89a6e', accent: '#e2571e', rim: '#1b1d20', cross: true },
  { id: 'nayori', brand: 'NAYORI', name: 'N7', year: 2026, cat: 'naked', label: 'Naked compacta', price: 7900, hp: 73, kg: 184, vmax: 206, nm: 67, redline: 9800, eng: 'p2', cc: 689, gears: 6, agility: 1.08, brake: 0.96, lean: 49, offroad: 0.3, tank: 14, color: '#137567', accent: '#f1e8d4', rim: '#b27a3c' },
  { id: 'velsara', brand: 'VELSARA', name: 'Corsa 4', year: 2026, cat: 'sport', label: 'Superdeportiva V4', price: 29900, hp: 216, kg: 198, vmax: 299, nm: 121, redline: 13800, eng: 'v4', cc: 1103, gears: 6, agility: 0.9, brake: 1.15, lean: 58, offroad: 0.15, tank: 17, color: '#4a1c96', accent: '#f3efe6', rim: '#c9a44a' },
  { id: 'fuga', brand: 'KAIRO', name: 'Fuga RR', year: 2026, cat: 'sport', label: 'Deportiva', price: 24900, hp: 214, kg: 199, vmax: 299, nm: 113, redline: 14500, eng: 'i4', cc: 999, gears: 6, agility: 0.86, brake: 1.12, lean: 58, offroad: 0.15, tank: 16.5, color: '#c4121f', accent: '#f4f4f4', rim: '#15171a', wing: true },
  { id: 'ss7', brand: 'VOLTA', name: 'SS 750', year: 2026, cat: 'sport', label: 'Deportiva', price: 11900, hp: 95, kg: 189, vmax: 235, nm: 72, redline: 10500, eng: 'p2', cc: 755, gears: 6, agility: 1, brake: 1.03, lean: 55, offroad: 0.15, tank: 15, color: '#1846c9', accent: '#ffd23f', rim: '#1a1c20' },
  { id: 'toro', brand: 'BRENN', name: '990 Toro', year: 2026, cat: 'naked', label: 'Naked', price: 14900, hp: 123, kg: 190, vmax: 238, nm: 103, redline: 10500, eng: 'p2', cc: 947, gears: 6, agility: 1.05, brake: 1.06, lean: 54, offroad: 0.3, tank: 14.8, color: '#ff5a10', accent: '#101215', rim: '#ff5a10', facet: true },
  { id: 'n9', brand: 'KAIRO', name: 'N-9 SP', year: 2026, cat: 'naked', label: 'Naked', price: 11200, hp: 119, kg: 193, vmax: 225, nm: 93, redline: 11500, eng: 'i3', cc: 890, gears: 6, agility: 1.02, brake: 1.02, lean: 53, offroad: 0.3, tank: 14, color: '#23272d', accent: '#33d6ff', rim: '#2a6bff' },
  { id: 'travesia', brand: 'NORDKAP', name: '1300 Travesía', year: 2026, cat: 'trail', label: 'Trail', price: 21500, hp: 145, kg: 240, vmax: 222, nm: 149, redline: 9000, eng: 'boxer', cc: 1300, gears: 6, agility: 0.86, brake: 1.02, lean: 48, offroad: 0.78, tank: 24, color: '#e9eae6', accent: '#1f52c4', rim: '#c9a44a', shaft: true },
  { id: 'duna', brand: 'BRENN', name: '890 Duna Rally', year: 2026, cat: 'trail', label: 'Trail', price: 15900, hp: 105, kg: 200, vmax: 200, nm: 100, redline: 10000, eng: 'p2', cc: 889, gears: 6, agility: 0.98, brake: 0.98, lean: 47, offroad: 1, tank: 20, color: '#f36a12', accent: '#14233f', rim: '#15171a', rally: true },
  { id: 'urbia', brand: 'VESPERA', name: 'Urbia 125', year: 2026, cat: 'scooter', label: 'Scooter', price: 3900, hp: 14, kg: 131, vmax: 103, nm: 12, redline: 9500, eng: 's1', cc: 125, gears: 1, agility: 1.1, brake: 0.82, lean: 40, offroad: 0.2, tank: 8, color: '#8fc7bd', accent: '#f1ece0', rim: '#d8d8d4', retro: true },
  { id: 'tmaxi', brand: 'KAIRO', name: 'T-560 Maxi', year: 2026, cat: 'scooter', label: 'Scooter', price: 13500, hp: 48, kg: 218, vmax: 164, nm: 55, redline: 8000, eng: 'p2', cc: 562, gears: 1, agility: 0.92, brake: 0.95, lean: 45, offroad: 0.2, tank: 15, color: '#3b4046', accent: '#d08a2e', rim: '#17191c' },
];
export const bikeById = (id) => BIKES.find((b) => b.id === id) || BIKES[0];

export const PAINTS = [['Rojo Calima', '#c4121f'], ['Azul Mistral', '#1846c9'], ['Naranja Brasa', '#ff5a10'], ['Grafito', '#23272d'], ['Blanco Sal', '#e9eae6'], ['Verde Pinar', '#1d5b3a'], ['Amarillo Arcén', '#ffc400'], ['Menta', '#8fc7bd'], ['Arena', '#c8a97a'], ['Negro', '#0b0c0e'], ['Magenta Ocaso', '#d81e6a'], ['Bronce', '#8a5a2c'], ['Duna dorada', '#b89a6e'], ['Verde Ría', '#137567'], ['Violeta Noche', '#4a1c96']];
export const RIMS = [['Negro', '#15171a'], ['Oro', '#c9a44a'], ['Blanco', '#e8e8e4'], ['Rojo', '#c4121f'], ['Azul', '#2a6bff'], ['Naranja', '#ff5a10'], ['Titanio', '#8c8f94'], ['Bronce', '#b27a3c']];
// f: efecto sobre { hp, brake, grip, off, handling, vmax }
export const PARTS = {
  motor: { label: 'Motor', opts: [{ n: 'De serie', p: 0 }, { n: 'Stage 1 · Filtro y mapa', p: 650, f: { hp: 1.07 } }, { n: 'Stage 2 · Árboles y admisión', p: 1900, f: { hp: 1.15, vmax: 1.03 } }, { n: 'Stage 3 · Preparación circuito', p: 4200, f: { hp: 1.26, vmax: 1.07 } }] },
  escape: { label: 'Escape', opts: [{ n: 'De serie', p: 0 }, { n: 'Titanio', p: 890, f: { hp: 1.03 } }, { n: 'Carbono', p: 1150, f: { hp: 1.04 } }, { n: 'Racing sin DB-killer', p: 1450, f: { hp: 1.05 }, loud: 1 }] },
  cambio: { label: 'Cambio rápido', opts: [{ n: 'De serie', p: 0 }, { n: 'Bidireccional sin embrague', p: 420 }] },
  frenos: { label: 'Frenos', opts: [{ n: 'De serie', p: 0 }, { n: 'Pastillas sinterizadas', p: 180, f: { brake: 1.06 } }, { n: 'Pinzas radiales', p: 980, f: { brake: 1.15 } }] },
  susp: { label: 'Suspensión', opts: [{ n: 'De serie', p: 0 }, { n: 'Muelles progresivos', p: 420, f: { handling: 1.06, off: 1.05 } }, { n: 'Electrónica semiactiva', p: 1850, f: { handling: 1.14, off: 1.1 } }] },
  ruedas: { label: 'Neumáticos', opts: [{ n: 'Sport-touring', p: 0 }, { n: 'Hipersport', p: 340, f: { grip: 1.09, off: 0.7 } }, { n: 'Mixtos 50/50', p: 310, f: { grip: 0.96, off: 1.35 } }, { n: 'Tacos', p: 330, f: { grip: 0.86, off: 1.75 } }] },
  cupula: { label: 'Cúpula', opts: [{ n: 'De serie', p: 0 }, { n: 'Racing baja', p: 120, f: { vmax: 1.01 } }, { n: 'Touring alta', p: 190, f: { rest: 1 } }] },
  neon: { label: 'Luz bajo chasis', opts: [{ n: 'Sin luz', p: 0 }, { n: 'Azul', p: 160, c: '#2a7bff' }, { n: 'Magenta', p: 160, c: '#ff2a8a' }, { n: 'Verde', p: 160, c: '#3dff7a' }, { n: 'Ámbar', p: 160, c: '#ffa21a' }] },
};
// Equipaje: en qué categorías encaja, peso y para qué sirve
export const GEAR = [
  { id: 'laterales', n: 'Maletas laterales de aluminio', p: 890, kg: 11, cats: ['trail'], d: 'Dos maletas de 38 litros, una a cada lado.' },
  { id: 'top', n: 'Top case', p: 340, kg: 5, cats: ['trail', 'scooter', 'naked'], d: 'Baúl trasero de 46 litros con respaldo.' },
  { id: 'sobredeposito', n: 'Bolsa sobredepósito', p: 145, kg: 2, cats: ['trail', 'sport', 'naked'], d: 'Cartera, móvil y mapa siempre a mano.' },
  { id: 'colin', n: 'Bolsa de colín', p: 120, kg: 2, cats: ['sport', 'naked', 'scooter'], d: 'Bolsa compacta sobre el asiento trasero.' },
  { id: 'defensas', n: 'Defensas de motor', p: 380, kg: 5, cats: ['trail', 'naked'], d: 'Reducen a la mitad el daño en caídas.' },
  { id: 'antiniebla', n: 'Faros auxiliares LED', p: 260, kg: 1, cats: ['trail', 'naked', 'scooter'], d: 'El doble de alcance de luz de noche.' },
  { id: 'tienda', n: 'Tienda de campaña', p: 210, kg: 3, camp: 1, d: 'Permite acampar en plena naturaleza, también fuera de los campings.' },
  { id: 'saco', n: 'Saco y esterilla', p: 95, kg: 2, camp: 1, d: 'Dormir recupera toda la energía.' },
  { id: 'hornillo', n: 'Hornillo y cafetera', p: 60, kg: 1, camp: 1, d: 'Cocina en el campamento y recupera energía sin dormir.' },
];
export const JACKETS = [['Negro', '#17191d', '#c4121f'], ['Rojo', '#a81420', '#15171a'], ['Azul', '#1a3a8c', '#e9eae6'], ['Arena touring', '#a08a66', '#2a2d31'], ['Alta visibilidad', '#c9e21a', '#1b1e22'], ['Blanco', '#dcdcd6', '#c4121f']];

export function stats(b, cfg) { // prestaciones con piezas y carga
  const o = { hp: b.hp, brake: b.brake, grip: 1, off: b.offroad, handling: b.agility, vmax: b.vmax, kg: b.kg, loud: 0 };
  for (const [k, v] of Object.entries(cfg.parts || {})) { const q = PARTS[k]?.opts[v]; if (!q) continue; o.loud += q.loud || 0; for (const [f, m] of Object.entries(q.f || {})) if (f in o) o[f] *= m; }
  for (const g of cfg.gear || []) { const e = GEAR.find((x) => x.id === g); if (e) o.kg += e.kg; } o.off = Math.min(1.15, o.off); return o;
}
export const defaultCfg = (id) => { const b = bikeById(id); return { id, color: b.color, accent: b.accent, rim: b.rim, finish: 'metal', parts: {}, gear: [], fuel: 1, damage: 0 }; };
