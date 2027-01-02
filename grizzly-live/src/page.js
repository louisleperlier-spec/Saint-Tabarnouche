// Le grizzly sur le téléphone seul : le jeu roule dans la page, le live arrive par Euler Stream (même connexion que le doorman et la course).
import { Live } from '../../bye-live/src/euler.mjs'; import { brancheMusique, brancheSons } from '../../course-live/src/ma-musique.js';
import { Village, REGLAGES } from './regles.mjs'; import { REPLIQUES } from './repliques.mjs'; import { Scene } from './scene.js'; import * as SON from './son.js'; import { graine } from './habitant.js';
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const lire = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const S = lire('grizzly-reglages', { son: true, musique: true, voix: true, lecture: true, tour: 0, bloques: [] }), garder = () => { ecrire('grizzly-reglages', S); SON.regle(S); }; SON.regle(S);
const CFG = lire('stfolie-conn', { user: 'saint.tabarnouche', key: '' }), gardee = lire('grizzly-partie', {});
let essai = false, parti = false, jeu = new Village({ reprise: gardee.t && Date.now() - gardee.t < 3 * 3600e3 ? gardee.p : null });
const sauver = () => { if (parti && !essai) ecrire('grizzly-partie', { t: Date.now(), p: jeu.sauve() }); }; setInterval(sauver, 10000); addEventListener('pagehide', sauver);
const scene = new Scene($('toile'));

// ---- sens de l'image
function sens() { const a = matchMedia('(pointer: coarse)').matches && innerWidth > innerHeight ? (window.orientation ?? screen.orientation?.angle ?? 90) : 0; return (((S.tour || 0) - a) % 360 + 360) % 360; }
function tourner() { const w = innerWidth, h = innerHeight, q = sens(), c = q % 180 !== 0, s = $('scene').style, W = c ? h : w, H = c ? w : h; s.width = W + 'px'; s.height = H + 'px'; s.transform = q === 90 ? `translateX(${w}px) rotate(90deg)` : q === 180 ? `translate(${w}px,${h}px) rotate(180deg)` : q === 270 ? `translateY(${h}px) rotate(-90deg)` : ''; $('hud').style.setProperty('--haut', W < H && H < screen.height * 0.9 && matchMedia('(pointer: coarse)').matches ? '7%' : '13%'); scene.taille(W, H); }
addEventListener('resize', tourner); addEventListener('orientationchange', () => setTimeout(tourner, 250)); tourner();

// ---- ce qui arrive du live
const live = new Live(e => {
  if (S.bloques.includes(e.user)) return; const { user: c, nickname: n, avatar: p } = e;
  if (e.type === 'chat') jeu.chat(c, n, e.comment, p); if (e.type === 'like') jeu.jaime(e.likeCount); if (e.type === 'follow') jeu.abonne(c, n, p); if (e.type === 'share') jeu.partage(c, n); if (e.type === 'gift') jeu.cadeau(c, n, e.coins, e.nouveaux, p);
}, (c, t) => { $('dot').className = c; $('etat-tk').textContent = t; });
const brancher = () => { if (essai) { live.ferme(); return live.etat('', "Essai : du faux monde, rien n'est branché. Recharge la page pour ton vrai live."); } live.branche(CFG); };

