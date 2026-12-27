// Le train en tabarnouche : relie le LIVE TikTok au jeu.
// Lancement : node server.mjs saint.tabarnouche   (ou double-clic sur DEMARRER-MAC.command)
import http from 'node:http';
import { readFile, writeFile, rename } from 'node:fs/promises';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Train } from './src/train.mjs';
import { pseudo, cleUser, texteChat, DejaVus, CompteurCadeaux } from './tiktok.mjs';

const root = fileURLToPath(new URL('.', import.meta.url)), donnees = process.env.DOSSIER || root;
const port = Number(process.env.PORT || 4240), compte = (process.argv[2] || 'saint.tabarnouche').replace(/^@/, ''), sansTikTok = process.argv.includes('--sans-tiktok');
const F_CARNET = join(donnees, 'carnet.json'), F_ETAT = join(donnees, 'etat.json');
const lis = f => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };
// le carnet (record, mondes, visiteurs) reste d'un live à l'autre ; la partie reprend si l'arrêt a duré moins de 3 heures
const jeu = new Train({ carnet: lis(F_CARNET) || {}, reprise: existsSync(F_ETAT) && Date.now() - statSync(F_ETAT).mtimeMs < 3 * 3600e3 ? lis(F_ETAT) : null });
let ecrit = null;
const sauve = () => ecrit ||= (async () => { try { for (const [f, d] of [[F_CARNET, jeu.carnet], [F_ETAT, jeu.sauve()]]) { await writeFile(f + '.tmp', JSON.stringify(d)); await rename(f + '.tmp', f); } } catch (e) { console.error('Sauvegarde impossible :', e.message); } ecrit = null; })();
setInterval(sauve, 10000);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => { try { writeFileSync(F_CARNET, JSON.stringify(jeu.carnet)); writeFileSync(F_ETAT, JSON.stringify(jeu.sauve())); } catch {} process.exit(); });

// ------------------------------------------------------------------ écrans
const clients = new Set(); let tiktok = { ok: false, message: sansTikTok ? 'Mode essai, TikTok débranché' : 'En attente du live…' }, muet = false, cadeauxActifs = true;
const journal = [];
const diffuse = x => { const l = `data: ${JSON.stringify(x)}\n\n`; for (const r of clients) if (r.writableLength < 200000) r.write(l); };
const note = t => { journal.unshift({ t: Date.now(), t2: t }); journal.length = Math.min(journal.length, 40); };
const etatTikTok = (ok, message) => { tiktok = { ok, message }; console.log(`[${new Date().toLocaleTimeString('fr-CA')}] ${message}`); diffuse({ type: 'tiktok', ...tiktok }); };
let avant = performance.now();
setInterval(() => { const t = performance.now(); let dt = Math.min(1, (t - avant) / 1000); avant = t; while (dt > 0) { const p = Math.min(0.1, dt); jeu.avance(p); dt -= p; } diffuse({ type: 'partie', etat: jeu.etat(), evts: jeu.vide() }); }, 100);

// ------------------------------------------------------------------ ce qui arrive du live
const bloques = new Set(), compteur = new CompteurCadeaux(), dejaVus = new DejaVus();
function recu(type, d) {
  const cle = cleUser(d), nom = pseudo(d); if (bloques.has(cle)) return;
  if (type === 'chat') jeu.chat(cle, nom, texteChat(d));
  if (type === 'like') jeu.jaime(cle, nom, Number(d.likeCount ?? d.count) || 1);
  if (type === 'follow') { jeu.abonne(cle, nom); note(`💙 ${nom} s'est abonné`); }
  if (type === 'share') { jeu.partage(cle, nom); note(`↗️ ${nom} a partagé`); }
  if (type === 'gift') { const g = compteur.lire(d); if (g.nouveaux < 1) return; note(`🎁 ${nom} : ${g.cadeau} x${g.nouveaux} (${g.pieces} pièces chacun)`); console.log('  ' + journal[0].t2); if (cadeauxActifs) jeu.cadeau(cle, nom, g.pieces, g.nouveaux); }
}

// Un nouveau live ouvre un nouveau salon : si TikTok ne dit plus rien, on se rebranche, de moins en moins souvent.
let connexion = null, essaiT = null, dernierSigne = 0, silences = 0, accroche = false;
setInterval(() => { if (sansTikTok || !accroche || Date.now() - dernierSigne < Math.min(60000 * 2 ** silences, 300000)) return; silences++; etatTikTok(false, 'Aucun signe du live. Je me rebranche…'); branche(); }, 5000);
async function branche(force = false) {
  accroche = false; clearTimeout(essaiT); let lib;
  try { lib = await import('tiktok-live-connector'); } catch { return etatTikTok(false, 'Connecteur TikTok absent : relance DEMARRER-MAC.command'); }
  const { TikTokLiveConnection, WebcastEvent } = lib, f = join(root, 'cle-euler.txt'), options = { enableExtendedGiftInfo: true };
  const cle = process.env.SIGN_API_KEY || (existsSync(f) ? readFileSync(f, 'utf8').trim() : ''); if (cle) options.signApiKey = cle;
  const vieille = connexion; connexion = null; try { await vieille?.disconnect?.(); } catch {}
  const c = connexion = new TikTokLiveConnection(compte, options), plusTard = ms => { clearTimeout(essaiT); essaiT = setTimeout(branche, ms); };
  const si = fn => d => { if (c !== connexion) return; try { dernierSigne = Date.now(); silences = 0; if (!tiktok.ok) etatTikTok(true, `Connecté au live de @${compte}`); fn(d); } catch (e) { console.error(e); } };
  const neuf = type => si(d => { if (dejaVus.neuf(d)) recu(type, d); });
  c.on(WebcastEvent.CHAT, neuf('chat')); c.on(WebcastEvent.GIFT, neuf('gift')); c.on(WebcastEvent.LIKE, neuf('like')); c.on(WebcastEvent.FOLLOW, neuf('follow')); c.on(WebcastEvent.SHARE, neuf('share'));
  c.on(WebcastEvent.ROOM_USER, si(() => {}));
  c.on(WebcastEvent.STREAM_END, si(() => { accroche = false; etatTikTok(false, 'Live terminé. Nouvel essai dans 20 s…'); plusTard(20000); }));
  c.on('disconnected', () => { if (c === connexion && accroche) { accroche = false; etatTikTok(false, 'Déconnecté de TikTok. Nouvel essai dans 10 s…'); plusTard(10000); } });
  c.on('error', () => {});
  // TikTok garde l'ancien salon après un live : on demande d'abord si le live est ouvert. « Reconnecter » saute cette question.
  if (force !== true && await c.fetchIsLive().catch(() => true) === false) { if (c === connexion) { etatTikTok(false, `@${compte} n'est pas encore en direct. Je réessaie toutes les 20 secondes.`); plusTard(20000); } return; }
  if (c !== connexion) return;
  try { await c.connect(); if (c === connexion) { accroche = true; dernierSigne = Date.now(); if (!tiktok.ok) etatTikTok(false, `Branché à @${compte}, j'attends un signe du live…`); } }
  catch (e) { if (c === connexion) { etatTikTok(false, `En attente du live de @${compte}… (${String(e?.message || e).slice(0, 110)})`); plusTard(20000); } }
}

