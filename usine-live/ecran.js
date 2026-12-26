/* Écran du live (à capturer dans TikTok LIVE Studio). */
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search), basse = P.get('qualite') === 'basse';
const rendu = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: !basse, powerPreference: 'high-performance' }); rendu.autoClear = false; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12; rendu.shadowMap.enabled = !basse; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
const monde = new MondeUsine({ vue: 'ecran' }), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.1, 120), cam2 = new THREE.PerspectiveCamera(42, 1, 0.1, 120); cam2.position.set(-1.9, 2, -0.3); cam2.lookAt(-2.85, 1.05, -2.3);
let K = 1;
function taille() { const w = innerWidth, h = innerHeight; K = Math.min(w / 1080, h / 1920); $('stage').style.transform = `translate(-50%,-50%) scale(${K})`; rendu.setPixelRatio(basse ? 0.75 : Math.min(devicePixelRatio || 1, 1.5)); rendu.setSize(w, h, false); cam.aspect = w / h; }
addEventListener('resize', taille); taille();

// ---------------------------------------------------------------- connexion
let ws; const envoie = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function connecte() { ws = new WebSocket(`ws://${location.host}/?role=ecran`); ws.onmessage = m => { const e = JSON.parse(m.data); if (e.type === 'ecran') action(e.action); else { monde.recoit(e); if (e.type === 'op') sons({ k: 'op' }); } }; ws.onclose = () => setTimeout(connecte, 1000); }
connecte();
let plan = 'auto';
function action(a) {
  if (a === 'camera') $('camera').style.display = $('camera').style.display === 'flex' ? 'none' : 'flex';
  if (a === 'son') { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.8; }
  if (a === 'musique') musique = !musique;
  if (a.startsWith('plan-')) plan = a.slice(5);
}

