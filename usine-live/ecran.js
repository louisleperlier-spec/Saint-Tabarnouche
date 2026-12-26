/* Écran du live (à capturer dans TikTok LIVE Studio). */
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search), basse = P.get('qualite') === 'basse';
const rendu = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: !basse, powerPreference: 'high-performance' }); rendu.autoClear = false; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12; rendu.shadowMap.enabled = !basse; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
const monde = new MondeUsine({ vue: 'ecran' }), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.1, 120), cam2 = new THREE.PerspectiveCamera(42, 1, 0.1, 120); cam2.position.set(-1.9, 2, -0.3); cam2.lookAt(-2.85, 1.05, -2.3);
let K = 1;
function taille() { const w = innerWidth, h = innerHeight; K = Math.min(w / 1080, h / 1920); $('stage').style.transform = `translate(-50%,-50%) scale(${K})`; rendu.setPixelRatio(basse ? 0.75 : Math.min(devicePixelRatio || 1, 1.5)); rendu.setSize(w, h, false); cam.aspect = w / h; }
addEventListener('resize', taille); taille();

// ---------------------------------------------------------------- connexion
let ws; const envoie = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function connecte() { ws = new WebSocket(`ws://${location.host}/?role=ecran`); ws.onmessage = m => { const e = JSON.parse(m.data); if (e.type === 'ecran') action(e.action); else if (e.type === 'vue') oeil.recoit(e); else { monde.recoit(e); if (e.type === 'op') sons({ k: 'op' }); } }; ws.onclose = () => setTimeout(connecte, 1000); }
connecte();
let plan = 'auto';
function action(a) {
  if (a === 'camera') maCam.bascule('image'); if (a === 'place') maCam.bascule('place'); if (a === 'autrecam') maCam.autre();
  if (a === 'casque') { oeil.on = !oeil.on; retient('casque', oeil.on ? '1' : '0'); }
  if (a === 'son') { muet = !muet; if (maitre) maitre.gain.value = muet ? 0 : 0.8; }
  if (a === 'musique') musique = !musique;
  if (a.startsWith('plan-')) plan = a.slice(5);
}

