/* Le Chef en tabarnouche — jeu de live de Saint-Tabarnouche
   Le chat écrit des plats, Chef Ti-Guy les goûte un par un et donne une note sur 10.
   Les cadeaux TikTok changent la partie (voir EFFETS plus bas).
   Adresse : http://localhost:4181/   Options : ?propre (cache le voyant) · ?voix=0 (sans voix) · ?demo
   Touches : 1-5 = tester chaque cadeau · L = +100 likes · A = abonnement · P = plat de test
             D = démo on/off · ESPACE = pause · S = sauter le plat · V = voix on/off · M = son on/off · N = nouvelle partie */
'use strict';
const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const CLE = 'chef-tabarnouche-v1';
const FILM = Q.has('film');

// ---------- Réglages ----------
const DUREE = FILM ? { goute: 1700, mache: 1500, verdict: 3200, pause: 400 } : { goute: 2600, mache: 2200, verdict: 4800, pause: 700 };   // un plat ≈ 10 s
const LIKES_ILLUMINE = 1000;      // likes pour « Saint-T s'illumine »
const MAX_FILE = 80;
const MINUTES_CHEF_INVITE = 3;
const EFFETS = [
  { min: 1, max: 9, t: 1 },        // 🌹 ton plat passe 1er
  { min: 10, max: 98, t: 2 },      // ☎️ Mémé appelle : colère −30 %
  { min: 99, max: 298, t: 3 },     // 🏆 10/10 garanti (ton plat, ou le plat en cours si tu n'en as pas)
  { min: 299, max: 999, t: 4 },    // 🌶️ piment fort : colère +50 %
  { min: 1000, max: 1e9, t: 5 }    // 👨‍🍳 deviens le chef 3 min
];

// ---------- Mise à l'échelle 9:16 ----------
function ajuster() {
  const s = Math.min(innerWidth / 1080, innerHeight / 1920);
  $('stage').style.transform = `translate(-50%,-50%) scale(${s})`;
}
addEventListener('resize', ajuster); ajuster();
if (Q.has('propre')) document.body.classList.add('propre');

// ---------- Décor ----------
(function decor() {
  const ns = 'http://www.w3.org/2000/svg';
  const g = $('maisons');
  const couleurs = ['#3a1f5c', '#2f1a4d', '#452266', '#361c55'];
  let x = -20, i = 0;
  while (x < 1100) {
    const w = 120 + (i * 37) % 70, h = 170 + (i * 53) % 150;
    if (x > 430 && x < 640) { x = 640; continue; }
    const y = 560 - h;
    const c = couleurs[i % 4];
    g.insertAdjacentHTML('beforeend', `<polygon points="${x - 8},${y} ${x + w / 2},${y - 70} ${x + w + 8},${y}" fill="#efe9ff"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>` +
      [0, 1].map((r) => [0, 1].map((k) => `<rect x="${x + 18 + k * (w - 66)}" y="${y + 28 + r * 70}" width="30" height="38" rx="4" fill="${(i + r + k) % 3 ? '#ffd66b' : '#6b4a8a'}"/>`).join('')).join(''));
    x += w + 14; i++;
  }
  const gl = $('guirlande');
  let d = 'M0 420 '; for (let k = 0; k <= 12; k++) d += `Q${k * 90 + 45} ${460} ${k * 90 + 90} 420 `;
  gl.insertAdjacentHTML('beforeend', `<path d="${d}" stroke="#1a0f2a" stroke-width="4" fill="none"/>`);
  const cl = ['#ff4d4d', '#ffd23f', '#5cff8a', '#5cc8ff', '#ff7ae0'];
  for (let k = 0; k < 48; k++) { const px = k * 22.5 + 11; const py = 420 + 30 * Math.sin(((px % 90) / 90) * Math.PI); gl.insertAdjacentHTML('beforeend', `<circle class="lum" cx="${px}" cy="${py + 8}" r="8" fill="${cl[k % 5]}"/>`); }
  const n = $('neige');
  for (let k = 0; k < 40; k++) {
    const f = document.createElement('div'); f.className = 'flocon'; f.textContent = '•';
    f.style.left = Math.random() * 1080 + 'px'; f.style.fontSize = (14 + Math.random() * 26) + 'px';
    f.style.animationDuration = (9 + Math.random() * 12) + 's'; f.style.animationDelay = (-Math.random() * 20) + 's';
    n.appendChild(f);
  }
})();

// ---------- État (gardé si la page se recharge) ----------
const neuf = () => ({ colere: 0, furax: 0, fermetures: 0, likes: 0, likesTotal: 0, topLikes: {}, file: [], servis: 0, numero: 0, prioritaires: {}, garantis: {}, invite: null, dejaServis: {} });
let S = neuf();
try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s) S = Object.assign(S, s); } catch {}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

