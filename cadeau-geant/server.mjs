// Le Cadeau géant de Saint-Tabarnouche — serveur du live
// Relie le LIVE TikTok (cadeaux, likes, abonnements, partages) à l'écran du jeu.
// Lancement : node server.mjs saint.tabarnouche   (ou double-clic sur DEMARRER-MAC.command)
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT || 4180);
const username = (process.argv[2] || process.env.TIKTOK_USERNAME || 'saint.tabarnouche').replace(/^@/, '');

// Clé Euler Stream facultative (même clé que pour les autres outils) : fichier cle-euler.txt ou variable SIGN_API_KEY
let apiKey = process.env.SIGN_API_KEY || '';
const keyFile = join(root, 'cle-euler.txt');
if (!apiKey && existsSync(keyFile)) apiKey = readFileSync(keyFile, 'utf8').trim();

const clients = new Set();
let liveState = { connected: false, username, message: 'En attente du LIVE…' };
let connection = null;
let retryTimer = null;

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2'
};

function send(event) {
  const payload = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) res.write(payload);
}

function setStatus(connected, message, extra = {}) {
  liveState = { connected, username, message, ...extra };
  console.log(`[${new Date().toLocaleTimeString('fr-CA')}] ${message}`);
  send({ type: 'status', ...liveState });
}

function userOf(data = {}) {
  const user = data.user || data.sender || {};
  return {
    user: user.uniqueId || user.unique_id || data.uniqueId || 'visiteur',
    nickname: user.nickname || user.nickName || data.nickname || user.uniqueId || 'Visiteur',
    avatar: user.profilePictureUrl || user.profilePicture?.url?.[0] || user.profilePicture?.urls?.[0] ||
      user.avatarThumb?.urlList?.[0] || user.avatarThumb?.url?.[0] || data.profilePictureUrl || ''
  };
}

function normalizeEvent(type, data = {}) {
  const base = { type, ...userOf(data), at: Date.now() };
  if (type === 'chat') return { ...base, comment: data.comment || data.content || '' };
  if (type === 'like') return { ...base, likeCount: Number(data.likeCount || 1), totalLikeCount: Number(data.totalLikeCount || 0) };
  if (type === 'gift') {
    return {
      ...base,
      giftId: data.giftId ?? data.giftDetails?.id,
      giftName: data.giftDetails?.giftName || data.giftName || data.gift?.name || 'Cadeau',
      giftType: data.giftDetails?.giftType ?? data.giftType,
      repeatCount: Number(data.repeatCount || 1),
      repeatEnd: Boolean(data.repeatEnd),
      coins: Number(data.giftDetails?.diamondCount || data.diamondCount || data.gift?.diamondCount || 0)
    };
  }
  if (type === 'roomUser') return { type, viewerCount: Number(data.viewerCount || data.memberCount || 0), at: Date.now() };
  return base;
}

async function connectTikTok() {
  let lib;
  try {
    lib = await import('tiktok-live-connector');
  } catch {
    setStatus(false, 'Mode démo : le connecteur TikTok n\'est pas installé (lance DEMARRER-MAC.command).');
    return;
  }
  const { TikTokLiveConnection, WebcastEvent } = lib;
  const options = { enableExtendedGiftInfo: true };
  if (apiKey) options.signApiKey = apiKey;

  const attempt = async () => {
    clearTimeout(retryTimer);
    try { connection?.disconnect?.(); } catch {}
    connection = new TikTokLiveConnection(username, options);
    const forward = (type) => (data) => send(normalizeEvent(type, data));
    connection.on(WebcastEvent.CHAT, forward('chat'));
    connection.on(WebcastEvent.FOLLOW, forward('follow'));
    connection.on(WebcastEvent.SHARE, forward('share'));
    connection.on(WebcastEvent.LIKE, forward('like'));
    connection.on(WebcastEvent.GIFT, (data) => {
      const ev = normalizeEvent('gift', data);
      console.log(`  🎁 ${ev.nickname} → ${ev.giftName} x${ev.repeatCount} (${ev.coins} pièces)${ev.repeatEnd ? ' [fin]' : ''}`);
      send(ev);
    });
    connection.on(WebcastEvent.SUBSCRIBE, forward('subscribe'));
    connection.on(WebcastEvent.ROOM_USER, forward('roomUser'));
    connection.on(WebcastEvent.STREAM_END, () => {
      setStatus(false, 'LIVE terminé. Nouvelle tentative dans 15 s…');
      retryTimer = setTimeout(attempt, 15000);
    });
    connection.on('disconnected', () => {
      if (!liveState.connected) return;
      setStatus(false, 'Déconnecté de TikTok. Reconnexion dans 10 s…');
      retryTimer = setTimeout(attempt, 10000);
    });
    try {
      const state = await connection.connect();
      setStatus(true, `Connecté au LIVE @${username} ✅`, { roomId: state?.roomId });
    } catch (error) {
      setStatus(false, `En attente du LIVE @${username}… (${String(error?.message || error).slice(0, 140)})`);
      retryTimer = setTimeout(attempt, 15000);
    }
  };
  attempt();
  // Bouton « Reconnecter » de la page de contrôle (utile si le serveur reste accroché à une vieille salle)
  reconnect = attempt;
}
let reconnect = () => {};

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
    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    req.on('close', () => { clients.delete(res); clearInterval(ping); });
    return;
  }

  if (url.pathname === '/command' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const event = JSON.parse(body || '{}');
        if (event.type === 'reconnect') {
          setStatus(false, 'Reconnexion demandée…');
          reconnect();
        } else {
          send({ ...event, at: Date.now() });
        }
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      } catch {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end('{"ok":false}');
      }
    });
    return;
  }

  if (url.pathname === '/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ...liveState, ecrans: clients.size }));
    return;
  }

  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = normalize(decodeURIComponent(requested)).replace(/^(\.\.[/\\])+/, '');
  if (safePath.includes('..') || safePath.includes('cle-euler')) { res.writeHead(403); res.end(); return; }
  try {
    const file = await readFile(join(root, safePath));
    res.writeHead(200, { 'Content-Type': mime[extname(safePath)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(file);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Introuvable');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('\n🎁  Le Cadeau géant de Saint-Tabarnouche est prêt');
  console.log(`   Écran du LIVE : http://localhost:${port}/`);
  console.log(`   Contrôles     : http://localhost:${port}/control.html`);
  console.log(`   Compte TikTok : @${username}${apiKey ? '  (clé Euler chargée)' : ''}\n`);
  connectTikTok();
});
