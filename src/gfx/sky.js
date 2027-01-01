// Cielo, sol, luna, nubes y ciclo de día. También genera el mapa de entorno para reflejos.
import * as THREE from 'three';
import { gfx } from './core.js';
import { NOISE } from './glsl.js';
import { clamp, lerp } from '../world/noise.js';
import { initClouds, updateClouds, CLOUD, DOME_GLSL } from './clouds.js';

const C = (h, k = 1) => new THREE.Color(h).multiplyScalar(k);
// Claves por elevación solar (grados)
const KEYS = [
  { e: -16, zen: C('#05070e', 0.5), mid: C('#0d1424', 0.6), hor: C('#1f273b', 0.55), glow: C('#000000'), sun: C('#9db4e6'), si: 0.42, env: 0.75, lit: C('#2a3350', 0.6), shd: C('#0a0e1c', 0.6), exp: 2.1 },
  { e: -11, zen: C('#0b1328', 0.75), mid: C('#1b2a4a', 0.8), hor: C('#3e4d70', 0.7), glow: C('#3a2a44', 0.3), sun: C('#9db4e6'), si: 0.36, env: 1.05, lit: C('#40558a', 0.62), shd: C('#101a38', 0.7), exp: 2 },
  { e: -6, zen: C('#10204a', 0.8), mid: C('#3e4274', 0.75), hor: C('#c0707e', 0.7), glow: C('#ff7a55', 0.6), sun: C('#9db4e6'), si: 0.18, env: 1.5, lit: C('#b8707f', 0.6), shd: C('#2b2d52', 0.75), exp: 1.75 },
  { e: -1, zen: C('#234684', 0.95), mid: C('#9a7298', 0.95), hor: C('#ff9468', 1.2), glow: C('#ff9a4a', 1.5), sun: C('#ff6a35'), si: 0.5, env: 1.6, lit: C('#ff9c84', 1.3), shd: C('#5c5080', 0.85), exp: 1.35 },
  { e: 5, zen: C('#2f68b4', 1.05), mid: C('#9fb0cc', 1.12), hor: C('#ffc08a', 1.5), glow: C('#ffb45c', 2.1), sun: C('#ff9c58'), si: 7.6, env: 1.24, lit: C('#ffd2a6', 2.7), shd: C('#7e88a8', 1.02), exp: 1.06 },
  { e: 16, zen: C('#3c6ca8', 0.98), mid: C('#93b6d6', 1.12), hor: C('#f3dfc8', 1.38), glow: C('#ffdca6', 1.3), sun: C('#ffcf9e'), si: 7.4, env: 1.22, lit: C('#ffeeda', 3.3), shd: C('#93a1bf', 1.05), exp: 0.89 },
  { e: 55, zen: C('#3a6aa6', 0.98), mid: C('#86b4da', 1.12), hor: C('#d9e8ef', 1.36), glow: C('#fff2d0', 0.8), sun: C('#fff0da'), si: 8.2, env: 1.2, lit: C('#ffffff', 3.6), shd: C('#93a7c6', 1.15), exp: 0.79 },
];
export const RISE = 6.9, SET = 21.1;

const FRAG = /* glsl */`
precision highp float; varying vec3 vD; uniform vec3 uZen,uMid,uHor,uGlow,uLit,uShd,uSun,uMoon,uGround,uSunC; uniform float uT,uNight,uEnv; ${DOME_GLSL}
${NOISE}
void main(){
  vec3 d=normalize(vD); float y=d.y, h=max(y,0.);
  float s=max(dot(d,uSun),0.); vec2 a=normalize(d.xz+1e-5), b=normalize(uSun.xz+1e-5); float az=dot(a,b)*.5+.5;
  vec3 hor=mix(mix(uHor,uMid,.62),uHor,smoothstep(0.,1.,az));
  vec3 c=mix(hor,uMid,smoothstep(0.,.26,h)); c=mix(c,uZen,smoothstep(.12,.85,h));
  c+=uGlow*(pow(s,6.)*.2+pow(s,40.)*.35)*(1.-h*.4);
  if(uNight>.02&&y>0.){ vec2 q=d.xz/(1.+y)*170.; vec2 i=floor(q); float r=h21(i); vec2 o=h22(i+3.)*.7+.15; float st=smoothstep(.12,.0,length(fract(q)-o))*step(.93,r)*(.4+.6*sin(uT*2.+r*90.)); c+=st*uNight*vec3(.8,.9,1.2)*(r*4.-3.4)*1.6; c+=uNight*vec3(.05,.055,.09)*pow(fbm2(d.xz*2.4+d.y*2.),3.)*2.; }
  float m=dot(d,uMoon); vec3 moon=vec3(1.1,1.15,1.3)*smoothstep(.99965,.99975,m)*(0.7+.3*fbm2(d.xy*90.))*2.+vec3(.12,.15,.25)*pow(max(m,0.),220.); c+=moon*uNight*step(0.,y);
  if(uEnv<.5) c+=uSunC*smoothstep(.99985,.99995,dot(d,uSun))*60.*step(-.004,y);
  if(y>.004){
    vec2 p=d.xz/(y+.055);
    // cirros altos
    vec2 q=p*vec2(.35,.9)+vec2(uT*.0012,0.); q+=fbm2(q*1.3)*.9; float ci=smoothstep(.5,.95,fbm2(q*1.6))*smoothstep(.03,.22,y); c=mix(c,mix(uLit,uGlow+uLit*.6,pow(s,3.)*.5),ci*.32);
    // cúmulos volumétricos
    vec4 cl=dome(d); c=c*cl.a+cl.rgb;
  }
  if(y<0.) c=mix(hor,uGround,smoothstep(0.,-.12,y));
  if(uEnv>.5){ float l=dot(c,vec3(.3,.55,.15)); c=mix(vec3(l)*vec3(1.07,1.,.9),c,.4); } // rebote del suelo y calima: sombras menos azules
  gl_FragColor=vec4(max(c,0.),1.);
}`;

