// Marcas de los golpes sobre la moto: cada vértice sabe a qué pieza pertenece y cuánto le falta para rozar el suelo o una pared.
// El sombreador dibuja arañazos, pintura perdida y grietas donde de verdad ha tocado; retrovisores, intermitentes y manetas se mueven o se doblan.
import * as THREE from 'three';
import { inject } from '../gfx/core.js';
import { RANURAS, RAN, PIEZA } from './danos.js';

export const NR = RANURAS.length, uniforme = () => ({ value: Array.from({ length: NR }, () => new THREE.Vector4()) });
// pieza a la que pertenece cada nombre de malla esculpida
const PATRON = [[/^(deposito|tapon|guant|contra)$/, 'dep'], [/^(cola|zaga|bajoC|bajoZ|asas|parr|trasera|bumer|gancho)$/, 'col'], [/^(lente|aro|aroF|vidrio|optica|cristal|bomb|drl|mask|cara|pico|picoB|placa|frent|cupu|carcasa|barraF|brazoF|soporte|torre)$/, 'far'], [/^(c0|c1|c2|v0|v1|v2)$/, 'cup'], [/^(gd|cresta)$/, 'gua'], [/^(gt|sw)$/, 'bas'], [/^(esc|copa|punta|chapaE|salida|salidas)$/, 'esc'], [/^(manos|nac)$/, 'con'], [/^cubre$/, 'tap'], [/^inte$/, 'int'], [/^(as1|as2|chasis|pipa|sub|nuc|llF|llR|piloto|piloto2|pilA|pilR|pilL|llave|goma|gomas)$/, '']];
export const piezaDe = (id) => { const n = id.split('.')[1]; for (const [r, p] of PATRON) if (r.test(n)) return p; return 'car'; };

// ---- contacto: distancia de cada punto al plano que tocaría ----
const caido = (s) => { const L = []; for (const f of [62, 71, 80, 89, 97]) for (const t of [-0.2, -0.09, 0, 0.09, 0.2]) { const a = (f * Math.PI) / 180, c = Math.cos(t); L.push([s * Math.sin(a) * c, -Math.cos(a) * c, Math.sin(t)]); } return L; };
const enPie = (s) => [-0.12, 0, 0.12].map((t) => [s * Math.cos(t), 0, Math.sin(t)]), frente = [[0, 0, 1], [0.28, 0, 0.96], [-0.28, 0, 0.96], [0, -0.25, 0.97]];
// all: [{ g, o, sl }] con sl = pieza por vértice (0 si no se marca). Devuelve lo que le falta a cada pieza para tocar, en milímetros
export function* perfila(all) {
  const DD = { I: caido(1), D: caido(-1), F: frente, i: enPie(1), d: enPie(-1) }, MX = {}; for (const [k, L] of Object.entries(DD)) { MX[k] = []; for (const [a, b, c] of L) { MX[k].push((() => { let m = -9; for (const { g, o } of all) { const p = g.attributes.position.array, q = o[0] * a + o[1] * b + o[2] * c; for (let i = 0; i < p.length; i += 3) { const v = p[i] * a + p[i + 1] * b + p[i + 2] * c + q; if (v > m) m = v; } } return m; })()); if (MX[k].length % 5 === 0) yield; } }
  const falta = (k, x, y, z) => { const L = DD[k], M = MX[k]; let r = 9; for (let j = 0; j < L.length; j++) { const d = M[j] - (x * L[j][0] + y * L[j][1] + z * L[j][2]); if (d < r) r = d; } return r * 1000; };
  const R = {}; for (const { g, o, sl } of all) { const p = g.attributes.position.array, n = p.length / 3, A = new Uint8Array(n * 4); if (sl) for (let i = 0; i < n; i++) { if (i % 4000 === 3999) yield; const s = sl[i]; if (!s) continue; const x = p[i * 3] + o[0], y = p[i * 3 + 1] + o[1], z = p[i * 3 + 2] + o[2], izq = x >= 0, l = falta(izq ? 'I' : 'D', x, y, z), f = falta('F', x, y, z), w = falta(izq ? 'i' : 'd', x, y, z), k = RANURAS[s], q = (R[k] ||= [999, 999, 999]); if (l < q[0]) q[0] = l; if (f < q[1]) q[1] = f; if (w < q[2]) q[2] = w; A[i * 4] = s; A[i * 4 + 1] = Math.min(255, l * 2); A[i * 4 + 2] = Math.min(255, f / 2); A[i * 4 + 3] = izq ? 0 : 1; } g.setAttribute('aDan', new THREE.BufferAttribute(A, 4)); }
  for (const q of Object.values(R)) for (let i = 0; i < 3; i++) q[i] = Math.round(q[i]); return R;
}
// pieza por vértice de una lista de geometrías que se van a unir en ese orden
export function reparte(L) { const N = L.map((g) => (g.isBufferGeometry ? g.attributes.position.array : g.p)), S = new Uint8Array(N.reduce((s, p) => s + p.length / 3, 0)); let v = 0; L.forEach((g, j) => { const p = N[j], n = p.length / 3, t = g.dz; if (t) { const c = RAN[t] || 0, a = RAN[t + '.I'], b = RAN[t + '.D']; for (let i = 0; i < n; i++) S[v + i] = c || (p[i * 3] >= 0 ? a : b); } v += n; }); return S; }