// ---------- Plats : filtre, censure, illustrations ----------
const sansAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PAS_UN_PLAT = /^(salut|slt|bonjour|bonsoir|bjr|allo|allô|hey|hi|hello|yo|cc|coucou|lol|mdr|ptdr|xd|haha|hahaha|ok|oki|okay|oui|non|wow|merci|bravo|go|gg|nice|first|premier|1er|re|wesh|tg|ftg|bye|bonne nuit)[\s!.?]*$/i;
const INTERDITS = ['nègre', 'negre', 'nigga', 'nigger', 'negro', 'bougnoul', 'bicot', 'youpin', 'chinetoque', 'bridé', 'tapette', 'pédé', 'pede', 'fag', 'faggot', 'retard', 'mongol', 'trisomique', 'salope', 'pute', 'putain de ta', 'enculé', 'encule', 'nique ta', 'ntm', 'fdp', 'fils de pute', 'bite', 'zizi', 'pénis', 'penis', 'vagin', 'chatte', 'sexe', 'sex', 'porn', 'porno', 'cul', 'nichon', 'seins', 'boobs', 'viol', 'hitler', 'nazi', 'kkk', 'suicide', 'tuer', 'kill', 'drogue', 'cocaine', 'coke', 'weed', 'crack', 'meth', 'alcool', 'bière', 'biere', 'vodka', 'whisky', 'vin rouge', 'shooter', 'cigarette', 'vape'];
const motInterdit = (t) => { const s = ' ' + sansAccents(t).replace(/[^a-z0-9' ]/g, ' ') + ' '; return INTERDITS.some((m) => s.includes(' ' + sansAccents(m) + ' ') || (m.length > 5 && s.includes(sansAccents(m)))); };

// mot-clé → émojis (le 1er trouvé gagne la place du milieu)
const BOUFFE = [
  [/poutine/, '🍟🧀', 'sauce'], [/pate chinois|pâté chinois/, '🥔🌽🥩'], [/tourtiere|cipaille|pate a la viande/, '🥧'], [/sucre a la creme|fudge/, '🟫'],
  [/tarte au sucre|tarte/, '🥧'], [/pouding|chomeur/, '🍮'], [/feves|beans/, '🫘'], [/creton/, '🍞'], [/smoked meat/, '🥪'], [/queue de castor|beignet|donut/, '🍩'],
  [/tire|erable|sirop/, '🍁🍯'], [/guedille|hot.?dog|steamé|steame/, '🌭'], [/caca|crotte|merde|pipi|vomi|morve|poop/, '💩'], [/taco/, '🌮'], [/burrito|wrap/, '🌯'],
  [/pizza/, '🍕'], [/ananas/, '🍍'], [/sushi|maki/, '🍣'], [/ramen|nouille|pho/, '🍜'], [/spag|pate|pâte|lasagne|macaroni|carbonara|bolo/, '🍝'],
  [/burger|hambourg/, '🍔'], [/frite/, '🍟'], [/poulet|tender|nugget|wing|aile/, '🍗'], [/steak|boeuf|bœuf|viande|cote/, '🥩'], [/bacon|jambon|porc|cochon/, '🥓'],
  [/oeuf|œuf|omelette/, '🍳'], [/crepe|pancake|gaufre/, '🥞'], [/gateau|gâteau|cake|anniv/, '🎂'], [/cupcake|muffin/, '🧁'], [/chocolat|choco/, '🍫'],
  [/glace|creme glacee|crème glacée|sundae|gelato/, '🍨'], [/biscuit|cookie/, '🍪'], [/bonbon|candy/, '🍬'], [/soupe|bouillon|potage/, '🍲'], [/salade/, '🥗'],
  [/curry|cari|mafe|mafé|tajine|couscous|riz|biryani|attieke/, '🍛'], [/riz/, '🍚'], [/poisson|saumon|thon|morue|fish/, '🐟'], [/crevette|homard|crabe|fruits de mer/, '🦞'],
  [/fromage|raclette|fondue/, '🧀'], [/pain|sandwich|croque|baguette|toast/, '🥪'], [/croissant/, '🥐'], [/kebab|shawarma|gyro|poutine kebab/, '🥙'],
  [/patate|pomme de terre|puree|purée/, '🥔'], [/carotte/, '🥕'], [/brocoli|legume|légume/, '🥦'], [/tomate/, '🍅'], [/mais|maïs|blé d'inde|ble dinde/, '🌽'],
  [/banane/, '🍌'], [/pomme/, '🍎'], [/fraise/, '🍓'], [/cerise/, '🍒'], [/raisin/, '🍇'], [/melon|pasteque|pastèque/, '🍉'], [/citron/, '🍋'], [/avocat|guacamole/, '🥑'],
  [/piment|epice|épicé|hot/, '🌶️'], [/champignon/, '🍄'], [/escargot/, '🐌'], [/grenouille/, '🐸'], [/insecte|criquet|\bver\b/, '🐛'], [/chat\b/, '🐱'], [/chien/, '🐶'],
  [/cafe|café|latte/, '☕'], [/the\b|thé/, '🍵'], [/jus|smoothie|lait/, '🥤'], [/popcorn|pop corn/, '🍿'], [/dumpling|gyoza|ravioli/, '🥟'], [/bretzel|pretzel/, '🥨'],
  [/brochette|bbq|barbecue|grill/, '🍢'], [/miel/, '🍯'], [/noel|noël|dinde/, '🦃'], [/bonhomme|neige/, '☃️'], [/roche|caillou|pierre/, '🪨'], [/chaussette|bas\b/, '🧦'],
  [/soulier|botte/, '👢'], [/savon/, '🧼'], [/sapin/, '🎄']
];
function illustrer(plat) {
  const s = sansAccents(plat);
  let out = [], sauce = false;
  for (const [re, em, extra] of BOUFFE) {
    if (re.test(s)) { for (const e of Array.from(new Intl.Segmenter().segment(em), (x) => x.segment)) if (!out.includes(e)) out.push(e); if (extra === 'sauce') sauce = true; }
    if (out.length >= 3) break;
  }
  if (!out.length) out = ['🍲'];
  return { emojis: out.slice(0, 3), sauce };
}
function nettoyer(t) {
  return String(t || '').replace(/https?:\/\/\S+/g, '').replace(/@\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 48);
}
function estUnPlat(t) {
  if (!t || t.length < 3) return false;
  if (!/[a-zà-ÿ]{2}/i.test(t)) return false;        // juste des émojis ou des chiffres
  if (PAS_UN_PLAT.test(t)) return false;
  if (/^[!/]/.test(t)) return false;
  return true;
}

// ---------- Notes et phrases du chef ----------
const QUEBEC = /poutine|pate chinois|tourtiere|cipaille|sucre a la creme|tarte au sucre|pouding|chomeur|feves au lard|creton|smoked meat|queue de castor|tire|erable|guedille|steame|pate a la viande|ragout|soupe aux pois|grands-peres|bines/;
const DEGUEU = /caca|crotte|merde|pipi|vomi|morve|poop|roche|caillou|chaussette|soulier|savon|insecte|ver de terre|escargot cru/;
const ANANAS = /ananas/;
const PHRASES = {
  degueu: ['Tu veux que je goûte ÇA? Dehors!', 'Mon estomac vient de démissionner.', 'Même le chien du voisin en veut pas.', 'J\'appelle la santé publique.', 'C\'est pas un plat, c\'est un crime!', 'Ma toque vient de tomber de dégoût.'],
  ananas: ['De l\'ananas? Sur MA pizza?!', 'L\'ananas, c\'est pour le dessert, mon ami!', 'Je vais faire semblant que j\'ai rien vu.'],
  censure: ['On parle pas de même dans ma cuisine!', 'Pas de ça au resto de Saint-T!', 'Va te laver la bouche avec du savon!'],
  zero: ['Zéro. Pis je suis généreux.', 'Ça goûte le fond de la poubelle.', 'Même le Grinch voudrait pas.', 'J\'ai perdu le goût. Pour toujours.', 'Ma grand-mère se retourne dans sa tombe.'],
  bas: ['Trop salé. Beaucoup trop salé!', 'C\'est froid au milieu, ça!', 'Ça goûte le carton mouillé.', 'Ouin… non. Juste non.', 'T\'as oublié de le cuire?', 'Je te renvoie à l\'école de cuisine!', 'La nappe demande un taxi!', 'Recommence. Pis lave tes mains.'],
  moyen: ['Pas pire… mais pas mieux.', 'C\'est mangeable. Juste mangeable.', 'Il manque de quoi… du talent?', 'Correct pour un mardi soir.', 'Je goûte encore. Par prudence.', 'Ouin. Ça passe… de justesse.'],
  bon: ['Hey! C\'est bon en tabarnouche!', 'Ça, c\'est de la vraie bouffe!', 'Je pourrais en manger tous les jours!', 'Bravo! Tu peux travailler ici!', 'Mmmh! Ça me rappelle ma mère!', 'Enfin quelqu\'un qui sait cuisiner!'],
  dix: ['DIX SUR DIX! Je pleure!', 'TOQUE D\'OR! Le meilleur plat du village!', 'C\'est le plat de l\'année à Saint-T!', 'Je mets ta photo sur le mur du resto!'],
  quebec: ['Ça, c\'est le Québec dans une assiette!', 'Comme chez Mémé à Noël!', 'Fierté de Saint-Tabarnouche!', 'Ça réchauffe le cœur en hiver!'],
  goute: ['Je goûte…', 'Voyons voir ça…', 'À table!', 'Hmm… ça sent quoi, ça?', 'Montre-moi ça…', 'On goûte!']
};
const hasard = (a) => a[Math.floor(Math.random() * a.length)];
function juger(item) {
  if (item.film) return { note: item.film.note, cat: item.film.cat, ligne: item.film.ligne, clip: item.film.clip };
  const s = sansAccents(item.plat);
  if (item.censure) return { note: 0, cat: 'censure' };
  if (item.garanti) return { note: 10, cat: 'dix' };
  if (DEGUEU.test(s)) return { note: Math.floor(Math.random() * 2), cat: 'degueu' };
  if (ANANAS.test(s)) return { note: 1 + Math.floor(Math.random() * 2), cat: 'ananas' };
  let n = Math.round(Math.random() * 10);
  if (Math.random() < 0.3) n = Math.round(Math.random() * 4);           // le chef est difficile
  if (QUEBEC.test(s)) n = Math.min(10, n + 4);
  n -= Math.round(S.colere / 40);                                       // fâché = plus sévère
  n = Math.max(0, Math.min(10, n));
  if (QUEBEC.test(s) && n >= 6) return { note: n, cat: n === 10 ? 'dix' : 'quebec' };
  return { note: n, cat: n === 10 ? 'dix' : n >= 7 ? 'bon' : n >= 5 ? 'moyen' : n >= 1 ? 'bas' : 'zero' };
}

// ---------- Son (synthétisé, sans fichier) et voix ----------
let sonOn = true, voixOn = Q.get('voix') !== '0';
let AC = null;
const ac = () => { if (!AC) try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} if (AC && AC.state === 'suspended') AC.resume(); return AC; };
addEventListener('pointerdown', ac); addEventListener('keydown', ac);
function bip(freq, dur, type = 'sine', vol = 0.25, glisse = 0, delai = 0) {
  if (!sonOn) return; const a = ac(); if (!a) return;
  const t = a.currentTime + delai, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (glisse) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + glisse), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function bruit(dur, vol = 0.3, delai = 0) {
  if (!sonOn) return; const a = ac(); if (!a) return;
  const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g).connect(a.destination); s.start(a.currentTime + delai);
}
const SON = {
  cloche: () => { bip(1320, 1.2, 'sine', 0.3); bip(2640, 0.8, 'sine', 0.08); },
  leve: () => bip(300, 0.35, 'triangle', 0.15, 500),
  miam: () => { bip(220, 0.12, 'square', 0.06); bip(240, 0.12, 'square', 0.06, 0, 0.25); bip(210, 0.12, 'square', 0.06, 0, 0.5); },
  ok: () => { [523, 659, 784].forEach((f, i) => bip(f, 0.25, 'triangle', 0.22, 0, i * 0.1)); },
  ko: () => { bruit(0.18, 0.4); bip(160, 0.5, 'sawtooth', 0.2, -80, 0.05); },
  dix: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => bip(f, 0.35, 'triangle', 0.22, 0, i * 0.11)); },
  furax: () => { bruit(0.9, 0.6); bip(110, 1.2, 'sawtooth', 0.3, -60); bip(90, 1.2, 'square', 0.15, -40, 0.1); },
  tel: () => { for (let i = 0; i < 4; i++) { bip(880, 0.08, 'square', 0.12, 0, i * 0.16); bip(660, 0.08, 'square', 0.12, 0, i * 0.16 + 0.08); } },
  rose: () => bip(1046, 0.3, 'sine', 0.2, 400),
  piment: () => { bip(200, 0.6, 'sawtooth', 0.2, 600); bruit(0.5, 0.3, 0.3); },
  couronne: () => { [392, 523, 659, 784, 1046].forEach((f, i) => bip(f, 0.4, 'square', 0.12, 0, i * 0.13)); },
  like: () => { [784, 988, 1175, 1568].forEach((f, i) => bip(f, 0.3, 'sine', 0.18, 0, i * 0.08)); }
};
// Voix : ElevenLabs par le serveur (/tts, voix québécoise qui hurle) sinon la voix française du Mac
const VOIX_FURAX = '[furious] [shouting] LÀ, C\'EST ASSEZ! [screaming] JE SUIS EN TABARNOUCHE! TOUT LE MONDE DEHORS!';
const VOIX_FERME = '[furious] [screaming] C\'EST ASSEZ! JE FERME LE RESTO! [shouting] TOUT LE MONDE DEHORS! TOUT DE SUITE!';
const VOIX_MEME = '[surprised] Allô? [softly] Ah… Mémé… [sighs] Oui… oui… je me calme. Promis, Mémé.';
const TON = { degueu: '[disgusted] [shouting]', ananas: '[angry] [shouting]', censure: '[angry] [shouting]', zero: '[angry] [shouting]', bas: '[angry] [shouting]', moyen: '[sarcastic]', bon: '[excited]', quebec: '[excited] [happy]', dix: '[excited] [shouting]' };
const NOTE_TXT = ['ZÉRO sur dix', 'UN sur dix', 'DEUX sur dix', 'TROIS sur dix', 'QUATRE sur dix', 'Cinq sur dix', 'Six sur dix', 'Sept sur dix', 'Huit sur dix', 'NEUF sur dix', 'DIX SUR DIX'];
function ttsVerdict(v, ligne) {
  const fin = v.note === 10 ? ' DIX SUR DIX!' : v.note < 5 ? ` ${NOTE_TXT[v.note]}! REFUSÉ!` : ` ${NOTE_TXT[v.note]}.`;
  return `${TON[v.cat] || '[angry]'} ${ligne}${fin}`;
}
const ttsPlat = (p) => `Hmm… ${p}?`;
for (const k of Object.keys(SON)) { const f = SON[k]; SON[k] = (...a) => { if (window.__journal) window.__journal.push({ t: performance.now(), son: k }); return f(...a); }; }
let voixFr = null, voixServeur = location.protocol !== 'file:';
function choisirVoix() {
  const v = speechSynthesis.getVoices();
  voixFr = v.find((x) => /fr[-_]CA/i.test(x.lang)) || v.find((x) => /^fr/i.test(x.lang)) || null;
}
if ('speechSynthesis' in window) { choisirVoix(); speechSynthesis.onvoiceschanged = choisirVoix; }
const cacheClips = new Map();
function chargerClip(texte, modele = 'eleven_v3') {
  if (!voixOn || !voixServeur || !texte) return Promise.resolve(null);
  const cle = modele + '|' + texte;
  if (cacheClips.has(cle)) return cacheClips.get(cle);
  const pr = fetch('/tts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: texte, model: modele }) })
    .then((r) => { if (r.status === 503) voixServeur = false; if (!r.ok) throw new Error('tts ' + r.status); return r.arrayBuffer(); })
    .then((buf) => { const a = ac(); return a ? a.decodeAudioData(buf) : null; })
    .catch(() => null);
  cacheClips.set(cle, pr);
  if (cacheClips.size > 120) cacheClips.delete(cacheClips.keys().next().value);
  return pr;
}
const prechargerVerdict = (v, ligne) => chargerClip(ttsVerdict(v, ligne));
const fichiersFilm = {};
const v_url = (p) => Object.keys(fichiersFilm).find((k) => fichiersFilm[k] === p);
function chargerFichier(url) {
  if (!fichiersFilm[url]) fichiersFilm[url] = fetch(url).then((r) => r.arrayBuffer()).then((b) => ac().decodeAudioData(b)).catch(() => null);
  return fichiersFilm[url];
}
let sourceVoix = null, analyseur = null;
function analyseurVoix() {
  const a = ac(); if (!a) return null;
  if (!analyseur) {
    analyseur = a.createAnalyser(); analyseur.fftSize = 512; analyseur.connect(a.destination);
    const data = new Uint8Array(analyseur.fftSize);
    if (!FILM) C3.amplitude(() => { analyseur.getByteTimeDomainData(data); let m = 0; for (let i = 0; i < data.length; i += 4) m = Math.max(m, Math.abs(data[i] - 128)); return m / 128; });
  }
  return analyseur;
}
// Joue un clip déjà chargé (promesse) ; sinon la voix du Mac. Retourne la durée en ms.
async function jouerClip(promesse, texteMac, fort, macSiEchec = true) {
  if (!voixOn) return 0;
  let buf = null;
  try { buf = await Promise.race([promesse, attendre(2500).then(() => null)]); } catch {}
  if (buf) {
    try { sourceVoix?.stop(); } catch {}
    try { speechSynthesis.cancel(); } catch {}
    const a = ac(), s = a.createBufferSource(); s.buffer = buf;
    const g = a.createGain(); g.gain.value = 1.0; s.connect(g).connect(analyseurVoix());
    s.start(); sourceVoix = s;
    const ms = buf.duration * 1000; C3.parle(ms, fort ? 1.15 : 1);
    if (window.__journal) window.__journal.push({ t: performance.now(), voix: v_url(promesse) || texteMac });
    return ms;
  }
  return macSiEchec ? direMac(texteMac, fort) : 0;
}
function direMac(t, fort) {
  if (!voixOn || !('speechSynthesis' in window) || !t) return 0;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t.replace(/\[[^\]]*\]/g, '').replace(/[^\p{L}\p{N}\s.,!?'’/-]/gu, ''));
    if (voixFr) u.voice = voixFr; u.lang = voixFr?.lang || 'fr-CA';
    u.rate = fort ? 1.25 : 1.08; u.pitch = fort ? 1.35 : 0.85; u.volume = 1;
    const ms = Math.max(1200, t.length * 75);
    u.onstart = () => C3.parle(ms, fort ? 1.15 : 1);
    u.onend = () => C3.parle(0);
    speechSynthesis.speak(u);
    return ms;
  } catch { return 0; }
}
function parler(tts, texteMac, fort, modele, macSiEchec = true) {
  if (FILM) return tts === VOIX_FURAX ? jouerClip(chargerFichier('voix-demo/furax.mp3'), 'voix-demo/furax.mp3', true) : 0;
  return jouerClip(chargerClip(tts, modele), texteMac, fort, macSiEchec);
}
function dire(t) { return direMac(t, false); }

// ---------- Affichage ----------
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let exprCourante = '';
function niveauColere() { C3.colere(S.colere); }
function majHud() {
  $('colTxt').textContent = `${Math.round(S.colere)} %`;
  $('jauge').querySelector('i').style.width = `${S.colere}%`;
  $('furaxTxt').textContent = `${S.furax} / 3`;
  $('likesTxt').textContent = `${Math.max(0, LIKES_ILLUMINE - S.likes)} ♥`;
  niveauColere();
  const top = Object.entries(S.topLikes).sort((a, b) => b[1].n - a[1].n).slice(0, 3);
  ['top1', 'top2', 'top3'].forEach((id, i) => { const t = top[i]; $(id).innerHTML = t ? `${['🥇', '🥈', '🥉'][i]} ${esc(t[1].nom)}<small>❤️ ${t[1].n.toLocaleString('fr-CA')}</small>` : '<small>—</small>'; });
  majFile();
}
function majFile() {
  const f = S.file;
  f.slice(0, 2).forEach((x) => { if (!x.censure) chargerClip(ttsPlat(x.plat), 'eleven_flash_v2_5'); });
  $('pro').textContent = f[0] ? '@' + f[0].nom : '—';
  $('nb').textContent = f.length;
  $('ens').textContent = f.length > 1 ? 'Ensuite : ' + f.slice(1, 4).map((x, i) => `@${x.nom} n°${i + 2}`).join(' · ') : 'Ensuite : écris ton plat!';
}
function bulle(qui, txt, verdict = null) {
  const b = $('bulle');
  $('qui').textContent = qui; $('txt').textContent = txt;
  b.classList.toggle('verdict', !!verdict);
  const bd = $('badge');
  if (verdict) {
    $('note').innerHTML = `${verdict.note}<small>/10</small>`;
    $('verdict').textContent = verdict.note === 10 ? 'TOQUE D\'OR' : verdict.note >= 6 ? 'VALIDÉ' : 'REFUSÉ';
    bd.className = verdict.note === 10 ? 'or' : verdict.note >= 6 ? 'ok' : 'ko';
    requestAnimationFrame(() => bd.classList.add('on'));
  } else bd.className = '';
  b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 200);
}
function expression(e) { exprCourante = e || ''; C3.expr(e || 'neutre'); }
function annonce(a, b, ms = 3000, couleur = '#ff3b3b') {
  $('annA').textContent = a; $('annB').textContent = b || ''; $('annA').style.color = couleur;
  $('annonce').classList.add('on'); clearTimeout(annonce.t); annonce.t = setTimeout(() => $('annonce').classList.remove('on'), ms);
}
function flash(c = '#f00', o = 0.45) { const f = $('flash'); f.style.background = c; f.style.opacity = o; setTimeout(() => { f.style.opacity = 0; }, 250); }
function secouer() { const s = $('scene'); s.classList.remove('secoue'); void s.offsetWidth; s.classList.add('secoue'); }
function confettis(emojis, n = 26, depuis = [540, 1100]) {
  const c = $('confettis');
  for (let i = 0; i < n; i++) {
    const e = document.createElement('div'); e.className = 'conf'; e.textContent = hasard(emojis);
    e.style.left = depuis[0] + 'px'; e.style.top = depuis[1] + 'px';
    e.style.setProperty('--dx', (Math.random() * 1100 - 550) + 'px'); e.style.setProperty('--dy', (Math.random() * -900 + 200) + 'px'); e.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    c.appendChild(e); setTimeout(() => e.remove(), 2300);
  }
}
let tickerMsgs = ['Abonne-toi · le chef goûte TOUT', 'Un plat par personne dans la file', '🌹 1 rose = ton plat passe en premier', '🏆 99 pièces = 10/10 garanti', 'Qui va avoir la TOQUE D\'OR?'];
let tickerI = 0;
setInterval(() => { $('ticker').textContent = tickerMsgs[tickerI++ % tickerMsgs.length]; }, 4000);
function ticker(t) { $('ticker').textContent = t; }
function allumerCadeau(t) { const c = document.querySelector(`.cad[data-t="${t}"]`); if (!c) return; c.classList.remove('actif'); void c.offsetWidth; c.classList.add('actif'); }
function nomChef() { return S.invite && S.invite.fin > Date.now() ? S.invite.nom : null; }
function majInvite() {
  const n = nomChef();
  C3.toque(n ? n.slice(0, 14).toUpperCase() : 'TI-GUY');
  const inv = $('invite');
  $('sousTitre').style.display = n ? 'none' : 'block';
  if (n) { inv.style.display = 'block'; const min = Math.ceil((S.invite.fin - Date.now()) / 60000); inv.innerHTML = `${S.invite.avatar ? `<img src="${esc(S.invite.avatar)}" referrerpolicy="no-referrer">` : '👨‍🍳 '}Chef invité : @${esc(n)} <span style="color:#fff">(${min} min)</span>`; }
  else { inv.style.display = 'none'; if (S.invite) { S.invite = null; sauver(); } }
}
setInterval(majInvite, 5000);

