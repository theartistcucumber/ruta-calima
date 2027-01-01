// Desmontes de la carretera: frente de roca fracturada, coronación vegetal que se funde con la ladera y cuneta de hormigón.
// La forma sale de World.cortes: el mismo dato decide el terreno, la colisión, la cuneta que pisa la rueda y dónde crecen las plantas.
import * as THREE from 'three';
import { gfx, std, inject } from '../gfx/core.js';
import { LAYERS_GLSL, bindLayers } from '../gfx/textures.js';
import { NOISE } from '../gfx/glsl.js';
import { WORLD_GLSL, bindWorld } from './terrain.js';
import { canyonMask } from './geo.js';
import { noise, clamp, lerp, smooth } from './noise.js';
import { CUNETA, STEP, coronacion, sobre } from './data.js';

const H = (x, y, s) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
const out = [0, 0, 0, 0];
function bloques(u, v, s) { // celdas irregulares: valor del bloque, distancia a la grieta y dos inclinaciones
  const i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9, ci = 0, cj = 0, dx = 0, dy = 0; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const p = i + x + 0.5 + (H(i + x, j + y, s) - 0.5) * 0.86 - u, q = j + y + 0.5 + (H(i + x, j + y, s + 7) - 0.5) * 0.86 - v, d = Math.max(Math.abs(p), Math.abs(q)) * 0.55 + Math.hypot(p, q) * 0.45; if (d < a) { b = a; a = d; ci = i + x; cj = j + y; dx = p; dy = q; } else if (d < b) b = d; }
  out[0] = H(ci, cj, s + 3); out[1] = b - a; out[2] = dx * (H(ci, cj, s + 11) - 0.5) + dy * (H(ci, cj, s + 13) - 0.5); out[3] = H(ci, cj, s + 5); return out;
}
const parche = (s) => {
  bindLayers(s); bindWorld(s); s.uniforms.uSeco = { value: 0 };
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; attribute vec2 aK; varying vec4 vS; varying vec2 vK; varying vec3 vW; varying vec3 vNw;'); inject(s, 'begin_vertex', 'vS=aS; vK=aK; vW=(modelMatrix*vec4(transformed,1.)).xyz; vNw=normal;', false);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vS; varying vec2 vK; varying vec3 vW; varying vec3 vNw; ${NOISE}${LAYERS_GLSL}${WORLD_GLSL}\nvec3 gN; float gR,gAO; vec3 wT; float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float v3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec4 triA(float l,float s){ vec4 c=vec4(0.); if(wT.x>.01)c+=lay(l,vW.zy/s)*wT.x; if(wT.y>.01)c+=lay(l,vW.xz/s+.31)*wT.y; if(wT.z>.01)c+=lay(l,vW.xy/s+.67)*wT.z; return c; }
vec3 triN(float l,float s,vec3 N,out float r){ vec3 g=vec3(0.); r=0.; if(wT.x>.01){ vec4 n=layN(l,vW.zy/s); g+=vec3(0.,-n.y,n.x)*wT.x; r+=n.z*wT.x; } if(wT.y>.01){ vec4 n=layN(l,vW.xz/s+.31); g+=vec3(n.x,0.,-n.y)*wT.y; r+=n.z*wT.y; } if(wT.z>.01){ vec4 n=layN(l,vW.xy/s+.67); g+=vec3(n.x,-n.y,0.)*wT.z; r+=n.z*wT.z; } return g-N*dot(g,N); }`);
  inject(s, 'map_fragment', /* glsl */`{
    vec2 p=vW.xz,q=vS.xy; vec3 Ng=normalize(vNw),Fc=normalize(cross(dFdx(vW),dFdy(vW))); Fc*=sign(dot(Fc,Ng)); float D=length(cameraPosition-vW),det=smoothstep(160.,14.,D),e=vS.z,can=vK.y;
    float mz=smoothstep(.35,.68,v3(vW*.31+3.)*.7+v3(vW*1.3)*.3); wT=pow(abs(Fc),vec3(5.)); Ng=normalize(mix(Ng,Fc,.55*det*(1.-vK.x))); wT/=wT.x+wT.y+wT.z; float rA,rB,rC; vec4 r=mix(triA(14.,3.6),triA(3.,2.7),mz*.75); vec3 nA=triN(14.,3.6,Ng,rA),nB=triN(3.,2.7,Ng,rB),nw=mix(nA,nB,mz*.75); vec4 r2=triA(14.,.97); r.rgb*=mix(1.,.62+.95*r2.a,.6*det); nw+=triN(14.,.97,Ng,rC)*.7*det; vec4 n=vec4(0.,0.,mix(rA,rB,mz*.75),0.);
    float g=dot(r.rgb,vec3(.3,.5,.2)); vec3 c=mix(r.rgb,vec3(g)*mix(vec3(1.09,1.,.88),vec3(.98,1.,1.02),vn(q*.13+5.)),.62)*(.86+.5*vS.w)*1.28;
    float hum=smoothstep(.56,.8,vn(vec2(q.x*.55,q.y*.05+4.))*.7+vn(vec2(q.x*2.3,q.y*.22))*.3); c*=mix(1.,.6,hum*smoothstep(.9,.2,Ng.y)); // regueros de agua
    float l1=v3(vW*.42+17.)*.45+v3(vW*1.5+3.)*.3+v3(vW*5.3)*.25,l2=v3(vW*.6+41.)*.4+v3(vW*2.1+9.)*.32+v3(vW*7.7)*.28,mo=v3(vW*15.)*.6+r2.a*.5; float grano=.55+.8*r2.a;
    float na=smoothstep(.555,.62,l1+(mo-.5)*.22)*(.4+.6*smoothstep(.35,.6,mo))*(1.-hum*.7); c=mix(c,mix(vec3(.36,.155,.028),vec3(.44,.27,.06),vn(q*3.3))*grano,na*.74*(1.-can)); // liquen naranja
    float bl=smoothstep(.57,.66,l2+(mo-.5)*.16)*smoothstep(.3,.55,mo); c=mix(c,vec3(.47,.47,.4)*grano,bl*.55*(1.-can));
    c*=mix(.3,1.,smoothstep(0.,.75,e)); gR=mix(clamp(n.z,.55,1.),.95,.5); gAO=mix(.38,1.,smoothstep(0.,.8,e));
    if(can>.01){ float b=vW.y*.16+vn(p*.02)*2.2+vn(q*.4)*.4; vec3 rc=triA(11.,7.).rgb*mix(vec3(.92,.84,.78),vec3(1.25,1.2,1.2),vn(vec2(b*1.7,1.))); rc=mix(rc,rc*vec3(.72,.6,.58),smoothstep(.55,.8,vn(vec2(b*.6,7.)))); c=mix(c,rc*(.7+.6*vS.w)*mix(.4,1.,smoothstep(0.,.6,e)),can); }
    // repisas y coronación: tierra, hierba y pinocha
    float M=texture(tM,wuv(p)).a; vec3 gt=grassTint(p,M); float dry=smoothstep(.42,.7,vn(p*.0065+2.)+(vn(p*.09)-.5)*.35)*(1.-M*.7); float vg=smoothstep(.6,.8,Ng.y+(vn(p*.9)-.5)*.34+(vn(p*3.7)-.5)*.16)*mix(.75,1.,vK.x);
    vec4 h0=lay(0.,p/2.4),h1=lay(1.,p/2.9),h2=lay(2.,p/2.2),h5=lay(5.,p/2.1); vec3 v=mix(h0.rgb*gt*1.12,h1.rgb*gt*.92,dry); float ti=smoothstep(.4,.7,vn(p*.33+7.)*.6+vn(p*1.7)*.4); v=mix(v,mix(h2.rgb,h5.rgb,M),ti*.62); v=mix(v,h2.rgb*vec3(1.3,.84,.6),can); c=mix(c,v,vg);
    float base=smoothstep(.7,-.1,q.y+(vn(q*1.9)-.5)*.7)*(1.-vK.x); c=mix(c,h2.rgb*mix(vec3(.9),vec3(1.4,.86,.6),can),base*.8); gAO*=mix(1.,.62,base); nw*=mix(1.,.45,vg); gR=mix(gR,.95,max(vg,base));
    gN=normalize(Ng+nw*1.25*mix(.35,1.,det)); diffuseColor.rgb=c; }`);
  inject(s, 'roughnessmap_fragment', 'roughnessFactor=gR;'); inject(s, 'normal_fragment_maps', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);'); inject(s, 'aomap_fragment', 'reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO*.5;');
};
const parcheCuneta = (s) => {
  bindLayers(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aS; varying vec2 vS; varying vec3 vW;'); inject(s, 'begin_vertex', 'vS=aS; vW=(modelMatrix*vec4(transformed,1.)).xyz;', false);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vS; varying vec3 vW; ${NOISE}${LAYERS_GLSL} vec2 gn; float gR;`);
  inject(s, 'map_fragment', /* glsl */`{ vec2 p=vW.xz; float j=fract(vS.x/3.),w=fwidth(vS.x)*.5+.005,jt=(1.-smoothstep(w*.4,w*1.5,min(j,1.-j)*3.))*.8; float pl=vn(vec2(floor(vS.x/3.)*3.1,2.)); vec4 n=layN(7.,p/1.1),a=lay(7.,p/1.1); float s1=vn(p*.8)*.6+vn(p*4.3)*.4; vec3 c=vec3(.375,.352,.31)*(.74+.34*pl)*(.68+.5*s1)*(.75+.5*a.a);
    float fondo=smoothstep(.42,.05,abs(vS.y-1.12)); vec3 t=lay(2.,p/1.7).rgb; float su=smoothstep(.42,.72,vn(p*.7+3.)*.5+vn(p*3.)*.3+fondo*.35); c=mix(c,t*.9,su*.8); c=mix(c,c*vec3(.6,.62,.5),smoothstep(.55,.8,vn(vec2(vS.x*.5,vS.y*2.)))*.6); float mu=smoothstep(.62,.8,vn(p*1.9+11.)*.6+vn(p*7.)*.4)*smoothstep(1.2,1.8,vS.y); c=mix(c,vec3(.07,.085,.025),mu*.7); c*=mix(1.,.34,jt); gn=n.xy*.6; gR=.92; diffuseColor.rgb=c; }`);
  inject(s, 'roughnessmap_fragment', 'roughnessFactor=gR;'); inject(s, 'normal_fragment_maps', 'normal=normalize(normal+(viewMatrix*vec4(gn.x,0.,-gn.y,0.)).xyz*.7);');
};