// ---------------------------------------------------------------- deux fenêtres : Louis à la caméra, et ce qu'il voit dans son casque
const retient = (k, v) => { try { localStorage.setItem('usine-' + k, v); } catch {} }, souvenir = k => { try { return localStorage.getItem('usine-' + k); } catch { return null; } };
const maCam = {
  mode: '', flux: null, essai: 0, id: souvenir('camera-id') || '',
  montre(texte) { const c = $('camera'); c.style.display = this.mode ? 'flex' : 'none'; c.classList.toggle('direct', !!this.flux); $('camtexte').textContent = texte || ''; },
  coupe() { this.essai++; this.flux?.getTracks().forEach(t => t.stop()); this.flux = null; $('video').srcObject = null; },
  bascule(m) { this.coupe(); this.mode = this.mode === m ? '' : m; retient('camera', this.mode); this.montre('TA CAMÉRA ICI'); if (this.mode === 'image') this.ouvre(); },
  async ouvre() {                                                             // image seulement : le son reste celui de LIVE Studio
    this.coupe(); const n = this.essai; this.montre('Caméra…');
    try {
      const v = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }; let f;
      try { f = await navigator.mediaDevices.getUserMedia({ audio: false, video: this.id ? { ...v, deviceId: { exact: this.id } } : v }); } catch (e) { if (!this.id || e.name === 'NotAllowedError') throw e; this.id = ''; f = await navigator.mediaDevices.getUserMedia({ audio: false, video: v }); }
      if (n !== this.essai) return f.getTracks().forEach(t => t.stop());
      this.flux = f; $('video').srcObject = f; const t = f.getVideoTracks()[0]; this.id = t.getSettings().deviceId || ''; t.onended = () => { if (this.flux === f) { this.flux = null; this.montre('Caméra débranchée'); } }; this.montre();
    } catch (e) { if (n === this.essai) this.montre(e.name === 'NotAllowedError' ? 'Autorise la caméra dans Chrome' : e.name === 'NotFoundError' ? 'Aucune caméra trouvée' : 'Caméra déjà utilisée ailleurs'); }
  },
  async autre() { if (this.mode !== 'image') return; const l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput' && d.deviceId); if (l.length < 2) return; this.id = l[(l.findIndex(d => d.deviceId === this.id) + 1) % l.length].deviceId; retient('camera-id', this.id); this.ouvre(); }
};
const oeil = {                                                                // l'écran refait l'image du casque à partir de la tête et des mains : aucune vidéo à envoyer
  on: souvenir('casque') !== '0', cam: new THREE.PerspectiveCamera(80, 1, 0.05, 120), p: null, q: new THREE.Quaternion(), vue: null, cle: '', palette: planchePalette(), rayons: [rayonMain(), rayonMain()], mains: [-1, 1].map(c => ST.mitaine(c)),
  recoit(v) { this.vue = v; this.vu = monde.t; },
  suit(e, dt) {
    const j = e.j1; if (!j) { this.p = null; return false; }
    const but = new THREE.Vector3(j[0][0], j[0][1], j[0][2]), q = new THREE.Quaternion(j[0][3], j[0][4], j[0][5], j[0][6]).normalize();
    if (!this.p) { this.p = but; this.q.copy(q); } else { this.p.lerp(but, 1 - Math.exp(-dt * 9)); this.q.slerp(q, 1 - Math.exp(-dt * 7)); }   // adouci : l'image du live ne tremble pas
    this.cam.position.copy(this.p); this.cam.quaternion.copy(this.q);
    [...this.mains, ...this.rayons].forEach((m, i) => { const h = i < 2 ? j[i + 1] : this.vue && monde.t - this.vu < 1 && this.vue.rayons[i - 2]; m.userData.la = !!h; if (!h) return; const a = m.userData.vu ? 1 - Math.exp(-dt * 20) : 1, r = new THREE.Quaternion(h[3], h[4], h[5], h[6]).normalize(); m.position.lerp(new THREE.Vector3(h[0], h[1], h[2]), a); m.quaternion.slerp(r, a); if (i < 2) m.scale.setScalar(h[7] ? 0.88 : 1); else m.scale.z = h[7]; });
    [...this.mains, ...this.rayons].forEach(m => { m.userData.vu = m.userData.la; });
    const v = this.vue?.palette; if (v) { const s = { ...v, pose: !!monde.peinture(e.dessin).poch, real: e.actuelle ? e.actuelle.real : 4, avatar: e.actuelle?.avatar, enMain: !!e.enMain }, cle = JSON.stringify(s); if (cle !== this.cle) { this.cle = cle; const t = this.palette.material.map; dessinePalette(t.image.getContext('2d'), s, {}); t.needsUpdate = true; } }
    return true;
  },
  rend(aspect) {                                                              // le bonhomme de Louis est caché : on est dans sa tête
    const g = monde.geant.g, avant = g.visible; g.visible = false; const m = [this.palette, ...this.mains, ...this.rayons]; m.forEach(x => { x.visible = x === this.palette ? !!this.vue?.palette : x.userData.la; monde.racine.add(x); });
    this.cam.aspect = aspect; this.cam.fov = aspect < 0.8 ? 92 : 80; if (aspect < 0.8) this.cam.setViewOffset(100 * aspect, 100, 0, 13, 100 * aspect, 100); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); rendu.render(monde.scene, this.cam); m.forEach(x => monde.racine.remove(x)); g.visible = avant;
  }
};

