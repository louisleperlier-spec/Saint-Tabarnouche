// L'écran du live : reçoit la partie du serveur (ou la fait rouler ici, en démo) et l'affiche.
import { creeMonde } from './monde.js';
import { sons, reveille, coupe, estMuet } from './son.js';
import { Train } from './train.mjs';
import { MONDES, LONGUEUR_MONDE, pente } from './piste.mjs';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), nb = n => Math.round(n).toLocaleString('fr-CA');
const MOBILE = !!window.TRAIN_MOBILE, DEMO = Q.has('demo') || window.TRAIN_DEMO || location.protocol === 'file:', scene = $('scene');
export const CARTES = [
  { id: 'accelere', i: '🌹', prix: '1', e: ['Sabotage', 'Il accélère'], c: '#c81f33' }, { id: 'freine', i: '🫰', prix: '5', e: ['Sauvetage', 'Il freine'], c: '#0f7a9c' }, { id: 'toit', i: '⛄', prix: '10', e: ['Sur le toit', 'À ton nom'], c: '#0f7a4c' },
  { id: 'sirop', i: '🍁', prix: '30', e: ['Sirop', 'Incassable'], c: '#b35a00' }, { id: 'pont', i: '🌉', prix: '100', e: ['Gros pont', '+150 m'], c: '#5a3bb0' }, { id: 'aurore', i: '🪿', prix: '1000', e: ['Outardes', 'Il vole'], c: '#1746a8' }];
$('cartes').innerHTML = CARTES.map(c => `<li id="k-${c.id}" style="--c:${c.c}"><span class="p"><i>${c.i}</i>${c.prix}</span><span class="e"></span></li>`).join('');

const qualite = Q.has('q') ? Number(Q.get('q')) : 2, monde = creeMonde($('toile'), { qualite, mobile: MOBILE }); monde.vue.force = Q.get('plan') || '';
const mesure = () => { const w = scene.clientWidth, h = scene.clientHeight, large = w > h, u = large ? h / 88 : w / 100; scene.style.setProperty('--u', u + 'px'); scene.style.setProperty('--haut', (large ? h * 0.05 : h / w > 1.95 ? h * 0.135 : u * 11.5) + 'px'); scene.classList.toggle('large', large); monde.taille(scene.clientWidth, scene.clientHeight, devicePixelRatio); }; new ResizeObserver(mesure).observe(scene); mesure();

let etat = null, d = 0, recu = 0, plus = 0, plusT = 0, temps = 0;
function recoit(e) { const saut = !etat || Math.abs(e.d - d) > 15; etat = e; recu = temps; if (saut) d = e.d; }

// ---- textes à l'écran (toujours textContent : les pseudos viennent du chat)
const met = (id, t) => { const x = $(id); if (x.textContent !== t) x.textContent = t; };
function gros(texte, genre = '') { const b = document.createElement('b'); b.textContent = texte.replace(/ ([!?:])/g, '\u00a0$1'); b.className = genre; b.style.fontSize = Math.max(7.4, Math.min(11, 122 / texte.length)) + 'cqw'; $('gros').replaceChildren(b); clearTimeout(gros.t); gros.t = setTimeout(() => b.remove(), 2400); }
function fil(nom, texte) { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = nom; p.append(b, ' ' + texte); $('fil').prepend(p); while ($('fil').children.length > 2) $('fil').lastChild.remove(); setTimeout(() => p.remove(), 3600); }
function cri(texte) { const b = document.createElement('b'); b.textContent = texte; b.style.left = 8 + Math.random() * 38 + '%'; b.style.top = 52 + Math.random() * 14 + '%'; $('cris').append(b); setTimeout(() => b.remove(), 1500); if ($('cris').children.length > 4) $('cris').firstChild.remove(); }
function chiffre(m, moins) { const b = document.createElement('b'); b.textContent = `${moins ? '−' : '+'}${nb(m)} m`; if (moins) b.className = 'moins'; $('plus').append(b); setTimeout(() => b.remove(), 1000); }

