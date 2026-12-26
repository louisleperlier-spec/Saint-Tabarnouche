/* Écran du live (à capturer dans TikTok LIVE Studio). */
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search);
const basse = P.get('qualite') === 'basse';

// ---------------------------------------------------------------- rendu
const rendu = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: !basse, powerPreference: 'high-performance' });
const monde = new Monde({ vue: 'ecran' });
const cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 80);
function taille() {
  const w = innerWidth, h = innerHeight, k = Math.min(w / 1080, h / 1920);
  $('stage').style.transform = `translate(-50%,-50%) scale(${k})`;
  rendu.setPixelRatio(basse ? 0.75 : Math.min(devicePixelRatio || 1, 1.5)); rendu.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w / h < 9 / 16 ? 2 * Math.atan(Math.tan(15 * Math.PI / 180) * (9 / 16) / (w / h)) * 180 / Math.PI : 30; cam.updateProjectionMatrix();
}
addEventListener('resize', taille); taille();

// ---------------------------------------------------------------- connexion
let ws, dernier = 0;
function envoie(o) { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); }
function connecte() {
  ws = new WebSocket(`ws://${location.host}/?role=ecran`);
  ws.onmessage = m => { const e = JSON.parse(m.data); if (e.type === 'etat') { monde.recoit(e); dernier = performance.now(); } else if (e.type === 'ecran') action(e.action); };
  ws.onclose = () => setTimeout(connecte, 1000);
}
connecte();
function action(a) {
  if (a === 'camera') $('camera').style.display = $('camera').style.display === 'flex' ? 'none' : 'flex';
  if (a === 'son') { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.8; }
  if (a === 'musique') musique = !musique;
}

