// Le Géant de Saint-Tabarnouche — serveur du live
//   http://localhost:4190            écran du live + contrôles (seulement sur ce Mac)
//   https://ADRESSE-DU-MAC:4191      page du Meta Quest (même Wi-Fi)
//   http://ADRESSE-DU-MAC:4192       manette du joueur 2 sur un téléphone (même Wi-Fi)
import http from 'node:http';
import https from 'node:https';
import { readFile } from 'node:fs/promises';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Moteur } from './moteur.mjs';
import { CompteurCadeaux, pseudo, cleUser, texteChat } from './tiktok.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 4190), PORT_CASQUE = PORT + 1, PORT_TEL = PORT + 2;
const compte = (process.argv[2] || process.env.TIKTOK_USERNAME || 'saint.tabarnouche').replace(/^@/, '');
const sansTikTok = process.argv.includes('--sans-tiktok');

const jeu = new Moteur();
jeu.attente();

// ------------------------------------------------------------------ adresses et certificat
function adresses() {
  const l = [];
  for (const [nom, a] of Object.entries(networkInterfaces())) for (const i of a || []) if (i.family === 'IPv4' && !i.internal) l.push({ nom, ip: i.address });
  // en0 = Wi-Fi du Mac ; les VPN (utun) passent en dernier
  const rang = i => (i.nom === 'en0' ? 0 : i.nom.startsWith('en') ? 1 : /^(192\.168|10|172)\./.test(i.ip) ? 2 : 3);
  return l.sort((a, b) => rang(a) - rang(b)).map(i => i.ip);
}
function certificat() {
  // Le casque exige une adresse https. On fabrique un certificat local, gardé d'une fois à l'autre.
  const d = join(root, 'certificat'), cle = join(d, 'cle.pem'), cert = join(d, 'cert.pem');
  if (!existsSync(cle) || !existsSync(cert)) {
    mkdirSync(d, { recursive: true });
    const conf = join(d, 'conf.cnf');
    writeFileSync(conf, `[req]\ndistinguished_name=dn\nx509_extensions=ext\nprompt=no\n[dn]\nCN=saint-tabarnouche.local\n[ext]\nsubjectAltName=${['DNS:localhost', 'DNS:saint-tabarnouche.local', ...adresses().map(i => 'IP:' + i)].join(',')}\nbasicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\n`);
    execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-sha256', '-days', '365', '-keyout', cle, '-out', cert, '-config', conf], { stdio: 'pipe' });
  }
  return { key: readFileSync(cle), cert: readFileSync(cert) };
}

// ------------------------------------------------------------------ TikTok
let tiktok = { ok: false, message: 'Pas encore connecté' }, connexion = null, essaiT = null, branches = false, spectateurs = 0;
const journal = [];
const compteur = new CompteurCadeaux();
const vuChat = new Map();
function note(texte) { journal.unshift({ h: new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), texte }); journal.length = Math.min(journal.length, 30); infos(); }
function etatTikTok(ok, message) { tiktok = { ok, message }; console.log('  ' + message); infos(); }