// ---- sombreador ---- tipo: 0 plástico o goma, 1 metal, 2 pintura, 3 cristal
export function marcado(s, U, tipo) {
  s.uniforms.uDan = U; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aDan; uniform vec4 uDan[${NR}]; flat varying vec4 vDg; varying vec2 vDc; varying vec3 vDo;`);
  inject(s, 'begin_vertex', '{ vec4 q=uDan[int(aDan.x+.5)]; vDg=vec4(aDan.w>.5?q.z:q.x,q.y,q.w,aDan.x); vDc=vec2(aDan.y*.5,aDan.z*2.); vDo=position; }');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
flat varying vec4 vDg; varying vec2 vDc; varying vec3 vDo; vec4 gMar=vec4(0.);
float dh(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 dh2(vec2 p){ float n=dh(p); return vec2(n,dh(p+n+17.1)); }
float dn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(dh(i),dh(i+vec2(1,0)),f.x),mix(dh(i+vec2(0,1)),dh(i+vec2(1,1)),f.x),f.y); }
vec3 dbmp(vec3 P,vec3 N,float h){ vec3 dx=dFdx(P),dy=dFdy(P),r1=cross(dy,N),r2=cross(N,dx); float q=dot(dx,r1); return normalize(abs(q)*N-sign(q)*(dFdx(h)*r1+dFdy(h)*r2)); }
// x arañazo de superficie, y pérdida de material, z grieta, w trozo arrancado
void marcas(){
  float l=vDg.x,f=vDg.y; if(l+f<.01) return; float wl=l>.01?clamp(1.-vDc.x/(5.+58.*l),0.,1.):0., wf=f>.01?clamp(1.-vDc.y/(16.+210.*f),0.,1.):0.; if(wl+wf+vDg.z<.004) return;
  vec2 q=vec2(vDo.z,vDo.y+vDo.x*.35); float a=(dh(vec2(vDg.w,3.7))-.5)*.5; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; float pw=max(length(dFdx(q)),length(dFdy(q)));
  float m=dn(q*34.)*.62+dn(q*91.)*.38, r1=mix(dn(vec2(q.x*7.,q.y*430.)),.52,smoothstep(.0008,.0035,pw)), r2=mix(dn(vec2(q.x*19.+7.,q.y*1250.+q.x*60.)),.5,smoothstep(.0003,.0013,pw)); float ray=r1*.6+r2*.4;
  float wm=wl*(.5+1.05*m); gMar.x=smoothstep(.98-wm*1.05,1.12-wm*1.05,ray+.12*l); gMar.y=smoothstep(1.02-wm*(.42+.72*l),1.14-wm*(.42+.72*l),r1*.45+m*.55);
  if(wf>0.){ float g=dn(vDo.xy*210.)*.5+dn(vDo.xy*57.)*.5, k=wf*(.55+.8*m); gMar.x=max(gMar.x,smoothstep(.95-k,1.1-k,g*.7+.2)); gMar.y=max(gMar.y,smoothstep(1.05-k*(.45+.6*f),1.2-k*(.45+.6*f),g)); }
  if(vDg.z>0.){ float w=max(clamp(1.3-vDc.x/(24.+120.*l),0.,1.)*step(.02,l),clamp(1.3-vDc.y/(70.+300.*f),0.,1.)*step(.02,f))*vDg.z; if(w>.02){ vec2 p=vec2(vDo.z,vDo.y+abs(vDo.x)*.6)*9.+vDg.w*5.; p+=vec2(dn(p*1.7),dn(p*1.7+9.))*.6+vec2(dn(p*6.),dn(p*6.+5.))*.12; vec2 ip=floor(p),fp=p-ip,mr=vec2(0.),mg=vec2(0.); float md=9.; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g=vec2(i,j),r=g+dh2(ip+g)-fp; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } float e=9.; vec2 mn=vec2(0.); for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g=mg+vec2(i,j),r=g+dh2(ip+g)-fp; if(dot(mr-r,mr-r)>1e-5){ float d=dot(.5*(mr+r),normalize(r-mr)); if(d<e){ e=d; mn=g; } } }
    float an=max(.0065,(fwidth(p.x)+fwidth(p.y))*.7), h=dh(ip*2.+mg+mn); gMar.z=(1.-smoothstep(an*.5,an*1.3,e))*smoothstep(.08,.4,w)*step(h,.16+w*.62); gMar.w=step(dh(ip+mg+4.),(w-.6)*.42)*step(.35,w); } }
}`);
  const deb = ['vec3(.27,.272,.27)', 'vec3(.7,.71,.72)', 'vec3(.5,.5,.49)', 'vec3(.82,.85,.87)'][tipo], hondo = ['vec3(.34,.335,.32)', 'vec3(.78,.785,.79)', 'vec3(.055,.056,.06)', 'vec3(.9)'][tipo];
  inject(s, 'alphamap_fragment', `marcas(); if(gMar.x+gMar.y+gMar.z+gMar.w>0.){ ${tipo === 2 ? 'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.72+.1,gMar.x*.75); diffuseColor.rgb=mix(diffuseColor.rgb,' + deb + ',smoothstep(0.,.55,gMar.y)*.92); diffuseColor.rgb=mix(diffuseColor.rgb,' + hondo + ',smoothstep(.55,1.,gMar.y)*.9);' : 'diffuseColor.rgb=mix(diffuseColor.rgb,' + deb + ',gMar.x*' + ['.62', '.55', '', '.55'][tipo] + '); diffuseColor.rgb=mix(diffuseColor.rgb,' + hondo + ',gMar.y*.75);'} ${tipo === 3 ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),gMar.z); diffuseColor.a=clamp(diffuseColor.a+gMar.x*.42+gMar.y*.3+gMar.z*.75-gMar.w*.9*diffuseColor.a,0.,1.); if(gMar.w>.5&&gMar.z<.4) discard;' : 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),gMar.z*.94); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.031,.033),gMar.w);'} }`);
  inject(s, 'metalnessmap_fragment', `{ float d=max(gMar.x*.8,gMar.y); roughnessFactor=mix(roughnessFactor,${['.88', '.42', '.8', '.5'][tipo]},d); roughnessFactor=mix(roughnessFactor,.92,max(gMar.z,gMar.w)); metalnessFactor=mix(metalnessFactor,${tipo === 1 ? '1.' : '0.'},gMar.y); metalnessFactor*=1.-max(gMar.z,gMar.w); }`);
  inject(s, 'normal_fragment_maps', 'if(gMar.x+gMar.y+gMar.z+gMar.w>0.) normal=dbmp(-vViewPosition,normal,(-gMar.x*.00012-gMar.y*.0005-gMar.z*.0011-gMar.w*.0022)*smoothstep(7.,1.,length(vViewPosition)));');
  inject(s, 'lights_physical_fragment', `\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=1.-clamp(gMar.x*.7+gMar.y+gMar.z+gMar.w,0.,1.);\n#endif\n`);
}