// ---------------------------------------------------------------- textes
let annT; function annonce(h, p, ms = 2600) { const a = $('annonce'); a.children[0].textContent = h; a.children[1].textContent = p || ''; a.classList.add('on'); clearTimeout(annT); annT = setTimeout(() => a.classList.remove('on'), ms); }
const ecrit = (el, t) => { if (el.textContent !== t) el.textContent = t; }, COUL = ['#6d7894', '#1d8a4b', '#2468c8', '#7a3fd0', '#b57a0a'];
const AIDES = ['Écris « t-shirt » + ton idée dans le chat', 'Écris « photo de profil » pour ton visage', 'Un t-shirt sur le tapis ? Note-le de 0 à 10', 'Gratuit : dessin d’enfant, au crayon de cire'];
let carteCle = '';
function hud(e) {
  const n = e.niveau, bas = n ? e.seuils[n - 1] : 0, haut = e.seuils[n]; $('jauge').firstChild.style.width = (haut ? Math.min(100, (e.points - bas) / (haut - bas) * 100) : 100) + '%';
  ecrit($('niv').children[0], `Usine niveau ${n + 1}`); ecrit($('niv').children[1], e.turbo ? `Turbo ${e.turbo} s` : `${e.livres} expédié${e.livres > 1 ? 's' : ''}`); ecrit($('suite'), e.suite.length && Math.floor(monde.t / 6) % 2 ? 'Ensuite : ' + e.suite.join(', ') : haut ? `Encore ${haut - e.points} points : ${e.prochaine}` : e.suite.length ? 'Ensuite : ' + e.suite.join(', ') : '');
  const a = e.actuelle, C = $('carte'), cle = JSON.stringify(a); if (cle !== carteCle) { carteCle = cle; C.classList.toggle('non', !a); if (a) { const i = document.createElement(a.avatar ? 'img' : 'span'); if (a.avatar) { i.src = a.avatar; i.onerror = () => { const s = document.createElement('span'); s.textContent = [...a.nom][0]; i.replaceWith(s); }; } else i.textContent = [...a.nom][0]; C.firstElementChild.replaceWith(i); C.querySelector('b').textContent = a.nom; C.querySelector('p').textContent = a.texte; const m = C.querySelector('em'); m.textContent = PEINTURE.NIVEAUX[a.real].nom; C.style.setProperty('--fil', COUL[a.real]); } }
  if (a) ecrit(C.querySelector('u'), e.chrono ? `${Math.floor(e.chrono / 60)}:${String(e.chrono % 60).padStart(2, '0')}` : 'Vite !');
  if (a) { const q = PEINTURE.NIVEAUX[a.real + 1]; ecrit(C.querySelector('i'), e.branches && q ? `+${Math.max(1, q.min - a.pieces)} pièce${q.min - a.pieces > 1 ? 's' : ''} : ${q.nom}` : ''); }
  const M = $('menu'); M.style.display = e.branches ? 'grid' : 'none'; $('aide').style.display = e.branches ? 'none' : 'block'; M.style.opacity = $('annonce').classList.contains('on') ? 0 : 1; if (e.branches) { if (!M.firstChild) menu(M); [...M.querySelectorAll('div')].forEach((d, i) => d.classList.toggle('la', !!a && a.real === i)); }
  const V = $('vote'); V.style.display = e.vote && vue !== 'dessin' ? 'block' : 'none'; if (e.vote) { const t = `Le t-shirt de ${e.vote.nom} : ` + (e.vote.n ? `${String(e.vote.moy).replace('.', ',')}/10` : 'une note sur 10 ?'); ecrit(V, t); }
  ecrit($('aide'), AIDES[Math.floor(monde.t / 9) % AIDES.length]);
}
// menu : un vrai dessin fait avec les outils de chaque niveau
function menu(M) {
  const cer = (x, y, a, b = a, n = 26) => { const p = []; for (let i = 0; i <= n; i++) p.push(x + Math.cos(i / n * 6.283) * a, y + Math.sin(i / n * 6.283) * b); return p; }, plein = (x, y, R) => { const p = []; for (let r = R; r > 0.01; r -= 0.035) p.push(...cer(x, y, r)); return p; };
  const chat = (t, c, e) => [{ t, c, e, p: cer(0.5, 0.47, 0.17, 0.15) }, { t, c, e, p: [0.35, 0.4, 0.35, 0.23, 0.45, 0.32] }, { t, c, e, p: [0.65, 0.4, 0.65, 0.23, 0.55, 0.32] }], face = (t, e) => [{ t, c: '#111318', e: e * 1.7, p: [0.43, 0.45, 0.431, 0.45] }, { t, c: '#111318', e: e * 1.7, p: [0.57, 0.45, 0.571, 0.45] }, { t, c: '#e8384f', e, p: [0.45, 0.54, 0.5, 0.57, 0.55, 0.54] }], mou = t => [-1, 1].flatMap(s => [0, 1].map(k => ({ t, c: '#111318', e: 0.008, p: [0.5 + s * 0.09, 0.51 + k * 0.03, 0.5 + s * 0.25, 0.49 + k * 0.06] })));
  const D = [[...chat('cire', '#111318', 0.026), ...face('cire', 0.026), { t: 'cire', c: '#111318', e: 0.026, p: [0.5, 0.63, 0.5, 0.82] }, { t: 'cire', c: '#111318', e: 0.026, p: [0.36, 0.72, 0.64, 0.72] }],
    [...chat('trait', '#111318', 0.022), { t: 'remplir', c: '#f08a24', x: 0.5, y: 0.47 }, ...face('trait', 0.024), ...mou('trait')],
    [{ t: 'aqua', c: '#f08a24', e: 0.09, p: plein(0.5, 0.47, 0.15) }, ...chat('aqua', '#8a5230', 0.045), { t: 'aqua', c: '#ffd23f', e: 0.06, p: [0.44, 0.38, 0.56, 0.38] }, ...face('aqua', 0.045), ...mou('trait')],
    null, null];
  const vrai = or => [...(or ? [{ t: 'or', c: '#e0a526', e: 0.07, p: cer(0.5, 0.46, 0.25, 0.25, 60) }] : []), ...[-1, 1].flatMap(s => [{ t: 'aero', c: '#c46a20', e: 0.06, p: [0.5 + s * 0.14, 0.4, 0.5 + s * 0.14, 0.25, 0.5 + s * 0.06, 0.33, 0.5 + s * 0.14, 0.4, 0.5 + s * 0.13, 0.28] }, { t: 'aero', c: '#ff6fb5', e: 0.02, p: [0.5 + s * 0.125, 0.29, 0.5 + s * 0.11, 0.35, 0.5 + s * 0.125, 0.29] }]), ...[0, 1, 2].map(() => ({ t: 'aero', c: '#f08a24', e: 0.08, p: plein(0.5, 0.47, 0.13) })), { t: 'aero', c: '#8a5230', e: 0.05, p: cer(0.5, 0.48, 0.16, 0.14) }, { t: 'aero', c: '#ffffff', e: 0.05, p: plein(0.5, 0.55, 0.06) }, ...[-0.05, 0, 0.05].map(x => ({ t: 'aero', c: '#8a5230', e: 0.012, p: [0.5 + x, 0.34, 0.5 + x * 0.8, 0.4, 0.5 + x, 0.34, 0.5 + x * 0.8, 0.4] })), ...[-1, 1].flatMap(s => [{ t: 'trait', c: '#25a55f', e: 0.05, p: [0.5 + s * 0.07, 0.45] }, { t: 'trait', c: '#111318', e: 0.028, p: [0.5 + s * 0.07, 0.445, 0.5 + s * 0.07, 0.456] }, { t: 'trait', c: '#ffffff', e: 0.012, p: [0.5 + s * 0.07 + 0.01, 0.438] }]), { t: 'trait', c: '#e8384f', e: 0.024, p: [0.49, 0.52, 0.51, 0.52] }, ...mou('trait')];
  D[3] = vrai(false); D[4] = vrai(true); const h = document.createElement('h2'); h.className = 'o'; h.textContent = 'Ton cadeau améliore TON t-shirt'; M.append(h);
  PEINTURE.NIVEAUX.forEach((n, i) => { const d = document.createElement('div'), c = document.createElement('canvas'), b = document.createElement('b'), p = new Peinture(); d.style.setProperty('--c', COUL[i]); c.width = 208; c.height = 184; p.tout(D[i], '#ffffff'); p.compose(); c.getContext('2d').drawImage(p.rendu, 0.15 * 768, 0.13 * 768, 0.7 * 768, 0.62 * 768, 0, 0, 208, 184); b.textContent = n.min ? n.min + ' pièces' : 'Gratuit'; d.append(c, b, n.nom); M.append(d); });
}
// merci à chaque personne, même pour une rose ; une rafale garde la même étiquette
const mercis = new Map();
function merci(nom, n) { let m = mercis.get(nom); if (!m) { m = { n: 0, el: document.createElement('div') }; mercis.set(nom, m); $('toasts').append(m.el); if (mercis.size > 3) { const [k, v] = mercis.entries().next().value; clearTimeout(v.t); v.el.remove(); mercis.delete(k); } } m.n += n; m.el.textContent = `Merci ${nom} ! +${m.n}`; clearTimeout(m.t); m.t = setTimeout(() => { m.el.remove(); mercis.delete(nom); }, 4500); }
monde.surEvt = (v, e) => {
  sons(v);
  if (v.k === 'commande') annonce('NOUVELLE COMMANDE', 'Un t-shirt pour ' + v.nom, 2000);
  if (v.k === 'pose') suivi = v.id;
  if (v.k === 'niveau') annonce('L’USINE GRANDIT !', v.quoi, 3400);
  if (v.k === 'realisme') annonce(PEINTURE.NIVEAUX[v.n].nom.toUpperCase() + ' !', `Merci ${v.nom} ! ` + (v.n === 1 ? 'Pochoirs et emballage cadeau !' : v.n === 2 ? 'Pinceau, ton visage en pochoir !' : v.n === 3 ? 'Aérographe et 12 pochoirs !' : 'Feuille d’or et papier doré !'), 3200);
  if (v.k === 'cadeau') { merci(v.nom, v.pieces); if (!v.commande && v.n) annonce(`MERCI ${v.nom.toUpperCase()} !`, 'Écris « t-shirt » + ton idée dans le chat', 4000); }
  if (v.k === 'expedie') { annonce('EXPÉDIÉ !', `${v.nom}` + (v.note !== null ? ` · note du chat : ${String(v.note).replace('.', ',')}/10` : ''), 3000); garde(v); }
};
// garde l'image du t-shirt dans le dossier t-shirts/
function garde(v) { const p = monde.peintures.get(v.id); if (!p) return; p.compose(); p.rendu.toBlob(b => { if (b) fetch('/garde?id=' + v.id + '&nom=' + encodeURIComponent(v.nom), { method: 'POST', body: b }).catch(() => {}); }, 'image/png'); }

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
  if (v.k === 'carton') souffle(0.2, 500, 0.3); if (v.k === 'ruban') souffle(0.22, 3600, 0.3); if (v.k === 'emballe') { souffle(0.45, 2800, 0.3); [784, 988, 1175].forEach((f, i) => note(f, 0.35 + i * 0.07, 0.25, 0.1)); } if (v.k === 'lettre') note(900, 0, 0.05, 0.08, 'square'); if (v.k === 'rate') note(150, 0, 0.25, 0.14, 'sawtooth', 90);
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


addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyM') action('musique'); if (e.code === 'KeyV') action('camera'); if (e.code === 'KeyQ') action('casque'); if (e.code === 'KeyC') plan = { auto: 'dessin', dessin: 'usine', usine: 'cartons', cartons: 'ville', ville: 'mur', mur: 'casque', casque: 'auto' }[plan]; });

// ---------------------------------------------------------------- caméra : suit l'action toute seule
let vue = 'dessin', suivi = 0, grand = false; const pos = new THREE.Vector3(0.98, 1.78, 1.45), cible = new THREE.Vector3(-0.02, 1.3, -0.85), V3 = THREE.Vector3;
const FIXES = { dessin: [[1.12, 1.72, 1.12], [-0.03, 1.14, -0.85], 52], cartons: [[-2.05, 1.95, 0.45], [-2.72, 0.8, -2.3], 54], ville: [[0.6, 2.6, 5.6], [-0.9, 1.5, -2], 58], mur: [[-1.35, 2.1, 0.5], [4.1, 1.85, 0.5], 60] };
function choisit(e) {
  if (plan === 'casque') return 'dessin'; if (plan !== 'auto') return plan; const dessine = monde.t - (monde.opT ?? -99) < 2.5;
  if (dessine && monde.opT > (choisit.t || 0) + 0.2) { suivi = 0; return 'dessin'; }
  const c = suivi && e.chemises.find(x => x[0] === suivi); if (c) { choisit.t = monde.t; return c[1] < 0.97 ? 'usine' : 'cartons'; }
  if (monde.departT > 1.5 && !dessine) { choisit.mur = monde.t + 7.5; return 'cartons'; } if (suivi) suivi = 0;
  // le mur : après chaque envoi, et de temps en temps quand personne ne dessine
  if (!dessine && !e.enMain) { if (monde.t < (choisit.mur || 0)) return 'mur'; const calme = monde.t - Math.max(monde.opT ?? 0, choisit.mur || 0); if (calme > 60) choisit.mur = monde.t + 7; } else choisit.mur = Math.min(choisit.mur || 0, monde.t);
  return 'dessin';
}
function filme(e, dt) {
  const v = choisit(e), coupe = v !== vue; vue = v; let p, c, f; monde.client.visible = !!e.actuelle && v !== 'usine'; if (monde.nomC) monde.nomC.visible = v !== 'usine'; monde.geant.g.visible = v !== 'mur'; document.body.classList.toggle('mur', v === 'mur');   // le client ne cache pas les machines
  if (v === 'usine') { const m = e.chemises.find(x => x[0] === suivi) || e.chemises[0], q = USINE.chemin(m ? m[1] : 0.5), coin = m && m[1] < 0.42; p = coin ? [2.15, 2.05, Math.max(-0.9, q[2] + 1.5)] : [q[0] - 1.25, 2.35, -0.98]; c = [q[0] - (coin ? 0 : 0.15), 0.95, q[2]]; f = coin ? 52 : 66; } else [p, c, f] = v === 'mur' && maCam.mode ? [FIXES.mur[0], [4.1, 2.32, 0.5], 76] : FIXES[v];   // avec la caméra : le mur recule et descend, son titre reste lisible
 
  const a = coupe ? 1 : 1 - Math.exp(-dt * 2.5); pos.lerp(new V3(...p), a); cible.lerp(new V3(...c), a); cam.position.copy(pos).add(new V3(Math.sin(monde.t * 0.3) * 0.03, Math.sin(monde.t * 0.23) * 0.02, 0)); const as = innerWidth / innerHeight; cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.updateProjectionMatrix(); cam.lookAt(cible);
}
function fenetre(id, on, dessin) {
  const d = $(id); d.style.display = on ? 'block' : 'none'; if (!on) return;
  const r = d.getBoundingClientRect(), m = 7 * K, l = r.width - 2 * m, h = r.height - 2 * m, x = r.left + m, y = innerHeight - r.bottom + m;
  rendu.setScissorTest(true); rendu.setScissor(x, y, l, h); rendu.setViewport(x, y, l, h); rendu.clear(); rendu.shadowMap.autoUpdate = false; dessin(l / h); rendu.shadowMap.autoUpdate = true;
}
function image(dt) {
  const e = monde.maj(dt); if (!e) return; const casque = oeil.suit(e, dt); grand = plan === 'casque' && casque; filme(e, dt); hud(e); const petite = casque && (grand || (oeil.on && vue !== 'mur')); document.body.classList.toggle('vr', petite);
  rendu.setScissorTest(false); rendu.setViewport(0, 0, innerWidth, innerHeight); rendu.clear(); if (grand) oeil.rend(innerWidth / innerHeight); else rendu.render(monde.scene, cam);
  fenetre('pip', vue === 'dessin' && !grand && !!e.poste, () => rendu.render(monde.scene, cam2));
  // en grande vue du casque, la petite fenêtre montre Louis dans son atelier
  ecrit($('oeil').firstElementChild, grand ? 'Mon atelier' : 'Dans mon casque');
  fenetre('oeil', petite, a => { if (!grand) return oeil.rend(a); const v = cam.aspect; cam.aspect = a; cam.updateProjectionMatrix(); rendu.render(monde.scene, cam); cam.aspect = v; });
}
if (souvenir('camera')) maCam.bascule(souvenir('camera'));
let avant = performance.now(); const PAS = 1000 / (Number(P.get('ips')) || 30);
function boucle(n) { requestAnimationFrame(boucle); if (n - avant < PAS - 3) return; const dt = Math.min(0.1, (n - avant) / 1000); avant = n; image(dt); }
if (P.has('pause')) window.unPas = image; else requestAnimationFrame(boucle);
