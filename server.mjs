// Sirve el juego compilado (dist) y las salas multijugador en el mismo puerto.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { attachRooms } from './ws-rooms.mjs';
import { adjunta } from './servicio/comunidad.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'dist'), port = Number(process.env.PORT) || 5180;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
if (!fs.existsSync(path.join(root, 'index.html'))) { console.error('Falta compilar el juego: ejecuta "npm run build".'); process.exit(1); }
const srv = http.createServer((q, r) => { let f; try { f = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname))); } catch { r.writeHead(400).end(); return; } if (f !== root && !f.startsWith(root + path.sep)) { r.writeHead(403).end(); return; } if (f === root || f.endsWith(path.sep)) f = path.join(root, 'index.html'); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404).end('No encontrado'); return; } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': f.endsWith('.html') ? 'no-cache' : 'max-age=86400' }).end(d); }); });
attachRooms(srv); adjunta(srv);
const abrir = (u) => { if (process.platform === 'win32') spawn('cmd', ['/c', 'start', '', u], { detached: true, stdio: 'ignore' }).unref(); else spawn(process.platform === 'darwin' ? 'open' : 'xdg-open', [u], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref(); };
srv.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `El puerto ${port} ya está en uso. ¿Tienes el juego abierto en otra ventana?` : e.message); process.exit(1); });
srv.listen(port, () => { console.log(`\n  RUTA CALIMA\n\n  Para jugar aquí:      http://localhost:${port}`); for (const L of Object.values(os.networkInterfaces())) for (const a of L) if (a.family === 'IPv4' && !a.internal) console.log(`  Otros en tu red:      http://${a.address}:${port}`); console.log('\n  Deja esta ventana abierta mientras juegas.\n'); if (process.argv.includes('--abrir')) abrir(`http://localhost:${port}`); });
