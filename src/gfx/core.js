// Núcleo gráfico: renderer, sombras en cascada, calidad y registro de materiales.
import * as THREE from 'three';
import { CSM } from 'three/examples/jsm/csm/CSM.js';

// Faro de moto: haz de cruce con corte horizontal (algo más alto a la derecha), zona intensa lejana y luz suave cerca de la rueda.
// Sustituye al cono de luz redondo; el único foco de la escena es el de la moto propia.
const FARO = /* glsl */`
float faroMoto(vec3 L, vec3 B){
  float f=dot(L,B); if(f<.05) return 0.; vec3 U=viewMatrix[1].xyz; U=normalize(U-dot(U,B)*B); vec3 R=cross(U,B); float v=-dot(L,U)/f, h=-dot(L,R)/f;
  // intensidad ~1/v^3 por debajo del corte: reparte luz parecida sobre el asfalto de 3 a 30 m en vez de quemar la zona junto a la rueda
  float corte=1.-smoothstep(-.016,.012,v-.03*smoothstep(.02,.3,h)), b=max(-v,0.), alza=pow(min(1.,.034/max(b,.034)),2.85), ancho=exp(-h*h/(.1+b*1.7));
  return corte*alza*ancho*smoothstep(1.5,.5,b)*step(b,1.5)+.0016*exp(-v*v/.03)*exp(-h*h/.3);
}
`;
// Se llama después de crear las cascadas de sombra, que reponen este mismo trozo de la biblioteca
function ponFaro() { const K = THREE.ShaderChunk, a = 'float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );', i = 'void getSpotLightInfo('; if (!K.lights_pars_begin.includes(a)) console.warn('faro: cambia la biblioteca'); K.lights_pars_begin = K.lights_pars_begin.replace(i, FARO + i).replace(a, 'float spotAttenuation = faroMoto( light.direction, spotLight.direction );'); }

export const QUALITY = {
  bajo:  { name: 'Bajo',  scale: 0.75, cascades: 2, shadow: 1024, far: 160, ao: 0, grass: 14000, grassR: 34, treeR: 70, samples: 0, motion: 0, traffic: 6, rays: 0, treeDensity: 0.55 },
  medio: { name: 'Medio', scale: 1,    cascades: 3, shadow: 1536, far: 260, ao: 'Performance', grass: 42000, grassR: 50, treeR: 105, motion: 1, traffic: 10, rays: 0, treeDensity: 0.8 },
  alto:  { name: 'Alto',  scale: 1.2,    cascades: 3, shadow: 2048, far: 420, ao: 'Medium', grass: 90000, grassR: 68, treeR: 150, motion: 1, traffic: 14, rays: 1, treeDensity: 1 },
  ultra: { name: 'Ultra', scale: 1.4,  cascades: 4, shadow: 2048, far: 620, ao: 'High', grass: 170000, grassR: 92, treeR: 210, motion: 1, traffic: 18, rays: 1, treeDensity: 1 },
};

export const gfx = {
  renderer: null, scene: null, camera: null, csm: null, q: QUALITY.alto, gpu: '', weak: false,
  time: { value: 0 }, wet: { value: 0.12 }, night: { value: 0 }, sunDir: { value: new THREE.Vector3(0.4, 0.5, 0.3) }, sunCol: { value: new THREE.Color(1, 1, 1) }, amb: { value: new THREE.Color(1, 1, 1) },
  player: { value: new THREE.Vector3() }, wind: { value: 1 },
};

export function initGfx(canvas, qName) {
  const r = (gfx.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }));
  const gl = r.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
  gfx.gpu = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
  gfx.weak = /Radeon\(TM\) (Graphics|\d{3}M)|Radeon Graphics|Intel|UHD|Iris|SwiftShader|Basic Render/i.test(gfx.gpu) && !/Arc\(TM\) [AB]\d/i.test(gfx.gpu);
  if (!QUALITY[qName]) qName = gfx.weak ? 'bajo' : /RTX|RX (6[6-9]|7|9)\d\d|Apple M/i.test(gfx.gpu) ? 'alto' : 'medio';
  gfx.qName = qName; gfx.q = QUALITY[qName]; gfx.alElegir?.(qName);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping;
  r.info.autoReset = false;
  gfx.scene = new THREE.Scene();
  gfx.camera = new THREE.PerspectiveCamera(60, 1, 0.22, 15000);
  gfx.scene.add(gfx.camera);
  const c = (gfx.csm = new CSM({ camera: gfx.camera, parent: gfx.scene, cascades: gfx.q.cascades, maxFar: gfx.q.far, mode: 'custom', shadowMapSize: gfx.q.shadow, lightDirection: new THREE.Vector3(-0.4, -0.6, -0.3).normalize(), lightIntensity: 3, lightNear: 1, lightFar: 1800, lightMargin: 420, shadowBias: -0.00012,
    customSplitsCallback: (n, near, far, out) => { const p = { 2: [0.16, 1], 3: [0.055, 0.26, 1], 4: [0.028, 0.11, 0.36, 1] }[n]; out.push(...p); } }));
  ponFaro(); c.fade = true; c.updateFrustums();
  for (const [i, l] of c.lights.entries()) { l.shadow.normalBias = [0.02, 0.05, 0.14, 0.3][i]; l.shadow.radius = 1.6; }
  return gfx;
}

// Registra un material iluminado en las cascadas y añade (opcionalmente) un parche GLSL.
import { SHADOW_GLSL, bindShadow } from './clouds.js';
const cloudy = (s) => { const t = '#include <aomap_fragment>'; if (!s.fragmentShader.includes(t) || !s.fragmentShader.includes('vViewPosition') && !s.fragmentShader.includes('lights_physical_pars_fragment')) return; bindShadow(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision mediump sampler3D;\n' + SHADOW_GLSL).replace(t, t + '\n{ float cs=cloudShade(cameraPosition+transpose(mat3(viewMatrix))*(-vViewPosition)); reflectedLight.directDiffuse*=cs; reflectedLight.directSpecular*=cs; }'); };
const done = new WeakSet();
export function lit(m, patch, key) {
  if (done.has(m)) return m; done.add(m);
  gfx.csm.setupMaterial(m);
  const base = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { base(s, r); patch && patch(s); cloudy(s); };
  m.customProgramCacheKey = () => 'csm' + (key || (patch ? patch.toString().length + patch.toString().slice(0, 200) : ''));
  return m;
}
export function litTree(o) { o.traverse((c) => { if (c.isMesh) for (const m of [].concat(c.material)) if (m.isMeshStandardMaterial || m.isMeshLambertMaterial) lit(m); }); return o; }
export const std = (p, patch, key) => lit(new THREE.MeshStandardMaterial(p), patch, key);
export const phys = (p, patch, key) => lit(new THREE.MeshPhysicalMaterial(p), patch, key);
export const inject = (s, where, code, frag = !/_vertex$/.test(where), after = true) => { const k = frag ? 'fragmentShader' : 'vertexShader', t = `#include <${where}>`; if (!s[k].includes(t)) console.warn('sin punto', where); s[k] = s[k].replace(t, after ? t + '\n' + code : code + '\n' + t); };
