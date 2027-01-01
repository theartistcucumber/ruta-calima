// Texturas PBR generadas en la GPU: un array de capas (color+altura y normal+rugosidad), sin ficheros externos.
import * as THREE from 'three';
import { gfx } from './core.js';

export const LAYER = { grass: 0, dry: 1, dirt: 2, rock: 3, sand: 4, forest: 5, paving: 6, asphalt: 7, plaster: 8, water: 9 };
const FRAG = /* glsl */`
precision highp float; varying vec2 vUv; uniform int L; uniform float OUT; uniform float RES;
float h(vec2 p, float per){ p=mod(p,per); p=fract(p*vec2(.1031,.1030)+.1); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.y*17.); }
float n(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h(i,per),h(i+vec2(1,0),per),f.x),mix(h(i+vec2(0,1),per),h(i+vec2(1,1),per),f.x),f.y); }
float fb(vec2 u,float per,int o){ float s=0.,a=.5,t=0.; for(int i=0;i<8;i++){ if(i>=o)break; s+=a*n(u*per+float(i)*7.,per); t+=a; per*=2.; a*=.5; } return s/t; }
vec3 vo(vec2 u,float per){ vec2 p=u*per,i=floor(p),f=fract(p); float a=9.,b=9.,id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 o=vec2(h(i+g,per),h(i+g+51.7,per)); float d=length(g+o-f); if(d<a){b=a;a=d;id=h(i+g+9.3,per);} else if(d<b)b=d; } return vec3(a,b-a,id); }
float blades(vec2 u,float per){ float s=0.; for(int k=0;k<4;k++){ float f=float(k); vec2 q=u; q.x+=.02*sin(u.y*6.2831*(2.+f)+f); q=vec2(q.x*per*(1.+f*.0),q.y*per*.125); s=max(s,n(q*vec2(1.,1.)+f*13.,per)*(.65+.35*n(u*per*.25+f*3.,per*.25))); u=u.yx; } return s; }
vec4 surf(vec2 u,out float r){
  vec3 c; float H=0.; r=.9;
  float f1=fb(u,4.,7), f2=fb(u+.37,8.,6), f3=fb(u,32.,4);
  if(L==0||L==1){ float b=blades(u,96.),b2=blades(u.yx+.3,64.); H=b*.6+b2*.3+f3*.2; float dry=smoothstep(.45,.75,f2);
    if(L==0){ c=mix(vec3(.045,.075,.018),vec3(.16,.23,.055),b); c=mix(c,vec3(.27,.28,.1),dry*.45*b2); c=mix(c,vec3(.09,.065,.04),smoothstep(.55,.3,b2)*.6);} 
    else { c=mix(vec3(.17,.125,.06),vec3(.52,.42,.2),b); c=mix(c,vec3(.3,.29,.12),dry*.5); c=mix(c,vec3(.2,.14,.08),smoothstep(.55,.3,b2)*.55);} r=.95; }
  else if(L==2){ vec3 v=vo(u,34.),w=vo(u+.2,90.); float p=smoothstep(.42,.12,v.x)*step(.55,v.z), q=smoothstep(.45,.1,w.x)*step(.5,w.z); H=f1*.6+f3*.35+p*.5+q*.22; c=mix(vec3(.2,.13,.075),vec3(.42,.3,.185),f1*.6+f3*.5); c=mix(c,vec3(.44,.38,.31)*(0.6+v.z*.6),p); c=mix(c,vec3(.38,.31,.24)*(.6+w.z*.6),q*.7); r=.92; }
  else if(L==3){ vec2 w=u+.05*vec2(f1,f2); float rd=1.-abs(fb(w,5.,7)*2.-1.); vec3 v=vo(w+.04*f3,7.); float cr=smoothstep(.0,.07,v.y); float st=fb(vec2(u.x,u.y),16.,5); H=rd*.7+f2*.5+cr*.35+st*.3; c=mix(vec3(.2,.185,.165),vec3(.47,.44,.4),rd*.55+f3*.45); c*=mix(.55,1.,cr); c=mix(c,vec3(.4,.35,.27),smoothstep(.5,.8,f2)*.5); r=.86; }
  else if(L==4){ float w=sin((u.y*22.+f1*3.2+.4*sin(u.x*12.566))*6.2831)*.5+.5; H=w*.35+f3*.25+f1*.5; c=mix(vec3(.55,.43,.28),vec3(.8,.67,.47),f1*.45+f3*.35+w*.15); c*=.94+.12*h(floor(u*512.),512.); r=.93; }
  else if(L==5){ vec3 v=vo(u+.03*f3,42.),w=vo(u.yx+.4,70.); float lf=smoothstep(.55,.1,v.x); H=lf*.5+f3*.5+f1*.4; c=mix(vec3(.085,.06,.035),vec3(.27,.17,.08),lf*(.4+v.z)); c=mix(c,vec3(.12,.15,.045),smoothstep(.5,.72,f2)*.75); c=mix(c,vec3(.36,.25,.11),step(.86,w.z)*smoothstep(.4,.1,w.x)); r=.94; }
  else if(L==6){ vec2 p=u*vec2(8.,8.); vec2 g=abs(fract(p)-.5); float e=smoothstep(.485,.455,max(g.x,g.y)); float id=h(floor(p),8.); H=e*.8+f3*.15; c=mix(vec3(.3,.28,.26),vec3(.52,.48,.43)*(.82+.3*id),e); c*=.8+.35*f1; r=mix(.95,.68,e); }
  else if(L==7){ vec3 v=vo(u,150.),w=vo(u+.3,75.); float ag=smoothstep(.5,.15,v.x)*(.4+v.z*.6), ag2=smoothstep(.5,.2,w.x)*w.z; vec3 k=vo(u+.06*vec2(f2,f1),5.); float ck=smoothstep(.0,.012,k.y+.02*f3)+step(.42,f2); ck=clamp(ck,0.,1.); H=ag*.45+ag2*.3+f3*.2+ck*.6; c=vec3(.052,.053,.056)*(0.7+.6*f1)+ag*vec3(.05,.049,.047)+ag2*.03; c*=mix(.45,1.,ck); r=.82-ag*.12+.1*f2; }
  else if(L==9){ H=fb(u,5.,5)*.8+(1.-abs(fb(u+.2,9.,4)*2.-1.))*.35; c=vec3(H); r=.1; }
  else { H=f3*.4+f1*.4+n(u*256.,256.)*.2; c=vec3(.9)*(.86+.18*f1)*(.95+.1*f3); r=.88; }
  return vec4(c,H);
}
void main(){ float r; vec4 a=surf(vUv,r);
  if(OUT<.5){ gl_FragColor=vec4(sqrt(clamp(a.rgb,0.,1.)),clamp(a.a,0.,1.)); }
  else { float r2,e=1.5/RES; float k=L==7?2.2:L==8?1.2:L==3?7.:4.5; float hx=surf(vUv+vec2(e,0),r2).a-surf(vUv-vec2(e,0),r2).a, hy=surf(vUv+vec2(0,e),r2).a-surf(vUv-vec2(0,e),r2).a; vec3 N=normalize(vec3(-hx*k,-hy*k,1.)); gl_FragColor=vec4(N.xy*.5+.5,r,a.a); }
}`;

