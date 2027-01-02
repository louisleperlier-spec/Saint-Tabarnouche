// « Tape avec tes pieds » sur le téléphone seul : le jeu roule dans la page, le live arrive par Euler Stream.
import { pseudo, cleUser, texteChat, DejaVus, CompteurCadeaux } from '../../train-live/tiktok.mjs';
import { Partie, TOUNES, PRIX, REGLAGES } from './regles.mjs'; import * as T from './toune.js'; import * as MES from './mes-tounes.js'; import { Scene, VUES } from './scene.js';
const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const lire = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k) || '{}')); } catch { return d; } }, ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const S = lire('pieds-reglages', { son: true, musique: true, tour: 0, avance: 0, prix: true, saint: true }), garder = () => { ecrire('pieds-reglages', S); T.regle(S); }; T.regle(S);
const CFG = lire('stfolie-conn', { user: 'saint.tabarnouche', key: '' }); // la même connexion que la course, le doorman et Mémé tricote
const gardee = lire('pieds-partie', {}); let essai = false, parti = false; const jeu = new Partie({ combo: gardee.t && Date.now() - gardee.t < 3 * 3600e3 ? gardee.combo || 0 : 0 });
const sauver = () => { if (parti && !essai) ecrire('pieds-partie', { t: Date.now(), combo: jeu.combo }); }; setInterval(sauver, 10000); addEventListener('pagehide', sauver);
const scene = new Scene($('toile'));

// ---- sens de l'image
function sens() { const a = matchMedia('(pointer: coarse)').matches && innerWidth > innerHeight ? (window.orientation ?? screen.orientation?.angle ?? 90) : 0; return (((S.tour || 0) - a) % 360 + 360) % 360; }
function tourner() { const w = innerWidth, h = innerHeight, q = sens(), c = q % 180 !== 0, s = $('scene').style, W = c ? h : w, H = c ? w : h; s.width = W + 'px'; s.height = H + 'px'; s.transform = q === 90 ? `translateX(${w}px) rotate(90deg)` : q === 180 ? `translate(${w}px,${h}px) rotate(180deg)` : q === 270 ? `translateY(${h}px) rotate(-90deg)` : ''; $('hud').style.setProperty('--haut', W < H && H < screen.height * 0.9 && matchMedia('(pointer: coarse)').matches ? '10%' : '18.4%'); scene.taille(W, H); }
addEventListener('resize', tourner); addEventListener('orientationchange', () => setTimeout(tourner, 250)); tourner();

