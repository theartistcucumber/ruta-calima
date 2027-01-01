// Enlace del mapa de humedad con los materiales del suelo.
import * as THREE from 'three';
import { DATOS, lluvia, techosCerca } from '../world/humedad.js';
import { gfx } from './core.js';
let tex; const uA = { value: new THREE.Vector3(0.12, 0.1, 0) }, uS = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uT = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, nS = { value: 0 }, tH = { value: null };
export function atarHumedad(s) { if (!tex) { tex = new THREE.DataTexture(DATOS, 256, 256, THREE.RedFormat); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; tH.value = tex; } Object.assign(s.uniforms, { tHum: tH, uAgua: uA, uSeco: uS, uSecoT: uT, nSeco: nS }); }
let t = 0; export function agua(p, dt) { uA.value.set(lluvia.value.x, lluvia.value.y, 0); gfx.wet.value = lluvia.value.x; t -= dt; if (t > 0) return; t = 0.5; const L = techosCerca(p.x, p.z); nS.value = L.length; L.forEach((q, i) => { uS.value[i].set(q[0], q[1], Math.sin(q[2]), Math.cos(q[2])); uT.value[i].set(q[3], q[4], q[5] || 0, 0); }); }
