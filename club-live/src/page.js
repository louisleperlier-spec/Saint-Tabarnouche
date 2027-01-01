// Le doorman sur le téléphone seul : le jeu roule dans la page, le live arrive par Euler Stream.
import { pseudo, cleUser, texteChat, DejaVus, CompteurCadeaux } from '../../train-live/tiktok.mjs';
import { Club, REGLAGES } from './regles.mjs'; import { REPLIQUES } from './repliques.mjs'; import { Scene } from './scene.js'; import * as SON from './son.js'; import { brancheMusique, brancheSons, aMesSons } from '../../course-live/src/ma-musique.js'; import { graine } from './client.js';
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const lire = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const S = lire('club-reglages', { son: true, musique: true, voix: true, lecture: true, tour: 0, bloques: [] }), garder = () => { ecrire('club-reglages', S); SON.regle(S); }; SON.regle(S);
const CFG = lire('stfolie-conn', { user: 'saint.tabarnouche', key: '' }); // la même connexion que le train et Mémé tricote
const gardee = lire('club-partie', {}); let essai = false, parti = false, club = new Club({ reprise: gardee.t && Date.now() - gardee.t < 3 * 3600e3 ? gardee.p : null });
const sauver = () => { if (parti && !essai) ecrire('club-partie', { t: Date.now(), p: club.sauve() }); }; setInterval(sauver, 10000); addEventListener('pagehide', sauver);
const scene = new Scene($('toile')); scene.impact = n => SON.bruits[n]?.();

// ---- sens de l'image
function sens() { const a = matchMedia('(pointer: coarse)').matches && innerWidth > innerHeight ? (window.orientation ?? screen.orientation?.angle ?? 90) : 0; return (((S.tour || 0) - a) % 360 + 360) % 360; }
function tourner() { const w = innerWidth, h = innerHeight, q = sens(), c = q % 180 !== 0, s = $('scene').style, W = c ? h : w, H = c ? w : h; s.width = W + 'px'; s.height = H + 'px'; s.transform = q === 90 ? `translateX(${w}px) rotate(90deg)` : q === 180 ? `translate(${w}px,${h}px) rotate(180deg)` : q === 270 ? `translateY(${h}px) rotate(-90deg)` : ''; $('hud').style.setProperty('--haut', W < H && H < screen.height * 0.9 && matchMedia('(pointer: coarse)').matches ? '7%' : '13%'); $('cadeaux').hidden = !club.cadeaux; const bas = ($('haut').offsetTop + $('haut').offsetHeight) / H; $('hud').style.setProperty('--bas', bas * 100 + 1.2 + '%'); scene.taille(W, H, bas); }
addEventListener('resize', tourner); addEventListener('orientationchange', () => setTimeout(tourner, 250)); tourner();

