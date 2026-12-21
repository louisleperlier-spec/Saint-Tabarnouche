/* Le Cadeau géant de Saint-Tabarnouche — écran du LIVE
   Les cadeaux TikTok coupent (ou rajoutent) des couches de papier sur un cadeau géant.
   Quand le compteur tombe à 0, le cadeau s'ouvre et un nouveau arrive.

   Paramètres d'adresse :
     ?couches=1000   nombre de couches au départ (défaut 1000)
     ?demo           faux cadeaux automatiques (test sans LIVE)
     ?propre         cache le petit voyant de connexion
     ?son=0          coupe le son
   Touches : 1-8 = tester chaque cadeau · L = +100 likes · A = abonnement · D = démo on/off
             O = ouvrir maintenant · N = nouvelle partie · S = son on/off
*/
(() => {
'use strict';
const Q = new URLSearchParams(location.search);
const DEPART = Math.max(10, parseInt(Q.get('couches') || '1000', 10) || 1000);
const LIKES_PAR_COUCHE = 100;

// ---------- Ce que fait chaque cadeau (selon le prix en pièces d'UN cadeau) ----------
const EFFETS = [
  { min: 1,    max: 4,    id: 'couper',  n: 1,    prix: '1',    txt: '✂️ −1 couche' },
  { min: 5,    max: 9,    id: 'ajouter', n: 20,   prix: '5',    txt: '😈 +20 couches' },
  { min: 10,   max: 98,   id: 'couper',  n: 20,   prix: '10+',  txt: '✂️ −20 couches' },
  { min: 99,   max: 198,  id: 'outil',            prix: '99',   txt: '🪚 Outil au hasard' },
  { min: 199,  max: 298,  id: 'geler',   s: 20,   prix: '199',  txt: '❄️ Gèle le cadeau 20 s' },
  { min: 299,  max: 998,  id: 'couper',  n: 150,  prix: '299',  txt: '💥 −150 couches' },
  { min: 999,  max: 4998, id: 'reset',            prix: '999',  txt: '💀 RESET complet' },
  { min: 4999, max: 1e12, id: 'ouvrir',           prix: '4999', txt: '🎉 OUVRE le cadeau' },
];
const effetPour = (c) => EFFETS.find(e => c >= e.min && c <= e.max) || EFFETS[0];

const OUTILS = [
  { nom: 'la SCIE',            emoji: '🪚', vitesse: 0.9,  duree: 25 },
  { nom: 'la HACHE',           emoji: '🪓', vitesse: 0.7,  duree: 25 },
  { nom: 'la TRONÇONNEUSE',    emoji: '⛓️', vitesse: 0.25, duree: 20 },
  { nom: 'la PELLE À NEIGE',   emoji: '❄️', vitesse: 0.6,  duree: 25 },
  { nom: 'la SOUFFLEUSE',      emoji: '🌪️', vitesse: 0.35, duree: 20 },
  { nom: 'les CISEAUX GÉANTS', emoji: '✂️', vitesse: 0.5,  duree: 25 },
];
const SURPRISES = [
  'UNE POUTINE GÉANTE 🍟', 'LA CLÉ DE LA VILLE 🔑', 'UN ORIGNAL EN OR 🦌', 'LE MAIRE EN PERSONNE 🎩',
  'UNE MOTONEIGE DORÉE 🛷', 'UNE CABANE À SUCRE 🍁', 'UN SAPIN DE 100 PIEDS 🎄', 'UN BONHOMME DE NEIGE ROI ⛄',
  'UNE TOUR DE MACARONI 🧀', 'UN PINGOUIN QUI DANSE 🐧'
];

// ---------- État (gardé si la page est rechargée) ----------
const CLE = 'cadeau-geant-saint-t';
let S = { couches: DEPART, depart: DEPART, ouverts: 0, likes: 0, topCadeau: null, coupeurs: {}, saboteurs: {} };
try { const s = JSON.parse(localStorage.getItem(CLE) || 'null'); if (s && s.depart === DEPART) S = Object.assign(S, s); } catch {}
const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

let affiche = S.couches;     // nombre affiché (descend en douceur)
let aCouper = 0;             // couches à enlever en animation
let dernierCoupeur = null;
let gelJusqua = 0;
let outil = null, outilJusqua = 0, prochainCoupOutil = 0;
let ouverture = false;
let demo = Q.has('demo');
let sonOK = Q.get('son') !== '0';

// ---------- Mise à l'échelle de l'écran 1080×1920 ----------
const stage = document.getElementById('stage');
function echelle() {
  const k = Math.min(innerWidth / 1080, innerHeight / 1920);
  stage.style.transform = `translate(-50%,-50%) scale(${k})`;
}
addEventListener('resize', echelle); echelle();
if (Q.has('propre')) document.body.classList.add('propre');

// ---------- HUD ----------
const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.max(0, Math.round(n)).toLocaleString('fr-CA');
$('lignes').innerHTML = EFFETS.map((e, i) =>
  `<div class="ligne" data-i="${i}"><div class="prix">${e.prix} 🪙</div><div class="effet ${e.id === 'ajouter' || e.id === 'reset' || e.id === 'geler' ? 'mal' : ''}">${e.txt}</div></div>`).join('');

function majCompteur(classe) {
  const el = $('nombre');
  el.textContent = fmt(affiche);
  if (classe) { el.classList.remove('rouge', 'vert'); el.classList.add(classe, 'bump'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('bump', 'rouge', 'vert'), 400); }
  $('barre').firstElementChild.style.width = `${Math.max(0, Math.min(100, 100 - affiche / S.depart * 100))}%`;
  $('ouverts').textContent = `Cadeaux ouverts : ${S.ouverts}`;
}
function majLikes() {
  $('likesTxt').textContent = `${S.likes} / ${LIKES_PAR_COUCHE}`;
  $('likes').querySelector('i').style.width = `${S.likes / LIKES_PAR_COUCHE * 100}%`;
}
function esc(t) { return String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function majTops() {
  const t = S.topCadeau;
  if (t) {
    $('topCadeau').innerHTML = `${t.avatar ? `<img src="${esc(t.avatar)}" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=av>🎁</div>'">` : '<div class="av">🎁</div>'}
      <div><div class="nom out">${esc(t.nickname)}</div><div class="pc">${fmt(t.coins)} 🪙</div></div>`;
  }
  const rang = (obj) => Object.values(obj).sort((a, b) => b.n - a.n).slice(0, 3)
    .map((r, i) => `<div class="rang out"><span>${['🥇', '🥈', '🥉'][i]} ${esc(r.nom)}</span><b>${fmt(r.n)}</b></div>`).join('') || '<div class="rang" style="justify-content:center;opacity:.6">—</div>';
  $('topCoupe').innerHTML = rang(S.coupeurs);
  $('topSabo').innerHTML = rang(S.saboteurs);
}
function pop(texte, sous, couleur) {
  const d = document.createElement('div');
  d.className = `pop out ${couleur}`;
  d.innerHTML = `${esc(texte)}${sous ? `<small>${esc(sous)}</small>` : ''}`;
  d.style.top = `${Math.random() * 60}px`;
  $('popups').appendChild(d);
  setTimeout(() => d.remove(), 1900);
  while ($('popups').children.length > 4) $('popups').firstChild.remove();
}
let annonceT;
function annonce(gros, petit, couleur = '#ffd23f', ms = 2600) {
  const a = $('annonce');
  a.querySelector('.gros').textContent = gros;
  a.querySelector('.gros').style.color = couleur;
  a.querySelector('.petit').textContent = petit || '';
  a.classList.add('on');
  clearTimeout(annonceT); annonceT = setTimeout(() => a.classList.remove('on'), ms);
}
function clignoteLigne(e) {
  const l = document.querySelector(`.ligne[data-i="${EFFETS.indexOf(e)}"]`);
  if (!l) return; l.classList.remove('actif'); void l.offsetWidth; l.classList.add('actif');
}
function credit(table, ev, n) {
  const k = ev.user || ev.nickname || '?';
  table[k] = table[k] || { nom: ev.nickname || ev.user, n: 0 };
  table[k].nom = ev.nickname || ev.user; table[k].n += n;
}

// ---------- Sons (synthétisés, aucun fichier) ----------
let AC = null;
function audio() {
  if (!sonOK) return null;
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (AC.state === 'suspended') AC.resume();
  return AC.state === 'running' ? AC : null;
}
addEventListener('pointerdown', () => { audio(); $('son').style.display = 'none'; });
addEventListener('keydown', () => { audio(); $('son').style.display = 'none'; });
function bruit(duree, freq, q, vol, type = 'bandpass') {
  const ac = audio(); if (!ac) return;
  const n = ac.createBuffer(1, ac.sampleRate * duree, ac.sampleRate), d = n.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ac.createBufferSource(); s.buffer = n;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
}
function note(freq, t0, duree, vol = 0.12, type = 'triangle', glisse) {
  const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type;
  const t = ac.currentTime + t0;
  o.frequency.setValueAtTime(freq, t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(glisse, t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + duree + 0.05);
}
let dernierDechire = 0;
const SON = {
  dechire() { const now = performance.now(); if (now - dernierDechire < 70) return; dernierDechire = now; bruit(0.18, 1800 + Math.random() * 1500, 0.8, 0.5); },
  ajoute() { note(300, 0, 0.35, 0.15, 'sawtooth', 90); bruit(0.4, 400, 0.6, 0.35, 'lowpass'); },
  gel() { [1568, 2093, 2637, 3136].forEach((f, i) => note(f, i * 0.06, 0.5, 0.06, 'sine')); },
  outil() { note(110, 0, 0.6, 0.12, 'sawtooth', 220); note(55, 0.05, 0.6, 0.1, 'square', 110); },
  reset() { [523, 392, 330, 262, 196].forEach((f, i) => note(f, i * 0.13, 0.3, 0.14, 'square')); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => note(f, i * 0.12, i === 5 ? 0.9 : 0.25, 0.14, 'triangle')); bruit(0.8, 3000, 0.3, 0.25, 'highpass'); },
  like() { note(880, 0, 0.12, 0.05, 'sine', 1320); },
};

// ---------- Scène 3D ----------
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const SRGB = THREE.SRGBColorSpace || undefined;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1a3d);
scene.fog = new THREE.Fog(0x16285a, 26, 70);
const camera = new THREE.PerspectiveCamera(50, 9 / 16, 0.05, 200);
camera.position.set(3.6, 3.4, 15.5);
const CIBLE = new THREE.Vector3(0, 3.2, 0);
camera.lookAt(CIBLE);
scene.add(camera);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // garder le cadeau entier même dans une fenêtre étroite
  camera.fov = camera.aspect < 0.62 ? 50 * (0.5625 / camera.aspect) ** 0.55 : 50;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight(0xaac8ff, 0x2a3350, 0.9));
const lune = new THREE.DirectionalLight(0xdfe8ff, 1.1);
lune.position.set(-8, 14, 9); lune.castShadow = true;
lune.shadow.mapSize.set(1024, 1024);
Object.assign(lune.shadow.camera, { left: -10, right: 10, top: 12, bottom: -4, near: 1, far: 40 });
scene.add(lune);
const chaud = new THREE.PointLight(0xffb15c, 1.2, 16); chaud.position.set(4, 4, 6); scene.add(chaud);

// Ciel : dégradé + lune + étoiles
(() => {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#050a24'); gr.addColorStop(0.55, '#1b2d6b'); gr.addColorStop(1, '#3d4f8f');
  g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); if (SRGB) t.colorSpace = SRGB;
  scene.background = t;
  const m = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: 0xfff6dc, fog: false }));
  m.position.set(-14, 20, -50); scene.add(m);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), new THREE.MeshBasicMaterial({ color: 0xbcd0ff, transparent: true, opacity: 0.18, fog: false }));
  halo.position.set(-14, 20, -50.1); scene.add(halo);
  const pts = []; for (let i = 0; i < 400; i++) pts.push((Math.random() - .5) * 160, 12 + Math.random() * 50, -60 - Math.random() * 10);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.25, fog: false })));
})();

// Sol enneigé
const sol = new THREE.Mesh(new THREE.CircleGeometry(80, 48), new THREE.MeshStandardMaterial({ color: 0xe9f1ff, roughness: 0.95 }));
sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);

// Sapins
const matSapin = new THREE.MeshStandardMaterial({ color: 0x1f5a3a, roughness: 0.9 });
const matNeige = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
function sapin(x, z, h) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const r = h * (0.42 - i * 0.1), y = h * (0.25 + i * 0.24);
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h * 0.42, 8), matSapin); c.position.y = y; c.castShadow = true; g.add(c);
    const n = new THREE.Mesh(new THREE.ConeGeometry(r * 0.55, h * 0.16, 8), matNeige); n.position.y = y + h * 0.14; g.add(n);
  }
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(h * 0.05, h * 0.06, h * 0.2), new THREE.MeshStandardMaterial({ color: 0x5a3a22 }));
  tr.position.y = h * 0.1; g.add(tr);
  g.position.set(x, 0, z); scene.add(g); return g;
}
[[-7, -3, 4], [-9, -8, 5.5], [7.5, -4, 4.5], [10, -10, 6], [-13, -14, 6], [14, -16, 7], [-5, -12, 5], [4, -14, 5.5], [-16, -4, 5], [16, -3, 4.5], [-3, 6, 2.6], [-11, 3, 3.5]]
  .forEach(([x, z, h]) => sapin(x, z, h));

// Maisons de Saint-T au loin, fenêtres allumées
const matFen = new THREE.MeshBasicMaterial({ color: 0xffd27a });
function maison(x, z, coul, rot) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(3, 2.4, 2.6), new THREE.MeshStandardMaterial({ color: coul, roughness: 0.8 })); b.position.y = 1.2; b.castShadow = true; g.add(b);
  const toit = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.6, 4), matNeige); toit.position.y = 3.2; toit.rotation.y = Math.PI / 4; g.add(toit);
  [[-0.7, 1.4], [0.7, 1.4]].forEach(([fx, fy]) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), matFen); f.position.set(fx, fy, 1.31); g.add(f); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1), new THREE.MeshBasicMaterial({ color: 0x5b2c16 })); p.position.set(0, 0.5, 1.31); g.add(p);
  g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
}
maison(-12, -20, 0xb5452f, 0.3); maison(-6, -24, 0x3f6db5, 0.1); maison(6, -23, 0xe0b04a, -0.15); maison(13, -19, 0x2f8a5b, -0.35); maison(0, -28, 0x8a4fb5, 0);

// Lampadaires
function lampadaire(x, z) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.4), new THREE.MeshStandardMaterial({ color: 0x222831 })); p.position.set(x, 1.7, z); scene.add(p);
  const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); l.position.set(x, 3.5, z); scene.add(l);
}
lampadaire(-5.5, 2); lampadaire(6, 1);

// Bonhomme de neige
(() => {
  const g = new THREE.Group();
  [[0.7, 0.6], [0.5, 1.6], [0.35, 2.35]].forEach(([r, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), matNeige); s.position.y = y; s.castShadow = true; g.add(s); });
  const nez = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0xff7a1a })); nez.rotation.x = Math.PI / 2; nez.position.set(0, 2.35, 0.45); g.add(nez);
  const tuque = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.5, 12), new THREE.MeshStandardMaterial({ color: 0xd62d2d })); tuque.position.y = 2.78; g.add(tuque);
  g.position.set(-5.5, 0, -1); g.rotation.y = 0.5; scene.add(g);
})();

// Neige qui tombe
const NB_NEIGE = 900;
const neigeGeo = new THREE.BufferGeometry();
const neigePos = new Float32Array(NB_NEIGE * 3);
for (let i = 0; i < NB_NEIGE; i++) { neigePos[i * 3] = (Math.random() - .5) * 40; neigePos[i * 3 + 1] = Math.random() * 20; neigePos[i * 3 + 2] = (Math.random() - .5) * 30; }
neigeGeo.setAttribute('position', new THREE.BufferAttribute(neigePos, 3));
scene.add(new THREE.Points(neigeGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0.85 })));

// ---------- Papiers d'emballage (dessinés) ----------
function papier(dessin) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  dessin(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); if (SRGB) t.colorSpace = SRGB;
  t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const motif = (g, pas, f) => { for (let y = -pas; y < 512 + pas; y += pas) for (let x = -pas; x < 512 + pas; x += pas) f(x + ((y / pas) % 2 ? pas / 2 : 0), y); };
function etoile(g, x, y, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
function flocon(g, x, y, r) { g.lineWidth = r * 0.16; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.stroke(); const mx = x + Math.cos(a) * r * 0.6, my = y + Math.sin(a) * r * 0.6; [a + 0.7, a - 0.7].forEach(b => { g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(b) * r * 0.3, my + Math.sin(b) * r * 0.3); g.stroke(); }); } }
function coeur(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * 0.9); g.bezierCurveTo(x - r * 1.4, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.4); g.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.4, y - r * 0.1, x, y + r * 0.9); g.fill(); }
function canne(g, x, y) {
  g.save(); g.translate(x, y); g.rotate(-0.5); g.lineWidth = 14; g.lineCap = 'round';
  const tracer = () => { g.beginPath(); g.moveTo(0, 50); g.lineTo(0, -20); g.arc(-18, -20, 18, 0, Math.PI, true); g.stroke(); };
  g.strokeStyle = '#fff'; tracer(); g.setLineDash([10, 10]); g.strokeStyle = '#d61f2c'; tracer(); g.setLineDash([]); g.restore();
}
const PAPIERS = [
  papier(g => { g.fillStyle = '#f7f4ee'; g.fillRect(0, 0, 512, 512); motif(g, 128, (x, y) => canne(g, x + 64, y + 64)); }),
  papier(g => { g.fillStyle = '#c4142a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#ffd23f'; motif(g, 96, (x, y) => etoile(g, x + 48, y + 48, 18)); }),
  papier(g => { g.fillStyle = '#4b2a83'; g.fillRect(0, 0, 512, 512); motif(g, 128, (x, y) => { g.fillStyle = '#cfe6ff'; g.beginPath(); g.arc(x + 64, y + 60, 34, 0, 7); g.fill(); g.fillStyle = '#1f5a3a'; g.beginPath(); g.moveTo(x + 64, y + 38); g.lineTo(x + 50, y + 74); g.lineTo(x + 78, y + 74); g.fill(); g.fillStyle = '#8a5a2b'; g.fillRect(x + 38, y + 92, 52, 14); }); }),
  papier(g => { g.fillStyle = '#17603b'; g.fillRect(0, 0, 512, 512); g.globalAlpha = 0.55; g.fillStyle = '#c4142a'; for (let i = 0; i < 512; i += 64) { g.fillRect(i, 0, 22, 512); g.fillRect(0, i, 512, 22); } g.globalAlpha = 0.5; g.fillStyle = '#ffd23f'; for (let i = 32; i < 512; i += 64) { g.fillRect(i, 0, 4, 512); g.fillRect(0, i, 512, 4); } g.globalAlpha = 1; }),
  papier(g => { g.fillStyle = '#1d4fa8'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#ffffff'; motif(g, 112, (x, y) => flocon(g, x + 56, y + 56, 26)); }),
  papier(g => { g.fillStyle = '#ffcf33'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#d61f2c'; motif(g, 64, (x, y) => { g.beginPath(); g.arc(x + 32, y + 32, 12, 0, 7); g.fill(); }); }),
  papier(g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#e0283a'; g.save(); g.rotate(-Math.PI / 4); for (let i = -800; i < 800; i += 72) g.fillRect(i, -800, 36, 1600); g.restore(); }),
  papier(g => { g.fillStyle = '#0f3d2a'; g.fillRect(0, 0, 512, 512); motif(g, 96, (x, y) => { g.fillStyle = '#4cc36b'; g.beginPath(); g.moveTo(x + 48, y + 18); g.lineTo(x + 26, y + 70); g.lineTo(x + 70, y + 70); g.fill(); g.fillStyle = '#ffd23f'; etoile(g, x + 48, y + 18, 8); }); }),
  papier(g => { g.fillStyle = '#ff7fb0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; motif(g, 96, (x, y) => coeur(g, x + 48, y + 48, 18)); }),
  papier(g => { g.fillStyle = '#14214f'; g.fillRect(0, 0, 512, 512); g.font = '900 40px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; motif(g, 128, (x, y) => { g.fillStyle = (x + y) % 256 ? '#ffd23f' : '#ffffff'; g.fillText('ST-T', x + 64, y + 64); }); }),
];
document.fonts && document.fonts.load('900 40px Nunito').then(() => { /* le motif ST-T est redessiné au prochain cadeau si la police arrive tard */ });
const papierDe = (n) => PAPIERS[((n % PAPIERS.length) + PAPIERS.length) % PAPIERS.length];

// ---------- Le cadeau géant ----------
const TAILLE = 5;
const cadeau = new THREE.Group(); scene.add(cadeau);
const matBoite = new THREE.MeshStandardMaterial({ map: papierDe(S.couches), roughness: 0.55, metalness: 0.05 });
const boite = new THREE.Mesh(new THREE.BoxGeometry(TAILLE, TAILLE, TAILLE), matBoite);
boite.position.y = TAILLE / 2; boite.castShadow = true; boite.receiveShadow = true; cadeau.add(boite);
const matRuban = new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.35, metalness: 0.4 });
const R = 0.55, E = TAILLE + 0.06;
[[R, E, E], [E, E, R]].forEach(([x, y, z]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x, y, z), matRuban); m.position.y = TAILLE / 2; cadeau.add(m); });
const noeud = new THREE.Group(); noeud.position.y = TAILLE + 0.35; cadeau.add(noeud);
[-1, 1].forEach(s => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.22, 10, 24), matRuban); t.position.x = s * 0.7; t.rotation.y = Math.PI / 2; t.rotation.x = s * 0.35; t.scale.set(1, 1, 0.7); noeud.add(t); });
noeud.add(new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), matRuban));
cadeau.rotation.y = -0.35;

// Glace (gel)
const glace = new THREE.Mesh(new THREE.BoxGeometry(TAILLE + 0.8, TAILLE + 1.4, TAILLE + 0.8),
  new THREE.MeshStandardMaterial({ color: 0xaee6ff, transparent: true, opacity: 0.5, roughness: 0.1, metalness: 0.2 }));
glace.position.y = (TAILLE + 1.4) / 2; glace.visible = false; cadeau.add(glace);

function tailleCadeau() {
  // le cadeau grossit un peu quand il a plus de couches que le départ
  const k = Math.min(1.25, 0.92 + 0.08 * Math.min(1, S.couches / S.depart) + 0.17 * Math.max(0, Math.min(1, (S.couches - S.depart) / S.depart)));
  return k;
}

// ---------- Morceaux de papier qui s'arrachent ----------
const morceaux = [];
const FACES = [
  { n: new THREE.Vector3(0, 0, 1), up: new THREE.Vector3(0, 1, 0) },
  { n: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0) },
  { n: new THREE.Vector3(0, 1, 0), up: new THREE.Vector3(0, 0, -1) },
];
function arracher(tex, rajout) {
  if (morceaux.length > 40) return;
  const f = FACES[Math.random() < 0.55 ? 0 : (Math.random() < 0.7 ? 1 : 2)];
  const w = 1.6 + Math.random() * 2.6, h = 1.2 + Math.random() * 2.4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.6, transparent: true });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.castShadow = true;
  const k = tailleCadeau();
  // position sur la face (repère du cadeau)
  const right = new THREE.Vector3().crossVectors(f.up, f.n);
  const u = (Math.random() - .5) * (TAILLE - w * 0.6), v = (Math.random() - .5) * (TAILLE - h * 0.6);
  const centre = new THREE.Vector3(0, TAILLE / 2, 0).addScaledVector(f.n, TAILLE / 2 + 0.03).addScaledVector(right, u).addScaledVector(f.up, v);
  const basis = new THREE.Matrix4().makeBasis(right, f.up, f.n);
  m.quaternion.setFromRotationMatrix(basis);
  centre.multiplyScalar(k);
  cadeau.localToWorld(centre);
  m.position.copy(centre);
  m.quaternion.premultiply(cadeau.quaternion);
  m.scale.setScalar(k);
  const normaleMonde = f.n.clone().applyQuaternion(cadeau.quaternion);
  const v0 = normaleMonde.multiplyScalar(rajout ? -3 : 4 + Math.random() * 3);
  v0.x += (Math.random() - .5) * 4; v0.y += rajout ? -1 : 3 + Math.random() * 4;
  if (rajout) { m.position.addScaledVector(v0, -0.55); }
  m.userData = { v: v0, spin: new THREE.Vector3((Math.random() - .5) * 8, (Math.random() - .5) * 8, (Math.random() - .5) * 8), t: 0, rajout };
  scene.add(m); morceaux.push(m);
}
function majMorceaux(dt) {
  for (let i = morceaux.length - 1; i >= 0; i--) {
    const m = morceaux[i], d = m.userData; d.t += dt;
    if (d.rajout) {
      // la feuille vole VERS le cadeau puis disparaît en s'y collant
      m.position.addScaledVector(d.v, dt * 1.8);
      m.material.opacity = Math.max(0, 1 - d.t / 0.32);
      if (d.t > 0.32) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); morceaux.splice(i, 1); }
      continue;
    }
    d.v.y -= 9 * dt;
    m.position.addScaledVector(d.v, dt);
    m.rotation.x += d.spin.x * dt; m.rotation.y += d.spin.y * dt; m.rotation.z += d.spin.z * dt;
    if (m.position.y < 0.05) { m.position.y = 0.05; d.v.multiplyScalar(0.3); d.spin.multiplyScalar(0.5); }
    if (d.t > 1.4) m.material.opacity = Math.max(0, 1 - (d.t - 1.4) / 0.8);
    if (d.t > 2.2) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); morceaux.splice(i, 1); }
  }
}

// ---------- Main du Père Noël + outil (vue à la 1re personne) ----------
const main = new THREE.Group();
camera.add(main);
main.position.set(0.2, -0.32, -1.0);
main.scale.setScalar(0.6);
const peau = new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.7 });
const manche = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.9), new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.8 }));
manche.position.set(0.12, -0.1, 0.5); main.add(manche);
const poignet = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.14), matNeige); poignet.position.set(0.12, -0.1, 0.06); main.add(poignet);
const paume = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.3), peau); paume.position.set(0.1, -0.08, -0.14); main.add(paume);
const outilGroupe = new THREE.Group(); outilGroupe.position.set(0.05, 0, -0.22); main.add(outilGroupe);

function construireOutil(type) {
  while (outilGroupe.children.length) outilGroupe.remove(outilGroupe.children[0]);
  const add = (geo, coul, x, y, z, rx = 0, ry = 0, rz = 0, metal = 0) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: coul, roughness: metal ? 0.25 : 0.6, metalness: metal }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); outilGroupe.add(m); return m;
  };
  const B = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  switch (type) {
    case 'la SCIE': add(B(0.1, 0.16, 0.22), 0x8a4b20, 0, 0, 0); add(B(0.02, 0.22, 0.75), 0xcfd6dd, 0, 0.02, -0.48, 0, 0, 0, 0.9); break;
    case 'la HACHE': add(B(0.07, 0.07, 0.8), 0x8a4b20, 0, 0, -0.3); add(B(0.04, 0.3, 0.22), 0xb8c0c8, 0, 0.12, -0.65, 0, 0, 0, 0.9); break;
    case 'la TRONÇONNEUSE': add(B(0.22, 0.2, 0.35), 0xff7a00, 0, 0, -0.05); add(B(0.04, 0.12, 0.8), 0x9aa3ad, 0, 0.0, -0.6, 0, 0, 0, 0.8); add(B(0.05, 0.05, 0.3), 0x222222, 0, 0.14, 0); break;
    case 'la PELLE À NEIGE': add(B(0.06, 0.06, 0.9), 0x3b3b3b, 0, 0, -0.35); add(B(0.5, 0.04, 0.4), 0x1a7cf0, 0, -0.02, -0.9); break;
    case 'la SOUFFLEUSE': add(B(0.4, 0.3, 0.35), 0xd61f2c, 0, -0.05, -0.25); add(new THREE.CylinderGeometry(0.06, 0.08, 0.5), 0x222222, 0, 0.15, -0.35, 0.8, 0, 0); break;
    case 'les CISEAUX GÉANTS': add(new THREE.TorusGeometry(0.08, 0.025, 8, 16), 0xd61f2c, 0.05, 0, 0, Math.PI / 2); add(new THREE.TorusGeometry(0.08, 0.025, 8, 16), 0xd61f2c, -0.05, 0, 0, Math.PI / 2); add(B(0.03, 0.03, 0.7), 0xd8dde3, 0.03, 0, -0.45, 0, 0.12, 0, 0.9); add(B(0.03, 0.03, 0.7), 0xd8dde3, -0.03, 0, -0.45, 0, -0.12, 0, 0.9); break;
    default: // exacto jaune (comme dans la vidéo)
      add(B(0.11, 0.11, 0.55), 0xffc400, 0, 0, -0.12); add(B(0.115, 0.04, 0.4), 0x1d1d1d, 0, 0.04, -0.1);
      add(B(0.02, 0.07, 0.16), 0xdfe5ea, 0, 0.01, -0.46, 0, 0, 0, 0.9);
  }
}
construireOutil(null);

let coupAnim = 0;      // 0..1 progression d'un coup de lame
let prochainCoupDecor = 0;
function donnerCoup() { if (coupAnim <= 0) coupAnim = 1; }

// ---------- Confettis ----------
const confettis = [];
const COULEURS = [0xff4d4d, 0xffd23f, 0x5cff6d, 0x4dc3ff, 0xff7fd0, 0xffffff];
function pluieConfettis(n = 220) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.28), new THREE.MeshBasicMaterial({ color: COULEURS[i % COULEURS.length], side: THREE.DoubleSide }));
    m.position.set((Math.random() - .5) * 2, TAILLE + 1, (Math.random() - .5) * 2);
    m.userData = { v: new THREE.Vector3((Math.random() - .5) * 14, 8 + Math.random() * 12, (Math.random() - .5) * 14), s: Math.random() * 10, t: 0 };
    scene.add(m); confettis.push(m);
  }
}
function majConfettis(dt) {
  for (let i = confettis.length - 1; i >= 0; i--) {
    const m = confettis[i], d = m.userData; d.t += dt;
    d.v.y -= 9 * dt; d.v.multiplyScalar(0.99);
    m.position.addScaledVector(d.v, dt); m.rotation.x += d.s * dt; m.rotation.y += d.s * 0.7 * dt;
    if (m.position.y < 0.02) { m.position.y = 0.02; d.v.set(0, 0, 0); d.s = 0; }
    if (d.t > 6) { scene.remove(m); m.geometry.dispose(); m.material.dispose(); confettis.splice(i, 1); }
  }
}

// Surprise qui sort du cadeau
let surprise = null;
function montrerSurprise() {
  const g = new THREE.Group();
  const etoileGeo = new THREE.OctahedronGeometry(1.4, 0);
  const m = new THREE.Mesh(etoileGeo, new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0x7a5200, metalness: 0.6, roughness: 0.2 }));
  g.add(m);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff2a8, transparent: true, opacity: 0.25 }));
  g.add(halo);
  g.position.set(0, 2, 0); scene.add(g); surprise = { g, t: 0 };
}

// ---------- Logique du jeu ----------
let texCourante = matBoite.map;
function enleverCouches(n, ev) {
  if (n <= 0 || ouverture) return;
  if (ev) { credit(S.coupeurs, ev, n); dernierCoupeur = ev; }
  aCouper += n;
  majTops(); sauver();
}
function ajouterCouches(n, ev) {
  if (ouverture) return;
  // si des couches sont en train d'être coupées, on annule d'abord celles-là
  const annul = Math.min(aCouper, n); aCouper -= annul;
  S.couches = Math.min(99999, S.couches + n - annul);
  affiche = S.couches;
  if (ev) credit(S.saboteurs, ev, n);
  for (let i = 0; i < Math.min(8, Math.ceil(n / 3)); i++) setTimeout(() => arracher(papierDe(S.couches + i), true), i * 60);
  matBoite.map = papierDe(S.couches); matBoite.needsUpdate = true;
  majCompteur('rouge'); majTops(); sauver(); SON.ajoute();
}
function geler(sec, ev) {
  const now = performance.now();
  gelJusqua = Math.min(now + 90000, Math.max(gelJusqua, now) + sec * 1000);
  if (ev) credit(S.saboteurs, ev, 0);
  annonce('❄️ GELÉ !', `${ev ? '@' + ev.nickname : ''} a gelé le cadeau`, '#8fdcff');
  SON.gel(); sauver();
}
function prendreOutil(ev) {
  const o = OUTILS[Math.floor(Math.random() * OUTILS.length)];
  outil = o; outilJusqua = performance.now() + o.duree * 1000; prochainCoupOutil = 0;
  construireOutil(o.nom);
  annonce(`${o.emoji} ${o.nom} !`, `${ev ? '@' + ev.nickname + ' · ' : ''}coupe tout seul ${o.duree} s`, '#ffd23f');
  outilAuteur = ev || null;
  SON.outil();
}
let outilAuteur = null;
function resetComplet(ev) {
  if (ouverture) return;
  aCouper = 0;
  const avant = S.couches;
  S.couches = S.depart; affiche = S.couches;
  if (ev) credit(S.saboteurs, ev, Math.max(0, S.depart - avant));
  matBoite.map = papierDe(S.couches); matBoite.needsUpdate = true;
  for (let i = 0; i < 10; i++) setTimeout(() => arracher(papierDe(S.couches + i), true), i * 50);
  annonce('💀 RESET !', `${ev ? '@' + ev.nickname : 'Quelqu\'un'} a tout remis à ${fmt(S.depart)}`, '#ff4d4d', 3200);
  majCompteur('rouge'); majTops(); sauver(); SON.reset();
}
function ouvrir(ev) {
  if (ouverture) return;
  ouverture = true; aCouper = 0; S.couches = 0; affiche = 0; majCompteur('vert');
  const qui = ev || dernierCoupeur;
  const quoi = SURPRISES[Math.floor(Math.random() * SURPRISES.length)];
  SON.fanfare(); pluieConfettis();
  for (let i = 0; i < 14; i++) setTimeout(() => arracher(matBoite.map, false), i * 40);
  setTimeout(() => { cadeau.visible = false; montrerSurprise(); }, 350);
  annonce('🎉 CADEAU OUVERT !', `${qui ? '@' + qui.nickname + ' · ' : ''}dedans : ${quoi}`, '#5cff6d', 6500);
  S.ouverts++; sauver();
  setTimeout(() => {
    if (surprise) { scene.remove(surprise.g); surprise = null; }
    S.couches = S.depart; affiche = S.couches; aCouper = 0;
    matBoite.map = papierDe(S.couches + S.ouverts * 3); matBoite.needsUpdate = true;
    cadeau.visible = true; cadeau.scale.setScalar(0.01); apparition = 0;
    ouverture = false; majCompteur(); sauver();
    annonce('🎁 NOUVEAU CADEAU', `${fmt(S.depart)} couches à couper !`, '#ffd23f', 2500);
  }, 7000);
}
let apparition = 1;

function appliquerEffet(e, ev, fois = 1) {
  clignoteLigne(e);
  switch (e.id) {
    case 'couper': enleverCouches(e.n * fois, ev); pop(`−${fmt(e.n * fois)} COUCHES`, ev && '@' + ev.nickname, 'vert'); break;
    case 'ajouter': ajouterCouches(e.n * fois, ev); pop(`+${fmt(e.n * fois)} COUCHES 😈`, ev && '@' + ev.nickname, 'rouge'); break;
    case 'outil': for (let i = 0; i < Math.min(fois, 3); i++) setTimeout(() => prendreOutil(ev), i * 2800); break;
    case 'geler': geler(e.s * fois, ev); break;
    case 'reset': resetComplet(ev); break;
    case 'ouvrir': aCouper = 0; S.couches = 0; ouvrir(ev); break;
  }
}

// ---------- Événements du LIVE ----------
const series = new Map();  // cadeaux en série (rose x10…) : on applique seulement les nouveaux
let partages = {};
function onEvent(ev) {
  if (!ev || !ev.type) return;
  switch (ev.type) {
    case 'status': {
      $('etat').classList.toggle('ok', !!ev.connected);
      $('etat').querySelector('span').textContent = ev.connected ? `En direct @${ev.username}` : (/attente/i.test(ev.message || '') ? `En attente du LIVE @${ev.username}…` : (ev.message || 'Hors ligne').slice(0, 60));
      break;
    }
    case 'gift': {
      const cle = `${ev.user}|${ev.giftId ?? ev.giftName}`;
      const deja = series.get(cle) || 0;
      const total = Math.max(1, ev.repeatCount || 1);
      let fois = total - deja;
      if (fois <= 0 && !ev.repeatEnd) return;
      if (fois <= 0) { series.delete(cle); return; }
      if (ev.repeatEnd || ev.giftType !== 1) series.delete(cle); else series.set(cle, total);
      const unit = Math.max(1, ev.coins || 1);
      const totalPieces = unit * fois;
      if (!S.topCadeau || totalPieces >= S.topCadeau.coins) {
        S.topCadeau = { user: ev.user, nickname: ev.nickname, avatar: ev.avatar, coins: totalPieces };
        majTops();
      }
      appliquerEffet(effetPour(unit), ev, fois);
      break;
    }
    case 'like': {
      S.likes += ev.likeCount || 1;
      let n = 0; while (S.likes >= LIKES_PAR_COUCHE) { S.likes -= LIKES_PAR_COUCHE; n++; }
      if (n) { enleverCouches(n, ev); pop(`❤️ −${n}`, 'grâce aux likes', 'vert'); SON.like(); }
      majLikes();
      break;
    }
    case 'follow': enleverCouches(5, ev); pop('➕ −5 COUCHES', '@' + ev.nickname + ' s\'est abonné', 'bleu'); break;
    case 'subscribe': enleverCouches(50, ev); pop('⭐ −50 COUCHES', '@' + ev.nickname + ' membre', 'or'); break;
    case 'share': {
      const now = Date.now();
      if (partages[ev.user] && now - partages[ev.user] < 60000) return;
      partages[ev.user] = now;
      enleverCouches(3, ev); pop('🔁 −3 COUCHES', '@' + ev.nickname + ' a partagé', 'bleu'); break;
    }
    case 'command': commande(ev); break;
  }
}
function commande(c) {
  const faux = { user: c.user || 'test', nickname: c.nickname || 'Test', avatar: '' };
  switch (c.action) {
    case 'cadeau': onEvent({ type: 'gift', ...faux, user: faux.user + Math.random(), coins: Number(c.coins) || 1, repeatCount: Number(c.fois) || 1, repeatEnd: true, giftType: 0, giftId: 'test' }); break;
    case 'likes': onEvent({ type: 'like', ...faux, likeCount: Number(c.n) || 100 }); break;
    case 'abonne': onEvent({ type: 'follow', ...faux }); break;
    case 'partage': onEvent({ type: 'share', ...faux, user: 'p' + Math.random() }); break;
    case 'couper': enleverCouches(Number(c.n) || 1, null); pop(`−${c.n} COUCHES`, '', 'vert'); break;
    case 'ajouter': ajouterCouches(Number(c.n) || 1, null); break;
    case 'fixer': { const n = Math.max(1, Number(c.n) || S.depart); aCouper = 0; S.couches = n; affiche = n; matBoite.map = papierDe(n); matBoite.needsUpdate = true; majCompteur(); sauver(); break; }
    case 'ouvrir': ouvrir(null); break;
    case 'nouvelle': nouvellePartie(); break;
    case 'demo': demo = c.on !== undefined ? !!c.on : !demo; break;
    case 'son': sonOK = c.on !== undefined ? !!c.on : !sonOK; break;
    case 'degeler': gelJusqua = 0; break;
  }
}
function nouvellePartie() {
  S = { couches: S.depart, depart: S.depart, ouverts: 0, likes: 0, topCadeau: null, coupeurs: {}, saboteurs: {} };
  affiche = S.couches; aCouper = 0; gelJusqua = 0; outil = null; construireOutil(null);
  $('topCadeau').innerHTML = '<div class="av">🎁</div><div><div class="nom out">Personne encore</div><div class="pc"></div></div>';
  matBoite.map = papierDe(S.couches); matBoite.needsUpdate = true;
  majCompteur(); majTops(); majLikes(); sauver();
}

// Connexion au serveur local (SSE)
function connecter() {
  if (location.protocol === 'file:') { $('etat').querySelector('span').textContent = 'Démo (sans serveur)'; demo = true; return; }
  const es = new EventSource('/events');
  es.onmessage = (m) => { try { onEvent(JSON.parse(m.data)); } catch (e) { console.warn(e); } };
  es.onerror = () => { $('etat').classList.remove('ok'); $('etat').querySelector('span').textContent = 'Serveur arrêté ? (relance DEMARRER-MAC)'; };
}
connecter();

// Démo : faux spectateurs
const NOMS_DEMO = ['dy28', 'Oce', 'LEGACY', 'Cocotine', 'jaypvvv12', 'MLTT_48', 'Sam faucher', 'J-S', 'Sushi', 'Lexi', 'Thom', 'Paquin'];
let prochainDemo = 0;
function tickDemo(now) {
  if (!demo || now < prochainDemo) return;
  prochainDemo = now + 600 + Math.random() * 1600;
  const nom = NOMS_DEMO[Math.floor(Math.random() * NOMS_DEMO.length)];
  const base = { user: nom.toLowerCase(), nickname: nom, avatar: '' };
  const r = Math.random();
  if (r < 0.35) onEvent({ type: 'like', ...base, likeCount: 15 + Math.floor(Math.random() * 40) });
  else if (r < 0.62) onEvent({ type: 'gift', ...base, giftId: 1, giftType: 1, coins: 1, repeatCount: 1 + Math.floor(Math.random() * 5), repeatEnd: true });
  else if (r < 0.72) onEvent({ type: 'gift', ...base, giftId: 2, giftType: 1, coins: 5, repeatCount: 1, repeatEnd: true });
  else if (r < 0.84) onEvent({ type: 'gift', ...base, giftId: 3, giftType: 0, coins: 10 + Math.floor(Math.random() * 20), repeatCount: 1, repeatEnd: true });
  else if (r < 0.89) onEvent({ type: 'follow', ...base });
  else if (r < 0.93) onEvent({ type: 'gift', ...base, giftId: 4, giftType: 0, coins: 99, repeatCount: 1, repeatEnd: true });
  else if (r < 0.96) onEvent({ type: 'gift', ...base, giftId: 5, giftType: 0, coins: 199, repeatCount: 1, repeatEnd: true });
  else if (r < 0.99) onEvent({ type: 'gift', ...base, giftId: 6, giftType: 0, coins: 299, repeatCount: 1, repeatEnd: true });
  else onEvent({ type: 'gift', ...base, giftId: 7, giftType: 0, coins: 999, repeatCount: 1, repeatEnd: true });
}

// Clavier (tests rapides sur l'écran du jeu)
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  const test = { user: 'louis', nickname: 'Louis', avatar: '' };
  if (k >= '1' && k <= '8') { const ef = EFFETS[+k - 1]; onEvent({ type: 'gift', ...test, user: 'louis' + Math.random(), giftType: 0, giftId: 't', coins: ef.min, repeatCount: 1, repeatEnd: true }); }
  else if (k === 'l') onEvent({ type: 'like', ...test, likeCount: 100 });
  else if (k === 'a') onEvent({ type: 'follow', ...test });
  else if (k === 'd') { demo = !demo; pop(demo ? 'DÉMO ON' : 'DÉMO OFF', '', 'bleu'); }
  else if (k === 'o') ouvrir(null);
  else if (k === 'n') nouvellePartie();
  else if (k === 's') { sonOK = !sonOK; pop(sonOK ? '🔊 SON' : '🔇 MUET', '', 'bleu'); }
});

// ---------- Boucle ----------
let avant = performance.now(), cumulCoupe = 0;
majCompteur(); majTops(); majLikes();
function boucle(now) {
  requestAnimationFrame(boucle);
  const dt = Math.min(0.05, (now - avant) / 1000); avant = now;
  tickDemo(now);
  const gele = now < gelJusqua;

  // Gel
  glace.visible = gele && !ouverture;
  $('gel').style.display = gele ? 'block' : 'none';
  if (gele) $('gel').querySelector('span').textContent = Math.ceil((gelJusqua - now) / 1000);

  // Outil automatique
  if (outil && now > outilJusqua) { outil = null; construireOutil(null); }
  $('outil').style.display = outil ? 'block' : 'none';
  if (outil) {
    $('outil').textContent = `${outil.emoji} ${outil.nom} · ${Math.ceil((outilJusqua - now) / 1000)} s`;
    if (!gele && !ouverture && now > prochainCoupOutil) {
      prochainCoupOutil = now + outil.vitesse * 1000;
      enleverCouches(outil.nom === 'la TRONÇONNEUSE' ? 3 : 2, outilAuteur);
    }
  }

  // Couper les couches en attente (pas pendant le gel)
  if (aCouper > 0 && !gele && !ouverture) {
    const vitesse = Math.max(12, aCouper * 1.6); // couches/seconde, plus vite si beaucoup
    cumulCoupe += vitesse * dt;
    let n = Math.min(aCouper, Math.floor(cumulCoupe));
    if (n > 0) {
      cumulCoupe -= n;
      const ancienne = matBoite.map;
      aCouper -= n; S.couches = Math.max(0, S.couches - n); affiche = S.couches;
      matBoite.map = papierDe(S.couches); matBoite.needsUpdate = true;
      if (morceaux.length < 30) arracher(ancienne, false);
      donnerCoup(); SON.dechire();
      majCompteur('vert');
      if (S.couches <= 0) ouvrir(null); else if (aCouper === 0) sauver();
    }
  } else cumulCoupe = 0;

  // Coups « décor » de temps en temps pour que la main bouge toujours
  if (now > prochainCoupDecor) { prochainCoupDecor = now + 1400 + Math.random() * 1400; if (!gele) donnerCoup(); }

  // Animation de la main
  if (coupAnim > 0) coupAnim = Math.max(0, coupAnim - dt * (outil ? 1 / Math.max(0.2, outil.vitesse * 0.8) : 4.2));
  const c = Math.sin((1 - coupAnim) * Math.PI);
  const tremble = gele ? Math.sin(now * 0.05) * 0.01 : 0;
  main.position.set(0.17 - c * 0.12 + tremble, -0.33 + c * 0.06 + Math.sin(now * 0.002) * 0.01, -1.0 - c * 0.12);
  main.rotation.set(-0.1 + c * 0.45, 0.35, 0.3 + c * 0.6);
  if (outil && outil.nom === 'la TRONÇONNEUSE') main.position.y += Math.sin(now * 0.08) * 0.006;

  // Cadeau : petite respiration, taille
  const k = tailleCadeau();
  if (apparition < 1) { apparition = Math.min(1, apparition + dt * 1.6); }
  const rebond = apparition < 1 ? (1 - Math.cos(apparition * Math.PI * 2.5) * (1 - apparition)) : 1;
  cadeau.scale.setScalar(k * Math.min(1.08, rebond));
  cadeau.rotation.y = -0.35 + Math.sin(now * 0.0004) * 0.06;
  if (coupAnim > 0.6) cadeau.position.x = (Math.random() - .5) * 0.04; else cadeau.position.x = 0;

  if (surprise) { surprise.t += dt; surprise.g.position.y = Math.min(6.5, 2 + surprise.t * 4); surprise.g.rotation.y += dt * 2; surprise.g.children[0].rotation.x += dt; }

  // Neige
  for (let i = 0; i < NB_NEIGE; i++) {
    neigePos[i * 3 + 1] -= dt * (0.8 + (i % 5) * 0.15);
    neigePos[i * 3] += Math.sin(now * 0.0007 + i) * dt * 0.2;
    if (neigePos[i * 3 + 1] < 0) neigePos[i * 3 + 1] = 20;
  }
  neigeGeo.attributes.position.needsUpdate = true;

  majMorceaux(dt); majConfettis(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(boucle);

// Petit accès pour les tests
window.cadeauGeant = { onEvent, etat: () => ({ ...S, aCouper, gele: performance.now() < gelJusqua, outil: outil && outil.nom }) };
})();
