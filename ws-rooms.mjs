// Salas multijugador: reenvía la "presencia" de cada jugador al resto de su sala. No guarda nada.
import { WebSocketServer } from 'ws';
const MAX = 16, SIZE = 8192, RATE = 60;
export function attachRooms(server, path = '/ws') {
  const wss = new WebSocketServer({ noServer: true, maxPayload: SIZE }), rooms = new Map(); let next = 1;
  server.on('upgrade', (req, sock, head) => { if (new URL(req.url, 'http://x').pathname !== path) return; wss.handleUpgrade(req, sock, head, (ws) => wss.emit('connection', ws)); });
  wss.on('connection', (ws) => {
    let room = null, me = null, tokens = RATE, last = Date.now(); ws.alive = true; ws.on('pong', () => (ws.alive = true)); ws.on('error', () => {});
    const cast = (m) => { const s = JSON.stringify(m); for (const p of room.values()) if (p !== me && p.ws.readyState === 1 && p.ws.bufferedAmount < 262144) p.ws.send(s); };
    ws.on('message', (raw) => {
      const now = Date.now(); tokens = Math.min(RATE, tokens + ((now - last) / 1000) * RATE); last = now; if (--tokens < 0) return; let m; try { m = JSON.parse(raw); } catch { return; }
      if (m?.t === 'join' && !room) { const name = String(m.room || 'calima').trim().toLowerCase().slice(0, 24) || 'calima'; const r = rooms.get(name) || rooms.set(name, new Map()).get(name); if (r.size >= MAX) { ws.send('{"t":"full"}'); ws.close(); return; } room = r; room.key = name; me = { id: 'p' + String(next++).padStart(6, '0'), ws, p: {} }; ws.send(JSON.stringify({ t: 'hi', id: me.id, peers: [...room.values()].map((q) => ({ id: q.id, p: q.p })) })); room.set(me.id, me); }
      else if (m?.t === 'p' && room && m.d && typeof m.d === 'object' && !Array.isArray(m.d)) { const d = {}; for (const k of ['n', 'c', 'j', 'b', 'k', 'h', 's', 'a', 'm', 'i']) if (k in m.d) d[k] = m.d[k]; Object.assign(me.p, d); cast({ t: 'u', id: me.id, d }); }
    });
    ws.on('close', () => { if (!room) return; room.delete(me.id); cast({ t: 'x', id: me.id }); if (!room.size) rooms.delete(room.key); });
  });
  const iv = setInterval(() => { for (const c of wss.clients) { if (!c.alive) { c.terminate(); continue; } c.alive = false; c.ping(); } }, 20000); iv.unref?.(); return wss;
}
