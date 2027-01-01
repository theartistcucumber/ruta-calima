// Biblioteca de elementos escaneados: mallas (mundo.json), cortezas y rocas en capas, y atlas de ramas y matas.
// Origen: Poly Haven (CC0), reducidos y horneados para el juego.
import * as THREE from 'three';
import { gfx, std, inject } from '../gfx/core.js';
import { asset, photo } from '../gfx/textures.js';
import { NOISE } from '../gfx/glsl.js';
import { WORLD_GLSL, bindWorld } from './terrain.js';

export const kit = { meshes: {}, trees: {}, bark: { value: null }, barkN: { value: null }, L: {} };
async function layers(n, suf, srgb) {
  const R = gfx.qName === 'bajo' ? 512 : 1024, d = new Uint8Array(R * R * 4 * n), c = document.createElement('canvas'); c.width = c.height = R; const g = c.getContext('2d', { willReadFrequently: true, colorSpace: 'srgb' });
  const pics = await Promise.all(Array.from({ length: n }, async (_, i) => { const x = await fetch(asset('s' + i + '_' + suf + '.webp')); if (!x.ok) throw new Error('Falta la textura s' + i); return createImageBitmap(await x.blob(), { colorSpaceConversion: 'none' }); }));
  pics.forEach((p, i) => { g.drawImage(p, 0, 0, R, R); d.set(g.getImageData(0, 0, R, R).data, R * R * 4 * i); p.close?.(); });
  const t = new THREE.DataArrayTexture(d, R, R, n); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t;
}
// normal (3) + capa (1) comparten búfer
export function woodGeo(p, nl, u, i) { const g = new THREE.BufferGeometry(), b = new THREE.InterleavedBuffer(nl, 4); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(b, 3, 0, true)); g.setAttribute('aL', new THREE.InterleavedBufferAttribute(b, 1, 3, false)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(i, 1)); return g; }
export async function loadKit() {
  const D = await (await fetch(asset('mundo.json'))).json(), H = D.info;
  for (const [k, m] of Object.entries(D.meshes)) kit.meshes[k] = { p: new Float32Array(m.p), q: new Int8Array(m.q), u: new Float32Array(m.u), i: new Uint16Array(m.i) };
  kit.trees = H.trees; H.names.forEach((n, i) => (kit.L[n.split('_diff')[0]] = i));
  [kit.bark.value, kit.barkN.value, kit.leaf, kit.leafD, kit.weed, kit.weedD] = await Promise.all([layers(H.layers, 'c', true), layers(H.layers, 'n', false), photo('hojas_c.webp', { srgb: true }), photo('hojas_d.webp'), photo('matas_c.webp', { srgb: true }), photo('matas_d.webp')]);
}
export const kitGeo = (id, s = 1) => { const m = kit.meshes[id]; return woodGeo(m.p.map((v) => v * s), m.q, m.u, m.i); };

export const FRAME = /* glsl */`mat3 uvFrame(vec3 P,vec3 N,vec2 uv){ vec3 q0=dFdx(P),q1=dFdy(P); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0); vec3 T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)); float k=d==0.?0.:inversesqrt(d); return mat3(T*k,B*k,N); }`;
export function barkMat(o = {}, key = '') { // troncos y rocas
  return std({ color: o.color ?? 0xffffff, roughness: o.rough ?? 0.92, metalness: 0 }, (s) => { s.uniforms.tBk = kit.bark; s.uniforms.tBn = kit.barkN;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aL; varying vec2 vT; varying float vL; varying float vMo;'); inject(s, 'begin_vertex', 'vT=uv; vL=aL; vMo=normal.y; ' + (o.vert || ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mediump sampler2DArray tBk,tBn; varying vec2 vT; varying float vL; varying float vMo; ${FRAME}`);
    inject(s, 'map_fragment', 'float bl=floor(vL+.5); diffuseColor.rgb*=texture(tBk,vec3(vT,bl)).rgb;' + (o.frag || ''));
    inject(s, 'normal_fragment_maps', `{ vec3 mn=texture(tBn,vec3(vT,bl)).xyz*2.-1.; mn.y*=-1.; mn.xy*=${(o.bump ?? 1).toFixed(2)}; normal=normalize(uvFrame(-vViewPosition,normal,vT)*mn); }`); }, 'corteza' + key);
}
// ramas y matas fotografiadas: color en `map`, recorte y relieve en `alphaMap`
export const windGLSL = (amp) => `{ vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
#endif
 float ph=wp.x*.13+wp.z*.11; float a=aWind*${amp}*uWind; transformed.x+=(sin(uT*1.3+ph)*.6+sin(uT*3.1+ph*3.+position.y)*.28)*a; transformed.z+=(cos(uT*1.1+ph*1.3)*.5+sin(uT*4.1+position.x*2.)*.22)*a; transformed.y+=sin(uT*2.3+position.x*3.+ph)*.1*a; }`;