// ---------------------------------------------------------------- textes
let annT; function annonce(h, p, ms = 2600) { const a = $('annonce'); a.children[0].textContent = h; a.children[1].textContent = p || ''; a.classList.add('on'); clearTimeout(annT); annT = setTimeout(() => a.classList.remove('on'), ms); }
const ecrit = (el, t) => { if (el.textContent !== t) el.textContent = t; }, COUL = ['#6d7894', '#1d8a4b', '#2468c8', '#7a3fd0', '#b57a0a'];
const AIDES = ['Écris « t-shirt » + ton idée dans le chat', 'Écris « photo de profil » pour ton visage', 'Un t-shirt sur le tapis ? Note-le de 0 à 10', 'Gratuit : dessin d’enfant, au crayon de cire'];
let carteCle = '';
function hud(e) {
  const n = e.niveau, bas = n ? e.seuils[n - 1] : 0, haut = e.seuils[n]; $('jauge').firstChild.style.width = (haut ? Math.min(100, (e.points - bas) / (haut - bas) * 100) : 100) + '%';
  ecrit($('niv').children[0], `Usine niveau ${n + 1}`); ecrit($('niv').children[1], e.turbo ? `Turbo ${e.turbo} s` : `${e.livres} expédié${e.livres > 1 ? 's' : ''}`); ecrit($('suite'), e.suite.length ? 'Ensuite : ' + e.suite.join(', ') : '');
  const a = e.actuelle, C = $('carte'), cle = JSON.stringify(a); if (cle !== carteCle) { carteCle = cle; C.classList.toggle('non', !a); if (a) { const i = document.createElement(a.avatar ? 'img' : 'span'); if (a.avatar) { i.src = a.avatar; i.onerror = () => { const s = document.createElement('span'); s.textContent = [...a.nom][0]; i.replaceWith(s); }; } else i.textContent = [...a.nom][0]; C.firstElementChild.replaceWith(i); C.querySelector('b').textContent = a.nom; C.querySelector('p').textContent = a.texte; const m = C.querySelector('em'); m.textContent = PEINTURE.NIVEAUX[a.real].nom; C.style.setProperty('--fil', COUL[a.real]); } }
  if (a) ecrit(C.querySelector('u'), e.chrono ? `${Math.floor(e.chrono / 60)}:${String(e.chrono % 60).padStart(2, '0')}` : 'Vite !');
  const V = $('vote'); V.style.display = e.vote && vue !== 'dessin' ? 'block' : 'none'; if (e.vote) { const t = `Le t-shirt de ${e.vote.nom} : ` + (e.vote.n ? `${String(e.vote.moy).replace('.', ',')}/10` : 'une note sur 10 ?'); ecrit(V, t); }
  ecrit($('aide'), AIDES[Math.floor(monde.t / 9) % AIDES.length]);
}
monde.surEvt = (v, e) => {
  sons(v);
  if (v.k === 'commande') annonce('NOUVELLE COMMANDE', 'Un t-shirt pour ' + v.nom, 2000);
  if (v.k === 'pose') suivi = v.id;
  if (v.k === 'niveau') annonce('L’USINE GRANDIT !', v.quoi, 3400);
  if (v.k === 'realisme') annonce(PEINTURE.NIVEAUX[v.n].nom.toUpperCase() + ' !', `Merci ${v.nom}, ton t-shirt monte d’un cran`, 3200);
  if (v.k === 'cadeau' && v.pieces >= 20) monde.texte('Merci ' + v.nom, 0.9, 2.1, -0.6, '#ffd23f');
  if (v.k === 'expedie') { annonce('EXPÉDIÉ !', `${v.nom}` + (v.note !== null ? ` · note du chat : ${String(v.note).replace('.', ',')}/10` : ''), 3000); garde(v); }
};
// garde l'image du t-shirt dans le dossier t-shirts/
function garde(v) { const p = monde.peintures.get(v.id); if (!p) return; p.compose(); p.rendu.toBlob(b => { if (b) fetch('/garde?nom=' + encodeURIComponent(v.nom), { method: 'POST', body: b }).catch(() => {}); }, 'image/png'); }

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
  if (v.k === 'op') souffle(0.05, 2400, 0.03);
  if (v.k === 'commande') [659, 880].forEach((f, i) => note(f, i * 0.1, 0.2, 0.12, 'sine'));
  if (v.k === 'decroche') note(300, 0, 0.15, 0.14, 'triangle', 620);
  if (v.k === 'pose') { note(160, 0, 0.15, 0.3, 'sine', 70); souffle(0.3, 800, 0.2); }
  if (v.k === 'machine') { if (v.m === 'imprimante') for (let i = 0; i < 6; i++) note(i % 2 ? 420 : 520, i * 0.09, 0.07, 0.05, 'square'); if (v.m === 'sechoir') souffle(1.1, 700, 0.25); if (v.m === 'plieuse') [0, 0.35].forEach(q => { note(110, q, 0.16, 0.35, 'sine', 45); souffle(0.12, 2000, 0.2, q); }); }
  if (v.k === 'carton') souffle(0.2, 500, 0.3); if (v.k === 'ruban') souffle(0.22, 3600, 0.3); if (v.k === 'lettre') note(900, 0, 0.05, 0.08, 'square'); if (v.k === 'rate') note(150, 0, 0.25, 0.14, 'sawtooth', 90);
  if (v.k === 'expedie') { [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.3, 0.13)); note(233, 0.5, 0.35, 0.12, 'square'); note(233, 0.95, 0.4, 0.12, 'square'); }
  if (v.k === 'niveau' || v.k === 'realisme') [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.08, 0.4, 0.13));
  if (v.k === 'cadeau') { note(1319, 0, 0.12, 0.08, 'sine'); note(1760, 0.09, 0.25, 0.08, 'sine'); }
}
// petit air de reel original, en ré, avec la podorythmie
const AIR = 'D5 F5 A5 F5 D5 F5 A5 B5 C6 A5 G5 E5 C5 E5 G5 A5 D5 F5 A5 F5 D6 C6 A5 F5 G5 E5 C5 E5 D5 D5 D5 -'.split(' ');
const DEMI = { C: 0, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 };
function airs() {
  if (!musique || ac?.state !== 'running') { prochaineNote = 0; return; }
  const pas = monde.e?.turbo ? 0.122 : 0.145; if (!prochaineNote || prochaineNote < ac.currentTime - 0.5) prochaineNote = ac.currentTime + 0.05;
  while (prochaineNote < ac.currentTime + 0.35) {
    const n = AIR[pasM % 32], q = prochaineNote - ac.currentTime, mes = Math.floor(pasM / 8) % 4;
    if (n !== '-' && Math.floor(pasM / 64) % 4 !== 3) { const f = 261.63 * 2 ** ((DEMI[n[0]] + (n[1] - 4) * 12) / 12); note(f, q, pas * 0.95, pasM % 4 ? 0.022 : 0.034, 'sawtooth'); }
    if (pasM % 4 === 0) note([146.8, 130.8, 146.8, 110][mes] / (pasM % 8 ? 1 : 2) * 1, q, 0.2, 0.1, 'triangle');
    if (pasM % 4 !== 1) souffle(0.035, pasM % 4 ? 3200 : 1300, pasM % 4 ? 0.045 : 0.1, Math.max(0, q));
    prochaineNote += pas; pasM++;
  }
}
setInterval(airs, 120);


addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyM') action('musique'); if (e.code === 'KeyV') action('camera'); if (e.code === 'KeyC') plan = { auto: 'dessin', dessin: 'usine', usine: 'cartons', cartons: 'ville', ville: 'auto' }[plan]; });

// ---------------------------------------------------------------- caméra : suit l'action toute seule
let vue = 'dessin', suivi = 0; const pos = new THREE.Vector3(0.98, 1.78, 1.45), cible = new THREE.Vector3(-0.02, 1.3, -0.85), V3 = THREE.Vector3;
const FIXES = { dessin: [[1.12, 1.72, 1.12], [-0.03, 1.14, -0.85], 52], cartons: [[-2.05, 1.95, 0.45], [-2.72, 0.95, -2.3], 54], ville: [[0.6, 2.6, 5.6], [-0.9, 1.5, -2], 58] };
function choisit(e) {
  if (plan !== 'auto') return plan; const dessine = monde.t - (monde.opT ?? -99) < 2.5;
  if (dessine && monde.opT > (choisit.t || 0) + 0.2) { suivi = 0; return 'dessin'; }
  const c = suivi && e.chemises.find(x => x[0] === suivi); if (c) { choisit.t = monde.t; return c[1] < 0.97 ? 'usine' : 'cartons'; }
  if (monde.departT > 1.5 && !dessine) return 'cartons'; if (suivi) suivi = 0; return 'dessin';
}
function filme(e, dt) {
  const v = choisit(e), coupe = v !== vue; vue = v; let p, c, f; monde.client.visible = !!e.actuelle && v !== 'usine'; if (monde.nomC) monde.nomC.visible = v !== 'usine';   // le client ne cache pas les machines
  if (v === 'usine') { const m = e.chemises.find(x => x[0] === suivi) || e.chemises[0], q = USINE.chemin(m ? m[1] : 0.5), coin = m && m[1] < 0.42; p = coin ? [2.15, 2.05, Math.max(-0.9, q[2] + 1.5)] : [q[0] - 1.25, 2.35, -0.98]; c = [q[0] - (coin ? 0 : 0.15), 0.95, q[2]]; f = coin ? 52 : 66; } else [p, c, f] = FIXES[v];
  const a = coupe ? 1 : 1 - Math.exp(-dt * 2.5); pos.lerp(new V3(...p), a); cible.lerp(new V3(...c), a); cam.position.copy(pos).add(new V3(Math.sin(monde.t * 0.3) * 0.03, Math.sin(monde.t * 0.23) * 0.02, 0)); const as = innerWidth / innerHeight; cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.updateProjectionMatrix(); cam.lookAt(cible);
}
function image(dt) {
  const e = monde.maj(dt); if (!e) return; filme(e, dt); hud(e); rendu.setScissorTest(false); rendu.setViewport(0, 0, innerWidth, innerHeight); rendu.clear(); rendu.render(monde.scene, cam);
  const pip = vue === 'dessin' && !!e.poste; $('pip').style.display = pip ? 'block' : 'none'; if (pip) { const r = $('pip').getBoundingClientRect(), y = innerHeight - r.bottom, m = 7 * K; rendu.setScissorTest(true); rendu.setScissor(r.left + m, y + m, r.width - 2 * m, r.height - 2 * m); rendu.setViewport(r.left + m, y + m, r.width - 2 * m, r.height - 2 * m); rendu.clear(); rendu.shadowMap.autoUpdate = false; rendu.render(monde.scene, cam2); rendu.shadowMap.autoUpdate = true; }
}
let avant = performance.now(); const PAS = 1000 / (Number(P.get('ips')) || 30);
function boucle(n) { requestAnimationFrame(boucle); if (n - avant < PAS - 3) return; const dt = Math.min(0.1, (n - avant) / 1000); avant = n; image(dt); }
if (P.has('pause')) window.unPas = image; else requestAnimationFrame(boucle);