// ---- ce qui arrive du live
let vus = new DejaVus(), compteur = new CompteurCadeaux();
const photo = d => { const u = d.user || d, p = u.profilePictureMedium || u.profilePicture || u.avatarThumb || {}, x = [].concat(p.urls || p.url || p.urlList || []); return String(x.find(y => /^https:/.test(y)) || ''); };
function recu(type, d) {
  if (!vus.neuf(d)) return; const cle = cleUser(d), nom = pseudo(d); if (S.bloques.includes(cle)) return;
  if (type === 'chat') club.chat(cle, nom, texteChat(d), photo(d)); if (type === 'like') club.jaime(Number(d.likeCount ?? d.count) || 1); if (type === 'follow') club.abonne(cle, nom, photo(d)); if (type === 'share') club.partage(cle, nom);
  if (type === 'gift') { const g = compteur.lire(d); if (g.nouveaux > 0) club.cadeau(cle, nom, g.pieces, g.nouveaux, photo(d)); }
}
function euler(m) { // { messages: [{ type: 'WebcastChatMessage', data }] }
  if (!m || typeof m !== 'object') return; if (Array.isArray(m.messages)) return m.messages.forEach(euler); const d = m.data; if (!d || typeof d !== 'object') return; const t = String(m.type || '').replace(/^Webcast/, '').replace(/Message$/, '').toLowerCase();
  if (['chat', 'gift', 'like'].includes(t)) return recu(t, d); if (t !== 'social') return; const c = String(d.common?.displayText?.key || d.event?.eventDetails?.displayType || d.displayType || ''); if (/follow/.test(c)) recu('follow', d); else if (/share/.test(c)) recu('share', d);
}
const POURQUOI = { 4404: "ton live n'est pas encore commencé", 4401: 'la clé Euler est refusée', 4403: "la clé Euler n'a pas la permission", 4429: 'trop de connexions ouvertes avec cette clé (ferme le train et Mémé tricote)', 4400: 'le pseudo est invalide', 4005: 'le live est terminé', 4006: 'aucun message depuis un moment', 4500: 'TikTok a coupé la connexion', 4555: 'connexion trop longue' };
let ws = null, gen = 0, ouvertA = 0, minuterie = 0; const etat = (c, t) => { $('dot').className = c; $('etat-tk').textContent = t; };
function brancher() {
  clearTimeout(minuterie); const n = ++gen; try { ws?.close(); } catch {} ws = null; if (essai) return etat('', "Essai : du faux monde, rien n'est branché. Recharge la page pour ton vrai live."); if (!CFG.key) return etat('', "Pas de clé Euler : le chat TikTok n'est pas branché."); etat('wait', `Connexion au live de @${CFG.user}…`);
  ouvertA = 0; ws = new WebSocket('wss://ws.eulerstream.com?' + new URLSearchParams({ uniqueId: CFG.user, apiKey: CFG.key })); ws.onopen = () => { if (n !== gen) return; ouvertA = Date.now(); etat('wait', 'Connecté à Euler, en attente du live…'); };
  ws.onmessage = e => { if (n !== gen || typeof e.data !== 'string') return; try { euler(JSON.parse(e.data)); etat('ok', `Branché au live de @${CFG.user}`); } catch (x) { console.warn(x); } };
  ws.onclose = e => { if (n !== gen) return; const fatal = [4400, 4401, 4403].includes(e.code), s = e.code === 4429 ? 60 : ouvertA && Date.now() - ouvertA > 20000 ? 2 : 15; etat(e.code === 4404 ? 'wait' : '', `Pas branché : ${POURQUOI[e.code] || `connexion perdue (${e.code})`}${fatal ? '. Vérifie plus bas.' : `. Nouvel essai dans ${s} s.`}`); if (!fatal) minuterie = setTimeout(brancher, s * 1000); };
}