export const SHADE = [0.34, 1.42];
export function leafMat(map, dat, tint, amp = 0.16, W = 4096) {
  const low = W === 2048; const patch = (s) => { if (low) bindWorld(s); s.uniforms.uT = gfx.time; s.uniforms.uWind = gfx.wind; s.uniforms.uSun = gfx.sunDir; s.uniforms.uSunC = gfx.sunCol; s.uniforms.uNoche = gfx.night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aWind; attribute float aAO; uniform float uT,uWind; varying float vAO; varying float vRnd;' + (low ? ` varying vec3 vGr; ${NOISE}${WORLD_GLSL}` : '')); inject(s, 'begin_vertex', (low ? `{ vec2 q=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xz; vec4 M=texture2D(tM,wuv(q)); vec3 gt=grassTint(q,M.a); float dry=smoothstep(.42,.7,vn(q*.0065+2.)+(vn(q*.09)-.5)*.3)*(1.-M.a*.7); vGr=mix(mix(vec3(.108,.116,.052)*gt*1.12,vec3(.27,.215,.125)*gt*.92,dry),vec3(.3,.15,.085),M.b); }` : '') + 'vAO=aAO; vRnd=0.;\n#ifdef USE_INSTANCING\nvRnd=fract(instanceMatrix[3].x*.37+instanceMatrix[3].z*.71);\n#endif\n' + windGLSL(amp));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vAO; varying float vRnd; ${low ? 'varying vec3 vGr;' : ''} uniform vec3 uSun,uSunC; uniform float uNoche; ${FRAME}`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', `vec3 normal; { vec3 vol=normalize(vNormal); vec3 q=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); mat3 F=uvFrame(-vViewPosition,q,vMapUv); vec3 d=texture2D(alphaMap,vAlphaMapUv).xyz; vec2 nn=vec2(d.r,d.b)*2.-1.; vec3 ln=normalize(F[0]*nn.x+F[1]*nn.y+q*sqrt(max(.05,1.-dot(nn,nn)))); normal=normalize(mix(vol,ln,.55)); } vec3 nonPerturbedNormal=normal; float faceDirection=1.;`);
    inject(s, 'map_fragment', `diffuseColor.rgb*=mix(${SHADE[0]},${SHADE[1]},vAO)*mix(vec3(.88,.94,.9),vec3(1.12,1.05,.92),vRnd); ${W === 4096 ? 'if(vMapUv.x>.5&&vMapUv.y>.25&&vMapUv.y<.5){ float g=dot(diffuseColor.rgb,vec3(.33)); diffuseColor.rgb=g*vec3(1.25,1.5,.78); }' : ''}${low ? 'diffuseColor.rgb=mix(vGr*.85,diffuseColor.rgb*1.12,.12+.88*smoothstep(.32,.8,vAO));' : ''}`);
    inject(s, 'map_fragment', 'diffuseColor.rgb=mix(diffuseColor.rgb,dot(diffuseColor.rgb,vec3(.3,.59,.11))*vec3(1.,.98,.74),.62*uNoche);'); inject(s, 'alphamap_fragment', `{ vec2 du=dFdx(vMapUv)*${W}.,dv=dFdy(vMapUv)*${W}.; float lod=max(0.,.5*log2(max(dot(du,du),dot(dv,dv)))); diffuseColor.a*=1.+min(lod,4.)*.28; }`);
    inject(s, 'aomap_fragment', 'reflectedLight.indirectDiffuse*=mix(' + (low ? '.8' : '.55') + ',1.15,vAO); { vec3 vd=normalize(-vViewPosition); vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz; float tr=pow(max(dot(vd,sv),0.),3.)*.75+.2; reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.25,1.15,.4)*uSunC*tr*vAO*.34; }'); };
  return std({ map, alphaMap: dat, color: tint, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.7, metalness: 0 }, patch, 'rama' + amp + W);
}
