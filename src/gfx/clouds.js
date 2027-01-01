// Nubes volumétricas: se recorren por rayos en una cúpula que se refresca por baldosas, y proyectan sombra sobre el mundo.
import * as THREE from 'three';
import { gfx } from './core.js';

export const CLOUD = { tVol: { value: null }, uOff: { value: new THREE.Vector2() }, uCov: { value: 0.35 }, tA: { value: null }, tB: { value: null }, uMix: { value: 1 }, uDay: { value: 1 } };
const NOISE3 = /* glsl */`
vec3 h33(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
float vn3(vec3 p,float T){ vec3 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); float r=0.; 
 #define H(o) dot(h33(mod(i+o,T))*2.-1.,f-o)
 return mix(mix(mix(H(vec3(0,0,0)),H(vec3(1,0,0)),f.x),mix(H(vec3(0,1,0)),H(vec3(1,1,0)),f.x),f.y),mix(mix(H(vec3(0,0,1)),H(vec3(1,0,1)),f.x),mix(H(vec3(0,1,1)),H(vec3(1,1,1)),f.x),f.y),f.z); }
float wo(vec3 p,float T){ vec3 i=floor(p),f=fract(p); float d=1.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 o=vec3(x,y,z); vec3 q=o+h33(mod(i+o,T))-f; d=min(d,dot(q,q)); } return 1.-sqrt(d); }`;
export const DENS = /* glsl */`
uniform mediump sampler3D tVol; uniform vec2 uOff; uniform float uCov;
float covAt(vec2 p){ float c=texture(tVol,vec3(p/31000.,.37)).a; float d=texture(tVol,vec3(p/11000.+.4,.81)).a; return clamp(uCov+(c-.5)*.95+(d-.5)*.35,0.,1.); }
float dens(vec3 p,float h,bool fine){ p.xz+=uOff; float cv=covAt(p.xz); if(cv<.02)return 0.; vec3 q=p/5600.; float b=texture(tVol,q).r; float g=smoothstep(0.,.1,h)*(1.-smoothstep(.28+cv*.5,.62+cv*.42,h)); float d=b*g-(1.-cv); if(d<=0.)return 0.; d/=max(.08,cv); if(fine){ float e=texture(tVol,q*5.3+vec3(0.,uOff.x*.00004,0.)).g; d-=(1.-e)*.5*(1.-d*.45); } return clamp(d,0.,1.); }`;
// sombra de nube para todos los materiales iluminados
export const SHADOW_GLSL = `uniform vec3 uCsSun; uniform float uDay; ${DENS}
float cloudShade(vec3 w){ vec2 p=w.xz+uCsSun.xz/max(uCsSun.y,.2)*(1500.-w.y); float d=dens(vec3(p.x,1500.,p.y),.3,false); return 1.-uDay*.78*smoothstep(.02,.4,d); }`;
export const bindShadow = (s) => { s.uniforms.tVol = CLOUD.tVol; s.uniforms.uOff = CLOUD.uOff; s.uniforms.uCov = CLOUD.uCov; s.uniforms.uDay = CLOUD.uDay; s.uniforms.uCsSun = gfx.sunDir; };