// ---- retrovisores, intermitentes y manetas ----
const pz = (c, k) => { const d = c.dan?.[k]; return d ? Math.max(d[0], d[1]) : 0; };
export function sueltas(P, DU, monta) { // saca de los grupos las piezas que se mueven solas y las cuelga de su base
  const S = []; for (const [grp, base] of Object.entries(monta)) for (const t of ['ret', 'int']) for (const l of ['I', 'D']) { const M = {}; let n = 0; for (const [m, L] of Object.entries(P[grp])) { const q = L.filter((g) => { if (g.dz !== t) return false; const p = g.isBufferGeometry ? g.attributes.position.array : g.p; let x = 0; for (let i = 0; i < p.length; i += 3) x += p[i]; x /= p.length / 3; return Math.abs(x) > 0.03 && x > 0 === (l === 'I'); }); if (q.length) { M[m] = q; n++; P[grp][m] = L.filter((g) => !q.includes(g)); if (!P[grp][m].length) delete P[grp][m]; } } if (n) S.push({ k: t + '.' + l, t, l, s: l === 'I' ? 1 : -1, base, M }); } return S;
}
export function base(L, s) { let b = null, m = 9; for (const g of L) { const p = g.isBufferGeometry ? g.attributes.position.array : g.p; for (let i = 0; i < p.length; i += 3) { const x = Math.abs(p[i]); if (x < m) { m = x; b = [p[i], p[i + 1], p[i + 2]]; } } } return b || [s * 0.1, 0.8, 0]; }
export function posa(q, c) { const g = pz(c, q.k), P = PIEZA[q.t], G = q.g, r = g >= P.rot; if (q.t === 'ret') { G.rotation.set(r ? -0.55 - g * 0.4 : -g * 0.35, 0, q.s * (r ? 0.4 + g * 0.45 : g * 0.25)); G.visible = g < 0.86; } else { G.rotation.set(0, 0, -q.s * (r ? 0.9 + g * 0.4 : g * 0.3)); G.visible = g < 0.88; } }
// la maneta se dobla a partir de medio recorrido; con un golpe muy fuerte se parte
export function dobla(mesh, piv, s, g) { const A = mesh.geometry.attributes.position, O = (mesh.userData.recta ||= A.array.slice()), k = Math.max(0, (g - 0.26) / 0.74), an = 1.15 * k ** 0.8, x0 = Math.abs(piv[0]) + 0.05; for (let i = 0; i < A.count; i++) { let x = O[i * 3] * s, y = O[i * 3 + 1], z = O[i * 3 + 2], u = x - x0; if (u > 0 && k > 0) { if (g > 0.9) u = Math.min(u, 0.022 + 0.006 * Math.sin(z * 900 + y * 700)); const b = an * Math.min(1, u / 0.03); x = x0 + u * Math.cos(b); y += u * Math.sin(b) * 0.62; z += u * Math.sin(b) * 0.7; } A.setXYZ(i, x * s, y, z); } A.needsUpdate = true; mesh.geometry.computeBoundingSphere(); }
export function vuelca(U, c) { for (let i = 1; i < NR; i++) { const k = RANURAS[i], d = c.dan?.[k], v = U.value[i]; if (!d) { v.set(0, 0, 0, 0); continue; } const g = Math.max(d[0], d[1], d[2] || 0), P = PIEZA[k.split('.')[0]], cr = ['car', 'col', 'cup', 'far', 'gua', 'ret', 'int', 'tap'].includes(k.split('.')[0]) && g >= P.rot ? Math.min(1, 0.45 + (g - P.rot) * 1.4) : 0; v.set(d[0], d[1], k.includes('.') ? d[0] : d[2] || 0, cr); } }
