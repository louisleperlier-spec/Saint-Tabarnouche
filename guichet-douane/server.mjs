import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 4173);
const username = (process.argv[2] || process.env.TIKTOK_USERNAME || 'saint.tabarnouche').replace(/^@/, '');
const clients = new Set();
let liveState = { connected: false, username, message: 'En attente du LIVE…' };

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp3': 'audio/mpeg'
};

function send(event) {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) res.write(payload);
}

function userOf(data = {}) {
  const user = data.user || data.sender || {};
  return {
    user: user.uniqueId || user.unique_id || data.uniqueId || 'visiteur',
    nickname: user.nickname || user.nickName || data.nickname || user.uniqueId || 'Visiteur',
    avatar: user.profilePictureUrl || user.profilePicture?.url?.[0] || user.profilePicture?.urls?.[0] || user.avatarThumb?.urlList?.[0] || user.avatarThumb?.url?.[0] || data.profilePictureUrl || ''
  };
}

function normalizeEvent(type, data = {}) {
  const base = { type, ...userOf(data), at: Date.now() };
  if (type === 'chat') return { ...base, comment: data.comment || data.content || '' };
  if (type === 'like') return { ...base, likeCount: Number(data.likeCount || 1), totalLikeCount: Number(data.totalLikeCount || 0) };
  if (type === 'gift') {
    return {
      ...base,
      giftId: data.giftId,
      giftName: data.giftDetails?.giftName || data.giftName || 'Cadeau',
      giftType: data.giftDetails?.giftType,
      repeatCount: Number(data.repeatCount || 1),
      repeatEnd: Boolean(data.repeatEnd),
      coins: Number(data.giftDetails?.diamondCount || data.diamondCount || 0)
    };
  }
  if (type === 'roomUser') return { type, viewerCount: Number(data.viewerCount || data.memberCount || 0), at: Date.now() };
  return base;
}

async function connectTikTok() {
  let TikTokLiveConnection;
  let WebcastEvent;
  try {
    ({ TikTokLiveConnection, WebcastEvent } = await import('tiktok-live-connector'));
  } catch (error) {
    liveState = { connected: false, username, message: 'Mode démo : lance npm install pour connecter TikTok.' };
    send({ type: 'status', ...liveState });
    return;
  }

  const connection = new TikTokLiveConnection(username, { enableExtendedGiftInfo: true });
  const forward = (type) => (data) => send(normalizeEvent(type, data));
  connection.on(WebcastEvent.CHAT, forward('chat'));
  connection.on(WebcastEvent.FOLLOW, forward('follow'));
  connection.on(WebcastEvent.SHARE, forward('share'));
  connection.on(WebcastEvent.LIKE, forward('like'));
  connection.on(WebcastEvent.GIFT, forward('gift'));
  connection.on(WebcastEvent.ROOM_USER, forward('roomUser'));
  connection.on(WebcastEvent.STREAM_END, () => {
    liveState = { connected: false, username, message: 'LIVE terminé.' };
    send({ type: 'status', ...liveState });
  });

  const attempt = async () => {
    try {
      const state = await connection.connect();
      liveState = { connected: true, username, message: `Connecté au LIVE @${username}`, roomId: state?.roomId };
      console.log(liveState.message);
      send({ type: 'status', ...liveState });
    } catch (error) {
      liveState = { connected: false, username, message: `En attente du LIVE @${username}…` };
      console.log(`${liveState.message} (${error?.message || error})`);
      send({ type: 'status', ...liveState });
      setTimeout(attempt, 15000);
    }
  };
  attempt();
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*'
    });
    res.write(`data: ${JSON.stringify({ type: 'status', ...liveState })}\n\n`);
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }

  if (url.pathname === '/command' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const event = JSON.parse(body || '{}');
        send({ ...event, at: Date.now() });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end('{"ok":false}');
      }
    });
    return;
  }

  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, '');
  try {
    const file = await readFile(join(root, safePath));
    res.writeHead(200, { 'Content-Type': mime[extname(safePath)] || 'application/octet-stream' });
    res.end(file);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Introuvable');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`\nGuichet Saint-Tabarnouche prêt`);
  console.log(`Écran LIVE : http://localhost:${port}/`);
  console.log(`Contrôles  : http://localhost:${port}/control.html`);
  console.log(`Compte     : @${username}\n`);
  connectTikTok();
});