// ---- l'écran
// Les prix viennent de la liste de cadeaux TikTok lue le 16 décembre ; c'est la valeur en pièces qui compte, donc un autre cadeau du même prix marche aussi.
const LISTE = [[1, '🌹', 'Rose', 'Passe en premier', 'devant'], [REGLAGES.ENTRER_ENSEIGNE, '💗', 'Petit cœur', "Ton nom sur l'enseigne", 'enseigne'], [REGLAGES.GARANTIE, '🍩', 'Beigne', 'Entrée garantie', 'garantie'], [REGLAGES.MOIS, '🎉', 'Confettis', 'Client du mois', 'mois'], [REGLAGES.BOSS, '🌌', 'Galaxie', 'Boss 5 minutes', 'boss']];
const icone = v => LISTE.filter(x => (v || 1) >= x[0]).at(-1)[1];
$('cadeaux').replaceChildren(...LISTE.map(([, i, n, t, e]) => { const li = document.createElement('li'), b = document.createElement('b'), k = document.createElement('i'), s = document.createElement('span'); li.dataset.e = e; k.textContent = i; b.append(k, n); s.textContent = t; li.append(b, s); return li; }));
const minutes = {}; const montre = (id, s) => { $(id).hidden = false; $(id).style.animation = 'none'; void $(id).offsetWidth; $(id).style.animation = ''; clearTimeout(minutes[id]); if (s) minutes[id] = setTimeout(() => { $(id).hidden = true; }, s * 1000); };
const texte = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; };
let enseigneFin = 0, enseigneVue = '', moisVu = null, titre = 0, titreT = 0, grosFin = 0;
const TITRES = ['Pourquoi tu rentrerais ?', 'Écris ta raison !', 'Gros-Gilles décide', "Abonné = t'avances"];
function enseigne(t) { const nom = t < enseigneFin ? enseigneNom : club.enseigne, k = club.portes > 0 ? '*' + (scene.decor.artifice > 0) : nom; if (k === enseigneVue) return; enseigneVue = k; const c = ['#ff4f8b', '#ff8a1f', '#1fc7d9', '#8f5bff', '#27b85a']; if (club.portes > 0) scene.decor.neon.dessine(scene.decor.artifice > 0 ? String(anneeNeuve) : 'PORTES OUVERTES', scene.decor.artifice > 0 ? 'BONNE ANNÉE' : 'CLUB TABARNOUCHE', '#ff4f8b'); else if (nom) scene.decor.neon.dessine(nom, 'CLUB TABARNOUCHE', c[Math.floor(graine(nom)() * c.length)]); else scene.decor.neon.dessine(); }
let enseigneNom = ''; const EFFET = { devant: 'Tu passes en premier !', enseigne: "Ton nom est sur l'enseigne !", garantie: 'Entrée garantie !', mois: 'Client du mois !', boss: "T'es le boss pour 5 minutes !" };
function gros(t, un, s) { const g = $('gros'); g.textContent = t; g.className = un ? 'un va' : 'va'; g.hidden = false; g.style.animation = 'none'; void g.offsetWidth; g.style.animation = ''; grosFin = horloge + s; }
function evt(e) {
  if (e.type === 'replique') { e.d = SON.dit(e.id) || REPLIQUES[e.id].d; $('bulle').hidden = true; texte0('replique', REPLIQUES[e.id].texte); montre('replique', e.d + 0.7); }
  if (e.type === 'arrive') { $('bulle').hidden = true; $('replique').hidden = true; SON.bruits.toc(); }
  if (e.type === 'parle') { const c = e.client, im = $('b-photo'); $('b-nom').querySelector('b').textContent = c.nom; $('b-tag').textContent = c.garanti ? 'Entrée garantie' : c.cadeau ? icone(c.pieces) + ' Passe en premier' : c.abonne ? 'Abonné' : ''; $('b-texte').textContent = c.texte; im.hidden = true; im.onload = () => { im.hidden = false; }; im.onerror = () => { im.hidden = true; }; im.referrerPolicy = 'no-referrer'; if (c.photo) im.src = c.photo; else im.removeAttribute('src'); $('replique').hidden = true; montre('bulle'); SON.lis(c.texte, graine(c.cle)()); }
  if (e.type === 'entre') { $('bulle').hidden = true; if (!club.portes) { tampon('Tu rentres !', 'oui'); } SON.bruits.oui(); enseigneNom = e.nom; enseigneFin = horloge + 7; }
  if (e.type === 'recale') { $('bulle').hidden = true; tampon('Dehors !', 'non'); SON.bruits.non(); if (e.comment === 'boule') SON.bruits.roule(); }
  if (e.type === 'cadeau') { texte0('merci', `Merci ${e.nom} !\n${EFFET[e.effet]}`); montre('merci', 3.2); SON.don(); const li = document.querySelector(`#cadeaux [data-e="${e.effet}"]`); li?.classList.add('on'); setTimeout(() => li?.classList.remove('on'), 3200); if (e.effet === 'boss' || ['vide', 'arrive'].includes(club.phase) && (e.effet === 'mois' || !aMesSons())) club.dire(e.effet === 'boss' ? 'boss' : e.effet === 'mois' ? 'mois' : club.varie(['cadeau1', 'cadeau2'])); if (e.v >= 100) scene.decor.confettis(0, 3, 2); }
  if (e.type === 'abonne') { texte0('merci', `Bienvenue ${e.nom} !\nT'avances dans la file`); montre('merci', 2.4); }
  if (e.type === 'colere') { $('bulle').hidden = true; SON.bruits.colere(); gros("Y'est fâché !", false, 3); }
  if (e.type === 'portes') { if (scene.decor.artifice <= 0) { gros('Portes\nouvertes !', false, 3.2); club.dire('portes'); } scene.decor.confettis(0, 3, 2); SON.bruits.cadeau(); }
  if (e.type === 'minuit') { club.dire('minuit'); SON.bruits.feux(); }
  if (e.type === 'boss-fin') { texte0('merci', `Merci boss ${e.nom} !`); montre('merci', 3); }
  scene.evt(e, club);
}
const texte0 = (id, t) => { const p = $(id).querySelector('p') || $(id); p.style.whiteSpace = 'pre-line'; p.textContent = t.replace(/ ([!?:])/g, '\u00a0$1'); };
function tampon(t, c) { const x = $('tampon'); x.textContent = t; x.className = c; montre('tampon', 2.1); }
// ---- le décompte de minuit : le 31 décembre seulement, à l'heure du téléphone
let essaiMinuit = 0, sonne = 0, anneeNeuve = new Date().getFullYear() + 1;
function minuit() {
  if (!parti) return;
  const d = new Date(), f = essaiMinuit || (d.getMonth() === 11 && d.getDate() === 31 ? new Date(d.getFullYear() + 1, 0, 1).getTime() : 0), r = f ? Math.ceil((f - d.getTime()) / 1000) : -1; const p = $('minuit'); if (f) anneeNeuve = essaiMinuit ? (d.getMonth() === 0 ? d.getFullYear() : d.getFullYear() + 1) : new Date(f).getFullYear();
  if (attendu && !f && !essaiMinuit) { feter(); } attendu = !!f && !essaiMinuit; p.hidden = r <= 0; club.compteARebours = r > 0 && r <= 10; if (r <= 0) { if (essaiMinuit) { essaiMinuit = 0; feter(); } return; }
  const h = Math.floor(r / 3600), m = Math.floor(r / 60) % 60, s = r % 60; texte('minuit', `${anneeNeuve} dans ${h ? `${h} h ${String(m).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`}`); if (r <= 10 && r !== sonne) { sonne = r; gros(String(r), true, 1.1); SON.bruits.tic(r <= 3 ? 1175 : 880); }
}
let attendu = false; function feter() { sonne = 0; scene.decor.artifice = 90; club.minuit(); gros(`Bonne année ${anneeNeuve} !`, false, 7); }
let horloge = 0, avant = 0, lent = 0, imgs = 0, hudT = 0;
function hud() {
  texte('n-oui', String(club.entres)); texte('n-non', String(club.recales)); const a = club.agacement, col = club.phase === 'colere'; $('h-b').style.transform = `scaleX(${a / 100})`; $('humeur').className = col ? 'rouge' : a > 65 && !(club.portes > 0) ? 'chaud' : ''; texte('h-t', col ? "Y'est fâché !" : club.portes > 0 ? "Y'est en party !" : a > 65 ? "Y'est à boutte" : a > 35 ? 'Ça commence à chauffer' : 'De bonne humeur');
  const po = club.portes > 0; $('c-b').style.transform = `scaleX(${po ? club.portes / REGLAGES.PORTES : club.coups / REGLAGES.COUPS})`; texte('c-t', po ? `Portes ouvertes ${Math.ceil(club.portes)} s` : club.boss ? `Boss ${club.boss.nom}, encore ${Math.floor(club.boss.reste / 60)}:${String(Math.floor(club.boss.reste % 60)).padStart(2, '0')}` : `${club.coups}/${REGLAGES.COUPS} coups de panache`);
  const f = club.file.slice(0, 3), k = f.map(x => x.nom + (x.pieces || '')).join('|'); if ($('f-l').dataset.k !== k) { $('f-l').dataset.k = k; $('f-l').replaceChildren(...f.map(x => { const i = document.createElement('i'); i.textContent = (x.cadeau ? icone(x.pieces) + ' ' : '') + x.nom; if (x.cadeau) i.className = 'c'; return i; })); } $('file').hidden = !f.length; texte('f-n', club.file.length > 3 ? `+${club.file.length - 3}` : '');
  $('pouces').hidden = !(club.manuel && ['parle', 'juge'].includes(club.phase)); enseigne(horloge);
  if (club.mois !== moisVu) { moisVu = club.mois; scene.decor.mois.dessine(club.mois?.nom); } if (horloge > grosFin) $('gros').hidden = true; if (horloge - titreT > 6) { titreT = horloge; titre++; } texte('titre', club.portes > 0 ? 'Tout le monde rentre !' : col ? 'Tapote l’écran !' : club.boss ? 'Boss, écris OUI ou NON' : TITRES[titre % TITRES.length]); minuit();
}
function image(t) {
  requestAnimationFrame(image); const brut = Math.min(200, t - avant), dt = Math.min(0.05, brut / 1000); avant = t; if (document.hidden) return; horloge += dt; imgs++; lent += brut; if (imgs === 90) { if (!Q.has('fixe')) scene.qualite(lent / 90); imgs = 0; lent = 0; }
  if (parti) { club.pas(club.pause ? 0 : dt); while (club.evts.length) evt(club.evts.shift()); SON.battre(club.portes > 0 || club.phase === 'verdict-oui'); } scene.pas(club.pause ? 0 : dt, club); if ((hudT -= dt) <= 0) { hudT = 0.1; hud(); }
}
club.retient = SON.parleEncore; Promise.all([document.fonts.load('400 40px "Bowlby One"'), document.fonts.load('700 40px "Barlow Condensed"')]).finally(() => { tourner(); enseigneVue = '?'; scene.decor.mois.dessine(club.mois?.nom); moisVu = club.mois; requestAnimationFrame(image); });

// ---- faux monde pour essayer (jamais pendant un vrai live)
const FAUX = [['Mimi_18', "J'apporte une poutine extra fromage"], ['gab.qc', "Laisse-moi rentrer svp, j'ai frette"], ['Kev', 'Tasse-toi le gros'], ['LéaTremblay', "J'viens fêter la nouvelle année"], ['jo_hockey', "J'ai mes patins pis mon bâton de hockey"], ['Sam', "J'suis tout seul à soir"], ['danse_avec_eve', 'Je sais danser la gigue'], ['TiGuy', 'Je te donne 20 piasses'], ['Noah', 'Mes chums sont déjà en dedans'], ['Zoé', "je t'aime Gros-Gilles"], ['Alex', "J'ai une manette de trop"], ['MaudeB', "Parce que j'suis la plus drôle de la file"]];
let ff = 0; const faux = () => { const [n, t] = FAUX[ff++ % FAUX.length]; club.chat('demo-' + n, n, t); };

// ---- départ et réglages
let veille = null; async function allume() { try { if (navigator.wakeLock && !veille) { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release', () => { veille = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { SON.tais(); return sauver(); } if (!parti) return; allume(); SON.reveille(); if (!essai && CFG.key && (!ws || ws.readyState > 1)) brancher(); }); $('scene').addEventListener('pointerdown', () => { if (parti) { SON.reveille(); allume(); } });
const compte = v => v.trim().replace(/^@/, '').replace(/^.*tiktok\.com\/@/, '').split(/[/?]/)[0]; $('dUser').value = CFG.user; if (CFG.key) { $('dCle').value = CFG.key; $('cle-note').textContent = 'Ta clé est déjà là.'; } if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('installer').remove();
function partir() { parti = true; $('depart').remove(); SON.reveille(); MUS.reprend(); SONS.reprend(); allume(); brancher(); }
$('dGo').onclick = () => { CFG.user = compte($('dUser').value) || CFG.user; CFG.key = $('dCle').value.trim(); ecrire('stfolie-conn', CFG); partir(); if (!CFG.key) ouvrir(true); };
$('dDemo').onclick = () => { essai = true; club = new Club(); club.retient = SON.parleEncore; partir(); for (let i = 0; i < 4; i++) faux(); setInterval(() => { if (club.file.length < 5) faux(); club.jaime(6); }, 3500); };
const SONS = brancheSons({ contexte: () => { SON.reveille(); return SON.contexte(); }, essaie: i => SON.don(i) });
const MUS = brancheMusique({ SON, reveille: SON.reveille, choisie: () => { S.musique = true; garder(); if (parti) boutons(); }, revenue: 'Le beat du club est revenu.' });
let liste = '', suivi = 0; function boutons() {
  const b = (id, t, on) => { $(id).textContent = t; $(id).classList.toggle('on', !!on); }; b('bCalme', club.cadeaux ? 'Cacher les cadeaux' : 'Remettre les cadeaux', !club.cadeaux); b('bPause', club.pause ? 'Repartir' : 'Pause', club.pause); b('bManuel', club.manuel ? 'Qui décide : toi' : 'Qui décide : Gros-Gilles', club.manuel); b('bVoix', `Voix de Gilles : ${S.voix ? 'oui' : 'non'}`); b('bLecture', `Lire les phrases : ${S.lecture ? 'oui' : 'non'}`); b('bMusique', `Musique : ${S.musique ? 'oui' : 'non'}`); b('bSon', `Bruits : ${S.son ? 'oui' : 'non'}`);
  const l = [club.client, ...club.file].filter(Boolean).slice(0, 30), c = JSON.stringify(l.map(x => [x.cle, x.texte])); if (c === liste) return; liste = c; $('liste').replaceChildren(...(l.length ? l.map(x => { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = `${x.nom} : ${x.texte}`; li.append(s); for (const [t, f] of [['Enlever', () => {}], ['Bloquer', () => { S.bloques.push(x.cle); garder(); }]]) { const k = document.createElement('button'); k.textContent = t; k.onclick = () => { f(); club.retire(x.cle); if (!club.client) $('bulle').hidden = true; boutons(); }; li.append(k); } return li; }) : [Object.assign(document.createElement('li'), { textContent: 'Personne pour le moment.' })]));
}
function ouvrir(v) { $('panneau').hidden = !v; clearInterval(suivi); if (v) { $('pUser').value = CFG.user; $('pCle').value = CFG.key; boutons(); suivi = setInterval(boutons, 1000); } } $('gear').onclick = () => { if (parti) ouvrir($('panneau').hidden); }; $('bFermer').onclick = () => ouvrir(false);
const clic = (id, f) => { $(id).onclick = () => { f(); boutons(); }; }; clic('bCalme', () => { club.calme(); tourner(); }); clic('bPause', () => { club.pause = !club.pause; }); clic('bManuel', () => { club.manuel = !club.manuel; }); clic('bTour', () => { S.tour = ((S.tour || 0) + 90) % 360; garder(); tourner(); }); for (const [i, k] of [['bVoix', 'voix'], ['bLecture', 'lecture'], ['bMusique', 'musique'], ['bSon', 'son']]) clic(i, () => { S[k] = !S[k]; garder(); });
clic('bPortes', () => club.ouvre(REGLAGES.PORTES)); clic('bMinuit', () => { essaiMinuit = Date.now() + 12000; ouvrir(false); }); clic('bNeuf', () => { Object.assign(club, { entres: 0, recales: 0, coups: 0, agacement: 15, enseigne: '', mois: null, boss: null, portes: 0, file: [] }); }); $('p-oui').onclick = () => club.decide(true); $('p-non').onclick = () => club.decide(false);
$('bReco').onclick = () => { CFG.user = compte($('pUser').value) || CFG.user; CFG.key = $('pCle').value.trim(); ecrire('stfolie-conn', CFG); brancher(); };
let no = 0; const T = () => { const n = no++ % 6 + 1; return ['test' + n, `TEST ${n}`]; }; for (const [t, f] of [['Une phrase', () => club.chat(...T(), FAUX[ff++ % FAUX.length][1])], ["J'aime", () => club.jaime(30)], ['Abonné', () => club.abonne(...T())], ['Fâché', () => { club.agacement = 100; }], ...[1, 10, 30, 100, 1000].map(p => [`Cadeau ${p}`, () => club.cadeau(...T(), p)])]) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; $('essais').append(b); }
window.CLUB = { get club() { return club; }, scene, euler, brancher, image };
if (Q.has('demo')) $('dDemo').click();
