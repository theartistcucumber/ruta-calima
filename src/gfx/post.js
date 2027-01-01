// Cadena de postproceso: oclusión ambiental, atmósfera, desenfoque de movimiento, bloom, etalonaje y antialias.
import * as THREE from 'three';
import { EffectComposer, RenderPass, EffectPass, Effect, EffectAttribute, BloomEffect, SMAAEffect, SMAAPreset, BlendFunction } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { gfx } from './core.js';
import { sky } from './sky.js';

const U = (o) => new Map(Object.entries(o).map(([k, v]) => [k, new THREE.Uniform(v)]));

class Atmosphere extends Effect {
  constructor(rays) {
    super('Atmosphere', /* glsl */`
uniform mat4 iP,iV; uniform vec3 cam,fogC,fogS,sun; uniform vec2 sunUv; uniform float dens,rays;
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
  vec4 v=iP*vec4(uv*2.-1.,depth*2.-1.,1.); v/=v.w; vec3 w=(iV*vec4(v.xyz,0.)).xyz; float L=length(w); vec3 d=w/L; vec3 c=inputColor.rgb;
  float s=max(dot(d,sun),0.);
  if(depth<.999999){
    float b=.0042, y=d.y*b; float k=abs(y)<1e-6?L:(1.-exp(-y*L))/y; float f=1.-exp(-dens*exp(-max(cam.y,0.)*b)*k);
    f=clamp(f,0.,.97); vec3 fc=mix(fogC,fogS,pow(s,5.)*.75); c=mix(c,fc,f);
  }
  #ifdef RAYS
  if(rays>.001){ vec2 q=uv,st=(sunUv-uv)/28.; float a=0.,wgt=1.,j=fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.5453); q+=st*j; for(int i=0;i<28;i++){ q+=st; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) a+=step(.99999,readDepth(q))*wgt; wgt*=.965; } vec2 asp=vec2(resolution.x/resolution.y,1.); float fall=exp(-length((uv-sunUv)*asp)*2.1); c+=fogS*a/18.*rays*fall*.42; }
  #endif
  outputColor=vec4(c,inputColor.a);
}`, { blendFunction: BlendFunction.SRC, attributes: EffectAttribute.DEPTH, defines: rays ? new Map([['RAYS', '1']]) : undefined, uniforms: U({ iP: new THREE.Matrix4(), iV: new THREE.Matrix4(), cam: new THREE.Vector3(), fogC: sky.fog, fogS: sky.fogSun, sun: sky.sunDir, sunUv: new THREE.Vector2(), dens: 0.00022, rays: 0 }) });
  }
  update() {
    const c = gfx.camera, u = this.uniforms; u.get('iP').value.copy(c.projectionMatrixInverse); u.get('iV').value.copy(c.matrixWorld); u.get('cam').value.copy(c.position);
    P.copy(c.position).addScaledVector(sky.sunDir, 1000).project(c); u.get('sunUv').value.set(P.x * 0.5 + 0.5, P.y * 0.5 + 0.5);
    c.getWorldDirection(D); u.get('rays').value = post.atmo.rayos && D.dot(sky.sunDir) > 0.1 && sky.elev > -2 ? Math.min(1, D.dot(sky.sunDir) * 1.3) * Math.max(0, 1.15 - sky.elev / 50) : 0;
  }
}
const P = new THREE.Vector3(), D = new THREE.Vector3();

