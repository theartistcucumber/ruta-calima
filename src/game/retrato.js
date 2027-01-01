// Fotos y vista 3D de una moto concreta (con sus piezas, equipaje y marcas) para el mercado del móvil.
// Se dibuja la moto de verdad, con los mismos materiales, en una capa aparte de la escena y con luz de estudio: así no hay que preparar nada nuevo en la gráfica.
import * as THREE from 'three';
import { gfx } from '../gfx/core.js';
import { aTrozos } from '../bikes/builder.js';
import { sombraMoto } from '../world/insignia.js';

const CAPA = 7, V = THREE.Vector3, W = 720, H = 460;
let RT = null, RB = null, quad = null, cam = null, env = null, qs = null, qc = null;
function prepara() {
  if (RT) return; RT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); RB = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false }); cam = new THREE.PerspectiveCamera(30, W / H, 0.2, 60); cam.layers.set(CAPA);
  quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: RT.texture } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 u; vec3 f(vec3 x){ x=max(x,0.); x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); return pow(clamp(x,0.,1.),vec3(1./2.2)); } void main(){ vec4 c=texture2D(t,u); float s=smoothstep(.40,.30,u.y); vec3 b=mix(vec3(.185,.2,.215)+.13*(1.-length((u-vec2(.5,.62))*vec2(1.,1.3))),vec3(.15,.158,.165)+.05*(1.-abs(u.x-.5)*2.),s); gl_FragColor=vec4(mix(b,f(c.rgb/max(c.a,1e-3)),clamp(c.a,0.,1.)),1.); }' })); quad.frustumCulled = false; qs = new THREE.Scene(); qs.add(quad); qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // caja de luz: techo claro, dos paneles altos a los lados y fondo oscuro
  const s = new THREE.Scene(), p = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.03), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); return m; }; s.background = new THREE.Color(0.2, 0.21, 0.225); p(9, 7, 0, 6, 0, 3.6); p(5, 6, 7, 2.5, 3, 2.2); p(5, 6, -7, 2.5, 3, 2.2); p(6, 5, 0, 2.5, -8, 1.4); p(30, 30, 0, -4, 0, 0.16);
  const pm = new THREE.PMREMGenerator(gfx.renderer); env = pm.fromScene(s, 0.02, 0.1, 100).texture;
}
export class Retrato {
  constructor(g) { this.g = g; this.C = new Map(); this.cola = []; this.vista = null; }
  clave(c) { return [c.uid, c.color, c.accent, c.rim, c.finish, JSON.stringify(c.parts), c.gear.join(), JSON.stringify(c.dan)].join('|'); }
  // foto fija: devuelve la imagen si ya está o la pone en la cola y avisa al terminar
  foto(c, listo) { const k = this.clave(c), v = this.C.get(k); if (v) return v; const q = this.cola.find((x) => x.k === k); if (q) q.listo.push(listo); else this.cola.push({ k, c, listo: [listo] }); return null; }
  // vista que gira: una sola a la vez, en el lienzo que se le dé
  abre(c, lienzo) { const k = this.clave(c); if (this.vista?.k !== k) { this.cierra(); this.vista = { k, c, a: 0.62, e: 0.16, z: 1, viva: true }; } const v = this.vista; v.x = lienzo.getContext('2d'); v.sucio = true; lienzo.width = W; lienzo.height = H; let P = null; lienzo.onpointerdown = (e) => { P = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); }; lienzo.onpointerup = lienzo.onpointercancel = () => (P = null); lienzo.onpointermove = (e) => { if (!P) return; v.a -= (e.clientX - P[0]) * 0.011; v.e = Math.max(-0.02, Math.min(0.9, v.e + (e.clientY - P[1]) * 0.006)); P = [e.clientX, e.clientY]; v.sucio = true; }; lienzo.onwheel = (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.1 : 0.9); }; return v; }
  gira(d) { const v = this.vista; if (v) { v.meta = (v.meta ?? v.a) + d; } }
  zoom(k) { const v = this.vista; if (v) { v.z = Math.max(0.45, Math.min(1.15, v.z * k)); v.sucio = true; } }
  cierra() { const v = this.vista; if (!v) return; v.viva = false; this.vista = null; this.quita(v.b); }
  monta(c, b) { prepara(); b.danos?.(c); b.pata?.(1); b.lean.rotation.z = -0.155; b.steer.rotation.y = 0.3; b.recorrido?.(0.004, 0); b.root.add(sombraMoto()); b.root.traverse((o) => { o.layers.set(CAPA); o.castShadow = false; }); b.root.visible = false; gfx.scene.add(b.root); return b; }
  // sube a la gráfica lo que le falte a esta moto poco a poco: programas, texturas y mallas. Un trozo por fotograma
  *calienta(b) {
    const S = gfx.scene, r = gfx.renderer, M = [], T = new Set(); b.root.traverse((o) => { if (o.isMesh) { M.push(o); for (const v of Object.values(o.material)) if (v?.isTexture && !r.properties.get(v).__webglInit) T.add(v); } }); let ya = false; b.root.visible = true; const t = r.getRenderTarget(); this.luz(0.6, () => { r.setRenderTarget(RT); r.compileAsync(b.root, cam, S).finally(() => (ya = true)); r.setRenderTarget(t); }); b.root.visible = false; yield; for (const x of T) { r.initTexture(x); yield; }
    const t0 = performance.now(); while (!ya && performance.now() - t0 < 5000) yield; const V0 = M.map((o) => o.visible); let i = 0; while (i < M.length) { M.forEach((o) => (o.visible = false)); let n = 0; const j = i; while (i < M.length && (i === j || n < (this.g.state === 'movil' ? 45000 : 14000) && i - j < 7)) { M[i].visible = V0[i]; n += M[i].geometry.attributes.position.count; i++; } this.dibuja(b, 0.6, 0.1, 1, true); M.forEach((o, k) => (o.visible = V0[k])); yield; }
  }
  quita(b) { if (b) { gfx.scene.remove(b.root); b.dispose(); } }
  // dibuja con luz de estudio y devuelve todo a su sitio
  luz(a, f) {
    const r = gfx.renderer, S = gfx.scene, L = [], U = [gfx.night, gfx.wet].map((u) => [u, u.value]), v0 = [S.environment, S.environmentIntensity, S.background, S.fog, r.shadowMap.autoUpdate, r.getRenderTarget(), r.getClearAlpha(), r.getClearColor(new THREE.Color())];
    S.traverse((o) => { if (o.isLight) { L.push([o, o.intensity, o.position.clone(), o.color.clone(), o.layers.mask]); o.layers.enable(CAPA); const c = gfx.csm.lights.indexOf(o); if (c < 0) o.intensity = 0; else { o.color.setRGB(1, 0.97, 0.93); o.intensity = 2.1; o.position.copy(o.target.position).add(new V(Math.sin(a + 0.7) * 60, 80, Math.cos(a + 0.7) * 60)); } } });
    for (const [u] of U) u.value = 0; S.environment = env; S.environmentIntensity = 1.05; S.background = null; r.shadowMap.autoUpdate = false; r.setClearColor(0, 0); f();
    [S.environment, S.environmentIntensity, S.background, S.fog, r.shadowMap.autoUpdate] = v0; r.setRenderTarget(v0[5]); r.setClearColor(v0[7], v0[6]); for (const [u, k] of U) u.value = k; for (const [o, i, p, c, m] of L) { o.intensity = i; o.position.copy(p); o.color.copy(c); o.layers.mask = m; o.updateMatrixWorld(); }
  }
  dibuja(b, a, e, z, mudo) {
    const r = gfx.renderer, y = this.g.yo, x0 = y.x, y0 = y.y + 260, z0 = y.z; b.root.position.set(x0, y0, z0); b.root.visible = true; const d = 3.95 * z, h = 0.62 + 0.1 * (1 - z); cam.position.set(x0 + Math.sin(a) * Math.cos(e) * d, y0 + h + Math.sin(e) * d, z0 + Math.cos(a) * Math.cos(e) * d); cam.lookAt(x0, y0 + h, z0);
    this.luz(a, () => { r.setRenderTarget(RT); r.clear(true, true, false); r.render(gfx.scene, cam); r.setRenderTarget(RB); r.render(qs, qc); }); b.root.visible = false; if (mudo) return;
    const B = new Uint8Array(W * H * 4); return r.readRenderTargetPixelsAsync(RB, 0, 0, W, H, B).then(() => { const I = new ImageData(W, H), n = W * 4; for (let j = 0; j < H; j++) I.data.set(B.subarray(j * n, j * n + n), (H - 1 - j) * n); return I; });
  }
  tick(dt) {
    const v = this.vista; if (v?.meta !== undefined) { const d = v.meta - v.a; v.a += d * Math.min(1, dt * 9); v.sucio = true; if (Math.abs(d) < 0.004) { v.a = v.meta; v.meta = undefined; } } if (this.obra) return;
    if (this.arma) { const A = this.arma; if (A.viva && !A.viva()) { this.arma = null; if (A.b) this.quita(A.b); return; } if (A.it) { if (A.it.next().done) { this.arma = null; A.listo(A.b); } return; } const b = A.trozo(this.g.state === 'movil' ? 7 : 3); if (b) { this.monta(A.c, b); A.b = b; A.it = this.calienta(b); } return; }
    if (v && !v.b) { this.arma = { c: v.c, trozo: aTrozos(v.c, { danos: true, deco: 2048 }), viva: () => v.viva, listo: (b) => { if (v.viva) { v.b = b; v.sucio = true; } else this.quita(b); } }; return; }
    if (v?.sucio) { this.obra = true; v.sucio = false; this.dibuja(v.b, v.a, v.e, v.z).then((I) => { if (v.viva) v.x.putImageData(I, 0, 0); }).catch(() => {}).finally(() => (this.obra = false)); return; }
    const q = this.cola[0]; if (!q) return; if (!q.b) { this.arma = { c: q.c, trozo: aTrozos(q.c, { danos: true, deco: 1024 }), listo: (b) => (q.b = b) }; return; } this.cola.shift(); this.obra = true; const b = q.b; this.dibuja(b, 0.62, 0.14, 1).then((I) => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').putImageData(I, 0, 0); const u = c.toDataURL('image/jpeg', 0.84); if (this.C.size > 60) this.C.delete(this.C.keys().next().value); this.C.set(q.k, u); for (const f of q.listo) f?.(u); }).catch(() => {}).finally(() => { this.quita(b); this.obra = false; });
  }
}