// ---- ce qui arrive du live
const vus = new DejaVus(), compteur = new CompteurCadeaux();
const photo = d => { const u = d.user || d, p = u.profilePictureMedium || u.profilePicture || u.avatarThumb || {}, x = [].concat(p.urls || p.url || p.urlList || []); return String(x.find(y => /^https:/.test(y)) || ''); };
function recu(type, d) {
  if (!vus.neuf(d)) return; const cle = cleUser(d), nom = pseudo(d), ph = photo(d); if (type === 'chat') jeu.chat(cle, texteChat(d)); if (type === 'follow') jeu.abonne(cle, nom, ph); if (type === 'share') jeu.partage(cle, nom, ph);
  if (type === 'gift') { const g = compteur.lire(d); if (g.nouveaux > 0) jeu.cadeau(cle, nom, g.pieces, g.nouveaux, ph); }
}
let vusFin = 0; function regardent(n) { n = Number(n); if (!Number.isFinite(n) || n < 0) return; clearTimeout(vusFin); vusFin = setTimeout(() => { $('vus').hidden = true; }, 90000); $('vus').hidden = false; $('vus').lastElementChild.textContent = n < 10000 ? String(Math.round(n)).replace(/\B(?=(\d{3})+$)/, '\u00a0') : `${(n / 1000).toFixed(1).replace('.', ',')} k`; }
function euler(m) { // { messages: [{ type: 'WebcastChatMessage', data }] }
  if (!m || typeof m !== 'object') return; if (Array.isArray(m.messages)) return m.messages.forEach(euler); const d = m.data; if (!d || typeof d !== 'object') return; const t = String(m.type || '').replace(/^Webcast/, '').replace(/Message$/, '').toLowerCase();
  if (t === 'roomuserseq') return regardent(d.viewerCount ?? d.total); if (['chat', 'gift'].includes(t)) return recu(t, d); if (t !== 'social') return; const c = String(d.common?.displayText?.key || d.event?.eventDetails?.displayType || d.displayType || ''); if (/follow/.test(c)) recu('follow', d); else if (/share/.test(c)) recu('share', d);
}
const POURQUOI = { 4404: "ton live n'est pas encore commencé", 4401: 'la clé Euler est refusée', 4403: "la clé Euler n'a pas la permission", 4429: 'trop de connexions ouvertes avec cette clé (ferme les autres jeux)', 4400: 'le pseudo est invalide', 4005: 'le live est terminé', 4006: 'aucun message depuis un moment', 4500: 'TikTok a coupé la connexion', 4555: 'connexion trop longue' };
let ws = null, gen = 0, ouvertA = 0, minuterie = 0; const etat = (c, t) => { $('dot').className = c; $('etat-tk').textContent = t; };
function brancher() {
  clearTimeout(minuterie); const n = ++gen; try { ws?.close(); } catch {} ws = null; if (essai) return etat('', "Essai : du faux monde, rien n'est branché. Recharge la page pour ton vrai live."); if (!CFG.key) return etat('', "Pas de clé Euler : les cadeaux TikTok ne sont pas branchés."); etat('wait', `Connexion au live de @${CFG.user}…`);
  ouvertA = 0; ws = new WebSocket('wss://ws.eulerstream.com?' + new URLSearchParams({ uniqueId: CFG.user, apiKey: CFG.key })); ws.onopen = () => { if (n !== gen) return; ouvertA = Date.now(); etat('wait', 'Connecté à Euler, en attente du live…'); };
  ws.onmessage = e => { if (n !== gen || typeof e.data !== 'string') return; try { euler(JSON.parse(e.data)); etat('ok', `Branché au live de @${CFG.user}`); } catch (x) { console.warn(x); } };
  ws.onclose = e => { if (n !== gen) return; const fatal = [4400, 4401, 4403].includes(e.code), s = e.code === 4429 ? 60 : ouvertA && Date.now() - ouvertA > 20000 ? 2 : 15; etat(e.code === 4404 ? 'wait' : '', `Pas branché : ${POURQUOI[e.code] || `connexion perdue (${e.code})`}${fatal ? '. Vérifie plus bas.' : `. Nouvel essai dans ${s} s.`}`); if (!fatal) minuterie = setTimeout(brancher, s * 1000); };
}

