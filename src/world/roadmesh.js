// Mallas de carretera (asfalto, pistas, calles), puente, guardarraíles y señales.
import * as THREE from 'three';
import { canyonMask } from './geo.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gfx, std, inject } from '../gfx/core.js';
import { LAYERS_GLSL, bindLayers, canvasTex } from '../gfx/textures.js';
import { NOISE } from '../gfx/glsl.js';
import { HUM_GLSL } from './humedad.js';
import { atarHumedad } from '../gfx/agua.js';
import { STEP } from './data.js';
import { clamp, rng } from './noise.js';

const roadPatch = (s) => {
  bindLayers(s); atarHumedad(s);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aR; attribute vec2 aQ; varying vec4 vR; varying vec2 vQ; varying vec3 vW;');
  inject(s, 'begin_vertex', 'vR=aR; vQ=aQ; vW=(modelMatrix*vec4(transformed,1.)).xyz;', false);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vR; varying vec2 vQ; varying vec3 vW; ${NOISE}${HUM_GLSL}${LAYERS_GLSL} vec2 gn; float gR,gW=0.;
float band(float x,float a,float b){ float w=fwidth(x)*.75+.004; return smoothstep(a-w,a+w,x)*smoothstep(b+w,b-w,x); }`);
  inject(s, 'map_fragment', /* glsl */`{
    float lat=vR.x,s=vR.y,k=abs(vR.z),hw=vR.w,ty=vQ.x,mk=smoothstep(.5,.9,vQ.y); vec2 p=vW.xz; float D=length(cameraPosition-vW),det=smoothstep(120.,8.,D); vec3 c; float al=abs(lat);
    if(ty>.5&&ty<1.5){ // pista
      vec4 a=mix(lay(2.,p/2.4),lay(13.,p/2.6),.45); vec4 n=mix(layN(2.,p/2.4),layN(13.,p/2.6),.45); vec3 f=layM(2.,p/7.); c=mix(a.rgb,f,.25)*vec3(1.08,1.,.9); float rut=smoothstep(.55,.1,abs(al-.95)); c*=mix(1.05,.78,rut*.7); vec4 g=lay(0.,p/3.); float gr=smoothstep(.62,.9,vn(p*.7)*.5+vn(p*3.)*.3+smoothstep(.6,.0,al)*.35+smoothstep(hw-1.,hw+.4,al)*.6); vec4 dg=lay(2.,p/3.1); c=mix(c,lay(12.,p/4.).rgb*(.75+.35*a.a),vQ.y*.8); c=mix(c,mix(g.rgb*1.15,dg.rgb*vec3(1.5,.95,.66),smoothstep(.2,.6,vQ.y)),gr*.85); gn=n.xy*1.3*det; vec2 H=humedad(p,.4,rut*.6); gR=mix(.95,.5,H.x*(.4+.6*rut)); c*=mix(1.,.6,H.x); gR=mix(gR,.06,H.y); gn*=1.-H.y; gW=H.y*.8;
    } else {
      float ck=smoothstep(.5,.64,vn(p*.021+31.)*.65+vn(p*.11)*.35); vec4 a=mix(lay(7.,p/1.7),lay(10.,p/3.1),ck); vec4 n=mix(layN(7.,p/1.7),layN(10.,p/3.1),ck); vec3 f=mix(layM(7.,p/9.),layM(10.,p/9.),ck); c=mix(a.rgb,f,.35)*vec3(1.98,1.93,1.86)*(.82+.36*a.a); float lane=smoothstep(.75,.15,abs(al-hw*.5+.0)-.55); c*=mix(1.12,.86,lane*.8); c*=.8+.4*vn(p*vec2(.23,.23)); 
      float pt=step(.86,h21(floor(vec2(s/7.,lat>0.?1.:0.))+ty)); c*=mix(1.,.72,pt*band(fract(s/7.),.1,.8));
      gR=mix(n.z,.86,.4); gn=n.xy*.55*smoothstep(40.,3.,D); float wear=smoothstep(.12,.5,vn(p*4.)*.6+vn(p*17.)*.4), line=0.; vec3 lc=vec3(.74,.73,.69);
      if(ty<.5){ line=band(al,hw-.42,hw-.28); float cur=smoothstep(.006,.011,k); float dash=band(fract(s/9.)*9.,.4,3.6); if(ty<.1) line=max(line,mix(band(al,-1.,.07)*dash,band(al,.09,.2),cur)); else line*=smoothstep(.35,.6,vn(vec2(s*.09,3.))+vn(p*3.)*.3)*.75; }
      else { line=band(al,-1.,.06)*band(fract(s/6.)*6.,.4,2.4)*.9; }
      line*=mk*mix(.5,1.,wear); c=mix(c,lc,line); gR=mix(gR,.55,line); gn*=1.-line*.5;
      float bo=clamp(al/hw,0.,1.); vec2 H=humedad(p,bo*bo*bo,lane); // el agua llena los poros: oscurece, suaviza y deja ver el grano; en los charcos lo tapa
      c*=mix(1.,.42,H.x); gR=mix(gR,mix(.34,.24,a.a),H.x*.85); gn*=mix(1.,.6,H.x); gR=mix(gR,.03,H.y); gn*=1.-H.y*.97; gW=max(H.x*.42,H.y);
      float e=smoothstep(hw-.1,hw+.55,al+(.5-vn(p*2.3))*.6); vec4 d=lay(2.,p/3.1); c=mix(c,d.rgb*(ty>1.5?.9:1.),e*(ty>1.5?.3:1.)); gR=mix(gR,.95,e*(1.-H.y)); gW*=1.-e*.7;
    }
    diffuseColor.rgb=c; }`);
  inject(s, 'roughnessmap_fragment', 'roughnessFactor=clamp(gR,.03,1.);');
  inject(s, 'normal_fragment_maps', 'normal=normalize(normal+(viewMatrix*vec4(gn.x,0.,-gn.y,0.)).xyz*.8);');
  inject(s, 'opaque_fragment', 'gl_FragColor.a=1.-gW*.9;'); // el canal alfa lleva la humedad al paso de reflejos
};

const V = THREE.Vector3;
export const mats = {};
const madera = (r, i) => r.puentes?.some(([a, b, m]) => m && i >= a - 1 && i <= b + 1);
export function buildRoads(w) {
  const root = new THREE.Group(); gfx.scene.add(root);
  mats.road = std({ roughness: 0.9 }, roadPatch, 'carretera');
  mats.concrete = std({ color: 0xa9a49a, roughness: 0.9 }); mats.steel = std({ color: 0xb8bcc0, roughness: 0.42, metalness: 0.85 }); mats.dark = std({ color: 0x23262a, roughness: 0.7, metalness: 0.2 });
  // zonas sin marcas viales: cruces
  const J = (w.junctions = []); for (const r of w.roads) { if (r.pinA) J.push([r.xs[0], r.zs[0]]); if (r.pinB) J.push([r.xs[r.m - 1], r.zs[r.m - 1]]); }
  for (const a of w.roads) for (const b of w.roads) if (a.index < b.index && a.type === 'street' && b.type === 'street') { let bd = 6, h; for (let i = 0; i < a.m; i++) for (let j = 0; j < b.m; j++) { const d = Math.hypot(a.xs[i] - b.xs[j], a.zs[i] - b.zs[j]); if (d < bd) { bd = d; h = [a.xs[i], a.zs[i]]; } } if (h) J.push(h); }
  const inJ = (x, z) => { let d = 99; for (const j of J) d = Math.min(d, Math.hypot(j[0] - x, j[1] - z)); return d; };
  const CS = [-1.7, 0, 0.5, 1, 1.5, 2, 3.7];
  for (const r of w.roads) {
    const i0 = r.ini, i1 = r.fin;
    const ty = r.type === 'track' ? 1 : r.type === 'street' ? 2 : r.estrecha ? 0.25 : 0;
    for (let s = i0; s < i1; s += 96) {
      const e = Math.min(i1, s + 96), n = e - s + 1, P = [], Nn = [], A = [], Q = [], I = []; const ox = r.xs[s], oz = r.zs[s];
      for (let i = s; i <= e; i++) {
        const rx = -r.tz[i], rz = r.tx[i], a = Math.max(0, i - 1), b = Math.min(r.m - 1, i + 1), sl = (r.ys[b] - r.ys[a]) / ((b - a) * STEP), mk = clamp((inJ(r.xs[i], r.zs[i]) - 5) / 6), l = 1 / Math.hypot(1, sl), desert = ty === 1 ? canyonMask(r.xs[i], r.zs[i]) : 0;
        for (let c = 0; c < 7; c++) { const fuera = r.puentes && r.bridge[i] ? 0.5 : 1.7, lat = c === 0 ? -r.hw - fuera : c === 6 ? r.hw + fuera : (CS[c] - 1) * r.hw * 1.02, x = r.xs[i] + rx * lat, z = r.zs[i] + rz * lat; P.push(x - ox, w.cota(r, i, lat, x, z) - (madera(r, i) ? 0.16 : 0), z - oz); Nn.push(-r.tx[i] * sl * l, l, -r.tz[i] * sl * l); A.push(lat, i * STEP, r.k[i], r.hw); Q.push(ty, ty === 1 ? desert : mk); }
      }
      for (let i = 0; i < n - 1; i++) for (let c = 0; c < 6; c++) { const a = i * 7 + c, b = a + 1, d = a + 7, f = d + 1; I.push(a, b, d, b, f, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I);
      const m = new THREE.Mesh(g, mats.road); m.position.set(ox, 0, oz); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m);
    }
  }
  bridge(w, root); rails(w, root); signs(w, root);
  return root;
}
export const box = (w, h, d, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
const beam = (a, b, r = 0.1, n = 6) => { const d = new V().subVectors(b, a), g = new THREE.CylinderGeometry(r, r, d.length(), n, 1); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d.clone().normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
export { beam };

function bridge(w, root) {
  const r = w.roads[0], S = []; for (let i = 0; i < r.m; i++) if (r.bridge[i]) S.push(i); if (!S.length) return;
  const con = [], st = [], a = S[0], b = S.at(-1), P = (i, lat, dy) => new V(r.xs[i] - r.tz[i] * lat, r.ys[i] + dy, r.zs[i] + r.tx[i] * lat);
  const prof = [[-r.hw - 1.5, 0.02], [-r.hw - 1.5, -0.7], [-r.hw * 0.6, -1.9], [r.hw * 0.6, -1.9], [r.hw + 1.5, -0.7], [r.hw + 1.5, 0.02]];
  const pos = [], idx = []; for (let i = a - 3; i <= b + 3; i++) for (const p of prof) { const v = P(i, p[0], p[1]); pos.push(v.x, v.y, v.z); }
  const n = b - a + 7, m = prof.length; for (let i = 0; i < n - 1; i++) for (let k = 0; k < m - 1; k++) { const q = i * m + k; idx.push(q, q + m, q + 1, q + 1, q + m, q + m + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals(); g.deleteAttribute('uv');
  const deck = new THREE.Mesh(g, std({ color: 0xb4afa6, roughness: 0.85, side: THREE.DoubleSide })); deck.castShadow = deck.receiveShadow = true; root.add(deck);
  const mid = (a + b) >> 1, ang = (i) => Math.atan2(r.tx[i], r.tz[i]);
  for (let i = a + 6; i < b; i += 24) if (Math.abs(i - mid) > 14) for (const s of [-1, 1]) { const v = P(i, s * r.hw * 0.62, 0), h = v.y - 1.8 + 16; con.push(box(1.6, h, 2.4, v.x, v.y - 1.8 - h / 2, v.z, ang(i))); }
  for (const s of [-1, 1]) { // pilona y tirantes
    const o = s * (r.hw + 1.9), v = P(mid, o, 0); con.push(box(1.7, 62, 2.6, v.x, v.y + 14, v.z, ang(mid)));
    for (let k = 1; k <= 9; k++) for (const d of [-1, 1]) { const i = mid + d * k * 9; if (i > a && i < b) st.push(beam(new V(v.x, v.y + 18 + k * 2.7, v.z), P(i, s * (r.hw + 1.3), 0.1), 0.075, 5)); }
    for (let i = a - 2; i < b + 2; i += 2) { st.push(beam(P(i, s * (r.hw + 1.2), 0), P(i, s * (r.hw + 1.2), 1.05), 0.045, 5)); for (const h of [0.55, 1.05]) st.push(beam(P(i, s * (r.hw + 1.2), h), P(i + 2, s * (r.hw + 1.2), h), 0.04, 5)); }
  }
  { const l = P(mid, -r.hw - 1.9, 40), q = P(mid, r.hw + 1.9, 40); con.push(beam(l, q, 0.8, 8)); }
  for (const [G, mt] of [[con, mats.concrete], [st, mats.steel]]) { const x = new THREE.Mesh(mergeGeometries(G.map((q) => (q.index ? q.toNonIndexed() : q))), mt); x.castShadow = x.receiveShadow = true; root.add(x); }
}

export class Batch { // instancias por celdas para poder descartar por distancia
  constructor(geo, mat, root, { cell = 384, far = 700, cast = true, recv = true } = {}) { Object.assign(this, { geo, mat, root, cell, far, cast, recv, map: new Map(), meshes: [] }); }
  add(mx, color) { const x = mx.elements[12], z = mx.elements[14], k = Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell); let a = this.map.get(k); if (!a) this.map.set(k, (a = [])); a.push([mx.clone(), color]); }
  done() { for (const a of this.map.values()) { const m = new THREE.InstancedMesh(this.geo, this.mat, a.length); a.forEach(([x, c], i) => { m.setMatrixAt(i, x); if (c) m.setColorAt(i, c); }); m.castShadow = this.cast; m.receiveShadow = this.recv; m.computeBoundingSphere(); m.userData.far = this.far; batches.push(m); this.root.add(m); } this.map = null; return this; }
}
export const batches = [];
export function updateBatches(p) { for (const m of batches) { const s = m.boundingSphere; m.visible = Math.hypot(s.center.x - p.x, s.center.z - p.z) - s.radius < m.userData.far * (gfx.qName === 'bajo' ? 0.6 : 1); } }

const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E3 = new THREE.Euler();
export const mtx = (x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => M4.compose(new V(x, y, z), Q4.setFromEuler(E3.set(rx, ry, rz, 'YXZ')), new V(sx, sy, sz));

function rails(w, root) {
  const enOtra = (x, z, r) => w.roads.some((q) => { if (q === r) return false; const m2 = (q.hw + 1) ** 2; for (let k = 0; k < q.m; k++) if ((q.xs[k] - x) ** 2 + (q.zs[k] - z) ** 2 < m2) return true; return false; }) || w.pois.some((p) => Math.hypot(p.x - x, p.z - z) < p.r);
  // perfil de bionda
  const prof = [[0, 0.42], [0.07, 0.48], [0.07, 0.54], [0, 0.6], [0.07, 0.66], [0.07, 0.72], [0, 0.78]], pos = [], idx = [];
  for (const z of [-2.03, 2.03]) for (const p of prof) pos.push(p[0], p[1], z); for (let i = 0; i < 6; i++) idx.push(i, i + 7, i + 1, i + 1, i + 7, i + 8);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  const post = box(0.1, 0.95, 0.12, 0.13, 0.28, 0).toNonIndexed(); post.deleteAttribute('uv'); const G = mergeGeometries([g, post]);
  const B = new Batch(G, std({ color: 0xaeb3b5, roughness: 0.45, metalness: 0.8, side: THREE.DoubleSide }), root, { far: 520 });
  const RB = new Batch(box(0.05, 0.11, 0.09, 0.1, 0.63, 0).toNonIndexed(), std({ color: 0xff7a1a, roughness: 0.25, emissive: 0xff6a10, emissiveIntensity: 0.35 }), root, { far: 200, cast: false }), hito = mergeGeometries([box(0.12, 1.05, 0.09, 0, 0.5, 0)]), HB = new Batch(hito, std({ map: canvasTex(16, 64, (c) => { c.fillStyle = '#e9e9e4'; c.fillRect(0, 0, 16, 64); c.fillStyle = '#16181b'; c.fillRect(0, 8, 16, 16); c.fillStyle = '#ffb02e'; c.fillRect(4, 11, 8, 10); }), roughness: 0.6 }), root, { far: 260, cast: false });
  for (const r of w.roads) {
    r.rail = [new Uint8Array(r.m), new Uint8Array(r.m)]; if (r.type === 'track') for (const F of r.rail) for (let i = 0; i < r.m; i++) if (r.bridge[i]) F[i] = 2; if (r.type !== 'road') continue;
    for (const [q, s] of [[0, -1], [1, 1]]) {
      const F = r.rail[q]; for (let i = 0; i < r.m; i++) { if (r.bridge[i]) { F[i] = 2; continue; } if (r.corte[q][i] > 0.35) { F[i] = 3; continue; } if (r.muro?.[q][i]) { F[i] = 4; continue; } const o = s * (r.hw + 11), o2 = s * (r.hw + 20), d = r.ys[i] - Math.min(w.raw(r.xs[i] - r.tz[i] * o, r.zs[i] + r.tx[i] * o), w.raw(r.xs[i] - r.tz[i] * o2, r.zs[i] + r.tx[i] * o2) + 3); F[i] = d > 3.4 ? 1 : 0; }
      const O = F.slice(); for (let i = 0; i < r.m; i++) if (O[i] === 1) for (let k = -7; k <= 7; k++) { const j = i + k; if (j >= 0 && j < r.m && !F[j]) F[j] = 1; }
      for (let i = 0; i < r.m; i++) if (F[i] && F[i] < 3) { if (r.walk?.[q][i * 2]) F[i] = 0; for (const j of w.junctions) if (Math.hypot(j[0] - r.xs[i], j[1] - r.zs[i]) < 17) F[i] = 0; }
      for (let i = 1; i < r.m - 1; i++) for (const d of [-1, 1]) if (F[i] === 1 && F[i + d] !== 1 && F[i + d] !== 2 && i + 2 * d > 1 && i + 2 * d < r.m - 2) { const e = (i % 2 ? i : i - d) + 2 * d, j = clamp(e, 1, r.m - 2), o = s * (r.hw + 1.4), sl = Math.atan((r.ys[j + 1] - r.ys[j - 1]) / (2 * STEP)) - d * 0.19; B.add(mtx(r.xs[j] - r.tz[j] * o, r.ys[j] + r.per[j] * o - 0.5, r.zs[j] + r.tx[j] * o, Math.atan2(r.tx[j], r.tz[j]) + (s < 0 ? 0 : Math.PI), 1, 1, 1, s < 0 ? -sl : sl)); } // el último tramo se hunde en el arcén
      for (let i = 1; i < r.m - 1; i += 2) if (F[i] === 1) { const o = s * (r.hw + 1.35), x = r.xs[i] - r.tz[i] * o, z = r.zs[i] + r.tx[i] * o, sl = Math.atan((r.ys[i + 1] - r.ys[i - 1]) / (2 * STEP)); B.add(mtx(x, r.ys[i] + r.per[i] * o - 0.12, z, Math.atan2(r.tx[i], r.tz[i]) + (s < 0 ? 0 : Math.PI), 1, 1, 1, s < 0 ? -sl : sl)); if (i % 4 === 1) RB.add(M4); }
        else if ((!F[i] || F[i] === 3) && i % 25 === 1 && !r.walk?.[q][i * 2]) { const o = s * (r.hw + (F[i] ? 1.98 : 1.2)), x = r.xs[i] - r.tz[i] * o, z = r.zs[i] + r.tx[i] * o; if (!enOtra(x, z, r)) HB.add(mtx(x, r.ys[i] + r.per[i] * o - 0.2, z, Math.atan2(r.tx[i], r.tz[i]))); }
    }
  }
  B.done(); HB.done(); RB.done();
}
function signs(w, root) {
  const pole = box(0.07, 2, 0.07, 0, 1, 0), plate = new THREE.PlaneGeometry(1, 1); plate.translate(0, 2.05, 0.05);
  const sm = (t, o = {}) => std({ map: t, roughness: 0.4, metalness: 0.1, side: THREE.DoubleSide, transparent: false, alphaTest: 0.5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.05, ...o });
  const cm = sm(canvasTex(128, 128, (g) => { g.fillStyle = '#10151c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f6f6f2'; g.beginPath(); g.moveTo(26, 10); g.lineTo(70, 10); g.lineTo(108, 64); g.lineTo(70, 118); g.lineTo(26, 118); g.lineTo(64, 64); g.fill(); }));
  const cg = (f) => { const g = new THREE.PlaneGeometry(0.75, 0.75).translate(0, 1.05, 0.05); if (f) { const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, 1 - u.getX(i)); } return g; };
  const chev = [0, 1].map((f) => new Batch(cg(f), cm, root, { far: 420, cast: false }));
  const warn = (k) => new Batch(plate, sm(canvasTex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.lineJoin = 'round'; g.beginPath(); g.moveTo(128, 26); g.lineTo(236, 220); g.lineTo(20, 220); g.closePath(); g.fillStyle = '#d3202c'; g.strokeStyle = '#d3202c'; g.lineWidth = 26; g.fill(); g.stroke(); g.beginPath(); g.moveTo(128, 60); g.lineTo(206, 202); g.lineTo(50, 202); g.closePath(); g.fillStyle = '#f7f6ef'; g.fill(); g.strokeStyle = '#121212'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); if (k) { g.moveTo(112, 190); g.bezierCurveTo(112, 160, 146, 160, 146, 138); g.bezierCurveTo(146, 118, 118, 118, 124, 98); } else { g.moveTo(108, 190); g.lineTo(108, 150); g.quadraticCurveTo(108, 122, 146, 122); } g.stroke(); })), root, { far: 420, cast: false });
  const W = [warn(0), warn(1)], poles = new Batch(pole, mats.steel, root, { far: 320 });
  for (const r of w.roads) if (r.type === 'road') {
    let last = -99; for (let i = 20; i < r.m - 20; i++) {
      if (Math.abs(r.k[i]) > 1 / 48 && i % 4 === 0 && !r.bridge[i]) { const s = r.k[i] > 0 ? -1 : 1, o = s * (r.hw + 2.1), x = r.xs[i] - r.tz[i] * o, z = r.zs[i] + r.tx[i] * o, a = Math.atan2(r.tx[i], r.tz[i]); const R1 = r.k[i] > 0; chev[R1 ? 0 : 1].add(mtx(x, r.ys[i] + r.per[i] * o - 0.1, z, a + Math.PI - s * 0.3)); chev[R1 ? 1 : 0].add(mtx(x, r.ys[i] + r.per[i] * o - 0.1, z, a + s * 0.3)); }
      const kk = Math.abs(r.k[Math.min(r.m - 1, i + 45)]); if (kk > 1 / 60 && Math.abs(r.k[i]) < 1 / 120 && i - last > 120) { last = i; const o = r.hw + 2.2, x = r.xs[i] - r.tz[i] * o, z = r.zs[i] + r.tx[i] * o, a = Math.atan2(r.tx[i], r.tz[i]) + Math.PI, y = w.raw(x, z); const left = r.k[i + 45] < 0; W[1].add(mtx(x, y, z, a)); poles.add(mtx(x, y, z, a)); }
    }
  }
  chev.forEach((b) => b.done()); W.forEach((b) => b.done()); poles.done();
}
