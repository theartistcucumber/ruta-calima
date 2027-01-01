// Mapa de depuración: node tools/map.mjs salida.png
import { writeFileSync, readFileSync } from 'node:fs'; import { deflateSync, crc32 } from 'node:zlib';
import { World } from '../src/world/data.js'; import { N } from '../src/world/geo.js';
const w = new World(JSON.parse(readFileSync(new URL('../src/data/roads.json', import.meta.url)))); console.time('mundo'); await w.build(); console.timeEnd('mundo');
const S = 1024, px = Buffer.alloc(S * (S * 3 + 1));
for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
  const k = Math.floor(j * N / S) * N + Math.floor(i * N / S), h = w.H[k], nx = w.normalTex[k*4]/127.5-1, nz = w.normalTex[k*4+1]/127.5-1, l = 0.75 - nx*0.5 - nz*0.5; let c;
  if (h < 0) c = [30, 90 + h*1.5, 130 + h*2]; else if (w.maskTex[k*4+2] > 128) c = [200, 120, 80]; else { const f = w.maskTex[k*4+3]/255; c = [170 - 90*f, 175 - 60*f, 110 - 50*f]; if (h < 4) c = [230,215,170]; if (h > 480) c = [190,185,180]; }
  if (Math.hypot(i*6-3072+1330, j*6-3072+1080) < 420 && h < 168) c = [60,130,160];
  if (w.maskTex[k*4+1] > 100) c = [150,150,155];
  const o = j*(S*3+1)+1+i*3; for (let q = 0; q < 3; q++) px[o+q] = Math.max(0, Math.min(255, c[q]*l)); if (w.roadDist[k] < 3) { const t = w.trackMask[k]; px[o]=t===1?120:255; px[o+1]=t===1?70:240; px[o+2]=t===1?30:120; }
}
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([l, b, c]); };
const hd = Buffer.alloc(13); hd.writeUInt32BE(S, 0); hd.writeUInt32BE(S, 4); hd[8] = 8; hd[9] = 2;
writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]), chunk('IHDR', hd), chunk('IDAT', deflateSync(px)), chunk('IEND', Buffer.alloc(0))]));
for (const r of w.roads) { let g = 0, k = 0, cut = 0; for (let i = 1; i < r.m; i++) { g = Math.max(g, Math.abs(r.ys[i]-r.ys[i-1])/2); k = Math.max(k, Math.abs(r.k[i])); } console.log(r.id.padEnd(9), (r.L/1000).toFixed(1)+'km', 'pend.max', (g*100).toFixed(0)+'%', 'radio.min', (1/k).toFixed(0)+'m', 'cota', Math.min(...r.ys).toFixed(0), Math.max(...r.ys).toFixed(0), 'enl', r.pinA?.[0].id, r.pinB?.[0].id); }
console.log('ruta faro', w.path(-300, 1700, 2640, 1540).length, 'nodos', w.nodes.length);