// ---------- Colère ----------
function changerColere(d, ev) {
  S.colere = Math.max(0, Math.min(100, S.colere + d));
  if (S.colere >= 100) furax(ev);
  majHud(); sauver();
}
let bloque = 0;
function furax() {
  S.colere = 0; S.furax++;
  expression('furax');
  SON.furax(); flash('#f00', 0.6); secouer();
  C3.lancer(['🍝', '🍕', '🥖', '🧀', '🍅', '🥔', '🍗', '🌭']); C3.foule('peur', 4500);
  if (S.furax >= 3) {
    S.furax = 0; S.fermetures++;
    annonce('RESTO FERMÉ!', 'Chef Ti-Guy a lancé sa toque… réouverture dans 15 s', 6000);
    parler(VOIX_FERME, 'C\'est assez! Je ferme le resto! Tout le monde dehors!', true);
    bloque = Date.now() + 15000;
  } else {
    annonce('FURAX !', `Chef Ti-Guy pète sa coche (${S.furax}/3)`, 3200);
    parler(VOIX_FURAX, 'Là, c\'est assez! Je suis en tabarnouche! Tout le monde dehors!', true);
    bloque = Date.now() + 4500;
  }
  setTimeout(() => { if (!enCours) expression(''); }, 4500);
  majHud(); sauver();
}