const OCT = 'vec2 oct(vec3 d){ vec2 p=d.xz/(abs(d.x)+abs(d.y)+abs(d.z)); return vec2(p.x+p.y,p.x-p.y)*.5+.5; }';
export const DOME_GLSL = `uniform sampler2D tA,tB; uniform float uMix; ${OCT} vec4 dm(vec2 u){ return mix(texture2D(tA,u),texture2D(tB,u),uMix); } vec4 dome(vec3 d){ vec2 u=oct(d); vec2 e=1.1/vec2(textureSize(tA,0)); return dm(u)*.24+(dm(u+e*vec2(1.,.35))+dm(u+e*vec2(-.35,1.))+dm(u+e*vec2(-1.,-.35))+dm(u+e*vec2(.35,-1.)))*.19; }`;
let rts, mat, scene, cam, tile = 0, N = 8, cur = 0;
export function initClouds(U) {
  const r = gfx.renderer, S = 96, vol = new THREE.WebGL3DRenderTarget(S, S, S, { type: THREE.UnsignedByteType, depthBuffer: false }); const t = vol.texture; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter;
  scene = new THREE.Scene(); cam = new THREE.Camera(); const vs = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const nm = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { z: { value: 0 } }, vertexShader: vs, fragmentShader: `precision highp float; uniform float z; varying vec2 vU; ${NOISE3}
void main(){ vec3 p=vec3(vU,z); float w1=wo(p*4.,4.)*.62+wo(p*8.,8.)*.26+wo(p*16.,16.)*.12; float w2=wo(p*6.,6.)*.6+wo(p*12.,12.)*.28+wo(p*24.,24.)*.12; float pr=vn3(p*4.,4.)*.55+vn3(p*8.,8.)*.27+vn3(p*16.,16.)*.13; pr=clamp(pr*1.25+.5,0.,1.); float pw=clamp((pr-(w1-1.))/(1.-(w1-1.)),0.,1.); pw=smoothstep(.25,.95,pw*.72+w1*.38); float lo=clamp(vn3(p*3.,3.)*.9+vn3(p*6.,6.)*.4+.5,0.,1.); gl_FragColor=vec4(pw,w2,w1,lo); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), nm); q.frustumCulled = false; scene.add(q); for (let i = 0; i < S; i++) { nm.uniforms.z.value = (i + 0.5) / S; r.setRenderTarget(vol, i); r.render(scene, cam); } r.setRenderTarget(null); nm.dispose(); CLOUD.tVol.value = t;
  const R = { bajo: 768, medio: 1280, alto: 2048, ultra: 2048 }[gfx.qName], steps = { bajo: 26, medio: 40, alto: 56, ultra: 72 }[gfx.qName]; N = gfx.qName === 'bajo' ? 10 : 8;
  rts = [0, 1].map(() => new THREE.WebGLRenderTarget(R, R, { type: THREE.HalfFloatType, depthBuffer: false })); for (const x of rts) { r.setRenderTarget(x); r.setClearColor(0, 1); r.clear(); } r.setRenderTarget(null);
  mat = q.material = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { uSun: U.uSun, uLit: U.uLit, uShd: U.uShd, uHor: U.uHor, uMid: U.uMid, uGlow: U.uGlow, uNight: gfx.night, tVol: CLOUD.tVol, uOff: { value: new THREE.Vector2() }, uCov: CLOUD.uCov, uL: { value: new THREE.Vector3() } }, vertexShader: vs, fragmentShader: `precision highp float; precision highp sampler3D; varying vec2 vU; uniform vec3 uSun,uLit,uShd,uHor,uMid,uGlow,uL; uniform float uNight; ${DENS.replace('mediump sampler3D', 'highp sampler3D')}
const float R=600000.,A=1150.,B=2750.;
float shell(float y,float h){ return -R*y+sqrt(R*R*y*y+2.*R*h+h*h); }
float hg(float c,float g){ float k=1.+g*g-2.*g*c; return (1.-g*g)/(k*sqrt(k)); }
void main(){ vec2 e=vU*2.-1.; vec2 p=vec2(e.x+e.y,e.x-e.y)*.5; float y=1.-abs(p.x)-abs(p.y); if(y<.004){ gl_FragColor=vec4(0.,0.,0.,1.); return; } vec3 d=normalize(vec3(p.x,y,p.y));
 float t0=shell(d.y,A),t1=min(shell(d.y,B),t0+9000.); float ds=(t1-t0)/${steps}.; float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); float fs=ds*.3,mis=9.; bool in_=false; vec3 q; float D,h,al; float t=t0+ds*j,T=1.; vec3 L=vec3(0.); float cs=dot(d,uL); float ph=hg(cs,.72)*.55+hg(cs,-.18)*.45+hg(cs,.93)*.05; float tw=0.,wd=0.;
 for(int i=0;i<${steps * 2};i++){ if(t>t1)break; q=d*t; al=length(vec3(q.x,q.y+R,q.z))-R; h=(al-A)/(B-A); if(!in_){ if(dens(q,h,false)>0.){ in_=true; mis=0.; t-=ds-fs*(.5+j*.5); continue; } t+=ds; continue; } D=dens(q,h,true); if(D<=.002){ mis+=1.; if(mis>5.){ in_=false; } } else mis=0.; if(D>.002){ float od=0.,l=70.; vec3 s=q; for(int k=0;k<5;k++){ s+=uL*l; float hh=(length(vec3(s.x,s.y+R,s.z))-R-A)/(B-A); if(hh<1.) od+=dens(s,hh,k<2)*l; l*=1.75; } float tau=od*.0125; float li=exp(-tau)*.72+exp(-tau*.22)*.3+exp(-tau*.06)*.07; float pw=1.-exp(-D*9.)*.22; vec3 c=uLit*li*pw*mix(.62,1.,clamp(ph,0.,1.6)*.62)*1.12+uLit*max(ph-1.,0.)*exp(-tau*1.6)*.1+uGlow*exp(-tau)*pow(max(cs,0.),12.)*.8+uShd*(.34+.62*h); float a=1.-exp(-D*fs*.0135); L+=T*a*c; tw+=T*a; wd+=T*a*t; T*=1.-a; if(T<.012)break; } t+=fs; }
 if(tw>0.){ float z=wd/tw; float s=max(dot(d,uSun),0.); vec3 hz=mix(uHor,uMid,.35)+uGlow*pow(s,6.)*.2; float f=1.-exp(-max(z-3500.,0.)/24000.); L=mix(L,hz*tw,f); float v=smoothstep(.006,.05,y); L*=v; T=mix(1.,T,v); }
 gl_FragColor=vec4(L,T); }` });
}
function drawTiles(n) { const r = gfx.renderer, back = rts[1 - cur], S = back.width / N, ac = r.autoClear; r.autoClear = false; mat.uniforms.uOff.value.copy(CLOUD.uOff.value); if (tile === 0) drawTiles.off = CLOUD.uOff.value.clone(); mat.uniforms.uOff.value.copy(drawTiles.off); mat.uniforms.uL.value.copy(gfx.sunDir.value); for (let i = 0; i < n && tile < N * N; i++, tile++) { back.scissorTest = true; back.scissor.set((tile % N) * S, Math.floor(tile / N) * S, S, S); r.setRenderTarget(back); r.render(scene, cam); } back.scissorTest = false; r.setRenderTarget(null); r.autoClear = ac; }
let fade = 0;
export function updateClouds(dt, force) {
  if (!mat) return; const o = CLOUD.uOff.value; if (!force) { o.x += dt * 9; o.y += dt * 4; }
  if (force) { tile = 0; drawTiles(N * N); cur = 1 - cur; tile = 0; fade = 1; CLOUD.tA.value = CLOUD.tB.value = rts[cur].texture; CLOUD.uMix.value = 1; return; }
  if (tile < N * N) { drawTiles(1); if (tile >= N * N) { CLOUD.tA.value = rts[cur].texture; CLOUD.tB.value = rts[1 - cur].texture; CLOUD.uMix.value = 0; fade = 0; } }
  else { fade = Math.min(1, fade + dt / 1.6); CLOUD.uMix.value = fade; if (fade >= 1) { cur = 1 - cur; tile = 0; CLOUD.tA.value = rts[cur].texture; } }
}