// ------------------------------------------------------------------ page de contrôle
let noTest = 0;
function commande(m) {
  const t = 'TEST ' + (noTest++ % 6 + 1), c = 'test' + (noTest % 6);
  switch (m.type) {
    case 'pause': jeu.pause = !jeu.pause; break;
    case 'calme': jeu.calme = !jeu.calme; cadeauxActifs = !jeu.calme; break;
    case 'son': muet = !!m.muet; diffuse({ type: 'son', muet }); break;
    case 'plan': diffuse({ type: 'plan', plan: ['poursuite', 'meme', 'cote', 'haut'].includes(m.plan) ? m.plan : '' }); break;
    case 'difficulte': jeu.difficulte = Math.min(2, Math.max(0.4, Number(m.v) || 1)); break;
    case 'raton': if (!jeu.raton.reste) jeu.raton.dans = 0.05; break;
    case 'depart': jeu.chute = 0; jeu.depart(); break;
    case 'enleve': jeu.enleve(Number(m.id)); break;
    case 'bloque': { const w = [...jeu.wagons, ...jeu.toits].find(x => x.id === Number(m.id)); if (w) { bloques.add(w.cle); jeu.wagons = jeu.wagons.filter(x => x.cle !== w.cle); jeu.toits = jeu.toits.filter(x => x.cle !== w.cle); jeu.poseurs.delete(w.cle); if (jeu.roi?.cle === w.cle) jeu.roi = null; } break; }
    case 'roi': jeu.roi = null; jeu.dons.clear(); break;
    case 'reconnecte': if (!sansTikTok) branche(true); break;
    case 'test': if (m.quoi === 'jaime') jeu.jaime(c, t, 15); else if (m.quoi === 'abonne') jeu.abonne(c + noTest, t); else if (m.quoi === 'partage') jeu.partage(c + noTest, t); else if (m.quoi === 'cadeau') jeu.cadeau(c, t, Number(m.pieces) || 1); else if (m.quoi === 'chat') jeu.chat(c + noTest, t, String(m.texte)); break;
    default: return false;
  }
  return true;
}
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2' };
const PAGES = { '/': 'index.html', '/controle': 'controle.html', '/ecran.js': 'ecran.js', '/ecran.css': 'ecran.css', '/alfa.woff2': 'alfa.woff2', '/barlow.woff2': 'barlow.woff2' };
http.createServer(async (req, res) => {
  const chemin = new URL(req.url, 'http://x').pathname, fin = (code, t = '', type = 'text/plain; charset=utf-8') => { res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' }); res.end(t); };
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(req.headers.host || '')) return fin(403);
  if (chemin === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(`data: ${JSON.stringify({ type: 'partie', etat: jeu.etat(), evts: [] })}\n\ndata: ${JSON.stringify({ type: 'tiktok', ...tiktok })}\n\ndata: ${JSON.stringify({ type: 'son', muet })}\n\n`);
    clients.add(res); req.on('close', () => clients.delete(res)); return;
  }
  if (chemin === '/infos') return fin(200, JSON.stringify({ tiktok, compte, muet, journal: journal.map(j => j.t2), etat: jeu.etat() }), 'application/json');
  if (chemin === '/commande' && req.method === 'POST') {
    // seulement depuis nos propres pages
    if (req.headers.origin && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin)) return fin(403);
    let b = ''; for await (const m of req) { b += m; if (b.length > 5000) return fin(413); }
    try { return fin(commande(JSON.parse(b)) ? 204 : 400); } catch { return fin(400); }
  }
  const f = PAGES[chemin]; if (!f) return fin(404, 'Introuvable');
  try { fin(200, await readFile(join(root, 'public', f)), mime[extname(f)]); } catch { fin(404, 'Introuvable'); }
}).listen(port, '127.0.0.1', () => {
  console.log(`\n🚂  Le train en tabarnouche est prêt\n   Écran du live : http://localhost:${port}/\n   Contrôle      : http://localhost:${port}/controle\n   Compte TikTok : @${compte}\n`);
  if (!sansTikTok) branche();
}).on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris : le train roule peut-être déjà dans une autre fenêtre.` : e.message); process.exit(1); });