// Reflejos en suelo mojado: el alfa de la escena trae la humedad (1 seco). Se busca en pantalla lo que refleja cada punto:
// en la película de agua el reflejo se rompe con el grano del asfalto; en los charcos sale limpio. Donde no hay dato queda el reflejo del cielo.
class Reflejos extends Effect {
  constructor(n) {
    super('Reflejos', /* glsl */`
uniform mat4 iP,Pm,Vm,iV; uniform float amt;
vec3 vp(vec2 uv,float d){ vec4 v=iP*vec4(uv*2.-1.,d*2.-1.,1.); return v.xyz/v.w; }
float hh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
float vh(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
  outputColor=vec4(inputColor.rgb,1.); float w=clamp((1.-inputColor.a)/.9,0.,1.); if(w<.03||depth>.99999||amt<.01) return;
  vec3 P=vp(uv,depth); float dist=length(P); if(dist>160.) return; vec3 W=(iV*vec4(P,1.)).xyz; float ch=smoothstep(.55,.95,w);
  vec2 q=W.xz; vec3 n=vec3((vh(q*90.)-.5)*.05+(vh(q*23.)-.5)*.03,1.,(vh(q*90.+7.)-.5)*.05+(vh(q*23.+3.)-.5)*.03); n.xz*=mix(.95,.12,ch)*smoothstep(45.,5.,dist)*1.4; n.xz+=(vh(q*2.1)-.5)*.02*(1.-ch);
  vec3 N=normalize((Vm*vec4(normalize(n),0.)).xyz),V=P/dist,R=reflect(V,N); float F=.02+.98*pow(1.-clamp(dot(-V,normalize((Vm*vec4(0.,1.,0.,0.)).xyz)),0.,1.),5.);
  float t=.35+dist*.012,st=.28+dist*.02,j=ign(floor(uv*resolution)); t+=st*j; vec2 h=vec2(-1.); float pz=0.;
  for(int i=0;i<PASOS;i++){ vec3 r=P+R*t; vec4 c=Pm*vec4(r,1.); if(c.w<=0.) break; vec2 s=c.xy/c.w*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) break; float d=readDepth(s); float z=vp(s,d).z; float e=z-r.z; if(e>0.&&d<.99999&&e<st*2.2+.25){ float a=t-st,b=t; for(int k=0;k<5;k++){ float m=(a+b)*.5; vec3 u=P+R*m; vec4 g=Pm*vec4(u,1.); vec2 y=g.xy/g.w*.5+.5; if(vp(y,readDepth(y)).z>u.z) b=m; else a=m; } vec4 g=Pm*vec4(P+R*b,1.); h=g.xy/g.w*.5+.5; pz=b; break; } t+=st; st*=CREC; }
  if(h.x<0.) return; vec2 b=smoothstep(vec2(0.),vec2(.08,.1),h)*smoothstep(vec2(0.),vec2(.08,.1),1.-h); float ry=(1.-ch)*min(.05,pz*.0045+.004); vec3 c=vec3(0.); float k=0.,j2=ign(floor(uv*resolution)+37.); for(int i=-4;i<=4;i++){ float f=(float(i)+j2-.5)*.8; vec2 s=h+vec2(f*ry*.12*(mod(float(i),2.)>.5?-1.:1.),f*ry); float g=exp(-f*f*.18); vec4 a=texture2D(inputBuffer,clamp(s,0.,1.)); c+=min(a.rgb,vec3(14.))*g; k+=g; } c/=k;
  float m=b.x*b.y*smoothstep(160.,90.,dist)*amt*mix(.75,1.,ch)*w; outputColor.rgb=inputColor.rgb*(1.-F*m)+c*F*m*mix(.95,1.15,ch);
}`, { blendFunction: BlendFunction.SRC, attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH, defines: new Map([['PASOS', String(n)], ['CREC', n > 30 ? '1.09' : '1.17']]), uniforms: U({ iP: new THREE.Matrix4(), Pm: new THREE.Matrix4(), Vm: new THREE.Matrix4(), iV: new THREE.Matrix4(), amt: 1 }) });
  }
  update() { const c = gfx.camera, u = this.uniforms; u.get('iP').value.copy(c.projectionMatrixInverse); u.get('Pm').value.copy(c.projectionMatrix); u.get('Vm').value.copy(c.matrixWorldInverse); u.get('iV').value.copy(c.matrixWorld); }
}
class MotionBlur extends Effect {
  constructor() {
    super('MotionBlur', /* glsl */`
uniform mat4 iVP,pVP; uniform float amt;
void mainImage(const in vec4 inputColor,const in vec2 uv,const in float depth,out vec4 outputColor){
  vec4 w=iVP*vec4(uv*2.-1.,depth*2.-1.,1.); w/=w.w; vec4 p=pVP*w; vec2 q=p.xy/p.w*.5+.5; vec2 vel=(uv-q)*amt;
  float z=-perspectiveDepthToViewZ(depth,cameraNear,cameraFar); vel*=smoothstep(5.5,13.,z); float l=length(vel); if(l>.05) vel*=.05/l;
  if(l<.0006){ outputColor=inputColor; return; }
  vec3 s=inputColor.rgb; float n=1.,j=fract(sin(dot(uv,vec2(12.9898,78.233)))*43758.5453)-.5;
  for(int i=0;i<9;i++){ vec2 t=uv+vel*((float(i)+j)/8.-.5); float zz=-perspectiveDepthToViewZ(readDepth(t),cameraNear,cameraFar); float k=smoothstep(4.5,8.,zz); s+=texture2D(inputBuffer,t).rgb*k; n+=k; }
  outputColor=vec4(s/n,inputColor.a);
}`, { blendFunction: BlendFunction.SRC, attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH, uniforms: U({ iVP: new THREE.Matrix4(), pVP: new THREE.Matrix4(), amt: 0.5 }) });
    this.vp = new THREE.Matrix4();
  }
  update(r, b, dt) {
    const c = gfx.camera; this.uniforms.get('pVP').value.copy(this.vp); this.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); this.uniforms.get('iVP').value.copy(this.vp).invert();
    this.uniforms.get('amt').value = post.cut ? 0 : 0.8 * (gfx.o?.desenfoque ?? 0.5) * Math.min(1.4, 0.0167 / Math.max(dt || 0.0167, 0.004));
  }
}
class Grade extends Effect {
  constructor() {
    super('Grade', /* glsl */`
uniform float ex,sat,vig,gra,tm,fade;
vec3 aces(vec3 v){ v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v; vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.432951)+.238081; return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.); }
vec3 agx(vec3 v){ v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v; v=(clamp(log2(max(v,1e-10)),-12.47393,4.026069)+12.47393)/16.5; vec3 a=v*v,b=a*a; v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
  v=pow(max(v,0.),vec3(1.62)); float l=dot(v,vec3(.2126,.7152,.0722)); v=l+(v-l)*mix(1.42,1.,smoothstep(.45,.8,l)); v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v; return pow(clamp(v,0.,1.),vec3(2.2)); }
void mainImage(const in vec4 inputColor,const in vec2 uv,out vec4 outputColor){
  vec3 c=max(inputColor.rgb,0.)*ex; c=agx(c*1.42); float l=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(l),c,sat); c=mix(c,c*vec3(.93,1.,1.07)+vec3(0.,.004,.012),smoothstep(.35,0.,l)); c=mix(c,c*vec3(1.035,1.,.95),smoothstep(.4,.95,l));
  c=mix(c,c*c*(3.-2.*c),.06); vec2 q=uv-.5; c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.15,1.))); c+=(fract(sin(dot(uv*(tm+1.),vec2(12.9898,78.233)))*43758.5453)-.5)*(.0012+gra*.016*sqrt(max(l,0.))*(1.-l*.6)*.6);
  outputColor=vec4(max(c,0.)*fade,1.);
}`, { blendFunction: BlendFunction.SRC, uniforms: U({ ex: 1, sat: 1.05, vig: 0, gra: 0, tm: 0, fade: 1 }) });
  }
  update(r, b, dt) { const u = this.uniforms; const ob = sky.exposure * post.ojo; u.get('ex').value = post.cut ? ob : u.get('ex').value + (ob - u.get('ex').value) * (1 - Math.exp(-Math.min(0.25, Math.max(0, dt || 0.016)) * 2.6)); post.cut = false; u.get('tm').value = (gfx.time.value * 7.3) % 10; }
}

