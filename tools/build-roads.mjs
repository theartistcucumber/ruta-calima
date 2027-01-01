// Traza las carreteras con A* sobre el relieve (penaliza pendiente y giros) y guarda src/data/roads.json
import { writeFileSync } from 'node:fs';
import { natural, coast, inlet, HALF, TOWN, LAKE, VILLAGE, VENTA, FARO } from '../src/world/geo.js';

const C = 24, M = Math.floor((HALF * 2 - 240) / C);
const px = (i) => -HALF + 120 + i * C, ip = (x) => Math.round((x + HALF - 120) / C);
const H = new Float32Array(M * M);
for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) H[j * M + i] = natural(px(i), px(j));
const DIR = [[1,0],[2,1],[1,1],[1,2],[0,1],[-1,2],[-1,1],[-2,1],[-1,0],[-2,-1],[-1,-1],[-1,-2],[0,-1],[1,-2],[1,-1],[2,-1]];
const occupied = new Float32Array(M * M); // evita que dos carreteras vayan pegadas

class Heap { constructor(){this.k=[];this.v=[];} push(k,v){const K=this.k,V=this.v;let i=K.length;K.push(k);V.push(v);while(i){const p=(i-1)>>1;if(K[p]<=k)break;K[i]=K[p];V[i]=V[p];i=p;}K[i]=k;V[i]=v;}
 pop(){const K=this.k,V=this.v,r=V[0],k=K.pop(),v=V.pop();const n=K.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&K[c+1]<K[c])c++;if(K[c]>=k)break;K[i]=K[c];V[i]=V[c];i=c;}K[i]=k;V[i]=v;}return r;} get size(){return this.k.length;} }

function astar(a, b, { grade = 0.075, turn = 26, avoid = 1, head = -1, near = 0 } = {}) {
  const A = [ip(a[0]), ip(a[1])], B = [ip(b[0]), ip(b[1])];
  const cost = new Float32Array(M * M * 16).fill(1e9), from = new Int32Array(M * M * 16).fill(-1);
  const heap = new Heap();
  for (let d = 0; d < 16; d++) { if (head >= 0 && Math.min((d - head + 16) & 15, (head - d + 16) & 15) > 2) continue; const s = (A[1] * M + A[0]) * 16 + d; cost[s] = 0; heap.push(0, s); }
  let end = -1;
  while (heap.size) {
    const s = heap.pop(), d = s & 15, c = s >> 4, i = c % M, j = (c / M) | 0;
    if (near ? Math.hypot(i - B[0], j - B[1]) <= near : i === B[0] && j === B[1]) { end = s; break; }
    for (let t = -2; t <= 2; t++) {
      const nd = (d + t + 16) & 15, [dx, dy] = DIR[nd], ni = i + dx, nj = j + dy;
      if (ni < 0 || nj < 0 || ni >= M || nj >= M) continue;
      const nc = nj * M + ni, len = Math.hypot(dx, dy) * C, h = H[nc];
      if (h < 2.2) continue;
      const lakeD = Math.hypot(px(ni) - LAKE.x, (px(nj) - LAKE.z) * 1.15);
      if (lakeD < LAKE.r * 1.22) continue;
      const g = Math.abs(h - H[c]) / len, over = Math.max(0, g - grade);
      const k = cost[s] + len * (1 + (g / grade) * 0.6 + over * over * 5200 + over * 60) + Math.abs(t) * turn + occupied[nc] * len * avoid;
      const ns = nc * 16 + nd;
      if (k < cost[ns]) { cost[ns] = k; from[ns] = s; heap.push(k + Math.hypot(ni - B[0], nj - B[1]) * C, ns); }
    }
  }
  if (end < 0) throw new Error('sin ruta ' + a + ' -> ' + b);
  const out = []; for (let s = end; s >= 0; s = from[s]) { const c = s >> 4; out.push([px(c % M), px((c / M) | 0)]); }
  out.reverse(); out.head = end & 15; return out;
}
function mark(pts, r = 4) {
  for (let q = 1; q < pts.length; q++) { const [ax, az] = pts[q - 1], [bx, bz] = pts[q], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 12);
    for (let e = 0; e <= n; e++) { const I = ip(ax + (bx - ax) * e / n), J = ip(az + (bz - az) * e / n);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = I + i, b = J + j, d = Math.hypot(i, j); if (a >= 0 && b >= 0 && a < M && b < M) occupied[b * M + a] = Math.max(occupied[b * M + a], d < 1.6 ? 400 : 6 * (1 - d / (r + 1))); } } }
}
const smoothPts = (p, n) => { for (let k = 0; k < n; k++) p = p.map((q, i) => i === 0 || i === p.length - 1 ? q : [(p[i-1][0] + 2*q[0] + p[i+1][0]) / 4, (p[i-1][1] + 2*q[1] + p[i+1][1]) / 4]); return p; };
function thin(p, d) { const o = [p[0]]; let acc = 0; for (let i = 1; i < p.length; i++) { acc += Math.hypot(p[i][0]-p[i-1][0], p[i][1]-p[i-1][1]); if (acc >= d) { o.push(p[i]); acc = 0; } } const l = p[p.length-1]; if (Math.hypot(o[o.length-1][0]-l[0], o[o.length-1][1]-l[1]) < d * 0.6 && o.length > 1) o.pop(); o.push(l); return o; }
const via = (pts, opt) => { let o = [], head = -1; for (let i = 0; i < pts.length - 1; i++) { const s = astar(i ? o[o.length - 1] : pts[0], pts[i+1], { ...opt, head, near: i < pts.length - 2 ? 11 : 0 }); head = s.head; mark(s.slice(i ? 0 : 3, i < pts.length - 2 ? -1 : -4), 4); o = o.concat(i ? s.slice(1) : s); } return o; };
const nearest = (road, x, z) => road.reduce((b, p) => Math.hypot(p[0]-x, p[1]-z) < Math.hypot(b[0]-x, b[1]-z) ? p : b);

