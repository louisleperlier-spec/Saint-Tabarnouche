// L'usine à t-shirts de Saint-Tabarnouche — serveur du live
//   http://localhost:4200            écran du live + poste du collègue (sur ce Mac)
//   https://ADRESSE-DU-MAC:4201      page du Meta Quest (même Wi-Fi)
//   http://ADRESSE-DU-MAC:4202/?cle=…  poste du collègue sur un autre ordinateur (même Wi-Fi, clé obligatoire)
import http from 'node:http';
import https from 'node:https';
import { readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { renameSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { networkInterfaces } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { Usine, lisCommande } from './usine.mjs';
import { lisDecor, lisCamp } from './moto.mjs';
import { lisSport } from './sports.mjs';
import { lisDemande, lisAvis } from './douane.mjs';
import { CompteurCadeaux, DejaVus, pseudo, cleUser, texteChat } from './tiktok.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const PORT = Number(process.env.PORT || 4200), PORT_CASQUE = PORT + 1, PORT_PC = PORT + 2;
const nomCompte = t => String(t || '').trim().replace(/^@/, '').toLowerCase().replace(/[^\w.]/g, '').slice(0, 30); let compte = nomCompte(process.argv[2] || process.env.TIKTOK_USERNAME) || 'saint.tabarnouche';
const sansTikTok = process.argv.includes('--sans-tiktok');

const jeu = new Usine();
const CLE = randomBytes(4).toString('hex');
const DOSSIER = join(root, 't-shirts'); mkdirSync(DOSSIER, { recursive: true });
// ------------------------------------------------------------------ mur de tous les t-shirts (gardé d'un live à l'autre)
const F_MUR = join(DOSSIER, 'mur.json'); let mur = [];
try { mur = JSON.parse(readFileSync(F_MUR, 'utf8')); } catch {}
mur = (Array.isArray(mur) ? mur : []).filter(m => m && existsSync(join(DOSSIER, String(m.f))));
for (const f of readdirSync(DOSSIER).sort()) { const m = f.match(/^[\d-]+_([\w-]+)\.png$/); if (m && !mur.some(x => x.f === f)) mur.push({ f, nom: m[1].replace(/-+/g, ' ').trim(), note: null, real: 0 }); }
const murMessage = () => { const l = mur.filter(m => !m.cache); return { type: 'mur', total: l.length, liste: l.slice(-100).reverse() }; };
const changeMur = () => { writeFileSync(F_MUR, JSON.stringify(mur)); diffuse(murMessage()); };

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
let tiktok = { ok: false, message: 'Pas encore connecté' }, connexion = null, essaiT = null, branches = true, spectateurs = 0;
const journal = [];
const compteur = new CompteurCadeaux();
const vuChat = new Map();
function note(texte) { journal.unshift({ h: new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), texte }); journal.length = Math.min(journal.length, 30); infos(); }
function etatTikTok(ok, message) { tiktok = { ok, message }; console.log('  ' + message); infos(); }

// ------------------------------------------------------------------ poste du collègue : lire le chat, remercier, bloquer, parler à Louis
const chat = [], mercis = [], bloques = new Map(); let noChat = 0, noMerci = 0, chatNeuf = [];
const heure = () => new Date().toLocaleTimeString('fr-CA', { hour: '2-digit', minute: '2-digit' });
const auxCollegues = o => diffuseRole('collegue', o);
// le même chat dans le casque de Louis : les 9 derniers messages polis, les spectateurs, la dernière arrivée
let chatVisible = true, arrive = '', casqueCle = '';
const casqueMessage = () => JSON.stringify({ type: 'chat', visible: chatVisible, ok: tiktok.ok, spectateurs, arrive, liste: chat.filter(m => !m.gros).slice(-9).map(({ nom, texte, don }) => ({ nom, texte: texte.slice(0, 90), don })) });
setInterval(() => { const s = casqueMessage(); if (s === casqueCle) return; casqueCle = s; for (const c of clients) if (c.role === 'casque') dit(c, s); }, 500);
const lisible = ({ d, cle, ...m }) => m, chatMessage = () => ({ type: 'chat', tout: true, liste: chat.map(lisible) }), mercisMessage = () => ({ type: 'mercis', liste: mercis }), bloquesMessage = () => ({ type: 'bloques', liste: [...bloques.values()] });
function ajouteChat(d, cle, nom, texte, idee, don = 0) { const m = { i: ++noChat, h: heure(), nom, texte: texte.slice(0, 200), idee, don, gros: !don && INSULTES.test(texte), cle, d, t: Date.now() }; chat.push(m); if (chat.length > 150) chat.shift(); chatNeuf.push(lisible(m)); }
setInterval(() => { if (chatNeuf.length) { auxCollegues({ type: 'chat', liste: chatNeuf }); chatNeuf = []; } }, 250);
// les dons dans le chat : une rafale fait une seule ligne, écrite 1,5 s après le dernier cadeau (6 s au plus)
const dons = new Map();
function donChat(nom, cle, cadeau, pieces, fois) { const h = Date.now(), x = dons.get(cle) || { nom, cadeaux: {}, pieces: 0, debut: h }; x.cadeaux[cadeau] = (x.cadeaux[cadeau] || 0) + fois; x.pieces += pieces * fois; x.fin = h; dons.set(cle, x); }
setInterval(() => { const h = Date.now(); for (const [cle, x] of dons) if (h - x.fin > 1500 || h - x.debut > 6000) { dons.delete(cle); ajouteChat(null, cle, x.nom, Object.entries(x.cadeaux).map(([c, n]) => `${c} ×${n}`).join(', '), false, x.pieces); } }, 250);
// une rafale de la même personne reste sur une seule ligne tant que le merci n'est pas dit
function ajouteMerci(nom, cle, cadeau, pieces, fois) {
  let m = mercis.find(x => x.cle === cle && !x.fait); if (!m) { m = { i: ++noMerci, nom, cle, pieces: 0, cadeaux: {}, fait: false }; mercis.unshift(m); if (mercis.length > 80) mercis.pop(); }
  m.h = heure(); m.t = Date.now(); m.pieces += pieces * fois; m.cadeaux[cadeau] = (m.cadeaux[cadeau] || 0) + fois; auxCollegues(mercisMessage());
}
// l'écran et le casque affichent déjà le merci : la ligne se range toute seule après 2 minutes
setInterval(() => { let c = false; for (const m of mercis) if (!m.fait && Date.now() - (m.t || 0) > 120000) { m.fait = m.auto = true; c = true; } if (c) auxCollegues(mercisMessage()); }, 5000);
const aLouis = texte => { const t = String(texte || '').trim().slice(0, 140); if (!t) return; const s = JSON.stringify({ type: 'note', texte: t }); for (const c of clients) if (c.role === 'casque') dit(c, s); };

function recuCadeau(nom, cle, cadeau, pieces, fois) {
  if (fois < 1) return; ajouteMerci(nom, cle, cadeau, pieces, fois); donChat(nom, cle, cadeau, pieces, fois);
  note(`🎁 ${nom} : ${cadeau} ×${fois} (${pieces * fois} pièces)${branches ? '' : ' — pas envoyé au jeu'}`);
  if (branches) jeu.cadeau(nom, pieces * fois, cle);
}
const INSULTES = /(n[i1]gg|n[eè]gre|\bp[eé]d[eé]s?\b|salope|\bputes?\b|encul|nazi|hitler|fuck|bitch|porn|\bp[eé]nis\b|\bbites?\b|\bviol(er|eur)?\b|connard|tarlouze|\bnud?es?\b)/i;
function recuChat(d) {
  const t = texteChat(d); if (!t) return; const u = cleUser(d), nom = pseudo(d); if (bloques.has(u)) return;
  if (jeu.mission && !INSULTES.test(t)) { jeu.mission.nom(nom); const v = lisDecor(t); if (v) jeu.mission.vote(u, v); const camp = lisCamp(t); if (camp) jeu.mission.choisit(u, camp); }   // pendant la mission : une maison à son nom, et le vote du décor
  if (jeu.sport && !INSULTES.test(t)) { jeu.sport.nom(nom); const v = lisSport(t); if (v) jeu.sport.vote(u, v); }   // pendant les sports : une place dans les estrades, et le vote du prochain sport
  if (jeu.douane && !INSULTES.test(t)) { const a = lisAvis(t), dem = (a && jeu.douane.avis(u, a)) || /^\s*\d/.test(t) ? null : lisDemande(t); if (dem && jeu.douane.entre({ nom, cle: u, ...dem, avatar: gardeAvatar(u, d) })) infos(); }   // à la douane : OUI, NON, ou une loi à faire tamponner
  const n = t.match(/^\s*(10|[0-9])\s*(\/\s*10)?\s*[!.]*\s*$/); if (n) { jeu.note(u, Number(n[1])); ajouteChat(d, u, nom, t, false); return; }
  const c = lisCommande(t); ajouteChat(d, u, nom, t, !!c); if (!c || INSULTES.test(t)) return;
  const h = Date.now(); if (h - (vuChat.get(u) || 0) < 20000) return; vuChat.set(u, h); if (vuChat.size > 3000) vuChat.clear();
  if (jeu.commande({ nom, cle: u, ...c, avatar: gardeAvatar(u, d) })) infos();
}
// un partage compte une fois par personne et par 3 minutes
const partageurs = new Map();
function recuPartage(d) { const u = cleUser(d), h = Date.now(); if (bloques.has(u) || h - (partageurs.get(u) || 0) < 180000) return; partageurs.set(u, h); if (partageurs.size > 3000) partageurs.clear(); const nom = pseudo(d); jeu.partage(nom); note(`↗️ ${nom} a partagé le live`); }
// la mission : les personnes qui viennent d'écrire ou de donner ont déjà leur maison
const nomsRecents = () => [...new Set([...mercis.map(m => m.nom), ...chat.filter(m => !m.gros).slice(-40).reverse().map(m => m.nom)])].slice(0, 40);
function sport(m) { if (!m.on) return jeu.sport?.fini(); if (jeu.joue({ premier: String(m.sport || 'quilles'), seul: !!m.seul, noms: nomsRecents().slice(0, 24) })) note('🎳 Saint-T Sports : départ !'); }
function douane(on) { if (!on) return jeu.douane?.fini(); if (!jeu.ouvreDouane()) return; note('🛂 La douane : ouverte !');
  const vus = new Map(); for (const m of chat) if (!m.don && !m.gros && m.t > Date.now() - 600000 && !bloques.has(m.cle)) { const dem = /^\s*\d/.test(m.texte) ? null : lisDemande(m.texte); if (dem) { vus.delete(m.cle); vus.set(m.cle, { nom: m.nom, cle: m.cle, ...dem, avatar: m.d ? gardeAvatar(m.cle, m.d) : '' }); } }
  for (const f of [...vus.values()].slice(-6)) jeu.douane.entre(f); }   // les derniers vrais messages du chat (10 minutes) forment déjà la file
function mission(on) { if (!on) return jeu.finMission(); if (jeu.partEnMission(nomsRecents())) note('🏍️ Mission moto : départ !'); }
// Photos de profil : téléchargées ici (seulement depuis TikTok) pour pouvoir les imprimer sur le t-shirt.
const avatars = new Map(); let noAvatar = 0; const parUser = new Map();
function lienAvatar(d) {
  const u = d.user || d.sender || d, l = [u.profilePictureUrl, d.profilePictureUrl];
  for (const p of [u.profilePictureLarge, u.avatarLarge, u.profilePictureMedium, u.avatarMedium, u.profilePicture, u.avatarThumb]) if (p) l.push(...(p.urlList || p.urls || p.url || []));
  const ok = l.filter(x => { try { const o = new URL(x); return o.protocol === 'https:' && /(^|\.)(tiktokcdn(-[a-z]+)?|tiktok|ibyteimg|byteoversea)\.com$/.test(o.hostname); } catch { return false; } });
  return ok.find(x => /\.(jpe?g|png|webp)/.test(x)) || ok[0] || '';
}
function gardeAvatar(u, d) {
  const lien = lienAvatar(d); if (!lien) return ''; if (parUser.has(u)) return parUser.get(u);
  const id = 'a' + (++noAvatar), chemin = '/avatar/' + id; parUser.set(u, chemin);
  avatars.set(id, fetch(lien, { redirect: 'error', signal: AbortSignal.timeout(10000) }).then(async r => { const type = r.headers.get('content-type') || ''; if (!r.ok || !/^image\/(jpeg|png|webp)/.test(type)) throw 0; const b = Buffer.from(await r.arrayBuffer()); if (b.length > 3e6) throw 0; return { type, b }; }).catch(() => null));
  if (avatars.size > 200) avatars.delete(avatars.keys().next().value); return chemin;
}
// Un nouveau live ouvre un nouveau salon : si TikTok ne dit plus rien (même pas le nombre de spectateurs), on se rebranche, de moins en moins souvent.
let dernierSigne = 0, silences = 0, accroche = false, branche = 0, dejaVus = new DejaVus();
setInterval(() => { if (sansTikTok || !accroche || Date.now() - dernierSigne < Math.min(60000 * 2 ** silences, 300000)) return; silences++; etatTikTok(false, 'Aucun signe du live. Je me rebranche…'); brancheTikTok(); }, 5000);
async function brancheTikTok(force = false) {
  accroche = false;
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
  const plusTard = (ms) => { clearTimeout(essaiT); essaiT = setTimeout(() => brancheTikTok(), ms); };
  const si = fn => d => { if (c === connexion) try { dernierSigne = Date.now(); silences = 0; if (!tiktok.ok) etatTikTok(true, `Connecté au live de @${compte}`); fn(d); } catch (e) { console.error(e); } };
  c.on(WebcastEvent.CHAT, si(d => { if (dejaVus.neuf(d) && !(Date.now() - branche < 8000 && chat.some(m => m.cle === cleUser(d) && m.texte === texteChat(d).slice(0, 200)))) recuChat(d); }));
  c.on(WebcastEvent.GIFT, si(d => { if (!dejaVus.neuf(d)) return; const g = compteur.lire(d); recuCadeau(g.nom, cleUser(d), g.cadeau, g.pieces, g.nouveaux); }));
  c.on(WebcastEvent.MEMBER, si(d => { if (!bloques.has(cleUser(d))) arrive = pseudo(d); }));
  c.on(WebcastEvent.SHARE, si(d => { if (dejaVus.neuf(d)) recuPartage(d); }));
  c.on(WebcastEvent.LIKE, si(d => { const n = Math.min(50, Math.max(1, Number(d.likeCount ?? d.count) || 1)); jeu.mission?.bonus('like', '', n); jeu.sport?.like(n); jeu.douane?.like(n); }));
  c.on(WebcastEvent.ROOM_USER, si(d => { spectateurs = Number(d.viewerCount ?? d.total ?? 0) || 0; }));
  c.on(WebcastEvent.STREAM_END, si(() => { accroche = false; etatTikTok(false, 'Live terminé. Nouvel essai dans 20 s…'); plusTard(20000); }));
  c.on('disconnected', si(() => { if (accroche) { accroche = false; etatTikTok(false, 'Déconnecté de TikTok. Nouvel essai dans 10 s…'); plusTard(10000); } }));
  c.on('error', () => {});
  // TikTok garde l'ancien salon après un live : on demande d'abord si le live est ouvert. « Reconnecter TikTok » saute cette question.
  if (!force && await c.fetchIsLive().catch(() => true) === false) { if (c === connexion) { etatTikTok(false, `@${compte} n'est pas encore en direct. Je réessaie toutes les 20 secondes.`); plusTard(20000); } return; }
  if (c !== connexion) return;
  branche = Date.now();
  try { await c.connect(); if (c === connexion) { accroche = true; branche = dernierSigne = Date.now(); etatTikTok(false, `Branché à @${compte}, j'attends un signe du live…`); } }
  catch (e) { if (c === connexion) { etatTikTok(false, `En attente du live de @${compte}… (${String(e?.message || e).slice(0, 110)})`); plusTard(20000); } }
}

// ------------------------------------------------------------------ pages
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const COMMUNS = new Set(['/three.min.js', '/base3d.js', '/monde-usine.js', '/peinture.js', '/palette.js', '/monde-moto.js', '/monde-sport.js', '/monde-douane.js', '/nunito-900.woff2']);
const PC = { '/ecran.html': 'index.html', '/ecran.js': 'ecran.js', '/collegue.js': 'collegue.js', '/qrcode.js': 'qrcode.js' };
const PAGES_MAC = { ...PC, '/': 'index.html', '/collegue.html': 'collegue.html', '/casque.html': 'casque.html', '/casque.js': 'casque.js' };
const PAGES_CASQUE = { '/': 'casque.html', '/casque.js': 'casque.js' };
const PAGES_PC = { ...PC, '/': 'collegue.html' };
const page = (pages, local) => async (req, res) => {
  const chemin = new URL(req.url, 'http://x').pathname, non = () => { res.writeHead(404); res.end('Introuvable'); };
  try {
    if (chemin.startsWith('/avatar/')) { const a = await avatars.get(chemin.slice(8)); if (!a) return non(); res.writeHead(200, { 'Content-Type': a.type, 'Cache-Control': 'max-age=3600', 'X-Content-Type-Options': 'nosniff' }); return res.end(a.b); }
    if (chemin.startsWith('/mur/')) { const m = mur.find(x => x.f === chemin.slice(5)); if (!m) return non(); const b = await readFile(join(DOSSIER, m.f)); res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=86400' }); return res.end(b); }
    // l'écran du live envoie l'image finale : on garde chaque t-shirt dans le dossier t-shirts/
    if (local && req.method === 'POST' && chemin === '/garde') {
      if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(req.headers.origin || '')) return non();
      const u = new URL(req.url, 'http://x').searchParams, b = []; let t = 0; for await (const m of req) { t += m.length; if (t > 5e6) return non(); b.push(m); }
      const nom = String(u.get('nom') || 'inconnu').normalize('NFD').replace(/[^\w-]+/g, '-').slice(0, 30), d = new Date(), h = [d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()].map(x => String(x).padStart(2, '0')).join('-');
      const img = Buffer.concat(b); if (img.subarray(1, 4).toString() !== 'PNG') return non(); const f = `${h}_${nom}.png`; await writeFile(join(DOSSIER, f), img); if (!mur.some(m => m.f === f)) mur.push({ f, nom: String(u.get('nom') || '').slice(0, 20), note: null, real: 0, ...jeu.infosT.get(Number(u.get('id'))) }); changeMur(); res.writeHead(204); return res.end();
    }
    const f = pages[chemin] || (COMMUNS.has(chemin) && chemin.slice(1)); if (!f) return non();
    const c = await readFile(join(root, f)); res.writeHead(200, { 'Content-Type': mime[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); res.end(c);
  } catch { non(); }
};

// ------------------------------------------------------------------ connexions en direct
const clients = new Set();
let casques = 0;
const nb = (v, m = 6) => (Number.isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);
const quat = q => (Array.isArray(q) && q.length === 4 ? q.map(v => nb(v, 1)) : [0, 0, 0, 1]);
const pt = a => ({ x: nb(a[0]), y: nb(a[1]), z: nb(a[2]), q: quat(a.slice(3, 7)) });

const dessinComplet = d => ({ type: 'dessin', id: d.id, couleur: d.couleur, ops: d.ops, fini: d.fini, mains: d.mains });
// ce que le casque montre (rayons et palette), pour la fenêtre « Dans mon casque » de l'écran du live
const ent = (v, a, b) => (Number.isInteger(v) && v >= a && v <= b ? v : a);
function vueCasque(v) {
  const p = v.palette, t = p?.etat;
  return { type: 'vue', rayons: [0, 1].map(i => { const r = v.rayons?.[i]; return Array.isArray(r) && r.length === 8 ? r.map(x => nb(x)) : null; }),
    palette: t ? { survol: [0, 1].map(i => ent(p.survol?.[i], -1, 99)), etat: { outil: String(t.outil).slice(0, 10), couleur: /^#[0-9a-f]{6}$/i.test(t.couleur) ? t.couleur : '#111318', taille: ent(t.taille, 0, 2), onglet: ent(t.onglet, 0, 3), clavier: !!t.clavier, min: !!t.min, mot: String(t.mot || '').slice(0, 24), etampe: ent(t.etampe, 0, 99), pochoir: t.pochoir === 'u' ? 'u' : ent(t.pochoir, 0, 99) } } : null };
}
function recu(c, m) {
  if (m.type === 'retour') { if (c.role === 'ecran') { const { plan, vue, grand, casque, vr, pip, camera, camtexte, direct } = m, s = { type: 'retour', plan, vue, grand, casque, vr, pip, camera, camtexte, direct }; diffuseRole('apercu', s); auxCollegues(s); } return; }
  if (m.type === 'geant') { if (Array.isArray(m.tete) && Array.isArray(m.mains)) jeu.geant(Object.values(pt(m.tete)).flat(), [0, 1].map(i => (Array.isArray(m.mains[i]) ? [...Object.values(pt(m.mains[i])).flat(), m.mains[i][7] ? 1 : 0] : null))); const vue = m.vue && vueCasque(m.vue); if (vue) for (const e of clients) if (e.role === 'ecran' && e.ws.bufferedAmount < 100000) dit(e, vue); return; }
  const avant = jeu.dessin;
  switch (m.type) {
    case 'op': { const id = jeu.dessin.id, o = jeu.op(m.op); if (o) diffuse({ type: 'op', id, op: o }, c); else dit(c, dessinComplet(jeu.dessin)); return; }
    case 'annule': jeu.annule(); break;
    case 'vide': jeu.vide(); break;
    case 'couleur': jeu.couleur(String(m.c)); break;
    case 'decroche': jeu.decroche(m.main); return;
    case 'raccroche': jeu.raccroche(); return;
    case 'pose': jeu.pose(); break;
    case 'suivante': jeu.suivante(); break;
    case 'mission': mission(!!m.on); infos(); return;
    case 'sport': sport(m); infos(); return;
    case 'douane': douane(m.on); infos(); return;
    case 'verdict': jeu.douane?.verdict(!!m.oui, 'collegue'); infos(); return;
    case 'sortFile': jeu.douane?.enleve(Number(m.id)); infos(); return;
    case 'guide': jeu.mission?.dirige(m.x); return;
    case 'lance': if (c.role === 'casque' && Array.isArray(m.p) && Array.isArray(m.v) && m.p.length === 3 && m.v.length === 3) (jeu.sport || jeu.mission)?.lance(m.p.map(v => nb(v, 3)), m.v.map(v => nb(v, 25))); return;
    default: if (c.role === 'collegue') collegue(m); infos(); return;
  }
  if (avant !== jeu.dessin) diffuse(dessinComplet(avant));
  diffuse(dessinComplet(jeu.dessin)); infos();
}
function collegue(m) {
  switch (m.type) {
    case 'touche': jeu.touche(String(m.k)); break;
    case 'accepte': jeu.accepte(m.id); break;
    case 'refuse': jeu.refuse(m.id); break;
    case 'prend': if (jeu.actuelle) { const a = jeu.actuelle; jeu.actuelle = null; jeu.commandes.unshift(a); } jeu.prend(m.id); break;
    case 'realisme': jeu.realisme(m.id, m.n); break;
    case 'ajoute': { const t = String(m.texte || '').trim().slice(0, 70); if (t) jeu.commande({ nom: pseudo({ nickname: m.nom || 'Saint-Tabarnouche' }), cle: '', type: 'idee', texte: t, accepte: true }); break; }
    case 'annuleCommande': jeu.actuelle = null; jeu.suivante(); break;
    case 'cadeaux': branches = !!m.on; note(branches ? '🟢 Cadeaux branchés au jeu' : '⏸ Cadeaux débranchés du jeu'); break;
    case 'test': { const a = m.autre ? null : jeu.actuelle; recuCadeau(a ? a.nom : 'Un spectateur', a ? a.cle : 'test-autre', 'Essai', Math.max(1, Math.floor(Number(m.pieces)) || 1), 1); break; }   // même chemin qu'un vrai cadeau
    case 'murCache': { const x = mur.find(y => y.f === m.f); if (x) { x.cache = !!m.on; changeMur(); } break; }
    case 'testChat': recuChat({ user: { uniqueId: 'test-' + String(m.nom), nickname: m.nom }, comment: String(m.texte || '') }); break;
    case 'testSurprise': jeu.mission?.bonus('cadeau', 'Un spectateur', Math.max(1, Math.min(5000, Math.floor(Number(m.pieces)) || 200)), 'essai-' + Math.random()); break;   // la moto seulement : aucun point ajouté à l'usine
    case 'testDouane': jeu.douane?.cadeau('Un spectateur', Math.max(1, Math.min(5000, Math.floor(Number(m.pieces)) || 1))); break;   // la douane seulement : aucune pièce ajoutée à l'usine
    case 'testSport': jeu.sport?.cadeau('Un spectateur', Math.max(1, Math.min(5000, Math.floor(Number(m.pieces)) || 1))); break;   // le sport seulement : aucune pièce ajoutée à l'usine
    case 'testPartage': recuPartage({ user: { uniqueId: 'test-' + Math.random(), nickname: String(m.nom || 'Un spectateur') } }); break;
    case 'chatCasque': chatVisible = !chatVisible; break;
    case 'dire': aLouis(m.texte); break;
    case 'merci': { const x = mercis.find(y => y.i === m.i); if (x) { x.fait = !!m.on; auxCollegues(mercisMessage()); } break; }
    case 'idee': { const x = chat.find(y => y.i === m.i); if (x && !x.pris && !x.don) { x.pris = true; jeu.commande({ nom: x.nom, cle: x.cle, type: 'idee', texte: x.texte.slice(0, 70), accepte: true, avatar: gardeAvatar(x.cle, x.d || {}) }); auxCollegues(chatMessage()); } break; }
    case 'bloque': { const x = chat.find(y => y.i === m.i); if (!x) break; bloques.set(x.cle, { i: x.i, nom: x.nom }); jeu.douane?.retire(x.cle); for (const c of jeu.commandes.filter(c => c.cle === x.cle)) jeu.refuse(c.id); if (jeu.actuelle?.cle === x.cle) { jeu.actuelle = null; jeu.suivante(); } for (let i = chat.length; i--;) if (chat[i].cle === x.cle) chat.splice(i, 1); chatNeuf = []; auxCollegues(chatMessage()); auxCollegues(bloquesMessage()); break; }
    case 'debloque': for (const [k, b] of bloques) if (b.i === m.i) bloques.delete(k); auxCollegues(bloquesMessage()); break;
    case 'noms': for (const i of [1, 2]) if (typeof m[i] === 'string') jeu.noms[i] = m[i].trim().slice(0, 14).toUpperCase() || jeu.noms[i]; break;
    case 'robot': jeu.robot2 = !!m.on; break;
    case 'zero': jeu.zero(); diffuse(dessinComplet(jeu.dessin)); break;
    case 'reconnecter': etatTikTok(false, 'Reconnexion…'); if (!sansTikTok) brancheTikTok(true); break;
    case 'compte': { const n = nomCompte(m.nom); if (n && n !== compte) { compte = n; silences = 0; etatTikTok(false, 'Je cherche le live de @' + n + '…'); if (!sansTikTok) brancheTikTok(); } break; }
    case 'ecran': diffuse({ type: 'ecran', action: String(m.action) }); break;
  }
}
const dit = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
function diffuse(o, sauf) { const s = JSON.stringify(o); for (const c of clients) if (c !== sauf) dit(c, s); }
function diffuseRole(role, o) { const s = JSON.stringify(o); for (const c of clients) if (c.role === role) dit(c, s); }
function infos() {
  const ips = adresses();
  const s = JSON.stringify({ type: 'infos', chatVisible, tiktok, branches, spectateurs, casques, compte, noms: jeu.noms, robot: jeu.robot2, douane: jeu.douane?.liste() || null, commandes: jeu.commandes.map(({ cle, ...c }) => c), casque: ips.map(i => `https://${i}:${PORT_CASQUE}`), pc: ips.map(i => `http://${i}:${PORT_PC}/?cle=${CLE}`), journal });
  for (const c of clients) if (c.role === 'collegue') dit(c, s);
}
function sockets(serveur, local, avecCle) {
  const wss = new WebSocketServer({ server: serveur, maxPayload: local ? 262144 : 16384 });
  wss.on('connection', (ws, req) => {
    // refuse les pages d'autres sites qui essaieraient de parler au jeu
    let ok = false; try { const o = new URL(req.headers.origin); ok = o.host === req.headers.host && (!local || ['localhost', '127.0.0.1'].includes(o.hostname)); } catch {}
    const q = new URL(req.url, 'http://x').searchParams; if (avecCle && q.get('cle') !== CLE) ok = false;
    if (!ok) return ws.close(4001, 'refus');
    const c = { ws, local, role: avecCle ? (q.get('role') === 'apercu' ? 'apercu' : 'collegue') : q.get('role') || '' };
    if (!local && !avecCle) c.role = 'casque';
    clients.add(c);
    for (const d of jeu.dessins.values()) dit(c, dessinComplet(d)); dit(c, murMessage()); if (c.role === 'casque') dit(c, casqueMessage()); if (c.role === 'collegue') { dit(c, chatMessage()); dit(c, mercisMessage()); dit(c, bloquesMessage()); }
    const compte = d => { if (c.role === 'casque') casques += d; jeu.collegueBranche = [...clients].some(x => x.role === 'collegue'); infos(); if (c.role === 'ecran' || c.role === 'apercu') diffuseRole('ecran', { type: 'apercu', n: [...clients].filter(x => x.role === 'apercu').length }); };
    compte(1);
    ws.on('message', (b, image) => { if (image) { if (c.role === 'ecran') for (const a of clients) if (a.role === 'apercu' && a.ws.readyState === 1 && a.ws.bufferedAmount < 200000) a.ws.send(b, { binary: true }); return; } if (c.role === 'apercu') return; try { recu(c, JSON.parse(b)); } catch {} });
    ws.on('close', () => { clients.delete(c); if (c.role === 'casque') jeu.raccroche(); compte(-1); });
    ws.on('error', () => {});
  });
}

// ------------------------------------------------------------------ la partie est gardée dans etat.json : un redémarrage reprend où on était (moins de 3 h)
const F_ETAT = join(root, 'etat.json'); let dernierEtat = '';
try { const e = JSON.parse(readFileSync(F_ETAT, 'utf8')); if (Date.now() - e.quand < 3 * 3600e3 && jeu.restaure(e.jeu)) { branches = e.branches !== false; if (!process.argv[2] || e.change) compte = nomCompte(e.compte) || compte; mercis.push(...(e.mercis || [])); noMerci = Math.max(0, ...mercis.map(m => m.i)); for (const [k, b] of e.bloques || []) bloques.set(k, b); chat.push(...(e.chat || []).filter((m, i, l) => m.don || l.findIndex(x => x.cle === m.cle && x.texte === m.texte) === i)); dejaVus = new DejaVus(e.vus); noChat = Math.max(0, ...[...bloques.values(), ...chat].map(b => b.i)); console.log('   Partie reprise où elle était.'); } } catch {}
function garde() { const s = JSON.stringify({ jeu: jeu.sauve(), branches, compte, change: compte !== nomCompte(process.argv[2]), mercis, bloques: [...bloques], chat: chat.slice(-60).map(({ d, ...m }) => m), vus: dejaVus.liste() }); if (s === dernierEtat) return; dernierEtat = s; writeFileSync(F_ETAT + '.tmp', `{"quand":${Date.now()},${s.slice(1)}`); renameSync(F_ETAT + '.tmp', F_ETAT); }
setInterval(() => { try { garde(); } catch (e) { console.error(e); } }, 3000); for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => { try { garde(); } catch {} process.exit(0); });

// ------------------------------------------------------------------ boucle du jeu : 60 pas/s, 20 images/s
let avant = performance.now(), reste = 0, tour = 0;
setInterval(() => {
  const n = performance.now(); reste = Math.min(0.2, reste + (n - avant) / 1000); avant = n;
  while (reste >= 1 / 60) { jeu.pas(1 / 60); reste -= 1 / 60; tour++; }
  if (tour >= 3) { tour = 0; if (jeu.redessine) { jeu.redessine = false; diffuse(dessinComplet(jeu.dessin)); } if (jeu.finiNeuf) { jeu.finiNeuf = false; const { id, fini, mains } = jeu.dessin; diffuse({ type: 'fini', id, fini, mains }); } const s = JSON.stringify({ ...jeu.image(), branches }); for (const c of clients) if (c.ws.bufferedAmount < 100000) dit(c, s); }
}, 8);
setInterval(infos, 3000);

// ------------------------------------------------------------------ départ
function ecoute(s, port, hote) {
  s.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Le port ${port} est déjà pris : ferme l'ancienne fenêtre du jeu.` : e); process.exit(1); });
  s.listen(port, hote);
}
const mac = http.createServer(page(PAGES_MAC, true)); sockets(mac, true); ecoute(mac, PORT, '127.0.0.1');
const pc = http.createServer(page(PAGES_PC)); sockets(pc, false, true); ecoute(pc, PORT_PC);
try { const cas = https.createServer(certificat(), page(PAGES_CASQUE)); sockets(cas, false); ecoute(cas, PORT_CASQUE); }
catch (e) { console.error('⚠️  Page du casque impossible à ouvrir :', e.message); }

const ip = adresses()[0] || 'ADRESSE-DU-MAC';
console.log(`\n👕  L'usine à t-shirts de Saint-Tabarnouche est prête\n
   Écran du live        http://localhost:${PORT}/
   Poste du collègue    http://localhost:${PORT}/collegue.html
   Meta Quest           https://${ip}:${PORT_CASQUE}
   Autre ordinateur     http://${ip}:${PORT_PC}/?cle=${CLE}\n`);
if (sansTikTok) etatTikTok(false, 'Lancé sans TikTok'); else brancheTikTok();