// ---------------------------------------------------------------- textes à l'écran
$('maisons').innerHTML = '<i><b></b></i>'.repeat(12);
let annT, merT, dernMaison = '';
function annonce(titre, petit, ms = 2600) { const a = $('annonce'); a.children[0].textContent = titre; a.children[1].textContent = petit || ''; a.classList.add('on'); clearTimeout(annT); annT = setTimeout(() => a.classList.remove('on'), ms); }
function merci(nom) { const m = $('merci'); m.textContent = 'Merci '; const b = document.createElement('b'); b.textContent = nom; m.append(b, ' !'); m.classList.add('on'); clearTimeout(merT); merT = setTimeout(() => m.classList.remove('on'), 2200); }
const ecrit = (el, t) => { if (el.textContent !== t) el.textContent = t; };
let demoT = 0;
function hud(e) {
  const s = e.temps; ecrit($('temps'), `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  $('temps').classList.toggle('presse', e.phase === 'jeu' && s <= 30);
  const cle = e.livres + '|' + e.pm; if (cle !== dernMaison) { dernMaison = cle; [...$('maisons').children].forEach((m, i) => { const p = Math.max(0, Math.min(1, e.livres / e.pm - i)); m.classList.toggle('on', p >= 1); m.firstChild.style.clipPath = `inset(${100 - p * 100}% 0 0 0)`; }); }
  ecrit($('compte'), `${e.allumees}/12 maisons · niveau ${e.niveau}`);
  ecrit($('etat'), e.phase === 'jeu' && e.combo > 2 && !e.boss ? `COMBO ×${e.combo}` : '');
  $('boss').style.display = e.boss ? 'block' : 'none'; if (e.boss) $('boss').querySelector('i').style.width = Math.max(0, e.boss[3] / e.boss[4] * 100) + '%';
  const [a, b] = $('noms').children; ecrit(a, e.joueurs[1]); ecrit(b, e.joueurs[2]);
  if (e.phase === 'attente') { demoT -= 1; if (demoT <= 0) { demoT = 300; annonce('PRÊTS ?', 'Le Père Noël a échappé des cadeaux. Rallumez les 12 maisons !', 5000); } } else demoT = 0;
}
monde.surEvt = (v, e) => {
  sons(v);
  if (v.k === 'debut') annonce(v.niveau > 1 ? 'NIVEAU ' + v.niveau : 'C’EST PARTI !', 'Attrape, lance, livre !');
  if (v.k === 'maison') annonce('MAISON ALLUMÉE !', v.nom ? 'Grâce au cadeau de ' + v.nom : `${v.i + 1} sur 12`, 1700);
  if (v.k === 'boss') annonce('LE ROI DES RATONS !', 'Il éteint les maisons. Tapez dessus !', 3400);
  if (v.k === 'bossKO') annonce('TABARNOUCHE !', 'Le roi est parti. Ça pleut des cadeaux !', 3000);
  if (v.k === 'eteint') annonce('UNE MAISON ÉTEINTE !', '', 1500);
  if (v.k === 'victoire') annonce('VILLAGE ILLUMINÉ !', `${e.total} cadeaux livrés. Prochain niveau bientôt…`, 11000);
  if (v.k === 'fin') annonce(v.nouveau ? 'NOUVEAU RECORD !' : 'TEMPS ÉCOULÉ !', `${e.allumees}/12 maisons · ${e.total} cadeaux livrés`, 15000);
  if (v.k === 'merci') merci(v.nom);
};

// ---------------------------------------------------------------- son (fabriqué ici, aucun fichier)
let ac, maitre, muet = P.has('muet'), musique = !P.has('sansmusique'), bruitB, prochaineNote = 0, pasM = 0;
function audio() {
  if (!ac) { ac = new AudioContext(); maitre = ac.createGain(); maitre.gain.value = muet ? 0 : 0.8; const c = ac.createDynamicsCompressor(); maitre.connect(c).connect(ac.destination); bruitB = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = bruitB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ac.state === 'suspended') ac.resume(); setTimeout(() => { if (ac.state === 'running') $('son').style.display = 'none'; }, 200);
}
audio(); addEventListener('pointerdown', audio); addEventListener('keydown', audio);
function note(f, quand = 0, dur = 0.15, vol = 0.12, type = 'triangle', vers) { if (ac?.state !== 'running') return; const t = ac.currentTime + quand, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); o.connect(g).connect(maitre); o.start(t); o.stop(t + dur + 0.02); }
function souffle(dur, freq, vol, quand = 0) { if (ac?.state !== 'running') return; const t = ac.currentTime + quand, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruitB; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(freq / 3, t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur); s.connect(f).connect(g).connect(maitre); s.start(t, Math.random() * 0.5); s.stop(t + dur); }
function sons(v) {
  if (v.k === 'attrape') note(420, 0, 0.09, 0.14, 'triangle', 640);
  if (v.k === 'lance') souffle(0.25, 1500, 0.25);
  if (v.k === 'livre') { const b = 523 * 2 ** (Math.min(v.combo - 1, 9) / 12 * 2); note(b, 0, 0.14, 0.14); note(b * 1.5, 0.07, 0.22, 0.14); }
  if (v.k === 'maison') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.08, 0.3, 0.12));
  if (v.k === 'eteint') [392, 330, 262].forEach((f, i) => note(f, i * 0.12, 0.25, 0.12, 'square'));
  if (v.k === 'bam') { note(180, 0, 0.18, 0.4, 'sine', 50); souffle(0.14, 2600, 0.4); }
  if (v.k === 'pouf') souffle(0.18, 700, 0.18);
  if (v.k === 'tir') note(700, 0, 0.1, 0.08, 'sine', 250);
  if (v.k === 'raton') { note(880, 0, 0.09, 0.06, 'square', 1200); note(980, 0.12, 0.1, 0.06, 'square', 1400); }
  if (v.k === 'boss') [98, 104, 110, 117].forEach((f, i) => note(f, i * 0.2, 0.3, 0.22, 'sawtooth'));
  if (v.k === 'debut' || v.k === 'bossKO' || v.k === 'victoire') [392, 523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.35, 0.14));
  if (v.k === 'fin') [523, 494, 440, 392].forEach((f, i) => note(f, i * 0.2, 0.35, 0.13));
  if (v.k === 'merci') { note(1319, 0, 0.12, 0.08, 'sine'); note(1760, 0.09, 0.25, 0.08, 'sine'); }
  if (v.k === 'petard') { souffle(0.5, 900, 0.22); note(120, 0, 0.3, 0.2, 'sine', 40); }
}
// petit air de reel original, en ré, avec la podorythmie
const AIR = 'D5 F5 A5 F5 D5 F5 A5 B5 C6 A5 G5 E5 C5 E5 G5 A5 D5 F5 A5 F5 D6 C6 A5 F5 G5 E5 C5 E5 D5 D5 D5 -'.split(' ');
const DEMI = { C: 0, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 };
function airs() {
  if (!musique || ac?.state !== 'running') { prochaineNote = 0; return; }
  const pas = monde.e?.boss ? 0.125 : 0.145; if (!prochaineNote || prochaineNote < ac.currentTime - 0.5) prochaineNote = ac.currentTime + 0.05;
  while (prochaineNote < ac.currentTime + 0.35) {
    const n = AIR[pasM % 32], q = prochaineNote - ac.currentTime, mes = Math.floor(pasM / 8) % 4;
    if (n !== '-' && Math.floor(pasM / 64) % 4 !== 3) { const f = 261.63 * 2 ** ((DEMI[n[0]] + (n[1] - 4) * 12) / 12); note(f, q, pas * 0.95, pasM % 4 ? 0.022 : 0.034, 'sawtooth'); }
    if (pasM % 4 === 0) note([146.8, 130.8, 146.8, 110][mes] / (pasM % 8 ? 1 : 2) * 1, q, 0.2, 0.1, 'triangle');
    if (pasM % 4 !== 1) souffle(0.035, pasM % 4 ? 3200 : 1300, pasM % 4 ? 0.045 : 0.1, Math.max(0, q));
    prochaineNote += pas; pasM++;
  }
}
setInterval(airs, 120);

// ---------------------------------------------------------------- clavier : joueur 2 (flèches + espace) ; sans casque, la souris = la main du géant
const touches = {}; let main2 = null, clic = false, sourisT = 0;
addEventListener('keydown', e => {
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  if (e.repeat) return; touches[e.code] = 1;
  if (e.code === 'Space') envoie({ type: 'tir' });
  if (e.code === 'Enter') envoie({ type: 'partir' });
  if (e.code === 'KeyN') envoie({ type: 'nouvelle' });
  if (e.code === 'KeyB') envoie({ type: 'boss' });
  if (e.code === 'KeyM') action('musique');
  if (e.code === 'KeyV') action('camera');
});
addEventListener('keyup', e => { delete touches[e.code]; }); addEventListener('blur', () => { for (const k in touches) delete touches[k]; clic = false; });
const rayon = new THREE.Raycaster(), plan = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.5);
addEventListener('pointermove', e => {
  if (P.get('geant') !== 'souris') return;
  rayon.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); const p = new THREE.Vector3(); if (rayon.ray.intersectPlane(plan, p)) { main2 = p; sourisT = performance.now(); }
});
addEventListener('pointerdown', () => { clic = true; }); addEventListener('pointerup', () => { clic = false; lanceT = performance.now(); });
let bougeait = false, lanceT = -1e4, elan = 0;
setInterval(() => {
  // l'écran regarde le géant de face : la gauche de l'écran est vers +x
  const dx = (touches.ArrowLeft ? 1 : 0) - (touches.ArrowRight ? 1 : 0), dy = (touches.ArrowUp ? 1 : 0) - (touches.ArrowDown ? 1 : 0);
  if (dx || dy || bougeait) envoie({ type: 'pilote', dx, dy }); bougeait = !!(dx || dy);
  if (P.get('geant') === 'souris' && main2) {
    // relâcher le bouton = un coup de bras vers l'avant, puis la main s'ouvre
    const depuis = performance.now() - lanceT, avance = depuis < 160 ? depuis / 160 * 0.45 : depuis < 400 ? 0.45 * (1 - (depuis - 160) / 240) : 0;
    const i = main2.x > 0 ? 1 : 0, h = [main2.x, main2.y, -0.5 - avance, 0, 0, 0, 1, clic || depuis < 130 ? 1 : 0], repos = [(i ? -1 : 1) * 0.36, 1.05, -0.3, 0, 0, 0, 1, 0];
    envoie({ type: 'geant', mode: 'souris', tete: [0, 1.6, 0, 0, 0, 0, 1], mains: i ? [repos, h] : [h, repos] });
  }
}, 33);

// ---------------------------------------------------------------- boucle (30 images/s : léger pour le MacBook Air)
let avant = performance.now(), reste = 0; const PAS = 1000 / (Number(P.get('ips')) || 30);
function image(dt) {
  const e = monde.maj(dt), t = monde.t; cam.position.set(Math.sin(t * 0.18) * 0.22, 2.0 + Math.sin(t * 0.13) * 0.05, -8.1); cam.lookAt(0, 1.13, -0.6);
  if (e) hud(e); rendu.render(monde.scene, cam);
}
function boucle(n) { requestAnimationFrame(boucle); if (n - avant < PAS - 3) return; const dt = Math.min(0.1, (n - avant) / 1000); avant = n; image(dt); }
if (P.has('pause')) window.unPas = image; else requestAnimationFrame(boucle);