export const post = { composer: null, cut: true, ojo: 1 };
export function initPost() {
  const { renderer: r, scene: s, camera: c } = gfx;
  const k = (post.composer = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: 0 }));
  k.addPass(new RenderPass(s, c)); const e = gfx.o || {}; post.ssr = {}; const refl = (n) => { const p = new EffectPass(c, new Reflejos(n)); p.enabled = false; k.addPass(p); return p; }; post.ssr[1] = refl(26); post.ssr[2] = refl(48);
  if (gfx.qName !== 'bajo') { const ao = (post.ao = new N8AOPostPass(s, c, 2, 2)); Object.assign(ao.configuration, { aoRadius: 2.2, distanceFalloff: 1.1, intensity: 2.6, halfRes: gfx.qName !== 'ultra', gammaCorrection: false, transparencyAware: false }); ao.setQualityMode(e.ao || 'Performance'); ao.configuration.gammaCorrection = false; k.addPass(ao); }
  post.atmo = new Atmosphere(1); k.addPass(new EffectPass(c, post.atmo));
  if (gfx.qName !== 'bajo') { post.blur = new MotionBlur(); post.blurPass = new EffectPass(c, post.blur); k.addPass(post.blurPass); }
  post.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.15, luminanceSmoothing: 0.4, intensity: 0.75, radius: 0.72 });
  post.grade = new Grade();
  k.addPass(new EffectPass(c, post.bloom, post.grade));
  k.addPass(new EffectPass(c, new SMAAEffect({ preset: gfx.qName === 'bajo' ? SMAAPreset.LOW : SMAAPreset.HIGH })));
}
post.aplicar = (e) => { for (const n of [1, 2]) post.ssr[n].enabled = +e.reflejos === n; if (post.ao) { post.ao.enabled = !!e.ao; if (e.ao && post.aoQ !== e.ao) { post.aoQ = e.ao; post.ao.setQualityMode(e.ao); post.ao.configuration.halfRes = gfx.qName !== 'ultra'; } } if (post.blurPass) post.blurPass.enabled = e.desenfoque > 0; post.bloom.intensity = 0.75 * e.bloom; const u = post.grade.uniforms; u.get('vig').value = e.vineta ? 0.36 : 0; u.get('gra').value = e.grano ? 1 : 0; post.atmo.rayos = +e.rayos; };
// resolución interna = tamaño real de la ventana × escala elegida × ajuste dinámico
export function resize(w, h, scale = 1) {
  gfx.dyn = scale; gfx.renderer.setPixelRatio(Math.min(gfx.maxPR || 3, Math.max(0.35, (window.devicePixelRatio || 1) * (gfx.o?.escala ?? 1) * scale)));
  post.composer.setSize(w, h, true); gfx.camera.aspect = w / h; gfx.camera.updateProjectionMatrix(); gfx.csm.updateFrustums(); post.cut = true;
}
