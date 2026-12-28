// Le train sur le téléphone seul : la partie roule dans la page, le live arrive par Euler Stream.
import { jouerIci, faussesGens, plan, mesurer } from './ecran.js';
import { Train, REGLAGES } from './train.mjs';
import { Live } from './evenements.mjs';
import { reveille, coupe } from './son.js';

const $ = id => document.getElementById(id);
const lire = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const S = lire('train-reglages', { son: true, tour: 0 }), garder = () => ecrire('train-reglages', S);
const CFG = lire('stfolie-conn', { user: 'saint.tabarnouche', key: '' });   // la même connexion que folie.html et meme.html
REGLAGES.MAX_GENS = 3000;

// ---- la partie : reprise si la page a été fermée il y a moins de 3 heures
const gardee = lire('train-partie', {}); let essai = false;
const nouveau = (carnet, reprise) => new Train({ carnet, reprise });
let jeu = nouveau(lire('train-carnet', {}), gardee.t && Date.now() - gardee.t < 3 * 3600e3 ? gardee.p : null), live = new Live(jeu);
if (jeu.calme) live.cadeauxActifs = false;
jeu.pause = true; jouerIci(jeu);
let parti = false; const sauver = () => { if (!parti || essai) return; ecrire('train-carnet', jeu.carnet); ecrire('train-partie', { t: Date.now(), p: jeu.sauve() }); };
setInterval(sauver, 10000); addEventListener('pagehide', sauver);

// ---- sens de l'image : la page reste debout par rapport au téléphone ; « Tourner l'image » redresse un live diffusé sur le côté
function sens() { const a = matchMedia('(pointer: coarse)').matches && innerWidth > innerHeight ? (window.orientation ?? screen.orientation?.angle ?? 90) : 0; return (((S.tour || 0) - a) % 360 + 360) % 360; }
function tourner() {
  const w = innerWidth, h = innerHeight, q = sens(), couche = q % 180 !== 0, s = $('scene').style; s.width = (couche ? h : w) + 'px'; s.height = (couche ? w : h) + 'px';
  s.transform = q === 90 ? `translateX(${w}px) rotate(90deg)` : q === 180 ? `translate(${w}px,${h}px) rotate(180deg)` : q === 270 ? `translateY(${h}px) rotate(-90deg)` : ''; mesurer();
}
addEventListener('resize', tourner); addEventListener('orientationchange', () => setTimeout(tourner, 250)); tourner();