const EFFETS = {
  accelere: ['accélère le train !', 'Ça décolle !', 'mal'], freine: ['met les freins !', 'Mémé freine !', 'bon'], toit: ['embarque sur le toit !', 'Tout l’monde à bord !', 'bon'],
  sirop: ['coule du sirop sur les rails !', 'Rails de sirop !', ''], pont: ['bâtit un gros pont !', 'Gros pont !', 'bon'], aurore: ['appelle les outardes !', 'Les outardes !', 'bon']
};
const REAGIT = {
  depart() { gros('En voiture !'); sons.tchou(); },
  rails(e) { plus += e.m; monde.coeur(e.m); sons.rail(); },
  tchou(e) { cri('TCHOU TCHOU !'); fil(e.nom, 'fait tchou tchou'); monde.siffle(); sons.tchou(); },
  danse(e) { gros('Swing la bacaisse !'); fil(e.nom, 'fait danser Mémé'); monde.confettis(); sons.danse(9); },
  wagon(e) { fil(e.nom, 'a son wagon à son nom'); monde.confettis(); sons.bon(); },
  revient(e) { fil(e.nom, `est de retour : wagon ${e.genre === 'or' ? 'd’or' : 'd’argent'}`); sons.bon(); },
  partage(e) { fil(e.nom, 'partage le live : +20 m'); monde.confettis(); sons.bon(); },
  roi(e) { fil(e.nom, 'est en tête du train'); },
  cadeau(e) { const [t, g, c] = EFFETS[e.id]; fil(e.nom, (e.n > 1 ? `(x${e.n}) ` : '') + t); gros(g, c); const k = $('k-' + e.id); k.classList.remove('joue'); void k.offsetWidth; k.classList.add('joue'); if (e.id === 'accelere') { sons.mauvais(); monde.secoue(); } else if (e.id === 'freine') sons.freins(); else if (e.id === 'aurore') { sons.outardes(); for (let i = 0; i < 5; i++) monde.artifice(); } else { sons.cadeau(); monde.confettis(); } },
  party(e) { gros(`${e.n} abonnés : gros party !`); sons.danse(20); for (let i = 0; i < 4; i++) monde.artifice(); },
  fourche() { gros('Aiguillage !'); sons.alerte(); }, voie(e) { gros(`Voie ${e.voie} !`); if (e.meme) fil('Égalité :', 'Mémé choisit au hasard'); },
  'bonne-voie'(e) { gros('Bonne voie !', 'bon'); chiffre(e.m); sons.bon(); }, piege(e) { gros('Piège !', 'mal'); chiffre(e.m, true); monde.secoue(1); sons.boum(); sons.mauvais(); }, 'piege-rate'() { gros('Même pas mal !', 'bon'); sons.bon(); },
  raton() { gros('Un raton !', 'mal'); sons.alerte(); }, ouste(e) { cri('OUSTE !'); sons.boum(); }, 'raton-parti'(e) { gros('Raton parti !', 'bon'); fil(e.nom, 'a chassé le raton'); monde.confettis(); sons.bon(); }, 'raton-vole'(e) { gros('Rails volés !', 'mal'); chiffre(e.m, true); sons.mauvais(); },
  monde(e) { gros(e.nom); fil(e.neuf ? 'Nouveau monde' : 'Prochain arrêt', e.neuf ? 'découvert !' : e.nom); sons.bon(); }, record() { gros('Nouveau record !', 'bon'); monde.confettis(); sons.cadeau(); },
  chute(e) { sons.chute(); met('c-d', `${nb(e.d)} m`); met('c-r', e.record ? 'Nouveau record !' : `Record : ${nb(etat?.record || 0)} m`); $('c-top').replaceChildren(...e.top.map((p, i) => { const l = document.createElement('li'); l.textContent = `${i + 1}. ${p.nom}, ${nb(p.m)} m de rails`; return l; })); }
};
const recoitEvts = l => { for (const e of l) REAGIT[e.type]?.(e); };