// ---------- File et boucle de dégustation ----------
let enCours = null, pause = false, demo = !FILM && (Q.has('demo') || location.protocol === 'file:');
function ajouterPlat(ev, texte, film) {
  const plat = nettoyer(texte);
  if (!estUnPlat(plat)) return;
  const user = ev.user || ev.nickname;
  if (enCours && enCours.user === user) return;
  if (S.file.some((x) => x.user === user)) return;           // un plat à la fois par personne
  if (S.file.length >= MAX_FILE) return;
  const censure = motInterdit(plat);
  const item = { user, nom: (ev.nickname || user || 'visiteur').slice(0, 20), avatar: ev.avatar || '', plat: censure ? '🤐 (plat censuré)' : plat, censure, n: ++S.numero, film };
  if (S.garantis[user]) { item.garanti = true; delete S.garantis[user]; }
  if (S.prioritaires[user]) { delete S.prioritaires[user]; S.file.unshift(item); }
  else S.file.push(item);
  majFile(); sauver();
  $('recuF').textContent = `Bien reçu : @${item.nom} n°${item.n}`;
}
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
let sauter = false, forcer = null;
async function boucle() {
  for (;;) {
    if (pause || Date.now() < bloque || !S.file.length) {
      if (!S.file.length && !pause && Date.now() >= bloque && !boucle.vide) { boucle.vide = true; bulle('Le resto est ouvert!', 'Écris ton plat dans le chat 🍽️'); C3.cloche(false); C3.montrerBouffe(false); expression(''); }
      await attendre(400); continue;
    }
    boucle.vide = false;
    const item = enCours = S.file.shift(); majFile(); sauver();
    sauter = false; forcer = null;
    // 1. On amène le plat sous la cloche
    const ill = illustrer(item.plat);
    C3.cloche(false); C3.montrerBouffe(false);
    const chefNom = nomChef();
    let v = juger(item);
    let ligne = v.ligne || hasard(PHRASES[v.cat]);
    let clipVerdict = v.clip ? chargerFichier(v.clip) : prechargerVerdict(v, ligne);             // la voix se prépare pendant qu'il goûte
    bulle(`@${item.nom} • ${hasard(PHRASES.goute)}`, item.plat);
    expression(''); SON.cloche();
    setTimeout(() => C3.plat(ill.emojis, ill.sauce), 500);
    parler(item.censure ? null : ttsPlat(item.plat), item.censure ? 'Hmm, c\'est quoi ça?' : item.plat, false, 'eleven_flash_v2_5', !voixServeur);
    await attendre(DUREE.goute); if (sauter) continue;
    // 2. On lève la cloche, le chef goûte
    C3.cloche(true); SON.leve();
    setTimeout(() => C3.montrerBouffe(true), 200);
    await attendre(700);
    expression('goute'); SON.miam();
    await attendre(DUREE.mache); if (sauter) continue;
    // 3. Verdict
    if (forcer != null && forcer !== v.note) {
      v = { note: forcer, cat: forcer === 10 ? 'dix' : forcer >= 6 ? 'bon' : 'bas' };
      ligne = hasard(PHRASES[v.cat]); clipVerdict = prechargerVerdict(v, ligne);
    }
    bulle(`${chefNom ? 'Chef @' + chefNom : '@' + item.nom} • ${item.plat}`, ligne, v);
    S.servis++;
    if (v.note === 10) { expression('content'); SON.dix(); confettis(['⭐', '🏆', '👨‍🍳', '✨', '🎉'], 30, [540, 1250]); annonce('TOQUE D\'OR', `@${item.nom} · 10/10`, 2600, '#ffd23f'); C3.foule('joie', 4000); changerColere(-20); }
    else if (v.note >= 6) { expression('content'); SON.ok(); confettis(['✨', '⭐'], 8, [540, 1250]); C3.foule('joie', 2500); changerColere(-8); }
    else { expression('fache'); SON.ko(); secouer(); C3.foule('peur', 2500); changerColere(v.cat === 'degueu' || v.cat === 'censure' ? 30 : 12 + Math.round(Math.random() * 12), item); }
    const duree = await jouerClip(clipVerdict, ligne + ` ${v.note} sur 10.`, v.note < 6 || v.note === 10);
    enCours = null;
    await attendre(Math.max(DUREE.verdict, duree + 900));
    if (exprCourante !== 'furax') expression('');
    await attendre(DUREE.pause);
  }
}