// ---- connexion
const POURQUOI = { 4404: "ton live n'est pas encore commencé", 4401: 'la clé Euler est refusée', 4403: "la clé Euler n'a pas la permission", 4429: 'trop de connexions ouvertes avec cette clé (ferme Mémé tricote)', 4400: 'le pseudo est invalide', 4005: 'le live est terminé', 4006: 'aucun message depuis un moment', 4500: 'TikTok a coupé la connexion', 4555: 'connexion trop longue' };
let ws = null, gen = 0, ouvertA = 0, minuterie = 0; const etat = (c, t) => { $('dot').className = c; $('etat-tk').textContent = t; };
function brancher() {
  clearTimeout(minuterie); const n = ++gen; try { ws?.close(); } catch {} ws = null;
  if (essai) return etat('', "Essai : du faux monde, rien n'est branché. Recharge la page pour ton vrai live.");
  if (!CFG.key) return etat('', "Pas de clé Euler : le chat TikTok n'est pas branché.");
  etat('wait', `Connexion au live de @${CFG.user}…`);
  ouvertA = 0; ws = new WebSocket('wss://ws.eulerstream.com?' + new URLSearchParams({ uniqueId: CFG.user, apiKey: CFG.key }));
  ws.onopen = () => { if (n !== gen) return; ouvertA = Date.now(); etat('wait', 'Connecté à Euler, en attente du live…'); };
  ws.onmessage = e => { if (n !== gen || typeof e.data !== 'string') return; try { live.euler(JSON.parse(e.data)); etat('ok', `Branché au live de @${CFG.user}`); } catch (x) { console.warn(x); } };
  ws.onclose = e => { if (n !== gen) return; const fatal = [4400, 4401, 4403].includes(e.code), s = e.code === 4429 ? 60 : ouvertA && Date.now() - ouvertA > 20000 ? 2 : 15; // une coupure en plein live se rebranche tout de suite
    etat(e.code === 4404 ? 'wait' : '', `Pas branché : ${POURQUOI[e.code] || `connexion perdue (${e.code})`}${fatal ? '. Vérifie plus bas.' : `. Nouvel essai dans ${s} s.`}`); if (!fatal) minuterie = setTimeout(brancher, s * 1000); };
}
let veille = null;
async function allume() { try { if (navigator.wakeLock && !veille) { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release', () => { veille = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) return sauver(); if (!parti) return; allume(); reveille(); if (!essai && CFG.key && (!ws || ws.readyState > 1)) brancher(); });
$('scene').addEventListener('pointerdown', () => { if (parti) { reveille(); allume(); } });

// ---- départ
const compte = v => v.trim().replace(/^@/, '').replace(/^.*tiktok\.com\/@/, '').split(/[/?]/)[0];
$('dUser').value = CFG.user; if (CFG.key) { $('dCle').value = CFG.key; $('cle-note').textContent = 'Ta clé est déjà là.'; }
if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('installer').remove();
function partir() { parti = true; $('depart').remove(); reveille(); coupe(!S.son); jeu.pause = false; if (!jeu.d) jeu.evt('depart'); allume(); brancher(); }
$('dGo').onclick = () => { CFG.user = compte($('dUser').value) || CFG.user; CFG.key = $('dCle').value.trim(); ecrire('stfolie-conn', CFG); partir(); if (!CFG.key) ouvrir(true); };
$('dDemo').onclick = () => { essai = true; jeu = nouveau({}, null); live = new Live(jeu); jouerIci(jeu); faussesGens(true); partir(); };

// ---- réglages
const PLANS = [['', '🎥 Caméra : auto'], ['poursuite', '🎥 Caméra : derrière'], ['meme', '🎥 Caméra : Mémé'], ['cote', '🎥 Caméra : côté'], ['haut', '🎥 Caméra : haut']]; let noPlan = 0, liste = '';
function boutons() {
  const b = (id, t, on) => { $(id).textContent = t; $(id).classList.toggle('on', !!on); };
  b('bCalme', jeu.calme ? '🎁 Remettre les cadeaux' : '🎁 Cacher les cadeaux', jeu.calme); b('bPause', jeu.pause ? '▶️ Repartir' : '⏸ Pause', jeu.pause); b('bSon', S.son ? '🔔 Son : oui' : '🔕 Son : non'); b('bCam', PLANS[noPlan][1]); $('bPlus').textContent = `🐇 Plus vite (${jeu.difficulte.toFixed(1)})`;
  const l = [...jeu.wagons.map(w => [w.id, `${w.nom} (wagon)`]), ...jeu.toits.map(w => [w.id, `${w.nom} (bonhomme)`])], c = JSON.stringify(l); if (c === liste) return; liste = c;
  $('liste').replaceChildren(...(l.length ? l.map(([id, nom]) => { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = nom; li.append(s); for (const [t, f] of [['Enlever', () => jeu.enleve(id)], ['Bloquer', () => live.bloque(id)]]) { const k = document.createElement('button'); k.textContent = t; k.onclick = () => { f(); boutons(); }; li.append(k); } return li; }) : [Object.assign(document.createElement('li'), { textContent: 'Personne pour le moment.' })]));
}
let suivi = 0; function ouvrir(v) { $('panneau').hidden = !v; clearInterval(suivi); if (v) { $('pUser').value = CFG.user; $('pCle').value = CFG.key; boutons(); suivi = setInterval(boutons, 1000); } }
$('gear').onclick = () => { if (parti) ouvrir($('panneau').hidden); }; $('bFermer').onclick = () => ouvrir(false);
const clic = (id, f) => { $(id).onclick = () => { f(); boutons(); }; };
clic('bCalme', () => live.calme()); clic('bPause', () => { jeu.pause = !jeu.pause; }); clic('bSon', () => { S.son = !S.son; garder(); coupe(!S.son); });
clic('bTour', () => { S.tour = ((S.tour || 0) + 90) % 360; garder(); tourner(); }); clic('bCam', () => { noPlan = (noPlan + 1) % PLANS.length; plan(PLANS[noPlan][0]); });
const vitesse = d => () => { jeu.difficulte = Math.round(Math.min(2, Math.max(0.4, jeu.difficulte + d)) * 10) / 10; }; clic('bMoins', vitesse(-0.1)); clic('bPlus', vitesse(0.1));
clic('bRaton', () => { if (!jeu.raton.reste) jeu.raton.dans = 0.05; }); clic('bNeuf', () => { jeu.depart(); });
$('bReco').onclick = () => { CFG.user = compte($('pUser').value) || CFG.user; CFG.key = $('pCle').value.trim(); ecrire('stfolie-conn', CFG); brancher(); };
let no = 0; const T = () => { const n = no++ % 6 + 1; return ['test' + n, `TEST ${n}`]; };
for (const [t, f] of [["❤️ J'aime", () => jeu.jaime(...T(), 15)], ['Tchou tchou', () => jeu.chat(...T(), 'tchou')], ['Swing', () => jeu.chat(...T(), 'swing')], ['Vote 1', () => jeu.chat(...T(), '1')], ['Vote 2', () => jeu.chat(...T(), '2')], ['Ouste', () => jeu.chat(...T(), 'ouste')], ['Abonné', () => jeu.abonne(...T())], ...[1, 5, 10, 30, 100, 1000].map(p => [`🎁 ${p}`, () => jeu.cadeau(...T(), p)])]) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; $('essais').append(b); }
window.TRAIN_TEL = { get jeu() { return jeu; }, get live() { return live; }, brancher };