// ---- les chansons
let miennes = []; const mien = id => String(id).startsWith('m-');
const octets = id => mien(id) ? MES.octets(id) : fetch(`pieds/tounes/${id}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
const charge = id => T.charge(id, () => octets(id));
function refaitListe() { if (!miennes.length) S.saint = true; jeu.liste([...miennes, ...(S.saint ? TOUNES : [])]); montreTounes(); avanceTot(); }
let demandee = 0; async function change(id) { // l'ancienne chanson continue pendant que la nouvelle se prépare
  const n = ++demandee; try { const c = await charge(id); if (n !== demandee) return; const g = temps(); T.joue(c); jeu.part(id); decale(g); } catch (e) { console.warn('chanson', id, e); if (n !== demandee) return; if (mien(id)) { const m = miennes.find(x => x.id === id); note(`« ${m?.titre} » ne joue pas ici : pas de rythme clair, ou format refusé.`); } essais++ < 12 ? setTimeout(() => jeu.brisee(id), 300) : note('Aucune chanson ne joue. Vérifie ta connexion.'); return; } essais = 0; montreTounes(); avanceTot();
}
let essais = 0; function avanceTot() { if (!parti) return; const s = jeu.prevoit(); T.oublie([jeu.encours, s, jeu.voulue]); charge(s).catch(() => {}); }
// ---- le temps : un compteur qui ne recule jamais, aligné sur les temps de la chanson en cours
let base = 0, glisse = 0, dernierB = 0; function dans(p) { const c = T.chanson(); if (!c) return 0; const t = c.t, n = t.length; if (p <= t[0]) return (p - t[0]) / (t[1] - t[0]); if (p >= t[n - 1]) return n - 1 + (p - t[n - 1]) / (t[n - 1] - t[n - 2]); let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; t[m] <= p ? a = m : b = m; } return a + (p - t[a]) / (t[b] - t[a]); }
const temps = () => T.chanson() ? base + dans(T.position()) : 0;
function decale(avant) { const d = dans(T.position()); base = Math.ceil(avant - d - 0.25); glisse = base + d - avant; } // la tuile suivante tombe sur un vrai temps ; le petit saut est étalé
const force = i => { const c = T.chanson(); return c?.f[i - base] ?? 0.6; };

// ---- l'écran
const texte = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }, mmss = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, redo = e => { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; };
const LISTE = [['', 1, 'Ton nom', 'merci'], ['s-passer', PRIX.PASSER, 'Passer', 'passer'], ['s-vite', PRIX.VITE, 'Plus vite', 'vite'], ['s-garde', PRIX.GARDE, 'Garder', 'garde'], ['s-choisir', PRIX.CHOISIR, 'Choisir', 'choisir']];
$('prix').innerHTML = LISTE.map(([s, p, t, e]) => `<li data-e="${e}"><div>${s ? `<svg><use href="#${s}"/></svg>` : '<i>🌹</i>'}${p}</div><span>${t}</span></li>`).join('');
const IC = { merci: '🌹', passer: '🍩', vite: '⚡', garde: '🐶', choisir: '🎶', abonne: '💛' }, MOT = { merci: 'MERCI', passer: 'PASSE LA CHANSON', vite: 'PLUS VITE !', garde: 'GARDE LA CHANSON', choisir: 'CHOISIT LA CHANSON', abonne: 'NOUVEL ABONNÉ' };
const mercis = []; let merciFin = 0, horloge = 0, annonceFin = 0; function merci(m) { const x = mercis.find(k => k.nom === m.nom && k.effet === m.effet); if (x) { x.n += m.n; return; } if (m.effet === 'merci' || m.effet === 'abonne') { if (mercis.length < 12) mercis.push(m); } else { const i = mercis.findIndex(k => k.effet === 'merci' || k.effet === 'abonne'); i < 0 ? mercis.push(m) : mercis.splice(i, 0, m); } }
function prochainMerci() { if (horloge < merciFin) return; if (!mercis.length) { if (horloge > merciFin + 3) $('merci').hidden = true; return; } const m = mercis.shift(); texte('m-t', MOT[m.effet]); texte('m-n', '@' + m.nom); texte('m-c', IC[m.effet] + (m.n > 1 ? ` ×${m.n}` : '')); texte('m-i', [...m.nom][0]?.toUpperCase() || '?'); const i = $('m-ph'); i.hidden = true; $('m-i').hidden = false; i.referrerPolicy = 'no-referrer'; i.onload = () => { i.hidden = false; $('m-i').hidden = true; }; if (m.photo) i.src = m.photo; else i.removeAttribute('src'); $('merci').hidden = false; redo($('merci')); merciFin = horloge + (mercis.length > 3 ? 1.1 : 2.2); }
function annonce(t, c = '#fff') { const a = $('annonce'); a.textContent = t; a.style.color = c; a.hidden = false; redo(a); annonceFin = horloge + 1.9; }
function choixListe() { const c = jeu.choix; $('choix').hidden = !c; if (!c) return; const l = jeu.tounes, k = c.nom + l.map(t => t.id); if ($('choix').dataset.k === k) return; $('choix').dataset.k = k; $('ch-l').replaceChildren(...l.slice(0, 12).map((t, i) => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = `${i + 1}. `; li.append(b, t.titre); return li; })); }
function evt(e) {
  if (e.type === 'change') { change(e.id); if (e.pourquoi === 'passe') { annonce('Chanson suivante !', '#ff8fa4'); T.SONS.passer(); } }
  if (e.type === 'part') { jeu.evtMonde = true; if (jeu.numero > 1) { scene.portail(); T.SONS.monde(); } }
  if (e.type === 'bis') { const g = temps(); T.bis(); decale(g); }
  if (e.type === 'cadeau') { merci(e); T.SONS[e.effet](); const x = [document.querySelector(`#prix [data-e="${e.effet}"]`), document.querySelector(`.b[data-e="${e.effet}"]`)]; for (const k of x) if (k) { k.classList.remove('on'); void k.offsetWidth; k.classList.add('on'); } if (e.effet === 'vite') annonce('Plus vite !', '#9fb0ff'); if (e.effet === 'garde') annonce('On la garde !', '#ffc24d'); if (e.effet !== 'merci') scene.confettis(0, 60); }
  if (e.type === 'abonne') merci({ nom: e.nom, photo: e.photo, effet: 'abonne', n: 1 });
  if (e.type === 'choisie') annonce(e.titre, '#d9c2ff');
}
let hudT = 0; function hud() {
  const c = T.chanson(); if (c) { const d = c.z - c.a, p = Math.min(d, Math.max(0, T.position() - c.a)); texte('titre', jeu.toune()?.titre || ''); texte('temps', mmss((d - p) / jeu.vitesse)); $('barre-i').style.width = p / d * 100 + '%'; } texte('combo', jeu.combo + 'x'); $('cadenas').hidden = !jeu.garde;
  $('n-passer').hidden = !jeu.passes; texte('n-passer', '+' + jeu.passes); texte('t-vite', jeu.vite > 0 ? Math.ceil(jeu.vite) + 's' : 'VITE'); texte('t-garde', jeu.garde > 0 ? Math.ceil(jeu.garde) + 's' : 'GARDE'); document.querySelector('.b.vite').classList.toggle('actif', jeu.vite > 0); document.querySelector('.b.garde').classList.toggle('actif', jeu.garde > 0);
  choixListe(); if (jeu.choix) texte('ch-t', `@${jeu.choix.nom}, écris le numéro de ta chanson (${Math.ceil(jeu.choix.reste)} s)`); $('prix').hidden = !S.prix || !jeu.cadeaux || !!jeu.choix; if (horloge > annonceFin) $('annonce').hidden = true;
}