// ---------- Cadeaux, likes, abonnements ----------
const series = new Map();
const partages = {};
function effetCadeau(unit, ev, fois) {
  const ef = EFFETS.find((e) => unit >= e.min && unit <= e.max) || EFFETS[0];
  const user = ev.user || ev.nickname, nom = ev.nickname || user;
  allumerCadeau(ef.t);
  if (ef.t === 1) {
    SON.rose();
    const i = S.file.findIndex((x) => x.user === user);
    if (i > 0) { const [it] = S.file.splice(i, 1); S.file.unshift(it); ticker(`🌹 @${nom} passe en premier!`); }
    else if (i === -1 && !(enCours && enCours.user === user)) { S.prioritaires[user] = 1; ticker(`🌹 @${nom} : écris ton plat, tu passes 1er!`); }
    else ticker(`🌹 Merci @${nom}!`);
    if (fois >= 5) changerColere(-5);
  } else if (ef.t === 2) {
    SON.tel(); expression('tel');
    bulle('☎️ Mémé appelle le chef…', `« Calme-toi mon Ti-Guy! » (merci @${nom})`);
    parler(VOIX_MEME, 'Allô Mémé? Oui… oui… je me calme. Promis.', false);
    changerColere(-30 * fois);
    setTimeout(() => { if (exprCourante === 'tel') expression(''); }, 4000);
  } else if (ef.t === 3) {
    SON.couronne();
    const i = S.file.findIndex((x) => x.user === user);
    if (i >= 0) { S.file[i].garanti = true; const [it] = S.file.splice(i, 1); S.file.unshift(it); ticker(`🏆 @${nom} : 10/10 garanti, tu passes 1er!`); }
    else if (enCours && enCours.user === user) { enCours.garanti = true; forcer = 10; }
    else { S.garantis[user] = 1; S.prioritaires[user] = 1; ticker(`🏆 @${nom} : écris ton plat → 10/10 garanti!`); }
    annonce('10/10 GARANTI', `@${nom}`, 2200, '#ffd23f');
  } else if (ef.t === 4) {
    SON.piment(); flash('#ff6a00', 0.5);
    annonce('🌶️ PIMENT FORT!', `@${nom} a pimenté le chef`, 2400, '#ff8a00');
    confettis(['🌶️', '🔥'], 22, [540, 1250]); C3.lancer(['🌶️', '🔥']);
    changerColere(50 * fois, ev);
  } else if (ef.t === 5) {
    SON.couronne(); confettis(['👨‍🍳', '⭐', '🎉', '🏆'], 40, [540, 1100]);
    S.invite = { nom, avatar: ev.avatar || '', fin: Date.now() + MINUTES_CHEF_INVITE * 60000 };
    annonce('NOUVEAU CHEF!', `@${nom} prend la toque ${MINUTES_CHEF_INVITE} min`, 3500, '#b388ff');
    parler(`[excited] [shouting] Nouveau chef! ${nom} prend ma toque!`, `Nouveau chef! ${nom} prend ma toque!`, false);
    S.colere = 0; majInvite();
  }
  majHud(); sauver();
}
function illumine() {
  SON.like(); annonce('SAINT-T S\'ILLUMINE ✨', 'Merci pour les likes!', 2600, '#ffd23f');
  document.querySelectorAll('#guirlande .lum').forEach((l, i) => { l.animate([{ opacity: 1, r: 8 }, { opacity: 0.2, r: 14 }, { opacity: 1, r: 8 }], { duration: 500, iterations: 8, delay: i * 15 }); });
  confettis(['🎆', '✨', '🎇', '⭐'], 26, [540, 700]);
  changerColere(-10);
}
function onEvent(ev) {
  if (!ev || !ev.type) return;
  switch (ev.type) {
    case 'status':
      $('etat').classList.toggle('ok', !!ev.connected);
      $('etat').querySelector('span').textContent = ev.connected ? `En direct @${ev.username}` : (/attente/i.test(ev.message || '') ? `En attente du LIVE @${ev.username}…` : (ev.message || 'Hors ligne').slice(0, 60));
      break;
    case 'chat': ajouterPlat(ev, ev.comment); break;
    case 'gift': {
      const cle = `${ev.user}|${ev.giftId ?? ev.giftName}`;
      const deja = series.get(cle) || 0;
      const total = Math.max(1, ev.repeatCount || 1);
      const fois = total - deja;
      if (fois <= 0) { if (ev.repeatEnd) series.delete(cle); return; }
      if (ev.repeatEnd || ev.giftType !== 1) series.delete(cle); else series.set(cle, total);
      effetCadeau(Math.max(1, ev.coins || 1), ev, fois);
      break;
    }
    case 'like': {
      const n = ev.likeCount || 1, u = ev.user || ev.nickname;
      S.likes += n; S.likesTotal += n;
      const t = S.topLikes[u] || (S.topLikes[u] = { nom: ev.nickname || u, n: 0 }); t.n += n;
      if (Object.keys(S.topLikes).length > 300) { const garder = Object.entries(S.topLikes).sort((a, b) => b[1].n - a[1].n).slice(0, 50); S.topLikes = Object.fromEntries(garder); }
      while (S.likes >= LIKES_ILLUMINE) { S.likes -= LIKES_ILLUMINE; illumine(); }
      majHud(); sauver();
      break;
    }
    case 'follow': ticker(`➕ Bienvenue au resto @${ev.nickname}!`); break;
    case 'subscribe': ticker(`⭐ @${ev.nickname} est membre VIP du resto!`); S.prioritaires[ev.user] = 1; break;
    case 'share': {
      const now = Date.now(); if (partages[ev.user] && now - partages[ev.user] < 60000) return; partages[ev.user] = now;
      ticker(`🔁 Merci @${ev.nickname} pour le partage!`); changerColere(-3); break;
    }
    case 'command': commande(ev); break;
  }
}
function commande(c) {
  const faux = { user: 'louis' + Math.random(), nickname: c.nickname || 'Test', avatar: '' };
  switch (c.action) {
    case 'cadeau': onEvent({ type: 'gift', ...faux, coins: Number(c.coins) || 1, repeatCount: 1, repeatEnd: true, giftType: 0, giftId: 't' }); break;
    case 'likes': onEvent({ type: 'like', ...faux, nickname: 'Test', user: 'test', likeCount: Number(c.n) || 100 }); break;
    case 'abonne': onEvent({ type: 'follow', ...faux }); break;
    case 'plat': ajouterPlat({ ...faux, nickname: c.nickname || 'Louis' }, c.plat || hasard(PLATS_DEMO)); break;
    case 'pause': pause = c.on ?? !pause; ticker(pause ? '⏸ Le chef prend une pause' : '▶️ Le chef est de retour!'); break;
    case 'sauter': sauter = true; enCours = null; bulle('Plat suivant!', '🗑️ Poubelle!'); break;
    case 'forcer': forcer = Number(c.note); break;
    case 'colere': changerColere(Number(c.n) || 0); break;
    case 'furax': furax(); break;
    case 'vider': S.file = []; majFile(); sauver(); break;
    case 'invite_fin': S.invite = null; majInvite(); sauver(); break;
    case 'illumine': illumine(); break;
    case 'demo': demo = !!c.on; break;
    case 'son': sonOn = !!c.on; break;
    case 'voix': voixOn = !!c.on; if (!voixOn) try { speechSynthesis.cancel(); } catch {} break;
    case 'nouvelle': S = neuf(); localStorage.removeItem(CLE); majHud(); majInvite(); bulle('Le resto est ouvert!', 'Écris ton plat dans le chat 🍽️'); break;
  }
}