const roads = [];
const add = (id, name, type, hw, pts, extra = {}) => { roads.push({ id, name, type, hw, pts: pts.map((p) => [Math.round(p[0]*10)/10, Math.round(p[1]*10)/10]), ...extra }); };

// 1. Costera
const R1 = [];
for (let x = -2900; x <= 2380; x += 110) {
  const town = Math.abs(x - TOWN.x) < 560 ? 1 : 0;
  R1.push([x, town ? coast(x) - 150 : coast(x) - 165 - 45 * Math.sin(x * 0.0052) - (x > 1500 ? 40 : 0)]);
}
R1.push([2480, coast(2480) - 190], [2570, coast(2570) - 170], [FARO.x - 6, FARO.z - 30]);
const costera = smoothPts(R1, 2); mark(costera, 3);
add('costera', 'Carretera de la Costa', 'road', 5, costera, { bridge: [820, 1200] });
// 2. Puerto del Águila: pueblo -> collado -> venta
const S = nearest(costera, TOWN.x, 1600);
const av = [[S[0], S[1]], [S[0] - 4, S[1] - 120], [S[0] - 4, S[1] - 260], [S[0], S[1] - 420]];
const p2 = via([av[3], [40, 520], [620, -760], [VENTA.x - 60, VENTA.z]], { grade: 0.07, turn: 20 });
const puerto = av.slice(0, 3).concat(smoothPts(thin(p2, 40), 2)); 
add('puerto', 'Puerto del Águila', 'road', 4.4, puerto);
// 3. Lago: desde el puerto al pueblo de montaña, rodea el lago y baja a la costa oeste
const L0 = nearest(puerto, 230, -330);
const p3 = via([L0, [VILLAGE.x, VILLAGE.z + 20], [LAKE.x - 80, LAKE.z - 520], [LAKE.x - 520, LAKE.z - 40], nearest(costera, -2150, 1500)], { grade: 0.075, turn: 20 });
const lago = smoothPts(thin(p3, 40), 2); 
add('lago', 'Carretera del Lago Espejo', 'road', 4, lago);
// 4. Barranco Rojo: venta -> costa este
const p4 = via([[VENTA.x - 60, VENTA.z], [2080, -260], [2280, 520], nearest(costera, 2050, 1500)], { grade: 0.08, turn: 22 });
const barranco = smoothPts(thin(p4, 40), 2); 
add('barranco', 'Barranco Rojo', 'road', 4.4, barranco);
// 5. Pistas
const V0 = nearest(lago, VILLAGE.x, VILLAGE.z);
const t1 = smoothPts(thin(via([V0, [-300, -2200], [1100, -2250], [2100, -1700], nearest(barranco, 2250, -900)], { grade: 0.26, turn: 12 }), 34), 2);
add('buitres', 'Pista de los Buitres', 'track', 2.9, t1);
const t2 = smoothPts(thin(via([nearest(lago, -1950, 260), [-1640, 420], nearest(puerto, -1330, 520)], { grade: 0.12, turn: 14 }), 34), 2);
add('encinar', 'Pista del Encinar', 'track', 2.8, t2);
const t3 = smoothPts(thin(via([nearest(puerto, 820, 460), [660, 1000], nearest(costera, 640, 1650)], { grade: 0.12, turn: 14 }), 34), 2);
add('ria', 'Pista de la Ría', 'track', 2.8, t3);
// 6. Calles
const [sx, sz] = S;
const st = (id, a, b) => add(id, 'Puerto Calima', 'street', 4.6, [a, [(a[0]*2+b[0])/3, (a[1]*2+b[1])/3], [(a[0]+b[0]*2)/3, (a[1]+b[1]*2)/3], b]);
st('c1', [sx - 330, sz - 128], [sx + 330, sz - 128]);
st('c2', [sx - 330, sz - 262], [sx + 330, sz - 262]);
for (const [k, o] of [['c3', -330], ['c4', -165], ['c5', 165], ['c6', 330]]) { const e = nearest(costera, sx + o, sz); const zc = coast(sx + o) - 150; st(k, [sx + o, sz - 262], [sx + o, zc]); }