function recuCadeau(nom, cadeau, pieces, fois) {
  if (fois < 1) return;
  note(`🎁 ${nom} : ${cadeau} ×${fois} (${pieces * fois} pièces)${branches ? '' : ' — pas envoyé au jeu'}`);
  if (!branches) return;
  // une rafale de roses = plusieurs petits cadeaux, plafonnés pour ne pas noyer le jeu
  if (fois <= 5) for (let i = 0; i < fois; i++) jeu.cadeauLive(nom, pieces);
  else { for (let i = 0; i < 4; i++) jeu.cadeauLive(nom, pieces); jeu.cadeauLive(nom, pieces * (fois - 4)); }
}
function recuChat(d) {
  if (!texteChat(d)) return;
  const u = cleUser(d), t = Date.now();
  if (t - (vuChat.get(u) || 0) < 90000) return;
  vuChat.set(u, t);
  if (vuChat.size > 3000) vuChat.clear();
  jeu.pseudoChat(pseudo(d));
}
async function brancheTikTok() {
  let lib;
  try { lib = await import('tiktok-live-connector'); } catch { return etatTikTok(false, 'Connecteur TikTok absent : relance DEMARRER-MAC.command'); }
  const { TikTokLiveConnection, WebcastEvent } = lib;
  const f = join(root, 'cle-euler.txt');
  const options = { enableExtendedGiftInfo: true };
  const cle = process.env.SIGN_API_KEY || (existsSync(f) ? readFileSync(f, 'utf8').trim() : '');
  if (cle) options.signApiKey = cle;
  clearTimeout(essaiT);
  const vieille = connexion; connexion = null;
  try { await vieille?.disconnect?.(); } catch {}
  const c = connexion = new TikTokLiveConnection(compte, options);
  const plusTard = (ms) => { clearTimeout(essaiT); essaiT = setTimeout(brancheTikTok, ms); };
  const si = fn => d => { if (c === connexion) try { fn(d); } catch (e) { console.error(e); } };
  c.on(WebcastEvent.CHAT, si(recuChat));
  c.on(WebcastEvent.GIFT, si(d => { const g = compteur.lire(d); recuCadeau(g.nom, g.cadeau, g.pieces, g.nouveaux); }));
  c.on(WebcastEvent.FOLLOW, si(d => jeu.pseudoChat(pseudo(d))));
  c.on(WebcastEvent.ROOM_USER, si(d => { spectateurs = Number(d.viewerCount ?? d.total ?? 0) || 0; }));
  c.on(WebcastEvent.STREAM_END, si(() => { etatTikTok(false, 'Live terminé. Nouvel essai dans 20 s…'); plusTard(20000); }));
  c.on('disconnected', si(() => { if (tiktok.ok) { etatTikTok(false, 'Déconnecté de TikTok. Nouvel essai dans 10 s…'); plusTard(10000); } }));
  c.on('error', () => {});
  try { await c.connect(); if (c === connexion) etatTikTok(true, `Connecté au live de @${compte}`); }
  catch (e) { if (c === connexion) { etatTikTok(false, `En attente du live de @${compte}… (${String(e?.message || e).slice(0, 110)})`); plusTard(20000); } }
}