const TR = 20; // muestras por tramo (40 m)
export class Taludes {
  constructor(w) {
    this.w = w; this.L = []; this.root = new THREE.Group(); gfx.scene.add(this.root); this.mat = std({ color: 0xffffff, roughness: 0.95 }, parche, 'talud'); this.matC = std({ color: 0xffffff, roughness: 0.92 }, parcheCuneta, 'cuneta');
    for (const r of w.roads) if (r.corte) for (const q of [0, 1]) for (let a0 = 0; a0 < r.m - 1; a0 += TR) { let a = a0, b = Math.min(r.m - 1, a0 + TR), h = 0; while (a < b && !(r.corte[q][a + 1] > 0.05)) a++; while (b > a && !(r.corte[q][b - 1] > 0.05)) b--; if (b - a < 2) continue; for (let i = a; i <= b; i++) h = Math.max(h, r.corte[q][i]); if (h < 0.3) continue; const c = { r, q, a, b, h, x: r.xs[(a + b) >> 1], z: r.zs[(a + b) >> 1], lod: 1 }; c.m = new THREE.Mesh(this.geo(c, 1), this.mat); c.m.receiveShadow = true; c.m.position.set(c.x, 0, c.z); c.m.matrixAutoUpdate = false; c.m.updateMatrix(); this.root.add(c.m); this.L.push(c); }
    this.cunetas();
  }
  geo(c, lod) {
    const { w } = this, { r, q, a, b } = c, s = q ? 1 : -1, sd = r.index * 97 + q * 41, du = lod ? 2 : 0.27, nu = Math.round(((b - a) * STEP) / du), nF = Math.max(lod ? 3 : 5, Math.ceil(c.h / (lod ? 1.5 : 0.27))), nC = lod ? 4 : 12, nv = nF + nC + 2, W = nu + 3, P = new Float32Array(W * nv * 3), S = new Float32Array(W * nv * 4), K = new Float32Array(W * nv * 2);
    for (let i = 0; i < W; i++) {
      const t = clamp(a + ((i - 1) * (b - a)) / nu, 0, r.m - 1.001), k = t | 0, f = t - k, L = (A) => A[k] + (A[k + 1] - A[k]) * f, u = t * STEP, T = w.talud(r, t, q), h = T.h, xs = L(r.xs), zs = L(r.zs); let tx = L(r.tx), tz = L(r.tz); { const m = Math.hypot(tx, tz); tx /= m; tz /= m; } const can = canyonMask(xs, zs), at = (l) => [xs - tz * s * l, zs + tx * s * l], e0 = r.per[k] * s * (r.hw + 2.2), entra = 0.55 * noise(u * 0.055, sd) + 0.25 * noise(u * 0.19, sd + 4), A = clamp(h * 0.14, 0.12, 0.8); let l = 0, v = 0, yT = 0;
      const pon = (j, l, y, e, rn, co) => { const [x, z] = at(l), o = i * nv + j; if (h < 0.7) y = lerp(Math.min(y, w.raw(x, z) - 0.45), y, smooth(0.12, 0.7, h)); P[o * 3] = x - c.x; P[o * 3 + 1] = y; P[o * 3 + 2] = z - c.z; S.set([u, v - 0.5, e, rn], o * 4); K[o * 2] = co; K[o * 2 + 1] = can; };
      for (let j = 0; j <= nF; j++) { // frente
        const g = (j / nF) * h; v = g * 1.12 + 0.5; const yy = T.y + e0 * (1 - j / nF) + g + (j && !lod ? 0.07 * noise(u * 1.3, g * 1.9 + sd) : 0); let d = 0, e = 1, rn = 0.5; { const du1 = 0.35 * noise(u * 0.4, g * 0.4 + sd), B = bloques(u * 0.31 + g * 0.13 + du1 * 0.3, g * 0.5 + u * 0.05 + du1 * 0.2, sd); rn = B[3]; e = smooth(0, 0.075, B[1]); d = A * (B[0] * 0.95 + B[2] * 1.7) - (1 - e) * 0.13 * Math.min(1, h / 2.5); if (!lod) { const C = bloques(u * 0.92 + 9 + g * 0.2, g * 1.18 + du1 * 0.4, sd + 1), e2 = smooth(0, 0.1, C[1]), si = B[3] > 0.35 ? 1 : 0.25; d += si * (0.3 * A * (C[0] * 0.8 + C[2] * 2.2) - (1 - e2) * 0.05) + 0.03 * noise(u * 1.9, g * 1.9); e *= lerp(1, lerp(0.5, 1, e2), si); rn = rn * 0.7 + C[3] * 0.3; } }
        l = Math.max(T.pie - 0.42, T.pie + entra + 0.35 + g * 0.26 - d); if (!j) pon(0, l + 0.05, yy - 0.7, 0.6, rn, 0); pon(j + 1, l, yy, e, rn, 0); yT = yy;
      }
      const fin = at(T.fin), hf = w.raw(fin[0], fin[1]), l0 = l, v0 = v, baja = smooth(0, 1.4, h);
      for (let j = 1; j <= nC; j++) { const z = j / nC, ll = lerp(l0, T.fin, Math.pow(z, 1.25)), [x, zz] = at(ll), R = w.raw(x, zz); v = v0 + (ll - l0) * 1.08; let y = coronacion(T, hf, Math.max(ll, T.alto)); if (!lod) { const B = bloques(u * 0.3 + 3, ll * 0.42, sd + 2), af = smooth(0.62, 0.8, B[3]) * smooth(0.05, 0.3, B[1]); y += af * (0.25 + 0.5 * B[0]) * baja * smooth(1, 0.6, z) + 0.12 * noise(u * 0.9, ll * 0.9); } y = lerp(yT, y, smooth(0, 0.3, z)); y = j === nC ? R - 0.45 : Math.max(y, R + 0.05) - (1 - baja) * 0.5; pon(nF + 1 + j, ll, y, 1, 0.5, smooth(0, 0.25, z)); }
    }
    const V = (nu + 1) * nv, p = new Float32Array(V * 3), n = new Int8Array(V * 4), I = []; for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { const o = (i + 1) * nv + j, m = i * nv + j, A = o - nv, B = o + nv, C = j ? o - 1 : o, D = j < nv - 1 ? o + 1 : o; for (let e = 0; e < 3; e++) p[m * 3 + e] = P[o * 3 + e]; const ax = P[B * 3] - P[A * 3], ay = P[B * 3 + 1] - P[A * 3 + 1], az = P[B * 3 + 2] - P[A * 3 + 2], bx = P[D * 3] - P[C * 3], by = P[D * 3 + 1] - P[C * 3 + 1], bz = P[D * 3 + 2] - P[C * 3 + 2]; let x = (az * by - ay * bz) * s, y = (ax * bz - az * bx) * s, z = (ay * bx - ax * by) * s; const l = Math.hypot(x, y, z) || 1; n[m * 4] = (x / l) * 127; n[m * 4 + 1] = (y / l) * 127; n[m * 4 + 2] = (z / l) * 127; }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv - 1; j++) { const o = i * nv + j; if (s < 0) I.push(o, o + nv, o + 1, o + 1, o + nv, o + nv + 1); else I.push(o, o + 1, o + nv, o + 1, o + nv + 1, o + nv); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('aS', new THREE.BufferAttribute(S.slice(nv * 4, nv * 4 + V * 4), 4)); g.setAttribute('aK', new THREE.BufferAttribute(K.slice(nv * 2, nv * 2 + V * 2), 2)); g.setIndex(I); g.computeBoundingSphere(); return g;
  }
  cunetas() {
    const { w } = this; for (const r of w.roads) if (r.corte && r.type === 'road') for (const q of [0, 1]) { const s = q ? 1 : -1, F = r.corte[q]; for (let i = 0; i < r.m; i++) { if (!(F[i] > 0.35)) continue; let e = i; while (e < r.m - 1 && F[e] > 0.35 && e - i < 60) e++; const P = [], N = [], S = [], I = [], m = CUNETA.length, ox = r.xs[i], oz = r.zs[i];
      for (let k = i; k <= e; k++) { const fin = (k === i && !(F[i - 1] > 0.35)) || (k === e && !(F[e + 1] > 0.35)) ? 0.3 : 0; for (let c = 0; c < m; c++) { const [d, y] = CUNETA[c], l = s * (r.hw + d), a = CUNETA[Math.max(0, c - 1)], b = CUNETA[Math.min(m - 1, c + 1)], nl = -(b[1] - a[1]) * s, nu = b[0] - a[0], ln = Math.hypot(nl, nu); P.push(r.xs[k] - r.tz[k] * l - ox, r.ys[k] + sobre(r) + r.per[k] * l + y - fin, r.zs[k] + r.tx[k] * l - oz); N.push((-r.tz[k] * nl) / ln, nu / ln, (r.tx[k] * nl) / ln); S.push(k * STEP, d); } }
      for (let k = 0; k < e - i; k++) for (let c = 0; c < m - 1; c++) { const o = k * m + c; if (s < 0) I.push(o, o + m, o + 1, o + 1, o + m, o + m + 1); else I.push(o, o + 1, o + m, o + 1, o + m + 1, o + m); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(I); const M = new THREE.Mesh(g, this.matC); M.position.set(ox, 0, oz); M.receiveShadow = true; M.matrixAutoUpdate = false; M.updateMatrix(); this.root.add(M); if (F[e] > 0.35) i = e - 1; else i = e; } }
  }
  // La malla detallada se fabrica al acercarse, como mucho dos tramos por fotograma
  update(p, max = 2) {
    const R = gfx.qName === 'bajo' ? 60 : gfx.qName === 'medio' ? 100 : 135; let n = 0; const salto = Math.hypot(p.x - (this.px ?? 1e9), p.z - (this.pz ?? 1e9)) > 120; this.px = p.x; this.pz = p.z; for (const c of this.L) { const d = Math.hypot(c.x - p.x, c.z - p.z), q = d < R ? 0 : d > R + 30 ? 1 : c.lod; c.m.visible = d < 2200; if (q !== c.lod && (n < max || salto)) { n++; c.m.geometry.dispose(); c.m.geometry = this.geo(c, q); c.lod = q; c.m.castShadow = !q; } }
  }
}