// ---- l'écran. C'est la valeur en pièces qui compte : un autre cadeau du même prix marche aussi.
const LISTE = [[1, '🌹', 'Rose', 'Avance d\'une place', 'place'], [REGLAGES.PREMIERS, '💗', 'Petit cœur', 'Dans les 3 prochains', 'premiers'], [REGLAGES.MIEL, '🍩', 'Beigne', "Miel : il t'épargne", 'miel'], [REGLAGES.PORTE, '🎉', 'Confettis', 'Prochaine porte', 'porte'], [REGLAGES.GEANT_PIECES, '🌌', 'Galaxie', 'Tu manges le grizzly', 'geant']];
const icone = v => LISTE.filter(x => (v || 1) >= x[0]).at(-1)[1];
$('cadeaux').replaceChildren(...LISTE.map(([, i, n, t, e]) => { const li = document.createElement('li'), k = document.createElement('i'), d = document.createElement('span'), b = document.createElement('b'); li.dataset.e = e; k.textContent = i; b.textContent = n; d.append(b, t); li.append(k, d); return li; }));
const minutes = {}, fine = t => t.replace(/ ([!?:])/g, '\u00a0$1'), texte = (id, t) => { if ($(id).textContent !== t) $(id).textContent = t; }, montre = (id, s) => { const e = $(id); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; clearTimeout(minutes[id]); if (s) minutes[id] = setTimeout(() => { e.hidden = true; }, s * 1000); }, cache = (...l) => l.forEach(i => { $(i).hidden = true; });
let titreVu = '';
function titre(c, g, p, photo = '') { const k = c + g + p; if (k === titreVu) return; titreVu = k; const e = $('titre'); e.className = ''; void e.offsetWidth; e.className = c; texte('t-g', fine(g)); texte('t-p', fine(p)); const im = $('t-photo'); im.hidden = true; if (photo) { im.onload = () => { im.hidden = false; }; im.onerror = () => { im.hidden = true; }; im.referrerPolicy = 'no-referrer'; im.src = photo; } else im.removeAttribute('src'); }
const merci = (t, s) => { $('merci').textContent = fine(t); montre('merci', s); };
function evt(e) {
  const b = SON.bruits, c = jeu.client;
  if (e.type === 'replique') { const d = SON.dit(e.id); e.d = d || REPLIQUES[e.id].d; cache('bulle'); $('replique').textContent = fine(REPLIQUES[e.id].texte); $('replique').className = jeu.phase === 'reponse' ? '' : 'coin'; montre('replique', e.d + 0.5); }
  if (e.type === 'marche') { cache('bulle', 'replique'); pasT = 0.3; }
  if (e.type === 'cogne') { b.renifle(); b.cogne(0.9); }
  if (e.type === 'ouvre') { b.porte(0.25); b.rugit(0.95); }
  if (e.type === 'parle') { $('b-nom').textContent = c.nom + (c.miel ? ' 🍯' : ''); $('b-texte').textContent = fine(c.texte); cache('replique'); montre('bulle'); SON.lis(c.texte, graine(c.cle)()); }
  if (e.type === 'juge') { cache('bulle'); b.renifle(); }
  if (e.type === 'epargne') { b.oui(); b.porte(1.1); }
  if (e.type === 'mange') { cache('replique'); b.rugit(); b.croque(0.85); b.rote(3.15); }
  if (e.type === 'libere') { b.groRot(); b.oui(1.2); }
  if (e.type === 'geant') b.geant(); if (e.type === 'avale') { b.croque(); b.rote(1.8); cache('replique'); }
  if (e.type === 'cadeau') { const r = e.rang; merci(`Merci ${e.nom} !\n${{ geant: 'Tu vas manger le grizzly !', porte: "Y s'en va chez toé !", miel: "Ton pot de miel te protège !" }[e.effet] || (r ? r === 1 ? "T'es la prochaine porte !" : `T'es rendu ${r}e !` : 'Y adore ça !')}${e.ecris ? '\nÉcris ta phrase' : ''}`, 3.4); SON.don(); const li = document.querySelector(`#cadeaux [data-e="${e.effet}"]`); li?.classList.add('on'); setTimeout(() => li?.classList.remove('on'), 3200); if (jeu.phase === 'vide' && !jeu.file.length || jeu.phase === 'marche') { if (e.effet !== 'geant') jeu.dire(e.effet === 'porte' ? 'porte' : jeu.varie(['cadeau1', 'cadeau2'])); } }
  if (e.type === 'abonne') { merci(`${e.nom} emménage au village !`, 2.6); b.arrive(); }
  if (e.type === 'geant') cache('merci'); scene.evt(e, jeu);
}
let horloge = 0, avant = 0, lent = 0, imgs = 0, hudT = 0, pasT = 0;
function hud() {
  const p = jeu.phase, c = jeu.client, R = REGLAGES;
  if (!parti) titre('', '', ''); else if (p === 'vide') titre('q', jeu.question, 'Écris ta réponse dans le chat'); else if (['marche', 'cogne'].includes(p)) titre('chez', c.nom, 'Il est chez toi !', c.photo); else if (['ouvre', 'parle', 'juge', 'reponse'].includes(p)) titre('q', p === 'ouvre' ? '' : jeu.question, p === 'ouvre' ? '' : 'Écris ta réponse dans le chat'); else if (p === 'verdict-oui') titre('oui', 'Épargné !', `${c.nom} survit à la nuit`); else if (p === 'verdict-non') { if (jeu.t > 0.95) titre('non', 'Mangé !', `${c.nom} est dans la bedaine`); else titre('', '', ''); } else if (p === 'plein') titre(jeu.ventre.length ? 'chez' : 'oui', jeu.ventre.length ? 'Bedaine pleine !' : 'Libérés !', jeu.ventre.length ? 'Ça va sortir' : 'Tout le monde rentre chez eux'); else if (p === 'geant') titre(jeu.t < 5 ? 'chez' : 'oui', jeu.t < 5 ? c.nom : 'Avalé !', jeu.t < 5 ? 'est devenu géant !' : `${c.nom} a mangé le grizzly`);
  texte('n-oui', String(jeu.epargnes)); texte('n-non', String(jeu.manges)); texte('n-bed', `${Math.min(R.BEDAINE, jeu.ventre.length)}/${R.BEDAINE}`); $('b-b').style.transform = `scaleX(${Math.min(1, jeu.ventre.length / R.BEDAINE)})`; $('h-b').style.transform = `scaleY(${jeu.feu / 100})`; $('feu').className = jeu.feu < 20 ? 'bas' : '';
  const gros = ['plein', 'geant'].includes(p); $('cadeaux').hidden = !jeu.cadeaux || gros; const m = jeu.meilleur; $('top').hidden = !m || !jeu.cadeaux || gros; if (m) texte0('top', m.nom);
  const f = jeu.file.slice(0, 5), k = f.map(x => x.nom + (x.pieces || '')).join('|'); if ($('f-l').dataset.k !== k) { $('f-l').dataset.k = k; $('f-l').replaceChildren(...f.map((x, i) => { const li = document.createElement('li'), n = document.createElement('em'); n.textContent = i + 1; li.append(n, (x.pieces ? icone(x.pieces) + ' ' : '') + x.nom); return li; })); } $('f-t').hidden = !f.length; texte('f-n', jeu.file.length > 5 ? `(${jeu.file.length})` : '');
  $('pouces').hidden = !(jeu.manuel && ['parle', 'juge'].includes(p));
}
const texte0 = (id, t) => { const b = $(id).querySelector('b'); if (b.textContent !== t) b.textContent = t; };
function image(t) {
  requestAnimationFrame(image); if (Q.has('fige')) return avance(0); const brut = Math.min(200, t - avant); avant = t; if (document.hidden) return; avance(Math.min(0.05, brut / 1000)); imgs++; lent += brut; if (imgs === 90) { if (!Q.has('fixe')) scene.qualite(lent / 90); imgs = 0; lent = 0; }
}
function avance(dt, dessine = true) {
  horloge += dt; if (parti) { jeu.pas(dt); while (jeu.evts.length) evt(jeu.evts.shift()); SON.battre(['ouvre', 'juge', 'verdict-non', 'plein', 'geant'].includes(jeu.phase)); if (jeu.phase === 'marche' && !jeu.pause && (pasT -= dt) <= 0) { pasT = 0.5; SON.bruits.pas(); } }
  scene.muet = !dessine; scene.pas(jeu.pause ? 0 : dt, jeu); if ((hudT -= dt) <= 0) { hudT = 0.1; hud(); }
}
jeu.retient = SON.parleEncore; Promise.all([document.fonts.load('900 40px "Londrina Solid"'), document.fonts.load('700 40px "Barlow Condensed"')]).finally(() => { tourner(); window.PRET = 1; requestAnimationFrame(image); });

// ---- faux monde pour essayer (jamais pendant un vrai live)
const FAUX = [['Mimi_18', "J'goûte le bas sale"], ['gab.qc', "Mange mon voisin, y'est plus dodu"], ['Kev', "Tasse-toi, j'ai même pas peur"], ['LéaTremblay', "J'ai une poutine extra fromage"], ['jo_hockey', "J'ai une game de hockey demain"], ['Sam', "J'suis tout seul à soir"], ['danse_avec_eve', 'Regarde ma danse TikTok'], ['TiGuy', "J'ai la gastro, touche-moi pas"], ['Noah', 'Je suis ton père !'], ['Zoé', "T'es trop beau avec ta tuque"], ['Alex', 'Laisse-moi finir ma partie de Roblox'], ['MaudeB', "J'ai un pot de miel"], ['Oli', 'Blablabla grosse bête'], ['Flo', "J'ai juste la peau pis les os"]];
let ff = 0; const faux = () => { const [n, t] = FAUX[ff++ % FAUX.length]; jeu.chat('demo-' + n, n, t); };

// ---- départ et réglages
let veille = null; async function allume() { try { if (navigator.wakeLock && !veille) { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release', () => { veille = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { SON.tais(); return sauver(); } if (!parti) return; allume(); SON.reveille(); if (!essai && CFG.key && live.coupe) brancher(); }); $('scene').addEventListener('pointerdown', () => { if (parti) { SON.reveille(); allume(); } });
const compte = v => v.trim().replace(/^@/, '').replace(/^.*tiktok\.com\/@/, '').split(/[/?]/)[0]; $('dUser').value = CFG.user; if (CFG.key) { $('dCle').value = CFG.key; $('cle-note').textContent = 'Ta clé est déjà là.'; } if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('installer').remove();
function partir() { parti = true; $('depart').remove(); SON.reveille(); MUS.reprend(); SONS.reprend(); allume(); brancher(); }
$('dGo').onclick = () => { CFG.user = compte($('dUser').value) || CFG.user; CFG.key = $('dCle').value.trim(); ecrire('stfolie-conn', CFG); partir(); if (!CFG.key) ouvrir(true); };
$('dDemo').onclick = () => { essai = true; jeu = new Village(); jeu.retient = SON.parleEncore; partir(); for (let i = 0; i < 5; i++) faux(); setInterval(() => { if (jeu.file.length < 7) faux(); jeu.jaime(14); }, 3000); };
const SONS = brancheSons({ contexte: () => { SON.reveille(); return SON.contexte(); }, essaie: i => SON.don(i) });
const MUS = brancheMusique({ SON, reveille: SON.reveille, choisie: () => { S.musique = true; garder(); if (parti) boutons(); }, revenue: 'La musique du grizzly est revenue.' });
let liste = '', suivi = 0; function boutons() {
  const b = (id, t, on) => { $(id).textContent = t; $(id).classList.toggle('on', !!on); }; b('bCalme', jeu.cadeaux ? 'Cacher les cadeaux' : 'Remettre les cadeaux', !jeu.cadeaux); b('bPause', jeu.pause ? 'Repartir' : 'Pause', jeu.pause); b('bManuel', jeu.manuel ? 'Qui décide : toi' : 'Qui décide : le grizzly', jeu.manuel); b('bVoix', `Voix du grizzly : ${S.voix ? 'oui' : 'non'}`); b('bLecture', `Lire les phrases : ${S.lecture ? 'oui' : 'non'}`); b('bMusique', `Musique : ${S.musique ? 'oui' : 'non'}`); b('bSon', `Bruits : ${S.son ? 'oui' : 'non'}`);
  const l = [jeu.client, ...jeu.file].filter(Boolean).slice(0, 30), c = JSON.stringify(l.map(x => [x.cle, x.texte])); if (c === liste) return; liste = c; $('liste').replaceChildren(...(l.length ? l.map(x => { const li = document.createElement('li'), s = document.createElement('span'); s.textContent = `${x.nom} : ${x.texte || ''}`; li.append(s); for (const [t, f] of [['Enlever', () => {}], ['Bloquer', () => { S.bloques.push(x.cle); garder(); }]]) { const k = document.createElement('button'); k.textContent = t; k.onclick = () => { f(); jeu.retire(x.cle); if (!jeu.client) cache('bulle'); boutons(); }; li.append(k); } return li; }) : [Object.assign(document.createElement('li'), { textContent: 'Personne pour le moment.' })]));
}
function ouvrir(v) { $('panneau').hidden = !v; clearInterval(suivi); if (v) { $('pUser').value = CFG.user; $('pCle').value = CFG.key; boutons(); suivi = setInterval(boutons, 1000); } } $('gear').onclick = () => { if (parti) ouvrir($('panneau').hidden); }; $('bFermer').onclick = () => ouvrir(false);
const clic = (id, f) => { $(id).onclick = () => { f(); boutons(); }; }; clic('bCalme', () => { jeu.cadeaux = !jeu.cadeaux; }); clic('bPause', () => { jeu.pause = !jeu.pause; }); clic('bManuel', () => { jeu.manuel = !jeu.manuel; }); clic('bTour', () => { S.tour = ((S.tour || 0) + 90) % 360; garder(); tourner(); }); for (const [i, k] of [['bVoix', 'voix'], ['bLecture', 'lecture'], ['bMusique', 'musique'], ['bSon', 'son']]) clic(i, () => { S[k] = !S[k]; garder(); });
clic('bNeuf', () => { Object.assign(jeu, { epargnes: 0, manges: 0, feu: 60, ventre: [], dons: {}, geants: [], file: [], visites: 0 }); }); $('p-oui').onclick = () => jeu.decide(true); $('p-non').onclick = () => jeu.decide(false);
$('bReco').onclick = () => { CFG.user = compte($('pUser').value) || CFG.user; CFG.key = $('pCle').value.trim(); ecrire('stfolie-conn', CFG); brancher(); };
let no = 0; const T = () => { const n = no++ % 6 + 1; return ['test' + n, `TEST ${n}`]; }; for (const [t, f] of [['Une phrase', () => jeu.chat(...T(), FAUX[ff++ % FAUX.length][1])], ["J'aime", () => jeu.jaime(60)], ['Abonné', () => jeu.abonne(...T())], ['Bedaine pleine', () => { while (jeu.ventre.length < REGLAGES.BEDAINE) jeu.ventre.push({ cle: 'test', nom: 'TEST ' + jeu.ventre.length }); }], ...[1, 5, 30, 100, 1000].map(p => [`Cadeau ${p}`, () => jeu.cadeau(...T(), p)])]) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; $('essais').append(b); }
window.GRIZZLY = { get jeu() { return jeu; }, scene, live, avance, hud };
if (Q.has('demo')) $('dDemo').click();