export const sky = { hour: 19.6, elev: 0, exposure: 1, fog: new THREE.Color(), fogSun: new THREE.Color(), sunDir: new THREE.Vector3(), isDay: true, env: null, lastEnv: -99, cover: 0.5, speed: 1 / 60 };

let mesh, envScene, envMesh, pm, envRT;
export function initSky() {
  const u = (n) => ({ value: n });
  const uniforms = { uZen: u(C(0)), uMid: u(C(0)), uHor: u(C(0)), uGlow: u(C(0)), uLit: u(C(0)), uShd: u(C(0)), uSunC: u(C(0)), uGround: u(new THREE.Color(0.1, 0.09, 0.07)), uSun: u(sky.sunDir), uMoon: u(new THREE.Vector3(0, 1, 0)), uT: gfx.time, uNight: gfx.night, uEnv: u(0), tA: CLOUD.tA, tB: CLOUD.tB, uMix: CLOUD.uMix }; initClouds(uniforms);
  const vs = 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }';
  mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: FRAG, side: THREE.BackSide, depthWrite: false, fog: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 50; gfx.scene.add(mesh); sky.mesh = mesh;
  envScene = new THREE.Scene(); envMesh = new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.ShaderMaterial({ uniforms: { ...uniforms, uEnv: u(1) }, vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: FRAG, side: THREE.BackSide }));
  envScene.add(envMesh); pm = new THREE.PMREMGenerator(gfx.renderer);
  setHour(sky.hour, true);
}
const tmp = new THREE.Color();
export function setHour(h, force) {
  sky.hour = ((h % 24) + 24) % 24; const U = mesh.material.uniforms;
  const t = (sky.hour - RISE) / (SET - RISE), day = t > 0 && t < 1;
  const ang = day ? Math.sin(t * Math.PI) * 61 : t <= 0 ? t * 120 : -(t - 1) * 120;
  sky.elev = Math.max(ang, -34); sky.isDay = sky.elev > -3;
  const az = lerp(-0.25, Math.PI + 0.62, clamp(t, -0.12, 1.12)), el = (sky.elev * Math.PI) / 180;
  // amanece por el este y se pone sobre el mar, al suroeste
  sky.sunDir.set(Math.cos(az) * Math.cos(el), Math.sin(el), (Math.sin(az) * 0.55 + (t > 0.5 ? 0.45 : 0.2)) * Math.cos(el)).normalize();
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].e < sky.elev) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = clamp((sky.elev - a.e) / (b.e - a.e));
  for (const [n, p] of [['uZen', 'zen'], ['uMid', 'mid'], ['uHor', 'hor'], ['uGlow', 'glow'], ['uLit', 'lit'], ['uShd', 'shd'], ['uSunC', 'sun']]) U[n].value.copy(a[p]).lerp(b[p], k);
  gfx.night.value = clamp((-sky.elev - 1) / 8); CLOUD.uDay.value = clamp((sky.elev - 1) / 8); U.uMoon.value.set(-sky.sunDir.x * 0.8, 0.62, 0.55).normalize();
  const si = lerp(a.si, b.si, k); sky.exposure = lerp(a.exp, b.exp, k); sky.envI = lerp(a.env, b.env, k);
  // de noche la luz direccional es la luna
  const moon = sky.elev < -4, L = moon ? U.uMoon.value : sky.sunDir; const ly = Math.max(L.y, 0.045);
  gfx.csm.lightDirection.set(-L.x, -ly, -L.z).normalize();
  tmp.copy(U.uSunC.value); if (moon) tmp.set('#b3bfd6');
  const dip = sky.elev > -4 && sky.elev < -1.5 ? 0 : 1;
  for (const l of gfx.csm.lights) { l.color.copy(tmp); l.intensity = si * dip; }
  gfx.sunCol.value.copy(tmp).multiplyScalar(si * dip); gfx.sunDir.value.set(L.x, ly, L.z).normalize();
  sky.fog.copy(U.uHor.value).lerp(U.uMid.value, 0.5).multiplyScalar(0.86); sky.fogSun.copy(U.uGlow.value).lerp(U.uHor.value, 0.4);
  gfx.amb.value.copy(U.uMid.value).lerp(U.uHor.value, 0.35).multiplyScalar(0.55 * sky.envI);
  if (force) updateClouds(0, true);
  if (force || Math.abs(sky.hour - sky.lastEnv) > 0.1) { sky.lastEnv = sky.hour; const old = envRT; envRT = pm.fromScene(envScene, 0.02, 0.1, 100); gfx.scene.environment = envRT.texture; old?.dispose(); }
  gfx.scene.environmentIntensity = sky.envI;
}