// ---- la boucle
let avant = 0, lent = 0, imgs = 0, posee = 0, types = new Map(), vit = 1, repos = 0, mondeA = 0;
function image(t) {
  requestAnimationFrame(image); const brut = Math.min(200, t - avant), dt = Math.min(0.1, brut / 1000); avant = t; if (document.hidden) return; horloge += dt; imgs++; lent += brut; if (imgs === 90) { if (!Q.has('fixe')) scene.qualite(lent / 90) && tourner(); imgs = 0; lent = 0; }
  let b; if (parti && T.chanson() && !jeu.pause) {
    jeu.pas(dt); vit += (jeu.vitesse - vit) * Math.min(1, dt * 4); if (Math.abs(vit - jeu.vitesse) < 0.004) vit = jeu.vitesse; T.vitesse(vit);
    if (T.aFini()) { if (jeu.attend) { const g = temps(); T.bis(); decale(g); } else jeu.finie(); }
    const exact = temps(); glisse *= Math.exp(-dt * 6); if (Math.abs(glisse) < 0.001) glisse = 0; b = Math.max(dernierB, exact - glisse);
    for (let i = Math.floor(dernierB) + 1; i <= Math.floor(b); i++) { const x = types.get(i); if (x) { scene.tape(x); jeu.tape(); types.delete(i); } }
    posee = Math.max(posee, Math.floor(b) + 2); while (posee < b + VUES) { const x = jeu.tuile(posee, force(posee)); types.set(posee, x.type); scene.ajoute(posee, x); posee++; }
    if (b - mondeA > 72 && scene.portail()) mondeA = b; if (jeu.evtMonde) { jeu.evtMonde = false; mondeA = b; } dernierB = b;
  } else if (!parti) { repos += dt * 1.6; b = repos; } else b = dernierB;
  while (jeu.evts.length) evt(jeu.evts.shift()); scene.pas(dt, b, types.get(Math.floor(b) + 1)); prochainMerci(); if ((hudT -= dt) <= 0) { hudT = 0.1; hud(); }
}
Promise.all([document.fonts.load('400 40px "Titan One"'), document.fonts.load('800 40px "Baloo 2"')]).catch(() => {}).finally(() => { scene.refaitTextes(); tourner(); requestAnimationFrame(image); });