// ------------------------------------------------------------------ pages
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const COMMUNS = { '/three.min.js': 1, '/monde.js': 1, '/nunito-900.woff2': 1 };
const PAGES_MAC = { '/': 'index.html', '/control.html': 'control.html', '/ecran.js': 'ecran.js', '/qrcode.js': 'qrcode.js', '/casque.html': 'casque.html', '/casque.js': 'casque.js', '/pilote.html': 'pilote.html' };
const PAGES_CASQUE = { '/': 'casque.html', '/casque.js': 'casque.js' };
const PAGES_TEL = { '/': 'pilote.html' };
const page = pages => async (req, res) => {
  const chemin = new URL(req.url, 'http://x').pathname;
  const f = pages[chemin] || (COMMUNS[chemin] && chemin.slice(1));
  if (!f) { res.writeHead(404); return res.end('Introuvable'); }
  try {
    const b = await readFile(join(root, f));
    res.writeHead(200, { 'Content-Type': mime[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(b);
  } catch { res.writeHead(404); res.end('Introuvable'); }
};

// ------------------------------------------------------------------ connexions en direct
const clients = new Set();
let casques = 0, pilotes = 0;
const nb = (v, m = 6) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);
const quat = q => (Array.isArray(q) && q.length === 4 ? q.map(v => nb(v, 1)) : [0, 0, 0, 1]);
const pt = a => ({ x: nb(a[0]), y: nb(a[1]), z: nb(a[2]), q: quat(a.slice(3, 7)) });

function recu(c, m) {
  if (m.type === 'geant' && c.role !== 'pilote' && Array.isArray(m.tete) && Array.isArray(m.mains)) {
    // si le casque joue, la souris du Mac ne prend pas sa place
    if (m.mode === 'souris' && jeu.j1.mode === 'casque' && jeu.j1La) return;
    jeu.poseGeant({ tete: pt(m.tete), mains: [0, 1].map(i => (Array.isArray(m.mains[i]) ? { ...pt(m.mains[i]), f: !!m.mains[i][7] } : null)) }, m.mode === 'souris' ? 'souris' : 'casque');
  }
  else if (m.type === 'pilote') jeu.pilote(nb(m.dx, 1), nb(m.dy, 1));
  else if (m.type === 'tir') jeu.tir();
  else if (m.type === 'partir') { if (jeu.phase === 'attente' || jeu.phase === 'fin') jeu.nouvelle(1); }
  else if (c.local) commande(m);
}
function commande(m) {
  switch (m.type) {
    case 'nouvelle': jeu.nouvelle(1); break;
    case 'attente': jeu.attente(); break;
    case 'boss': jeu.lanceBoss(); break;
    case 'raton': if (jeu.phase === 'jeu') jeu.raton(); break;
    case 'temps': jeu.temps = Math.max(5, Math.min(1800, jeu.temps + (Number(m.s) || 0))); break;
    case 'test': jeu.cadeauLive('Test', Number(m.pieces) || 1); break;
    case 'chat': jeu.pseudoChat(pseudo({ nickname: m.nom })); break;
    case 'cadeaux': branches = !!m.on; if (!branches) jeu.file = []; note(branches ? '🟢 Cadeaux branchés au jeu' : '⏸ Cadeaux débranchés du jeu'); break;
    case 'noms': for (const i of [1, 2]) if (typeof m[i] === 'string') jeu.joueurs[i] = m[i].trim().slice(0, 14).toUpperCase() || (i === 1 ? 'LE GÉANT' : 'LE PILOTE'); break;
    case 'robots': jeu.robot1 = !!m.r1; jeu.robot2 = !!m.r2; break;
    case 'reconnecter': etatTikTok(false, 'Reconnexion…'); if (!sansTikTok) brancheTikTok(); break;
    case 'ecran': diffuse({ type: 'ecran', action: m.action }); return;
  }
  infos();
}
const dit = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
function diffuse(o) { const s = JSON.stringify(o); for (const c of clients) dit(c, s); }
function infos() {
  const ips = adresses();
  const s = JSON.stringify({ type: 'infos', tiktok, branches, spectateurs, casques, pilotes, compte, joueurs: jeu.joueurs, robots: [jeu.robot1, jeu.robot2], casque: ips.map(i => `https://${i}:${PORT_CASQUE}`), tel: ips.map(i => `http://${i}:${PORT_TEL}`), journal });
  for (const c of clients) if (c.role === 'controle') dit(c, s);
}
function sockets(serveur, local) {
  const wss = new WebSocketServer({ server: serveur, maxPayload: 8192 });
  wss.on('connection', (ws, req) => {
    // refuse les pages d'autres sites qui essaieraient de parler au jeu
    let ok = false; try { const o = new URL(req.headers.origin); ok = o.host === req.headers.host && (!local || ['localhost', '127.0.0.1'].includes(o.hostname)); } catch {}
    if (!ok) return ws.close();
    const c = { ws, local, role: new URL(req.url, 'http://x').searchParams.get('role') || '' };
    clients.add(c);
    const compte = d => { if (c.role === 'casque') casques += d; if (c.role === 'pilote') pilotes += d; infos(); };
    compte(1);
    ws.on('message', b => { try { recu(c, JSON.parse(b)); } catch {} });
    ws.on('close', () => { clients.delete(c); compte(-1); });
    ws.on('error', () => {});
  });
}

// ------------------------------------------------------------------ boucle du jeu : 60 pas/s, 30 images/s
let avant = performance.now(), reste = 0, tour = 0;
setInterval(() => {
  const n = performance.now(); reste = Math.min(0.2, reste + (n - avant) / 1000); avant = n;
  while (reste >= 1 / 60) { jeu.pas(1 / 60); reste -= 1 / 60; tour++; }
  if (tour >= 2) { tour = 0; const s = JSON.stringify(jeu.image()); for (const c of clients) if (c.role !== 'controle' && c.ws.bufferedAmount < 100000) dit(c, s); }
}, 8);
setInterval(infos, 3000);

// ------------------------------------------------------------------ départ
function ecoute(s, port, hote) {
  s.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris : ferme l'ancienne fenêtre du jeu.` : e); process.exit(1); });
  s.listen(port, hote);
}
const mac = http.createServer(page(PAGES_MAC)); sockets(mac, true); ecoute(mac, PORT, '127.0.0.1');
const tel = http.createServer(page(PAGES_TEL)); sockets(tel, false); ecoute(tel, PORT_TEL);
try { const cas = https.createServer(certificat(), page(PAGES_CASQUE)); sockets(cas, false); ecoute(cas, PORT_CASQUE); }
catch (e) { console.error('⚠️  Page du casque impossible à ouvrir :', e.message); }

const ip = adresses()[0] || 'ADRESSE-DU-MAC';
console.log(`\n🎁  Le Géant de Saint-Tabarnouche est prêt\n
   Écran du live     http://localhost:${PORT}/
   Contrôles         http://localhost:${PORT}/control.html
   Meta Quest        https://${ip}:${PORT_CASQUE}
   Téléphone joueur 2  http://${ip}:${PORT_TEL}\n`);
if (sansTikTok) etatTikTok(false, 'Lancé sans TikTok'); else brancheTikTok();
