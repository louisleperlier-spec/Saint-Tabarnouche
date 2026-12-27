/* Page ouverte dans le navigateur du Meta Quest : l'atelier de dessin.
   Gâchette (ou pincer) = dessiner et choisir. Poignée = attraper le t-shirt. Marche avec les manettes ou les mains nues. */
const msg = t => { document.getElementById('msg').textContent = t; }, bouton = document.getElementById('go'), V = THREE.Vector3, Q = THREE.Quaternion, { CHEVALET, POSE } = USINE, O = PEINTURE;
const rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
rendu.setSize(innerWidth, innerHeight); rendu.xr.enabled = true; rendu.xr.setReferenceSpaceType('local-floor'); rendu.xr.setFramebufferScaleFactor(0.9); rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12; rendu.shadowMap.enabled = true; rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true; document.body.append(rendu.domElement);
const cam = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.05, 120); cam.position.set(0, 1.6, 0.1);
const monde = new MondeUsine({ vue: 'casque' }), R = monde.racine, route = new MondeMoto({ vue: 'casque', chandails: () => monde.murT.liste }); const stade = new MondeSport({ vue: 'casque' }), poste = new MondeDouane({ vue: 'casque' }); let mission = null, sport = null, douane = null, centre = false, departX = 0, departZ = 0, manche = 0;