{ // buitres: separa las dos ramas de una horquilla que quedaban pegadas a distinta altura
  const b = roads.find((r) => r.id === 'buitres'), L = b.pts.map((q, i) => [i, ...q]).filter((q) => q[1] > 2430 && q[1] < 2620 && q[2] < -1025 && q[2] > -1100); let cut = 0; for (let k = 1; k < L.length; k++) if (L[k][0] - L[k - 1][0] > 1) cut = k;
  L.forEach((q, k) => { const d = 16 * Math.exp(-(((q[1] - 2505) / 62) ** 2)); b.pts[q[0]][1] = +(q[2] + (k < cut ? -d : d)).toFixed(1); });
}
{ // aviso de cruces a nivel no previstos
  const X = (a, b, c, d) => { const o = (p, q, r) => (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0]); return o(a,b,c)*o(a,b,d) < 0 && o(c,d,a)*o(c,d,b) < 0; };
  for (let i = 0; i < roads.length; i++) for (let j = i; j < roads.length; j++) { const A = roads[i], B = roads[j]; if (A.type === 'street' || B.type === 'street') continue;
    for (let a = 1; a < A.pts.length; a++) for (let b = i === j ? a + 2 : 1; b < B.pts.length; b++) if (X(A.pts[a-1], A.pts[a], B.pts[b-1], B.pts[b])) console.log('CRUCE', A.id, a + '/' + A.pts.length, B.id, b + '/' + B.pts.length, A.pts[a].map(Math.round).join()); }
}
for (const r of roads) { let L = 0, up = 0; for (let i = 1; i < r.pts.length; i++) L += Math.hypot(r.pts[i][0]-r.pts[i-1][0], r.pts[i][1]-r.pts[i-1][1]); console.log(r.id.padEnd(10), (L/1000).toFixed(1) + ' km', r.pts.length + ' pts'); }
writeFileSync(new URL('../src/data/roads.json', import.meta.url), JSON.stringify(roads));