// ---------- Connexion au serveur (SSE) ----------
function connecter() {
  if (location.protocol === 'file:') { $('etat').querySelector('span').textContent = 'Démo (sans serveur)'; return; }
  const es = new EventSource('/events');
  es.onmessage = (m) => { try { onEvent(JSON.parse(m.data)); } catch (e) { console.warn(e); } };
  es.onerror = () => { $('etat').classList.remove('ok'); $('etat').querySelector('span').textContent = 'Serveur arrêté ? (relance DEMARRER-CHEF-MAC)'; };
}
connecter();

// ---------- Démo ----------
const NOMS_DEMO = ['dy28', 'Oce', 'LEGACY', 'Cocotine', 'jaypvvv12', 'MLTT_48', 'Sam faucher', 'J-S', 'Sushi', 'Lexi', 'Thom', 'Paquin', 'Raph', 'Cora', 'Gab'];
const PLATS_DEMO = ['poutine triple fromage', 'pâté chinois de ma mère', 'pizza à l\'ananas', 'tacos poulet', 'gâteau au chocolat', 'spaghetti boulettes', 'sushi au sirop d\'érable', 'soupe aux roches', 'tourtière du Lac', 'burger double bacon', 'crêpes aux fraises', 'smoked meat', 'pouding chômeur', 'sandwich aux chaussettes', 'tarte au sucre', 'salade de brocoli', 'pâtes carbonara', 'cari de poulet', 'queue de castor', 'oeuf mimosa'];
let prochainDemo = 0;
setInterval(() => {
  if (!demo || Date.now() < prochainDemo) return;
  prochainDemo = Date.now() + 900 + Math.random() * 1800;
  const nom = hasard(NOMS_DEMO), base = { user: nom, nickname: nom, avatar: '' };
  const r = Math.random();
  if (r < 0.45) onEvent({ type: 'chat', ...base, comment: hasard(PLATS_DEMO) });
  else if (r < 0.8) onEvent({ type: 'like', ...base, likeCount: 15 + Math.floor(Math.random() * 60) });
  else if (r < 0.9) onEvent({ type: 'gift', ...base, giftId: 1, giftType: 1, coins: 1, repeatCount: 1, repeatEnd: true });
  else if (r < 0.95) onEvent({ type: 'gift', ...base, giftId: 2, giftType: 0, coins: 30, repeatCount: 1, repeatEnd: true });
  else if (r < 0.98) onEvent({ type: 'gift', ...base, giftId: 3, giftType: 0, coins: 99, repeatCount: 1, repeatEnd: true });
  else onEvent({ type: 'gift', ...base, giftId: 4, giftType: 0, coins: 299, repeatCount: 1, repeatEnd: true });
}, 300);