let ws;
function connecte() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/?role=casque`);
  ws.onopen = pret; ws.onmessage = m => { const e = JSON.parse(m.data); if (e.type === 'note') noteLouis(e.texte); else if (e.type === 'chat') dessineChat(e); else if (e.type !== 'ecran') { monde.recoit(e); if (e.type === 'etat') suitMission(e); } };
  ws.onclose = () => { if (!rendu.xr.isPresenting) msg('Le Mac ne répond pas. Vérifie que le jeu est lancé et que le casque est sur le même Wi-Fi.'); setTimeout(connecte, 1000); };
}
connecte();
const envoie = o => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
async function pret() {
  if (!navigator.xr) return msg(isSecureContext ? 'Ce navigateur ne fait pas de réalité virtuelle. Ouvre cette page dans le Meta Quest.' : 'L’adresse doit commencer par https://');
  const ok = await navigator.xr.isSessionSupported('immersive-vr').catch(() => false); bouton.disabled = !ok; msg(ok ? 'Tout est branché !' : 'Aucun casque trouvé : ouvre cette page dans le Meta Quest.');
}
const mains = [0, 1].map(() => ({ serre: false, poigne: false, vise: null, but: null, prise: 0 }));
bouton.onclick = async () => {
  ac ||= new AudioContext();
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] }), i = e => (e.inputSource.handedness === 'left' ? 0 : 1);
    s.addEventListener('selectstart', e => { mains[i(e)].serre = true; mains[i(e)].neuf = true; }); s.addEventListener('selectend', e => { mains[i(e)].serre = false; });
    s.addEventListener('squeezestart', e => { mains[i(e)].poigne = true; mains[i(e)].attrape = true; }); s.addEventListener('squeezeend', e => { mains[i(e)].poigne = false; mains[i(e)].lache = true; });
    s.addEventListener('end', () => msg('Tu es sorti de l’atelier. Clique pour y retourner.'));
    recentre = 12; await rendu.xr.setSession(s); rendu.xr.setFoveation?.(0.6);
  } catch (e) { msg('Le casque a refusé : ' + e.message); }
};

// ---------------------------------------------------------------- palette (à gauche du chevalet)
const L = PALETTE_L, H = PALETTE_H, etat = { ...PALETTE_ETAT }, palette = planchePalette(), ptex = palette.material.map, g = ptex.image.getContext('2d'); R.add(palette);
let zones = [], palCle = '', palVue = null;
function majPalette(e) {
  const real = e.actuelle ? e.actuelle.real : 4, niv = O.NIVEAUX[real]; if (!niv.outils.includes(etat.outil)) etat.outil = niv.outils[0];
  const s = { etat, pose: !!monde.peinture(e.dessin).poch, real, avatar: e.actuelle?.avatar, nom: e.actuelle?.nom, enMain: !!e.enMain, survol: mains.map(m => (m.but?.sur === 'palette' ? m.but.z : -1)) }, cle = JSON.stringify(s); if (cle === palCle) return; palCle = cle; palVue = JSON.parse(cle);
  zones = dessinePalette(g, s, { envoie, decroche: i => decroche(i, false), enleve: () => { const op = { t: 'pochoir', i: -1 }; vide(); trait = null; ajoute(op); envoie({ type: 'op', op }); } }); ptex.needsUpdate = true;
}
// ---------------------------------------------------------------- messages du collègue : à droite du chevalet, visibles par Louis seulement
const nc = document.createElement('canvas'); nc.width = 768; nc.height = 420; const ng = nc.getContext('2d'), ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace; ntex.generateMipmaps = false; ntex.minFilter = THREE.LinearFilter;
const mot = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 420 / 768), new THREE.MeshBasicMaterial({ toneMapped: false, map: ntex, transparent: true, fog: false })); mot.position.set(0.9, 1.5, -0.55); mot.rotation.y = -0.8; mot.renderOrder = 3; mot.visible = false; R.add(mot);
// le chat du live et les spectateurs, au même endroit ; un message du collègue passe devant
const cc = document.createElement('canvas'); cc.width = 704; cc.height = 880; const cg = cc.getContext('2d'), ctex = new THREE.CanvasTexture(cc); ctex.colorSpace = THREE.SRGBColorSpace; ctex.generateMipmaps = false; ctex.minFilter = THREE.LinearFilter;
const panneau = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 880 / 704), new THREE.MeshBasicMaterial({ toneMapped: false, map: ctex, transparent: true, fog: false })); panneau.position.set(0.93, 1.52, -0.6); panneau.rotation.y = -0.8; panneau.visible = false; R.add(panneau);
function dessineChat(e) {
  panneau.visible = !!e.visible; if (!e.visible) return; const g = cg, W = 704, police = p => { g.font = `900 ${p}px Nunito, "Apple Color Emoji", "Noto Color Emoji", system-ui`; };
  g.clearRect(0, 0, W, 880); g.fillStyle = '#fff6e3'; g.beginPath(); g.roundRect(4, 4, W - 8, 872, 40); g.fill(); g.fillStyle = e.ok ? '#d42a35' : '#6d7894'; g.beginPath(); g.roundRect(4, 4, W - 8, 100, [40, 40, 0, 0]); g.fill();
  g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.textAlign = 'left'; police(42); g.fillText(e.ok ? 'EN DIRECT' : 'PAS EN DIRECT', 34, 56); g.textAlign = 'right'; if (e.ok) g.fillText(`${e.spectateurs} spectateur${e.spectateurs > 1 ? 's' : ''}`, W - 34, 56, 380); g.textAlign = 'left';
  const coupe = t => { const l = ['']; for (const m of t.split(/\s+/)) { const q = l.at(-1) ? l.at(-1) + ' ' + m : m; if (g.measureText(q).width > 630 && l.at(-1)) l.push(m); else l[l.length - 1] = q; } if (l.length > 2) { l.length = 2; l[1] += '…'; } return l; };
  let y = e.arrive && e.ok ? 812 : 862; if (e.arrive && e.ok) { g.fillStyle = '#56608a'; police(28); g.fillText(`${e.arrive} vient d’arriver`, 34, 842, 636); }
  if (!e.liste.length) { g.fillStyle = '#56608a'; police(34); g.fillText('Les messages du chat arrivent ici.', 34, 160, 636); }
  for (const m of [...e.liste].reverse()) {                                   // du plus récent, en bas, vers le haut
    police(37); const l = coupe(m.don ? `${m.texte} · ${m.don} pièce${m.don > 1 ? 's' : ''}` : m.texte), h = 40 + l.length * 42 + 14; if (y - h < 112) break; y -= h;
    if (m.don) { g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(18, y + 2, W - 36, h - 6, 16); g.fill(); }
    g.fillStyle = m.don ? '#8a1f29' : '#1f5fd0'; police(30); g.fillText((m.don ? '🎁 ' : '') + m.nom, 34, y + 24, 636); g.fillStyle = '#1b2347'; police(37); l.forEach((t, i) => g.fillText(t, 34, y + 62 + i * 42, 640));
  }
  ctex.needsUpdate = true;
}
// ---------------------------------------------------------------- mission en moto : l'enseigne pour partir, puis la route
const enseigne = (() => { const c = document.createElement('canvas'); c.width = 768; c.height = 230; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62 * 230 / 768), new THREE.MeshBasicMaterial({ toneMapped: false, map: t, transparent: true, fog: false })); m.position.set(0.93, 2.03, -0.6); m.rotation.y = -0.8; m.updateMatrix(); R.add(m); return m; })();
const enseigneS = enseigne.clone(); enseigneS.material = enseigne.material.clone(); { const c = document.createElement('canvas'); c.width = 768; c.height = 230; enseigneS.material.map = new THREE.CanvasTexture(c); enseigneS.material.map.colorSpace = THREE.SRGBColorSpace; enseigneS.material.map.generateMipmaps = false; enseigneS.material.map.minFilter = THREE.LinearFilter; } enseigneS.position.y += 0.205; enseigneS.updateMatrix(); R.add(enseigneS); const enseigneD = enseigneS.clone(); enseigneD.material = enseigneS.material.clone(); { const c = document.createElement('canvas'); c.width = 768; c.height = 230; const t = enseigneD.material.map = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } enseigneD.position.y += 0.205; enseigneD.updateMatrix(); R.add(enseigneD); const ensCles = new Map();
function peintEnseigne(m, titre, texte, fond, encre, vise) { const cle = [titre, texte, fond, vise].join(); if (ensCles.get(m) === cle) return; ensCles.set(m, cle); const t = m.material.map, g = t.image.getContext('2d'); g.clearRect(0, 0, 768, 230); g.fillStyle = fond; g.beginPath(); g.roundRect(8, 8, 752, 214, 50); g.fill(); g.lineWidth = 12; g.strokeStyle = vise ? '#2f7de1' : '#fff6e3'; g.stroke(); g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 82px Nunito, system-ui'; g.fillText(titre, 384, 92, 690); g.font = '900 38px Nunito, system-ui'; g.fillText(texte, 384, 168, 690); t.needsUpdate = true; }
function majEnseigne(e, sur) { const pret = e.partages >= 5; peintEnseigne(enseigne, 'MISSION MOTO', pret ? 'Débloquée par le chat ! Vise et appuie' : `Vise et appuie · ${e.partages} partage${e.partages > 1 ? 's' : ''} sur 5`, pret ? '#ffd23f' : '#d42a35', pret ? '#1b2347' : '#ffffff', sur === 'moto'); peintEnseigne(enseigneS, 'SAINT-T SPORTS', 'Quilles, boxe, baseball · Vise et appuie', '#1f5fd0', '#ffffff', sur === 'sport'); peintEnseigne(enseigneD, 'LA DOUANE', 'Autorisé ou refusé · Vise et appuie', '#1d8a4b', '#ffffff', sur === 'douane'); }
function suitMission(e) {
  const D = e.douane; if (D && !douane) { vide(); trait = null; mains.forEach(m => { m.colis = false; m.neuf = m.attrape = false; }); poste.debut(); } if (!D && douane) { rendu.shadowMap.needsUpdate = true; mains.forEach(m => { m.neuf = m.attrape = m.colis = false; }); } douane = D; if (D) { for (const v of e.evts) { poste.effet(v); sonDouane(v); } poste.recoit(D); }
  const S = e.sport; if (S && !sport) { vide(); trait = null; mains.forEach(m => { m.colis = false; m.neuf = m.attrape = false; }); stade.debut(); } if (!S && sport) { rendu.shadowMap.needsUpdate = true; mains.forEach(m => { m.neuf = m.attrape = m.colis = false; }); } sport = S; if (S) { for (const v of e.evts) { stade.effet(v); sonSport(v); } stade.recoit(S); }
  const M = e.mission; if (M && !mission) { vide(); trait = null; mains.forEach(m => { m.colis = false; m.neuf = m.attrape = false; }); route.debut(); } if (!M && mission) { rendu.shadowMap.needsUpdate = true; mains.forEach((m, i) => { route.lache(i); m.neuf = m.attrape = m.colis = false; }); } mission = M; if (!M) return;
  for (const v of e.evts) { route.effet(v); sonMoto(v); } route.recoit(M);
}
function sonDouane(v) {
  if (v.k === 'd-compte') note(440, 0, 0.15, 0.14); if (v.k === 'd-go') note(880, 0, 0.5, 0.16); if (v.k === 'd-entre') [659, 523].forEach((f, i) => note(f, i * 0.16, 0.2, 0.08)); if (v.k === 'd-verdict') { note(95, 0, 0.16, 0.35, 45); if (v.par === 'louis') vibre(v.main, 1, 110); (v.oui ? [784, 988, 1319] : [330, 262, 196]).forEach((f, i) => note(f, 0.12 + i * 0.1, 0.24, 0.13)); } if (v.k === 'd-cadeau' || v.k === 'd-partage' || v.k === 'd-rush' || v.k === 'd-fin') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.3, 0.12));
}
// la douane : Louis reste sur place ; le Mac juge le coup de tampon
function tamponne(l, dt) {
  if (douane.phase === 'compte' || !centre || recentre) { centre = !recentre; departX = l.tete[0]; departZ = l.tete[2]; } const dec = a => a && [a[0] - departX, a[1], a[2] - departZ, ...a.slice(3)], loc = { tete: dec(l.tete), mains: l.mains.map(dec) }; mains.forEach(m => { m.avant = m.serre || m.poigne; m.neuf = m.attrape = m.lache = false; });
  poste.racine.rotation.y = R.rotation.y; poste.racine.position.copy(R.localToWorld(new V(departX, 0, departZ))); envoiT += dt; if (envoiT > 0.015) { envoiT = 0; const r = a => a && a.map(v => Math.round(v * 1e4) / 1e4); envoie({ type: 'geant', tete: r(loc.tete), mains: loc.mains.map(r) }); } poste.maj(dt, douane, { local: loc });
}
function sonSport(v) {
  const deux = (f, ms) => { vibre(0, f, ms); vibre(1, f, ms); }; if (v.k === 's-compte') note(440, 0, 0.15, 0.14); if (v.k === 's-go') { note(880, 0, 0.5, 0.16); deux(0.6, 150); } if (v.k === 's-lance') note(90, 0, 1.1, 0.2, 60); if (v.k === 's-quille') note(450 + Math.random() * 300, 0, 0.08, 0.14, 300); if (v.k === 's-coup') { note(150, 0, 0.13, 0.3, 55); vibre(v.main, 0.5 + v.f * 0.12, 70); } if (v.k === 's-bloque') { note(240, 0, 0.09, 0.14, 170); vibre(v.main, 0.25, 40); } if (v.k === 's-attention') [990, 990].forEach((f, i) => note(f, i * 0.14, 0.1, 0.12));
  if (v.k === 's-recu') { note(110, 0, 0.35, 0.3, 40); deux(1, 260); } if (v.k === 's-frappe') { note(900, 0, 0.08, 0.3, 450); deux(1, 90); } if (v.k === 's-esquive' || v.k === 's-partage' || v.k === 's-coffre' || v.k === 's-cadeau') [784, 1175].forEach((f, i) => note(f, i * 0.07, 0.18, 0.12)); if ((v.k === 's-boule' && (v.abat || v.reserve)) || v.k === 's-ko' || v.k === 's-fin' || (v.k === 's-frappe' && v.circuit)) [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.09, 0.35, 0.14));
}
function sonMoto(v) {
  if (v.k === 'm-compte') note(440, 0, 0.15, 0.14); if (v.k === 'm-go') { note(880, 0, 0.5, 0.16); vibre(0, 0.6, 150); vibre(1, 0.6, 150); } if (v.k === 'm-livre') { [784, 1047, 1319].forEach((f, i) => note(f, i * 0.06, 0.22, 0.12)); vibre(0, 0.6, 60); vibre(1, 0.6, 60); } if (v.k === 'm-bang') { note(120, 0, 0.3, 0.3, 50); vibre(0, 1, 220); vibre(1, 1, 220); }
  if (v.k === 'm-surprise') [660, 880, 660, 880].forEach((f, i) => note(f, i * 0.12, 0.1, 0.12)); if (v.k === 'm-libre' && v.e === 'gel') [1800, 2400, 1500, 2800].forEach((f, i) => note(f, i * 0.04, 0.12, 0.08));
  if (v.k === 'm-effet') { const p = v.e === 'gel' || v.e === 'sirop'; note(p ? 700 : 160, 0, 0.8, 0.16, p ? 90 : 900); vibre(0, 0.8, 250); vibre(1, 0.8, 250); }
  if (v.k === 'm-temps' || v.k === 'm-bonus') [988, 1319].forEach((f, i) => note(f, i * 0.09, 0.2, 0.1)); if (v.k === 'm-nitro') note(200, 0, 0.7, 0.14, 900); if (v.k === 'm-fin' || v.k === 'm-but') [523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.1, 0.35, 0.14));
}
let moteur = null; function sonMoteur(v) { if (!ac) return; if (!moteur) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), a = ac.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 260; a.gain.value = 0; o.connect(f).connect(a).connect(ac.destination); o.start(); moteur = { o, a }; } moteur.o.frequency.setTargetAtTime(38 + v * 6, ac.currentTime, 0.15); moteur.a.gain.setTargetAtTime(mission && mission.phase !== 'arrivee' ? 0.05 : 0, ac.currentTime, 0.2); }
// prendre un colis : gâchette ou poignée. Le lancer : faire le geste et lâcher.
function conduit(l, dt, n) {
  const M = mission; if (M.phase === 'compte') { departX = l.tete[0]; departZ = l.tete[2]; } const dec = a => a && [a[0] - departX, a[1], a[2] - departZ, ...a.slice(3)], loc = { tete: dec(l.tete), mains: l.mains.map(dec) };
  mains.forEach((m, i) => {
    const gele = M.effet?.[2] && M.effet[0] === 'gel', h = loc.mains[i], serre = !gele && (m.serre || m.poigne); if (gele && m.colis) { m.colis = false; route.lache(i); } if (!h) { if (m.colis) { m.colis = false; route.lache(i); } return; } (m.trace ||= []).push([n, h[0], h[1], h[2]]); if (m.trace.length > 9) m.trace.shift();
    if (serre && !m.avant && !m.colis) { m.colis = true; route.prend(i); vibre(i, 0.4, 30); note(520, 0, 0.06, 0.08); }
    if (!serre && m.colis) { m.colis = false; let v = [0, 0, 0]; const T = m.trace; T.forEach((p, j) => { const a = T[Math.max(0, j - 2)]; if (!j || (n - p[0] > 160 && j < T.length - 2)) return; const w = [1, 2, 3].map(q => (p[q] - a[q]) / Math.max(0.012, (p[0] - a[0]) / 1000)); if (Math.hypot(...w) > Math.hypot(...v)) v = w; });   // le moment le plus vif du geste
      route.dernierLance = route.mainsColis[i].userData.n; route.lache(i); if (Math.hypot(...v) > 0.7) { envoie({ type: 'lance', p: h.slice(0, 3), v: v.map(x => x * 1.4) }); vibre(i, 0.8, 50); note(300, 0, 0.2, 0.12, 900); } }
    m.avant = serre; m.neuf = m.attrape = m.lache = false;
  });
  const x = Math.max(-2.5, Math.min(2.5, loc.tete[0] * 7 + manche * 2.5)); route.racine.rotation.y = R.rotation.y; route.racine.position.copy(R.localToWorld(new V(departX, 0, departZ)));
  envoiT += dt; if (envoiT > 0.03) { envoiT = 0; const r = a => a && a.map(v => Math.round(v * 1e4) / 1e4); mains.forEach((m, i) => { if (loc.mains[i]) loc.mains[i][7] = m.colis ? 1 : 0; }); envoie({ type: 'geant', tete: r(loc.tete), mains: loc.mains.map(r) }); envoie({ type: 'guide', x }); }
  route.maj(dt, M, { local: loc, xLocal: M.phase === 'route' ? x : 0 });
}
// le moment le plus vif du geste, dans les derniers 160 ms
function elan(T, n) { let v = [0, 0, 0]; T.forEach((p, j) => { const a = T[Math.max(0, j - 2)]; if (!j || (n - p[0] > 160 && j < T.length - 2)) return; const w = [1, 2, 3].map(q => (p[q] - a[q]) / Math.max(0.012, (p[0] - a[0]) / 1000)); if (Math.hypot(...w) > Math.hypot(...v)) v = w; }); return v; }
// les sports : le Mac reçoit la tête et les mains 60 fois par seconde et juge les coups ; la boule part quand Louis la lâche
function pratique(l, dt, n) {
  const S = sport; if (S.phase === 'compte') { departX = l.tete[0]; departZ = l.tete[2]; } const dec = a => a && [a[0] - departX, a[1], a[2] - departZ, ...a.slice(3)], loc = { tete: dec(l.tete), mains: l.mains.map(dec) };
  mains.forEach((m, i) => { const h = loc.mains[i], serre = m.serre || m.poigne; if (!h || S.sport !== 'quilles' || S.phase !== 'jeu') m.colis = false; else { (m.trace ||= []).push([n, h[0], h[1], h[2]]); if (m.trace.length > 9) m.trace.shift(); if (serre && !m.colis && S.pret && !mains[1 - i].colis) { m.colis = true; vibre(i, 0.4, 30); note(520, 0, 0.06, 0.08); } if (!serre && m.colis) { m.colis = false; const v = elan(m.trace, n); if (v[2] < -0.3) { envoie({ type: 'lance', p: h.slice(0, 3), v }); vibre(i, 0.8, 60); } else stade.affiche('Balance le bras !', 'Vers les quilles, puis lâche', 1500); } } m.avant = serre; m.neuf = m.attrape = m.lache = false; if (h) h[7] = m.colis ? 1 : 0; });
  stade.racine.rotation.y = R.rotation.y; stade.racine.position.copy(R.localToWorld(new V(departX, 0, departZ))); envoiT += dt; if (envoiT > 0.015) { envoiT = 0; const r = a => a && a.map(v => Math.round(v * 1e4) / 1e4); envoie({ type: 'geant', tete: r(loc.tete), mains: loc.mains.map(r) }); } stade.maj(dt, S, { local: loc });
}
const motsRecus = []; let motFin = 0;
function dessineMot(t) {
  ng.clearRect(0, 0, 768, 420); ng.fillStyle = '#ffd23f'; ng.beginPath(); ng.roundRect(4, 4, 760, 412, 40); ng.fill(); ng.fillStyle = '#1b2347'; ng.textAlign = 'center'; ng.textBaseline = 'middle'; let px = 78, l;
  for (; px > 34; px -= 4) { ng.font = `900 ${px}px Nunito, "Apple Color Emoji", "Noto Color Emoji", system-ui`; l = ['']; for (const m of t.split(/\s+/)) { const q = l.at(-1) ? l.at(-1) + ' ' + m : m; if (ng.measureText(q).width > 690 && l.at(-1)) l.push(m); else l[l.length - 1] = q; } if (l.length * px * 1.12 < 370) break; }
  l.forEach((x, i) => ng.fillText(x, 384, 210 + (i - (l.length - 1) / 2) * px * 1.12, 700)); ntex.needsUpdate = true;
}
const noteLouis = t => { motsRecus.push(String(t)); if (motsRecus.length > 4) motsRecus.shift(); };
const placeMot = (r, x, y, z, a) => { if (mot.parent === r) return; r.add(mot); mot.position.set(x, y, z); mot.rotation.y = a; };
function majMot(n) {                                                           // un message à la fois, 9 secondes chacun (4 si d'autres attendent)
  if (motsRecus.length && n > motFin - (mot.visible ? 5000 : 0)) { dessineMot(motsRecus.shift()); mot.visible = true; motFin = n + 9000; [988, 1319].forEach((f, i) => note(f, i * 0.12, 0.25, 0.14)); vibre(0, 0.5, 80); vibre(1, 0.5, 80); }
  if (mot.visible && n > motFin) mot.visible = false;
}
function decroche(i, poignee) { if (monde.e?.enMain) return; mains[i].prise = poignee ? 1 : 2; envoie({ type: 'decroche', main: i }); vibre(i, 0.7, 60); }

// ---------------------------------------------------------------- son et vibrations
let ac; const note = (f, q, d, v = 0.12, vers) => { if (!ac) return; const t = ac.currentTime + q, o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); };
const vibre = (i, force, ms) => { for (const s of rendu.xr.getSession()?.inputSources || []) if (!s.hand && s.handedness === (i ? 'right' : 'left')) s.gamepad?.hapticActuators?.[0]?.pulse?.(force, ms); };
monde.surEvt = v => {
  if (v.k === 'commande') [659, 880].forEach((f, i) => note(f, i * 0.1, 0.2)); if (v.k === 'pose') { note(160, 0, 0.18, 0.3, 70); vibre(1, 1, 90); } if (v.k === 'machine') note(300, 0, 0.12, 0.1, 500);
  if (v.k === 'expedie' || v.k === 'niveau' || v.k === 'realisme') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.3)); if (v.k === 'cadeau') { note(1319, 0, 0.12, 0.08); note(1760, 0.09, 0.25, 0.08); }
};

// ---------------------------------------------------------------- pointeurs
const lasers = [0, 1].map(() => { const m = rayonMain(); R.add(m); return m; });
const bouts = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthTest: false })); m.renderOrder = 9; R.add(m); return m; });
const cible = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, side: THREE.DoubleSide })); cible.rotation.x = -Math.PI / 2; cible.position.set(POSE.x, POSE.y + 0.06, POSE.z); cible.visible = false; R.add(cible);
const rayon = new THREE.Raycaster(), plan = new THREE.Mesh(new THREE.PlaneGeometry(CHEVALET.t, CHEVALET.t)); plan.position.set(CHEVALET.x, CHEVALET.y, CHEVALET.z); plan.updateMatrixWorld();
function vise(o, d) {                                                          // tout est calculé dans le repère de l'atelier
  rayon.ray.origin.copy(o); rayon.ray.direction.copy(d); const mw = palette.matrixWorld.clone(); palette.updateMatrix(); palette.matrixWorld.copy(palette.matrix); let h = rayon.intersectObject(palette, false)[0]; palette.matrixWorld.copy(mw);
  if (h) { const x = h.uv.x * L, y = (1 - h.uv.y) * H; return { sur: 'palette', d: h.distance, p: h.point, z: zones.findIndex(z => x >= z.x && x <= z.x + z.l && y >= z.y && y <= z.y + z.h) }; }
  const en = enseigne.matrixWorld.clone(); enseigne.matrixWorld.copy(enseigne.matrix); h = rayon.intersectObject(enseigne, false)[0]; enseigne.matrixWorld.copy(en); if (h) return { sur: 'moto', d: h.distance, p: h.point }; const es = enseigneS.matrixWorld.clone(); enseigneS.matrixWorld.copy(enseigneS.matrix); h = rayon.intersectObject(enseigneS, false)[0]; enseigneS.matrixWorld.copy(es); if (h) return { sur: 'sport', d: h.distance, p: h.point }; const ed = enseigneD.matrixWorld.clone(); enseigneD.matrixWorld.copy(enseigneD.matrix); h = rayon.intersectObject(enseigneD, false)[0]; enseigneD.matrixWorld.copy(ed); if (h) return { sur: 'douane', d: h.distance, p: h.point };
  h = rayon.intersectObject(plan, false)[0]; return h ? { sur: 'toile', d: h.distance, p: h.point, x: h.uv.x, y: 1 - h.uv.y } : null;
}
let trait = null, file = [], fileT = 0;
const ajoute = op => { monde.peinture(monde.e.dessin).ajoute(op); monde.vuOp(op); };
function vide() { if (!file.length || !trait) return; envoie({ type: 'op', op: { t: 'suite', p: file } }); file = []; }
function agit(i, m, e, dt) {
  const b = m.but;
  if (m.neuf) {
    m.neuf = false; if (b?.sur === 'douane') { vibre(i, 0.8, 80); envoie({ type: 'douane', on: true }); return; } if (b?.sur === 'moto') { vibre(i, 0.8, 80); envoie({ type: 'mission', on: true }); return; } if (b?.sur === 'sport') { vibre(i, 0.8, 80); envoie({ type: 'sport', on: true, sport: 'quilles' }); return; }
    if (b?.sur === 'palette') { const z = zones[b.z]; if (z) { z.f(i); note(700, 0, 0.05, 0.08); vibre(i, 0.4, 25); } }
    else if (b?.sur === 'toile' && !e.enMain) {
      const { outil: t, couleur: c } = etat, e0 = O.TAILLES[etat.taille], gros = [0.16, 0.3, 0.52][etat.taille];
      if (t === 'remplir') { const op = { t, c, x: b.x, y: b.y }; ajoute(op); envoie({ type: 'op', op }); }
      else if (t === 'etampe') { const op = { t, i: etat.etampe, x: b.x, y: b.y, e: gros }; ajoute(op); envoie({ type: 'op', op }); }
      else if (t === 'texte' && etat.clavier && !etat.mot.trim()) vibre(i, 0.2, 20);                          // clavier ouvert et rien d'écrit : on ne pose rien
      else if (t === 'texte') { etat.clavier = false; const op = { t, c, x: b.x, y: b.y, e: gros * 0.7, s: etat.mot.trim() || e.actuelle?.nom || 'SAINT-T' }; ajoute(op); envoie({ type: 'op', op }); }
      else if (t === 'pochoir') { const v = etat.pochoir === 'u', op = v ? { t, u: e.actuelle?.avatar, x: b.x, y: b.y, e: [0.3, 0.42, 0.56][etat.taille] } : { t, i: etat.pochoir, x: b.x, y: b.y, e: [0.3, 0.42, 0.56][etat.taille] }; if (!v || op.u) { ajoute(op); envoie({ type: 'op', op }); etat.outil = etat.avant === 'gomme' || etat.avant === 'pochoir' ? 'trait' : etat.avant; } }
      else { vide(); trait = { main: i, x: b.x, y: b.y }; const op = { t, c, e: e0, p: [b.x, b.y] }; ajoute(op); envoie({ type: 'op', op }); }
      vibre(i, 0.3, 20);
    }
  }
  if (trait?.main === i) {
    if (!m.serre || !b || b.sur !== 'toile' || e.enMain) { vide(); trait = null; }
    else { trait.x += (b.x - trait.x) * Math.min(1, dt * 26); trait.y += (b.y - trait.y) * Math.min(1, dt * 26); const f = trait.f || [9, 9]; if (Math.hypot(trait.x - f[0], trait.y - f[1]) > 0.003) { trait.f = [trait.x, trait.y]; const p = [trait.x, trait.y].map(v => Math.round(v * 1e4) / 1e4); ajoute({ t: 'suite', p }); file.push(...p); } fileT += dt; if (fileT > 0.04) { fileT = 0; vide(); } }
  }
  // attraper le t-shirt avec la poignée, le lâcher sur le tapis
  const pres = m.pres = m.pos && Math.hypot(m.pos[0] - CHEVALET.x, m.pos[1] - CHEVALET.y) < 0.6 && Math.abs(m.pos[2] - CHEVALET.z) < 0.35;
  if (m.attrape) { m.attrape = false; if (!e.enMain && (pres || b?.sur === 'toile')) decroche(i, true); }
  if (m.lache && m.prise === 1 && !e.enMain) m.tropVite = true;               // lâché avant la réponse du Mac : on s'en souvient
  if (e.enMain?.main === i && m.pos && !m.envoye) {
    if (m.tropVite) { m.tropVite = false; m.lache = true; }
    const d = Math.hypot(m.pos[0] - POSE.x, (m.pos[1] - POSE.y) * 0.7, m.pos[2] - POSE.z);
    if (d < 0.3 || (m.lache && d < 0.65)) { envoie({ type: 'pose' }); m.envoye = true; m.prise = 0; } else if (m.lache && m.prise === 1) { envoie({ type: 'raccroche' }); m.envoye = true; m.prise = 0; }
  }
  if (!e.enMain) m.envoye = false; else m.tropVite = false; m.lache = false;
}

// ---------------------------------------------------------------- lecture du casque
let recentre = 0; const appuis = {}, mat = new THREE.Matrix4(), inv = new THREE.Matrix4(), pos = new V(), rot = new Q(), ech = new V(), corr = new Q().setFromEuler(new THREE.Euler(-0.5, 0, 0));
const local = t => { mat.fromArray(t.matrix).premultiply(inv); mat.decompose(pos, rot, ech); return [pos.x, pos.y, pos.z, rot.x, rot.y, rot.z, rot.w]; };
function lis(frame) {
  const ref = rendu.xr.getReferenceSpace(), tete = frame.getViewerPose(ref); if (!tete) return null;
  if (recentre > 0 && --recentre === 0) { const p = tete.transform.position, o = tete.transform.orientation, a = new V(0, 0, -1).applyQuaternion(new Q(o.x, o.y, o.z, o.w)), y = Math.atan2(-a.x, -a.z); rendu.shadowMap.needsUpdate = true; R.rotation.y = y; R.position.set(p.x, Math.min(0, p.y - 1.55), p.z); }  // assis : l'atelier descend à ta hauteur
  R.updateMatrixWorld(true); inv.copy(R.matrixWorld).invert(); const l = { tete: local(tete.transform), mains: [null, null] };
  mains.forEach(m => { m.but = null; m.pos = null; });
  for (const s of frame.session.inputSources) {
    const i = s.handedness === 'left' ? 0 : s.handedness === 'right' ? 1 : -1; if (i < 0) continue; const m = mains[i];
    const prise = s.hand ? frame.getJointPose?.(s.hand.get('middle-finger-phalanx-proximal'), ref) : frame.getPose(s.gripSpace || s.targetRaySpace, ref), ray = frame.getPose(s.targetRaySpace, ref); if (!prise) continue;
    if (s.hand) {                                                              // mains nues : fermer le poing près du t-shirt = l'attraper, ouvrir la main = le lâcher
      const j = n => frame.getJointPose?.(s.hand.get(n), ref)?.transform.position, w = j('wrist'), dist = (a, c) => (a && c ? Math.hypot(a.x - c.x, a.y - c.y, a.z - c.z) : 9);
      const plis = ['index', 'middle', 'ring', 'pinky'].map(d => dist(j(d + '-finger-tip'), w) / Math.max(0.01, dist(j(d + '-finger-phalanx-proximal'), w))), ferme = plis.every(v => v < 1.25), ouvert = plis.filter(v => v > 1.5).length >= 3;
      m.poing = ferme && !m.serre ? (m.poing || 0) + 1 : ferme && m.poigne ? m.poing : 0;
      if (!m.poigne && m.poing > 8 && m.pres) { m.poigne = true; m.attrape = true; } else if (m.poigne && ouvert) { m.poigne = false; m.lache = true; }
    }
    const p = local(prise.transform); if (!s.hand) rot.multiply(corr); l.mains[i] = [p[0], p[1], p[2], rot.x, rot.y, rot.z, rot.w, m.serre || m.poigne ? 1 : 0]; m.pos = p;
    if (ray) { const r = local(ray.transform), o = new V(r[0], r[1], r[2]), d = new V(0, 0, -1).applyQuaternion(rot); m.but = vise(o, d); if (!m.but && Math.abs(o.z - CHEVALET.z) < 0.14) { const x = (o.x - CHEVALET.x) / CHEVALET.t + 0.5, y = 0.5 - (o.y - CHEVALET.y) / CHEVALET.t; if (x > 0 && x < 1 && y > 0 && y < 1) m.but = { sur: 'toile', d: 0.02, p: new V(o.x, o.y, CHEVALET.z), x, y }; }   // main collée au t-shirt : on dessine sous elle
      lasers[i].position.copy(o); lasers[i].quaternion.copy(rot); lasers[i].scale.z = m.but ? m.but.d : 0.4; }
    lasers[i].visible = !!ray && !(monde.e?.enMain?.main === i);
    const b = s.gamepad?.buttons; if ((mission || sport || douane) && s.gamepad) { const a = s.gamepad.axes, v = a[2] ?? 0; if (i === 0) manche = 0; if (Math.abs(v) > 0.2) manche = v; if (b?.[4]?.pressed) { m.quitte = (m.quitte || 0) + 1; if (m.quitte === 70) { envoie({ type: douane ? 'douane' : sport ? 'sport' : 'mission', on: false }); vibre(i, 1, 200); } } else m.quitte = 0; }
    for (const [k, f] of [[4, () => { if (!mission && !sport && !douane) envoie({ type: 'annule' }); }], [5, () => { recentre = 1; }]]) { const n = i + '-' + k, on = !!b?.[k]?.pressed; if (on && !appuis[n]) f(); appuis[n] = on; }
  }
  return l;
}
let avant = 0, envoiT = 0;
rendu.setAnimationLoop((n, frame) => {
  const dt = Math.min(0.1, (n - avant) / 1000 || 0.016); avant = n; const l = frame && rendu.xr.isPresenting ? lis(frame) : null, e = monde.e;
  sonMoteur(route.v);
  if (douane) { [...lasers, ...bouts].forEach(m => { m.visible = false; }); if (l) tamponne(l, dt); else { centre = false; poste.maj(dt, douane); }   // Louis peut entrer quand la douane est déjà ouverte : le comptoir se place devant lui
    placeMot(poste.racine, 1.75, 1.6, -2, -0.6); majMot(n); rendu.render(poste.scene, cam); return; }
  if (sport) { [...lasers, ...bouts].forEach(m => { m.visible = false; }); if (l) pratique(l, dt, n); else stade.maj(dt, sport); placeMot(stade.racine, 0, 1.9, -2.6, 0); majMot(n); rendu.render(stade.scene, cam); return; }
  if (mission) { [...lasers, ...bouts].forEach(m => { m.visible = false; }); if (l) conduit(l, dt, n); else route.maj(dt, mission); placeMot(route.racine, 0, 2.05, -2.2, 0); majMot(n); rendu.render(route.scene, cam); return; } placeMot(R, 0.9, 1.5, -0.55, -0.8);
  if (l && e) {
    mains.forEach((m, i) => agit(i, m, e, dt));
    bouts.forEach((b, i) => { const t = mains[i].but; b.visible = !!t && !e.enMain; if (t) { const k = t.sur === 'toile'; b.position.copy(t.p); b.quaternion.copy(k ? plan.quaternion : palette.quaternion); b.translateZ(0.004); const u = etat.outil; b.scale.setScalar(k ? Math.max(0.012, ['remplir', 'etampe', 'texte'].includes(u) ? 0.02 : O.TAILLES[etat.taille] * CHEVALET.t * (u === 'aero' ? 2.4 : 1)) : 0.018); b.material.color.set(k && u !== 'gomme' ? etat.couleur : '#ffffff'); } });
    envoiT += dt; if (envoiT > 0.03) { envoiT = 0; const r = a => a && a.map(v => Math.round(v * 1e4) / 1e4); envoie({ type: 'geant', tete: r(l.tete), mains: l.mains.map(r), vue: { rayons: lasers.map(m => (m.visible ? r([...m.position.toArray(), ...m.quaternion.toArray(), m.scale.z]) : null)), palette: palVue && { etat: palVue.etat, survol: palVue.survol } } }); }
  } else [...lasers, ...bouts].forEach(m => { m.visible = false; });
  if (e) { cible.visible = !!e.enMain; cible.scale.setScalar(1 + Math.sin(n / 150) * 0.1); majPalette(e); majEnseigne(e, mains.find(m => ['moto', 'sport', 'douane'].includes(m.but?.sur))?.but.sur); } majMot(n); monde.maj(dt, l); rendu.render(monde.scene, cam);
});
addEventListener('resize', () => { if (!rendu.xr.isPresenting) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); rendu.setSize(innerWidth, innerHeight); } });