// ---- faux monde pour essayer (jamais pendant un vrai live)
const FAUX = ['Mimi_18', 'gab.qc', 'Kev', 'LéaTremblay', 'jo_hockey', 'Sam', 'danse_avec_eve', 'TiGuy', 'Noah', 'Zoé', 'Alex', 'MaudeB']; let ff = 0;
const faux = () => { const n = FAUX[ff++ % FAUX.length]; jeu.cadeau('demo-' + n, n, ff % 9 === 5 ? PRIX.VITE : ff % 11 === 8 ? PRIX.PASSER : ff % 17 === 12 ? PRIX.GARDE : 1, 1 + ff % 3); };

// ---- départ et réglages
let veille = null; async function allume() { try { if (navigator.wakeLock && !veille) { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release', () => { veille = null; }); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (parti) T.pause(true); return sauver(); } if (!parti) return; allume(); if (!jeu.pause) T.pause(false); if (!essai && CFG.key && (!ws || ws.readyState > 1)) brancher(); }); $('scene').addEventListener('pointerdown', () => { if (parti && !jeu.pause) { T.reveille(); allume(); } });
const compte = v => v.trim().replace(/^@/, '').replace(/^.*tiktok\.com\/@/, '').split(/[/?]/)[0]; $('dUser').value = CFG.user; if (CFG.key) { $('dCle').value = CFG.key; $('cle-note').textContent = 'Ta clé est déjà là.'; } if (navigator.standalone || matchMedia('(display-mode: standalone)').matches) $('installer').remove();
function partir() { if (parti) return; parti = true; $('depart').remove(); texte('titre', 'La musique arrive…'); T.reveille(); allume(); brancher(); pret.then(() => { refaitListe(); jeu.demande('depart', miennes[0]?.id || 'gauche'); }); }
$('dGo').onclick = () => { CFG.user = compte($('dUser').value) || CFG.user; CFG.key = $('dCle').value.trim(); ecrire('stfolie-conn', CFG); partir(); if (!CFG.key) ouvrir(true); };
$('dDemo').onclick = () => { essai = true; partir(); faux(); setInterval(() => { if (!jeu.pause) faux(); }, 4200); };
const note = t => { $('mus-note').textContent = t; if ($('dmus-note')) $('dmus-note').textContent = t; };
const propre = n => n.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/[_]+/g, ' ').trim().slice(0, 60) || 'Ma chanson';
async function ajoute(nom, o) { const x = { id: `m-${Date.now()}-${Math.floor(Math.random() * 1e6)}`, titre: propre(nom) }; await MES.garde(x, o); miennes.push(x); }
$('fMus').onchange = async () => { const f = [...$('fMus').files]; $('fMus').value = ''; if (!f.length) return; let bon = 0; for (const x of f) { if (miennes.length >= 40) break; note(`J'ajoute ${x.name}…`); try { await ajoute(x.name, await x.arrayBuffer()); bon++; } catch (e) { console.warn(e); } } note(bon ? `${miennes.length} chanson${miennes.length > 1 ? 's' : ''} à toi dans le jeu${bon < f.length ? `. ${f.length - bon} n'ont pas pu être gardées (téléphone plein ?)` : ''}.` : "Ton téléphone n'a pas pu garder ce fichier. Libère un peu d'espace et réessaie."); refaitListe(); };
const pret = (async () => { miennes = (await MES.liste()).sort((a, b) => a.id < b.id ? -1 : 1); if (!S.importe) { S.importe = true; garder(); const a = await MES.ancienne(); if (a?.octets) try { await ajoute(a.nom || 'Ma chanson', a.octets); } catch {} } if (miennes.length) note(`${miennes.length} chanson${miennes.length > 1 ? 's' : ''} à toi déjà là : ${miennes.map(m => m.titre).join(', ')}`); })();
function montreTounes() { if ($('panneau').hidden) return; $('tounes').replaceChildren(...jeu.tounes.map((t, i) => { const li = document.createElement('li'), s = document.createElement('span'), j = document.createElement('button'); s.textContent = `${i + 1}. ${t.titre}`; if (t.id === jeu.encours) s.className = 'ici'; j.textContent = 'Jouer'; j.onclick = () => jeu.demande('main', t.id); li.append(s, j); if (mien(t.id)) { const r = document.createElement('button'); r.textContent = 'Enlever'; r.onclick = async () => { miennes = miennes.filter(m => m.id !== t.id); await MES.enleve(t.id).catch(() => {}); refaitListe(); }; li.append(r); } return li; })); }
function boutons() { const b = (id, t, on) => { $(id).textContent = t; $(id).classList.toggle('on', !!on); }; b('bPause', jeu.pause ? 'Repartir' : 'Pause', jeu.pause); b('bPrix', S.prix ? 'Cacher la liste de prix' : 'Montrer la liste de prix', !S.prix); b('bCalme', jeu.cadeaux ? 'Couper les cadeaux' : 'Remettre les cadeaux', !jeu.cadeaux); b('bSon', `Petits bruits : ${S.son ? 'oui' : 'non'}`); b('bSaint', S.saint ? 'Jouer seulement mes chansons' : 'Remettre celles de Saint-T', !S.saint); $('bSaint').hidden = !miennes.length; $('avance').textContent = `${S.avance > 0 ? '+' : ''}${S.avance} ms`; montreTounes(); }
function ouvrir(v) { $('panneau').hidden = !v; if (v) { $('pUser').value = CFG.user; $('pCle').value = CFG.key; boutons(); } } $('gear').onclick = () => { if (parti) ouvrir($('panneau').hidden); }; $('bFermer').onclick = () => ouvrir(false);
const clic = (id, f) => { $(id).onclick = () => { f(); boutons(); }; }; clic('bPause', () => { jeu.pause = !jeu.pause; T.pause(jeu.pause); }); clic('bPasse', () => jeu.demande('passe')); clic('bMonde', () => scene.portail()); clic('bTour', () => { S.tour = ((S.tour || 0) + 90) % 360; garder(); tourner(); }); clic('bPrix', () => { S.prix = !S.prix; garder(); }); clic('bCalme', () => { jeu.cadeaux = !jeu.cadeaux; }); clic('bSon', () => { S.son = !S.son; garder(); }); clic('bSaint', () => { S.saint = !S.saint; garder(); refaitListe(); }); clic('bTot', () => { S.avance = Math.min(300, S.avance + 20); garder(); }); clic('bTard', () => { S.avance = Math.max(-300, S.avance - 20); garder(); });
$('bReco').onclick = () => { CFG.user = compte($('pUser').value) || CFG.user; CFG.key = $('pCle').value.trim(); ecrire('stfolie-conn', CFG); brancher(); };
let no = 0; const X = () => { const n = no++ % 6 + 1; return ['test' + n, `TEST ${n}`]; }; for (const [t, f] of [['Rose', () => jeu.cadeau(...X(), 1)], ['Passer', () => jeu.cadeau(...X(), PRIX.PASSER)], ['Vite', () => jeu.cadeau(...X(), PRIX.VITE)], ['Garder', () => jeu.cadeau(...X(), PRIX.GARDE)], ['Choisir', () => { jeu.cadeau('test', 'TEST', PRIX.CHOISIR); setTimeout(() => jeu.chat('test', '2'), 6000); }], ['Abonné', () => jeu.abonne(...X())]]) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; $('essais').append(b); }
window.PIEDS = { jeu, scene, T, euler, temps, get b() { return dernierB; }, get miennes() { return miennes; }, types, S };
if (Q.has('demo')) $('dDemo').click();