// ---------- Clavier ----------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const test = { user: 'louis' + Math.random(), nickname: 'Louis', avatar: '' };
  if (k >= '1' && k <= '5') onEvent({ type: 'gift', ...test, giftType: 0, giftId: 't', coins: EFFETS[+k - 1].min, repeatCount: 1, repeatEnd: true });
  else if (k === 'l') onEvent({ type: 'like', ...test, user: 'louis', likeCount: 100 });
  else if (k === 'a') onEvent({ type: 'follow', ...test });
  else if (k === 'p') ajouterPlat({ user: 'test' + Math.random(), nickname: hasard(NOMS_DEMO) }, hasard(PLATS_DEMO));
  else if (k === 'd') demo = !demo;
  else if (k === ' ') commande({ action: 'pause' });
  else if (k === 's') commande({ action: 'sauter' });
  else if (k === 'f') furax();
  else if (k === 'v') voixOn = !voixOn;
  else if (k === 'm') sonOn = !sonOn;
  else if (k === 'n' && confirm('Nouvelle partie (tout remettre à zéro)?')) commande({ action: 'nouvelle' });
});

if (FILM) {
  S = neuf(); voixOn = true;
  window.__journal = [];
  window.filmPlat = (nom, plat, note, cat, ligne, clip) => { chargerFichier(clip); ajouterPlat({ user: nom, nickname: nom }, plat, { note, cat, ligne, clip }); };
  window.filmEv = (ev) => onEvent(ev);
  chargerFichier('voix-demo/furax.mp3');
}
majHud(); majInvite(); boucle();
