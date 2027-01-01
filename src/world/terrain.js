// Malla del terreno por bloques con niveles de detalle, océano y lago.
import * as THREE from 'three';
import { gfx, std, inject } from '../gfx/core.js';
import { LAYERS_GLSL, bindLayers } from '../gfx/textures.js';
import { NOISE } from '../gfx/glsl.js';
import { N, CELL, HALF, SIZE, natural, LAKE, LAGO, coast } from './geo.js';

export const shared = { height: { value: null }, nrm: { value: null }, mask: { value: null } };
export const WORLD_GLSL = /* glsl */`
uniform highp sampler2D tH; uniform sampler2D tWN; uniform sampler2D tM;
vec2 wuv(vec2 p){ return ((p+${HALF}.)/${CELL}.+.5)/${N}.; }
float wh(vec2 p){ return texture(tH,wuv(p)).r; }
vec3 grassTint(vec2 p,float forest){ float a=vn(p*.011),b=vn(p*.05+7.),c=vn(p*.0031+3.); vec3 g=mix(vec3(.9,.97,.8),vec3(1.12,1.04,.82),a); g=mix(g,vec3(1.42,1.18,.84),smoothstep(.45,.85,c*.7+b*.3)*(1.-forest*.8)); return g*(.82+.36*b); }
`;
export const bindWorld = (s) => { s.uniforms.tH = shared.height; s.uniforms.tWN = shared.nrm; s.uniforms.tM = shared.mask; };

export function worldTextures(w) {
  const t = (d, f, type, ext) => { const x = new THREE.DataTexture(d, N, N, f, type); x.minFilter = x.magFilter = THREE.LinearFilter; if (ext) { x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = 8; } x.needsUpdate = true; return x; };
  shared.height.value = t(w.H, THREE.RedFormat, THREE.FloatType);
  shared.nrm.value = t(w.normalTex, THREE.RGBAFormat, THREE.UnsignedByteType, true);
  shared.mask.value = t(w.maskTex, THREE.RGBAFormat, THREE.UnsignedByteType, true);
}

