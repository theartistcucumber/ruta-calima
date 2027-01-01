import { defineConfig } from 'vite';
import fs from 'node:fs';
import { attachRooms } from './ws-rooms.mjs';
import { adjunta } from './servicio/comunidad.mjs';
// Registro de partida, solo en desarrollo: lo que envía src/pruebas/observa.js se guarda en este PC
const REG = 'node_modules/.cache/observa.jsonl';
const observa = (q, r) => { let b = ''; const local = /^(::1|127\.|::ffff:127\.)/.test(q.socket.remoteAddress || ''); if (q.method !== 'POST' || !local) { r.statusCode = 403; return r.end(); } q.on('data', (d) => { b += d; if (b.length > 2e5) q.destroy(); }); q.on('end', () => { try { const o = JSON.parse(b); fs.mkdirSync('node_modules/.cache', { recursive: true }); if (fs.existsSync(REG) && fs.statSync(REG).size > 5e6) fs.rmSync(REG); fs.appendFileSync(REG, JSON.stringify({ hora: new Date().toLocaleTimeString('es-ES'), ...o }) + '\n'); r.statusCode = 204; } catch { r.statusCode = 400; } r.end(); }); };
// Sin recarga automática: editar el código no corta una partida en marcha. Para ver un cambio, recarga la página
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 3000, assetsInlineLimit: 0 }, server: { hmr: false, fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/datos/**', '**/servicio/**'] } }, plugins: [{ name: 'salas', configureServer(s) { if (s.httpServer) { attachRooms(s.httpServer); adjunta(s.httpServer); } s.middlewares.use('/__observa', observa); } }] });