const ANNONCES = ['Abonne-toi = ton wagon', 'Partage = +20 m', 'Reviens demain = wagon d’argent'];
let affT = 0;
function affiche(dt) {
  const e = etat, infini = e.sirop > 0 || e.aurore > 0, cls = { danger: e.rails < 15 && !infini && !e.chute, bas: e.rails >= 15 && e.rails < 45 && !infini, infini, sirop: e.sirop > 0, aurore: e.aurore > 0, calme: e.calme }; for (const k in cls) scene.classList.toggle(k, cls[k]);
  const s = String(Math.max(0, Math.ceil(e.rails))).padStart(3, '0'), C = $('chiffres'); while (C.children.length < s.length) C.append(document.createElement('span')); while (C.children.length > s.length) C.lastChild.remove(); [...s].forEach((x, i) => { const y = C.children[i]; if (y.textContent !== x) { y.textContent = x; y.classList.remove('tourne'); void y.offsetWidth; y.classList.add('tourne'); } }); C.setAttribute('aria-label', `${Number(s)} mètres de rails`);
  $('jauge').firstChild.style.width = Math.min(100, e.rails / 1.5) + '%';
  met('unite', e.aurore ? `les outardes tirent ! ${Math.ceil(e.aurore)} s` : e.sirop ? `incassable ${Math.ceil(e.sirop)} s` : 'mètres de rails'); met('tape', cls.danger ? 'TAPOTE VITE !' : e.meme ? 'Mémé pose ses rails, aide-la !' : "Tapote l'écran = des rails");
  met('dist', nb(d) + ' m'); met('vit', `${Math.round(e.v * 3.6)} km/h`); $('vit').className = e.accelere ? 'vite' : e.freine ? 'lent' : ''; met('record', `Record ${nb(e.record)} m`);
  const reste = LONGUEUR_MONDE - (d % LONGUEUR_MONDE); met('p-nom', e.prochainConnu ? MONDES[(e.monde + 1) % MONDES.length].nom : '???'); met('p-dans', `dans ${nb(reste)} m (${e.trouves} sur ${MONDES.length})`); $('p-b').style.width = (1 - reste / LONGUEUR_MONDE) * 100 + '%';
  met('raton-dans', e.raton.reste ? '🦝 il est là !' : `🦝 dans ${Math.floor(e.raton.dans / 60)}:${String(Math.floor(e.raton.dans % 60)).padStart(2, '0')}`);
  const cle = JSON.stringify(e.top); if (affiche.top !== cle) { affiche.top = cle; $('top').replaceChildren(...(e.top.length ? e.top.map(p => { const l = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b'); a.textContent = p.nom; b.textContent = nb(p.m) + ' m'; l.append(a, b); return l; }) : [Object.assign(document.createElement('li'), { className: 'vide', textContent: 'Tapote, ta place est libre' })])); }
  $('m-swing').className = e.reposDanse ? 'repos' : ''; met('swing-s', e.reposDanse ? `${Math.ceil(e.reposDanse)} s` : ''); met('but-n', `${e.abonnes} / ${e.butAbonnes} abonnés`);
  met('sauveurs', String(e.sauveurs)); met('saboteurs', String(e.saboteurs)); met('annonce', ANNONCES[Math.floor(temps / 6) % ANNONCES.length]);
  CARTES.forEach((c, i) => { $('cartes').children[i].lastChild.textContent = c.e[Math.floor(temps / 4) % 2]; });
  const f = e.fourche, r = e.raton; $('alerte').hidden = !r.reste; $('vote').hidden = !f || !!r.reste || (f.debut + 45 < d);
  if (r.reste) { met('raton-s', `${Math.ceil(r.reste)} s`); met('raton-n', `${r.compte} / ${r.but}`); $('raton-b').style.width = r.compte / r.but * 100 + '%'; }
  if (f) { const tot = f.votes[0] + f.votes[1]; met('vote-t', f.piege ? (f.pris ? 'C’était un piège !' : 'C’était la bonne !') : f.choix ? `Voie ${f.choix} choisie !` : Math.floor(temps / 3) % 2 ? 'Une des deux est piégée !' : 'Écris 1 ou 2 dans le chat'); met('vote-d', f.choix ? '' : `dans ${nb(Math.max(0, f.debut - 10 - d))} m`); [1, 2].forEach(n => { met('n' + n, `${f.votes[n - 1]} vote${f.votes[n - 1] > 1 ? 's' : ''}`); met('q' + n, f.noms[n - 1]); $('b' + n).style.width = (tot ? f.votes[n - 1] / tot * 100 : 0) + '%'; $('b' + n).parentNode.className = `v${n}${f.choix && f.choix !== n ? ' perd' : ''}${f.piege ? (f.piege === n ? ' piege' : ' ouf') : ''}`; }); }
  $('chute').hidden = !e.chute; if (e.chute) met('c-s', `Nouveau train dans ${Math.ceil(e.chute)} s`);
  const W = scene.clientWidth, H = scene.clientHeight; const place = (el, quoi, montre, haut) => { const p = montre && monde.ecranDe(quoi); el.hidden = !p || !p.vu; if (el.hidden) return; const w = el.offsetWidth, h = el.offsetHeight, x = Math.max(W * 0.02, Math.min(W * 0.98 - w, p.x * W - w / 2)), y = Math.max(H * haut, Math.min(H * 0.9, p.y * H - h)); el.style.transform = `translate(${x}px,${y}px)`; };
  if (e.roi) { met2($('roi').children[0], `👑 ${e.roi.nom}`); met2($('roi').children[1], `à battre : ${nb(e.roi.pieces)} pièce${e.roi.pieces > 1 ? 's' : ''}`); } place($('roi'), 'meme', e.roi && !e.chute && !e.party, 0.5); place($('bout'), 'fin', e.rails < 60 && !infini && !e.chute, 0.47);
}
const met2 = (x, t) => { if (x.textContent !== t) x.textContent = t; };

// ---- la boucle
let penteV = 0, bipT = 0, lents = 0, images = 0;
function image(dt) {
  temps += dt; if (!etat) return; const e = etat;
  if (local) { local.avance(dt); recoitEvts(local.vide()); recoit(local.etat()); d = etat.d; bots(dt); }
  else { const vise = e.chute || e.pause ? e.d : e.d + e.v * Math.min(0.5, temps - recu); d = d + (vise - d) * (1 - Math.exp(-dt * 10)); if (!e.chute && vise > d) d = Math.min(vise, d + 0); }
  const x = etat; monde.dessine({ ...x, d, rails: Math.max(0, x.rails) }, dt);
  plusT += dt; if (plus && plusT > 0.45) { chiffre(plus); plus = 0; plusT = 0; }
  affT += dt; if (affT > 0.08) { affiche(affT); affT = 0; } else if (!$('roi').hidden) affT += 0;
  if (!x.chute && !x.pause) sons.roule(x.v); if (scene.classList.contains('danger')) { bipT -= dt; if (bipT < 0) { bipT = 1.1; sons.alerte(); } }
  const p = pente(d); if (p < -0.17 && penteV >= -0.17 && !x.fourche && !x.chute) gros('Descente !', 'mal'); penteV = p;
}
let avant = 0; function boucle(t) { requestAnimationFrame(boucle); if (MOBILE && t - avant < 30) return; const dt = Math.min(0.1, (t - avant) / 1000); avant = t; image(dt); if (dt < 0.1 && ++images > 90) { lents = lents * 0.98 + (dt > (MOBILE ? 0.045 : 0.03) ? 0.02 : 0); if (lents > 0.6 && !Q.has('q')) { lents = 0; images = 0; monde.baisse(); } } }

// ---- démo : la partie roule dans la page, avec des spectateurs inventés
let local = null, botT = 0, actif = !MOBILE;
// le téléphone n'a pas de serveur : la partie roule ici
export function jouerIci(jeu) { local = jeu; recoit(jeu.etat()); }
export const faussesGens = v => { actif = v; }, plan = v => { monde.vue.force = v; }, mesurer = mesure;
const BOTS = ['Ti-Paul', 'Ginette', 'Raymonde', 'Marcel', 'Josée', 'Gaétan', 'Lulu', 'Fernand'].map(n => n + ' TEST');
function bots(dt) { if (!actif) return; botT -= dt; if (botT > 0) return; botT = 0.35 + Math.random() * 0.9; const n = BOTS[Math.floor(Math.random() * BOTS.length)], r = Math.random();
  if (local.raton.reste && r < 0.5) return local.chat(n, n, 'ouste'); if (local.fourche && r < 0.4) return local.chat(n, n, Math.random() < 0.5 ? '1' : '2'); if (r < 0.8) local.jaime(n, n, 2 + Math.floor(Math.random() * 9)); else if (r < 0.9) local.chat(n, n, 'tchou tchou'); else if (r < 0.92) local.chat(n, n, 'swing la bacaisse'); else if (r < 0.935) local.abonne(n, n); }
const MOI = ['toi', 'Toi'];
function demo() {
  local = new Train(); recoit(local.etat()); const N = $('demo'); N.hidden = false;
  const B = [['Tchou tchou', t => t.chat(...MOI, 'tchou')], ['Swing', t => t.chat(...MOI, 'swing')], ['Voie 1', t => t.chat(...MOI, '1')], ['Voie 2', t => t.chat(...MOI, '2')], ['Ouste !', t => t.chat(...MOI, 'ouste')], ['Abonné', t => { const n = 'Ami ' + (t.abonnes + 1); t.abonne(n, n); }],
    ...CARTES.map(c => [`${c.i} ${c.prix}`, t => t.cadeau(...MOI, Number(c.prix))])];
  for (const [t, f] of B) { const b = document.createElement('button'); b.textContent = t; b.onclick = ev => { ev.stopPropagation(); reveille(); f(local); }; N.append(b); }
  scene.addEventListener('pointerdown', ev => { reveille(); if (!ev.target.closest('button')) local.jaime(...MOI, 3); });
}
function branche() {
  const s = new EventSource('/events');
  s.onmessage = m => { const x = JSON.parse(m.data); if (x.type === 'partie') { recoit(x.etat); if (x.evts.length) recoitEvts(x.evts); } else if (x.type === 'tiktok') $('etat').textContent = x.ok ? '' : x.message; else if (x.type === 'son') coupe(x.muet); else if (x.type === 'plan') monde.vue.force = x.plan; };
  s.onerror = () => { $('etat').textContent = 'Le serveur du jeu est arrêté'; };
  const envoie = (type, x = {}) => fetch('/commande', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, ...x }) }).catch(() => {});
  addEventListener('keydown', k => { if (k.repeat) return; const c = k.key.toLowerCase(); if (c === 'l') envoie('son', { muet: !estMuet() }); if (c === 'c') envoie('calme'); if (c === ' ') { k.preventDefault(); envoie('pause'); } if (c === 'r') envoie('raton'); if (c === 'p') { const l = ['', 'poursuite', 'meme', 'cote', 'haut']; monde.vue.force = l[(l.indexOf(monde.vue.force) + 1) % l.length]; } });
  $('son-btn').onclick = () => { reveille(); $('son-btn').hidden = true; }; setTimeout(() => { reveille(); const t = new AudioContext(); $('son-btn').hidden = t.state === 'running'; t.close(); }, 800);
}
document.fonts.load('20px "Alfa Slab One"').finally(() => { if (!MOBILE) DEMO ? demo() : branche(); if (!Q.has('pas')) requestAnimationFrame(boucle); window.TRAIN = { image, recoit, get local() { return local; }, monde, bots(v) { actif = v; }, pret: true }; });