export const groundPatch = (s) => {
  bindLayers(s); bindWorld(s);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;');
  inject(s, 'begin_vertex', 'vW=(modelMatrix*vec4(transformed,1.)).xyz;', false);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;\n${NOISE}${LAYERS_GLSL}${WORLD_GLSL}\nvec3 gN; float gR,gAO;
void add(inout vec4 C,inout vec4 NN,inout float W,float w,float l,vec2 p,float sc,vec3 tint,float det){ if(w<.012)return; vec2 u=p/sc; vec4 a=lay(l,u); vec4 n=layN(l,u); vec3 far=layM(l,u*.31+.37); a.rgb*=mix(vec3(1.),far/max(layM(l,vec2(.5),9.),.004),.55); a.rgb=mix(a.rgb,far,.6*(1.-det)); float k=w*(.18+a.a*1.1); k*=k*w; k=w*k+w*.02; C+=vec4(a.rgb*tint,a.a)*k; NN+=vec4(n.xy*det,n.z,0.)*k; W+=k; }`);
  inject(s, 'map_fragment', /* glsl */`{
    vec2 p=vW.xz; bool inside=max(abs(p.x),abs(p.y))<${HALF - 6}.; vec4 wn=texture(tWN,wuv(p)); vec4 m=texture(tM,wuv(p));
    vec3 Nw; if(inside){ Nw.xz=wn.xy*2.-1.; Nw.y=sqrt(max(.02,1.-dot(Nw.xz,Nw.xz))); } else { Nw=normalize(cross(dFdy(vW),dFdx(vW))); if(Nw.y<0.)Nw=-Nw; m=vec4(0.,0.,0.,.5); wn.z=.5; }
    float h=vW.y, dist=length(cameraPosition-vW), det=smoothstep(180.,10.,dist);
    float nz=vn(p*.09)*.6+vn(p*.6)*.4, big=vn(p*.0065+2.); float forest=m.a, can=m.b;
    float rock=smoothstep(mix(.76,.83,can),mix(.6,.68,can),Nw.y+(nz-.5)*.16); rock=max(rock,smoothstep(380.,470.,h+nz*60.)*.85); 
    float shore=smoothstep(4.6,3.,h+nz*1.15); float lakeS=smoothstep(3.2,.2,h-${LAKE.h}.+nz)*step(length(p-vec2(${LAGO.x}.,${LAGO.z}.)),${LAGO.r + 30}.); 
    float dirt=max(m.r*(.75+nz*.5),lakeS), pave=smoothstep(.25,.6,m.g+(nz-.5)*.25);
    float dry=smoothstep(.42,.7,big+(nz-.5)*.35)*(1.-forest*.7);
    float wS=shore*(1.-rock*.4), wR=rock*(1.-m.r*.6), rest=(1.-wS)*(1.-wR)*(1.-pave); wS*=1.-pave;
    float wD=dirt*rest, wF=forest*rest*(1.-dirt)*.95, wG=rest*(1.-dirt)*(1.-forest)*(1.-dry)+forest*rest*.25*(1.-dirt), wY=rest*(1.-dirt)*(1.-forest)*dry;
    vec3 gt=grassTint(p,forest); vec4 C=vec4(0.),NN=vec4(0.); float W=0.;
    float cg=1.-can,mx=smoothstep(.35,.65,vn(p*.045+9.)*.7+nz*.3); add(C,NN,W,wG*cg,0.,p,2.6,gt*1.12,det); add(C,NN,W,wY*cg,1.,p,3.1,gt*.92,det); add(C,NN,W,wF*cg,5.,p,2.2,vec3(1.),det);
    add(C,NN,W,wD*cg,2.,p,2.4,vec3(1.),det); if(can>.01){ float cw=max(wD,wG+wY)*can; add(C,NN,W,cw*(1.-mx),12.,p,5.5,vec3(1.,.92,.86),det); add(C,NN,W,cw*mx,13.,p,3.2,vec3(1.22,.84,.62),det); } add(C,NN,W,wS,4.,p,3.4,vec3(1.),det); add(C,NN,W,pave,6.,p,4.,vec3(.76,.74,.7),det);
    if(wR>.012){ vec2 q=abs(Nw.x)>abs(Nw.z)?vW.zy:vW.xy; q=mix(p,q,step(Nw.y+(vn(p*.7)-.5)*.06,.69)); float st=vn(vec2(h*.075+vn(p*.012)*3.,3.))*.65+vn(vec2(h*.31+vn(p*.03)*2.,9.))*.35; vec3 ct=mix(vec3(.74,.75,.77),vec3(.98,.95,.88),smoothstep(.25,.75,st))*mix(.82,1.06,vn(p*.0045+11.)); if(can>.01){ float b=h*.16+vn(p*.02)*2.2+vn(p*.11)*.5; float s1=vn(vec2(b*1.7,1.)),s2=vn(vec2(b*.6,7.)); vec3 r=mix(vec3(.92,.86,.8),vec3(1.22,1.2,1.2),s1); r=mix(r,vec3(.74,.62,.6),smoothstep(.55,.8,s2)); add(C,NN,W,wR*can,11.,q+vec2(0.,vn(p*.03)*3.),13.,r,max(det,.6)); } float bl=smoothstep(.4,.7,vn(p*.013+4.)*.6+st*.4); add(C,NN,W,wR*cg*(1.-bl),3.,q,6.5,ct*1.08,max(det,.45)); add(C,NN,W,wR*cg*bl,14.,q,8.,ct*.92,max(det,.45)); }
    C/=max(W,1e-4); NN/=max(W,1e-4);
    vec3 col=C.rgb*(.86+.28*vn(p*.021+5.)); { float mt=smoothstep(.44,.6,vn(p*.045+3.)*.45+vn(p*.19+7.)*.33+nz*.22)*smoothstep(.36,.6,Nw.y)*cg*wR*(1.-shore); vec3 mc=mix(vec3(.075,.092,.036),vec3(.125,.115,.05),vn(p*.31))*(.55+1.1*C.a); col=mix(col,mc*mix(vec3(1.),gt,.5),mt*.82); } // matorral que agarra en la roca

    if(h<1.1) col*=mix(1.,.55,smoothstep(1.1,.15,h)); 
    diffuseColor.rgb=col; gR=clamp(NN.z+ (h<1.1?-.35*smoothstep(1.1,.2,h):0.),.2,1.);
    vec3 T=normalize(vec3(Nw.y,-Nw.x,0.)),B=cross(Nw,T); gN=normalize(Nw+ (T*NN.x-B*NN.y)*1.25); gAO=mix(1.,smoothstep(-.12,.62,wn.z),.85)*mix(1.,.72+.4*C.a,det*.8);
  }`);
  inject(s, 'roughnessmap_fragment', 'roughnessFactor=gR;');
  inject(s, 'normal_fragment_maps', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
  inject(s, 'aomap_fragment', 'reflectedLight.indirectDiffuse*=gAO; reflectedLight.indirectSpecular*=gAO*.6;');
};

export class Terrain {
  constructor(w) {
    this.w = w; this.group = new THREE.Group(); gfx.scene.add(this.group);
    this.mat = std({ color: 0xffffff, roughness: 1, metalness: 0 }, groundPatch, 'terreno');
    this.C = 64; this.n = (N - 1) / this.C; this.idx = [1, 2, 4, 8].map((s) => this.index(this.C / s)); this.chunks = []; this.cache = new Map();
    for (let j = 0; j < this.n; j++) for (let i = 0; i < this.n; i++) {
      const m = new THREE.Mesh(this.geo(i, j, 3), this.mat); m.receiveShadow = true; m.position.set(i * this.C * CELL - HALF, 0, j * this.C * CELL - HALF); m.matrixAutoUpdate = false; m.updateMatrix(); this.group.add(m);
      this.chunks.push({ i, j, m, lod: 3, x: m.position.x + this.C * CELL / 2, z: m.position.z + this.C * CELL / 2 });
    }
    this.outer();
  }
  index(n) { // rejilla + faldón
    const a = [], v = n + 1; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * v + i; a.push(k, k + v, k + 1, k + 1, k + v, k + v + 1); }
    let s = v * v; const edge = (f) => { for (let i = 0; i < n; i++) { const p = f(i), q = f(i + 1), r = s + i, t = s + i + 1; a.push(p, q, r, q, t, r, p, r, q, q, r, t); } s += v; };
    edge((i) => i); edge((i) => n * v + i); edge((i) => i * v); edge((i) => i * v + n); return new THREE.BufferAttribute(new Uint16Array(a), 1);
  }
  geo(ci, cj, lod) {
    const st = 1 << lod, n = this.C / st, v = n + 1, tot = v * v + 4 * v, P = new Float32Array(tot * 3), Nn = new Int8Array(tot * 4), H = this.w.H, T = this.w.normalTex; let lo = 1e9, hi = -1e9, o = 0;
    const put = (i, j, dy) => { const k = (cj * this.C + j * st) * N + ci * this.C + i * st, h = H[k]; P[o * 3] = i * st * CELL; P[o * 3 + 1] = h - dy; P[o * 3 + 2] = j * st * CELL; const nx = T[k * 4] / 127.5 - 1, nz = T[k * 4 + 1] / 127.5 - 1; Nn[o * 4] = nx * 127; Nn[o * 4 + 1] = Math.sqrt(Math.max(0, 1 - nx * nx - nz * nz)) * 127; Nn[o * 4 + 2] = nz * 127; if (h < lo) lo = h; if (h > hi) hi = h; o++; };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) put(i, j, 0);
    const d = st * 2.2; for (let i = 0; i <= n; i++) put(i, 0, d); for (let i = 0; i <= n; i++) put(i, n, d); for (let i = 0; i <= n; i++) put(0, i, d); for (let i = 0; i <= n; i++) put(n, i, d);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Nn, 4, true)); g.setIndex(this.idx[lod]);
    const S = this.C * CELL; g.boundingBox = new THREE.Box3(new THREE.Vector3(0, lo - d, 0), new THREE.Vector3(S, hi, S)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
  }
  outer() { // relieve lejano fuera del mapa
    const S = 96, M = 170, g = new THREE.PlaneGeometry(S * M, S * M, M, M).rotateX(-Math.PI / 2), p = g.attributes.position, idx = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.max(Math.abs(x), Math.abs(z)); p.setY(i, (e < HALF - 40 ? -80 : natural(x, z) - (e < HALF + 60 ? 14 : 0))); }
    for (let i = 0; i < g.index.count; i += 6) { const a = g.index.getX(i), x = p.getX(a) + S / 2, z = p.getZ(a) + S / 2; if (Math.max(Math.abs(x), Math.abs(z)) > HALF - S && z < coast(x) + 300) for (let k = 0; k < 6; k++) idx.push(g.index.getX(i + k)); }
    g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, this.mat); this.group.add(m);
  }
  update(pos, max = 3) { // primero lo cercano; tras un salto grande se rehace todo el entorno de golpe
    const near = gfx.qName === 'bajo' ? 0.7 : 1, todo = [], jump = Math.hypot(pos.x - (this.px ?? 1e9), pos.z - (this.pz ?? 1e9)) > 150; this.px = pos.x; this.pz = pos.z;
    for (const c of this.chunks) {
      const d = Math.max(0, Math.hypot(pos.x - c.x, pos.z - c.z) - 180) / near, want = d < 260 ? 0 : d < 700 ? 1 : d < 1500 ? 2 : 3;
      c.m.castShadow = d < 420; if (want !== c.lod) todo.push([d, c, want]);
    }
    if (!todo.length) return; todo.sort((p, q) => p[0] - q[0]);
    for (let k = 0; k < todo.length && (k < max || (jump && todo[k][0] < 700)); k++) { const [, c, want] = todo[k], old = c.m.geometry; c.m.geometry = this.geo(c.i, c.j, want); c.lod = want; old.dispose(); }
  }
}

export function buildWater() {
  const mat = std({ color: 0xffffff, roughness: 0.08, metalness: 0, envMapIntensity: 1.15 }, (s) => {
    bindLayers(s); bindWorld(s); s.uniforms.uT = gfx.time; s.uniforms.uSun = gfx.sunDir; s.uniforms.uSunC = gfx.sunCol; s.uniforms.uAmb = gfx.amb;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;'); inject(s, 'begin_vertex', 'vW=(modelMatrix*vec4(transformed,1.)).xyz;', false);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uT; uniform vec3 uSun,uSunC,uAmb;\n${NOISE}${LAYERS_GLSL}${WORLD_GLSL}\nvec3 gN; float gF,gR;`);
    inject(s, 'map_fragment', /* glsl */`{ vec2 p=vW.xz; float inb=step(max(abs(p.x),abs(p.y)),${HALF - 4}.); float d=mix(26.,vW.y-wh(p),inb); if(d<-.02) discard; float D=length(cameraPosition-vW);
      float sea=step(vW.y,1.); vec2 w1=vec2(uT*.35,uT*.22),w2=vec2(-uT*.28,uT*.3); float fa=smoothstep(900.,60.,D);
      vec2 n=layN(9.,(p+w1*2.)/38.).xy*.9+layN(9.,(p.yx+w2*1.4)/17.).yx*.7+layN(9.,(p+w2)/5.3).xy*.55*fa+layN(9.,(p.yx-w1)/2.1).yx*.35*fa*fa; n*=mix(.55,1.,sea);
      float sw=smoothstep(26.,2.,d)*sea; float ph=d*.9+uT*.85+vn(p*.03)*5.; 
      vec3 deep=vec3(.004,.038,.062),mid=vec3(.012,.16,.18),sh=vec3(.12,.36,.31); vec3 c=mix(deep,mid,exp(-d*.12)); c=mix(c,sh,exp(-d*.55)); c=mix(c,vec3(.45,.4,.28)*.6,exp(-d*2.4)*.7); if(sea<.5){ vec3 la=mix(vec3(.026,.165,.17),vec3(.006,.078,.112),1.-exp(-d*.16)); la=mix(la,vec3(.15,.27,.21),exp(-d*.75)); c=mix(la,vec3(.3,.27,.19),exp(-d*2.8)*.65)*mix(.88,1.12,vn(p*.012+uT*.01)); }
      float t1=vn(p*.9+w1*2.),t2=vn(p*2.7-w2*2.); float line=pow(.5+.5*sin(ph),9.)*smoothstep(4.2,.3,d); float foam=smoothstep(.38,.75,line*(.55+t1*.7)+smoothstep(.55,.0,d)*(.55+.5*t1)); foam*=.55+.6*t2; foam*=mix(.1*smoothstep(.5,.0,d),1.,sea);
      float cap=smoothstep(.66,.8,fbm3o(p*.022+w1*.12)*.6+vn(p*.5+w1)*.42)*sea*fa*.5; foam=max(foam,cap*t2);
      gF=clamp(foam,0.,1.); diffuseColor.rgb=mix(c,vec3(.86,.9,.9),gF); gN=normalize(vec3(n.x*.26,1.,n.y*.26)); gR=mix(mix(.2,.07,fa),.8,gF); }`);
    inject(s, 'roughnessmap_fragment', 'roughnessFactor=gR;'); inject(s, 'normal_fragment_maps', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);');
    // reflejos: el lago traza el relieve real con el mapa de alturas; el mar recupera el azul del cielo
    inject(s, 'aomap_fragment', /* glsl */`{ float al=max(dot(uAmb,vec3(.3,.55,.15)),.01); reflectedLight.indirectSpecular*=mix(vec3(1.),uAmb/al,.7);
      if(vW.y>20.){ vec3 V=normalize(vW-cameraPosition); vec3 R=reflect(V,normalize(mix(vec3(0.,1.,0.),gN,.32))); R.y=max(abs(R.y),.004); R=normalize(R); float t=14.,pt=0.; float hit=0.; for(int i=0;i<30;i++){ vec3 q=vW+R*t; if(max(abs(q.x),abs(q.z))>${HALF - 12}.) break; if(q.y<wh(q.xz)){ hit=1.; break; } pt=t; t*=1.2; }
        if(hit>.5){ for(int i=0;i<5;i++){ float m=.5*(pt+t); vec3 q=vW+R*m; if(q.y<wh(q.xz)) t=m; else pt=m; } vec3 q=vW+R*t; vec4 w=texture(tWN,wuv(q.xz)),k=texture(tM,wuv(q.xz)); vec3 N=vec3(w.x*2.-1.,0.,w.y*2.-1.); N.y=sqrt(max(.02,1.-dot(N.xz,N.xz))); float rk=smoothstep(.84,.66,N.y); vec3 al2=mix(mix(vec3(.13,.17,.055),vec3(.035,.06,.025),k.a),vec3(.3,.28,.25),rk); vec3 col=al2*(uSunC*max(dot(N,uSun),0.)*.318+uAmb*1.1)*mix(.55,1.,w.z); col=mix(col,uAmb*1.5,1.-exp(-t*.00016)); float F=.03+.97*pow(1.-clamp(-V.y,0.,1.),4.); reflectedLight.indirectSpecular=mix(col*F,reflectedLight.indirectSpecular,gF); reflectedLight.directSpecular*=.2; } } }`);
  }, 'agua');
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(26000, 16000, 26, 16).rotateX(-Math.PI / 2), mat); sea.position.set(0, 0, 8700); sea.receiveShadow = true; gfx.scene.add(sea);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(LAGO.r + 60, 64).rotateX(-Math.PI / 2), mat); lake.position.set(LAGO.x, LAGO.y, LAGO.z); lake.receiveShadow = true; gfx.scene.add(lake);
  return { sea, lake };
}