export const tex = {};
export function bakeTextures() {
  const R = gfx.q.tex || (gfx.qName === 'bajo' ? 512 : 1024), r = gfx.renderer, layers = 15;
  const mk = () => { const t = new THREE.WebGLArrayRenderTarget(R, R, layers, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, anisotropy: gfx.qName === 'bajo' ? 4 : 12 }); return t; };
  const A = mk(), B = mk();
  const mat = new THREE.ShaderMaterial({ vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: FRAG, uniforms: { L: { value: 0 }, OUT: { value: 0 }, RES: { value: R } }, depthTest: false, depthWrite: false });
  const s = new THREE.Scene(), cam = new THREE.Camera(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; s.add(q);
  for (const l of [6, 8, 9]) for (const [o, t] of [[0, A], [1, B]]) { mat.uniforms.L.value = l; mat.uniforms.OUT.value = o; r.setRenderTarget(t, l); r.render(s, cam); }
  r.setRenderTarget(null); mat.dispose();
  tex.albedo = { value: A.texture }; tex.normal = { value: B.texture };
  return loadScans(A, B, q, s, cam);
}
// Suelos fotografiados (Poly Haven, CC0): [capa, archivo, color medio buscado, rugosidad]
const SCANS = [[0, 'grass', [0.108, 0.116, 0.052], 1.05], [1, 'dry', [0.27, 0.215, 0.125], 1], [2, 'dirt', [0.27, 0.212, 0.148], 1], [3, 'rock', [0.255, 0.222, 0.18], 1], [4, 'sand', [0.47, 0.392, 0.27], 1], [5, 'forest', [0.078, 0.062, 0.034], 1], [7, 'asphalt', [0.05, 0.05, 0.05], 1], [10, 'crack', [0.052, 0.052, 0.051], 1], [11, 'cliff', [0.43, 0.205, 0.1], 1], [12, 'sandstone', [0.5, 0.29, 0.155], 1], [13, 'gravel', [0.36, 0.235, 0.135], 1], [14, 'boulder', [0.36, 0.33, 0.285], 1]];
export const asset = (n) => 'a/' + n;
const image = async (n) => { const x = await fetch(asset(n)); if (!x.ok) throw new Error('Falta el archivo ' + n); return createImageBitmap(await x.blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
export async function photo(n, { srgb = false, repeat = false, aniso = 8 } = {}) { const t = new THREE.Texture(await image(n)); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; t.needsUpdate = true; return t; }
async function loadScans(A, B, q, s, cam) {
  const r = gfx.renderer, mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { C: { value: null }, D: { value: null }, G: { value: new THREE.Vector3() }, O: { value: 0 }, K: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'uniform sampler2D C,D; uniform vec3 G; uniform float O,K; varying vec2 vUv; void main(){ float h=textureLod(D,vUv*.5+vec2(.5,0.),0.).r; if(O<.5){ vec3 c=pow(textureLod(C,vUv,0.).rgb,vec3(2.2))*G; gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),h); } else gl_FragColor=vec4(textureLod(D,vUv*.5+vec2(0.,.5),0.).r,textureLod(D,vUv*.5+.5,0.).r,clamp(textureLod(D,vUv*.5,0.).r*K,0.,1.),h); }' });
  const pics = await Promise.all(SCANS.map(([, n]) => Promise.all([photo('g_' + n + '_c.webp', { aniso: 1 }), photo('g_' + n + '_d.webp', { aniso: 1 })]))); q.material = mat;
  const cv = document.createElement('canvas'); cv.width = cv.height = 8; const g = cv.getContext('2d', { willReadFrequently: true });
  SCANS.forEach(([l, , want, k], i) => { const [c, d] = pics[i]; for (const t of [c, d]) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } g.imageSmoothingQuality = 'high'; g.drawImage(c.image, 0, 0, 8, 8); const p = g.getImageData(0, 0, 8, 8).data, m = [0, 0, 0]; for (let j = 0; j < 64; j++) for (let e = 0; e < 3; e++) m[e] += Math.pow(p[j * 4 + e] / 255, 2.2) / 64;
    mat.uniforms.C.value = c; mat.uniforms.D.value = d; mat.uniforms.K.value = k; mat.uniforms.G.value.set(...want.map((v, e) => v / Math.max(0.004, m[e] * 1.08)));
    for (const [o, t] of [[0, A], [1, B]]) { mat.uniforms.O.value = o; r.setRenderTarget(t, l); r.render(s, cam); } for (const t of [c, d]) { t.dispose(); t.image.close?.(); } });
  r.setRenderTarget(null); mat.dispose(); q.geometry.dispose();
}
// GLSL para leer las capas
export const LAYERS_GLSL = /* glsl */`
uniform mediump sampler2DArray tAlb; uniform mediump sampler2DArray tNrm;
vec4 lay(float l, vec2 u){ vec4 a=texture(tAlb,vec3(u,l)); a.rgb*=a.rgb; return a; }
vec3 layM(float l, vec2 u, float b){ vec3 a=textureLod(tAlb,vec3(u,l),b).rgb; return a*a; }
vec3 layM(float l, vec2 u){ return layM(l,u,4.5); }
vec4 layN(float l, vec2 u){ vec4 a=texture(tNrm,vec3(u,l)); a.xy=a.xy*2.-1.; return a; }
`;
export const bindLayers = (s) => { s.uniforms.tAlb = tex.albedo; s.uniforms.tNrm = tex.normal; };

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.anisotropy = 8;
  if (opts.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
