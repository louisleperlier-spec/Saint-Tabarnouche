/* Écran du live (à capturer dans TikTok LIVE Studio). */
const $ = id => document.getElementById(id), P = new URLSearchParams(location.search), basse = P.get('qualite') === 'basse', apercu = P.has('apercu');   // aperçu : la page du collègue, qui reçoit l'image déjà faite
const rendu = new THREE.WebGLRenderer({ canvas: $('scene'), antialias: !basse, powerPreference: 'high-performance' }); rendu.autoClear = false; rendu.toneMapping = THREE.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.12; rendu.shadowMap.enabled = !basse; rendu.shadowMap.type = THREE.PCFSoftShadowMap;
const monde = new MondeUsine({ vue: 'ecran' }), cam = new THREE.PerspectiveCamera(50, 9 / 16, 0.1, 120), cam2 = new THREE.PerspectiveCamera(42, 1, 0.1, 120); cam2.position.set(-1.9, 2, -0.3); cam2.lookAt(-2.85, 1.05, -2.3);
const route = new MondeMoto({ vue: 'ecran', chandails: () => monde.murT.liste }), stade = new MondeSport({ vue: 'ecran' }), poste = new MondeDouane({ vue: 'ecran' }); let autre = route; let K = 1;
function taille() { const w = innerWidth, h = innerHeight; K = Math.min(w / 1080, h / 1920); $('stage').style.transform = `translate(-50%,-50%) scale(${K})`; rendu.setPixelRatio(basse ? 0.75 : Math.min(devicePixelRatio || 1, 1.5)); rendu.setSize(w, h, false); cam.aspect = w / h; }
addEventListener('resize', taille); taille();

// ---------------------------------------------------------------- connexion
let ws; const envoie = o => { if (ws?.readyState === 1) ws.send(JSON.stringify(o)); };
function connecte() { ws = new WebSocket(`ws://${location.host}/?role=${apercu ? 'apercu' : 'ecran'}${P.has('cle') ? '&cle=' + encodeURIComponent(P.get('cle')) : ''}`); ws.binaryType = 'arraybuffer'; ws.onmessage = m => { if (m.data instanceof ArrayBuffer) return retour.image(m.data); const e = JSON.parse(m.data); if (e.type === 'apercu') { retour.n = e.n; return; } if (e.type === 'retour') { retour.etat = e; return; } if (apercu && e.type === 'ecran') return; if (e.type === 'ecran') action(e.action); else if (e.type === 'vue') oeil.recoit(e); else { monde.recoit(e); if (e.type === 'etat') suitMission(e); if (e.type === 'op') sons({ k: 'op' }); } }; ws.onclose = () => setTimeout(connecte, 1000); }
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
    const v = this.vue?.palette; if (v) { const s = { ...v, pose: !!monde.peinture(e.dessin).poch, real: e.actuelle ? e.actuelle.real : 4, avatar: e.actuelle?.avatar, nom: e.actuelle?.nom, enMain: !!e.enMain }, cle = JSON.stringify(s); if (cle !== this.cle) { this.cle = cle; const t = this.palette.material.map; dessinePalette(t.image.getContext('2d'), s, {}); t.needsUpdate = true; } }
    return true;
  },
  rend(aspect) {                                                              // le bonhomme de Louis est caché : on est dans sa tête
    const W = enRoute ? autre : monde, g = W.geant.g, avant = g.visible; g.visible = false; const m = [this.palette, ...this.mains, ...this.rayons]; m.forEach(x => { x.visible = enRoute ? this.mains.includes(x) && x.userData.la : x === this.palette ? !!this.vue?.palette : x.userData.la; W.racine.add(x); });
    this.cam.aspect = aspect; this.cam.fov = aspect < 0.8 ? 92 : 80; if (aspect < 0.8) this.cam.setViewOffset(100 * aspect, 100, 0, 13, 100 * aspect, 100); else this.cam.clearViewOffset(); this.cam.updateProjectionMatrix(); rendu.render(W.scene, this.cam); m.forEach(x => W.racine.remove(x)); g.visible = avant;
  }
};

// l'image du live, envoyée en petit à la page du collègue (5 fois par seconde, seulement si elle est ouverte)
const retour = {
  n: 0, t: 0, etatT: 0, etat: null, occupe: false, c: Object.assign(document.createElement('canvas'), { width: 360, height: 640 }),
  envoie(dt) {
    if ((this.etatT += dt) > 0.5) { this.etatT = 0; envoie({ type: 'retour', plan, vue, grand, casque: oeil.on, vr: document.body.classList.contains('vr'), pip: $('pip').style.display === 'block', camera: maCam.mode, camtexte: $('camtexte').textContent, direct: !!maCam.flux }); }
    if (!this.n || (this.t += dt) < 0.2 || this.occupe) return; this.t = 0; const g = this.c.getContext('2d'), L = innerWidth, H = innerHeight, k = Math.max(360 / L, 640 / H); g.drawImage(rendu.domElement, (360 - L * k) / 2, (640 - H * k) / 2, L * k, H * k);
    const v = $('video'); if (maCam.flux && v.videoWidth) { const r = $('camera').getBoundingClientRect(), s = Math.min(v.videoWidth, v.videoHeight); g.drawImage(v, (v.videoWidth - s) / 2, (v.videoHeight - s) / 2, s, s, (360 - L * k) / 2 + r.left * k, (640 - H * k) / 2 + r.top * k, r.width * k, r.height * k); }
    this.occupe = true; this.c.toBlob(async b => { this.occupe = false; if (b && ws?.readyState === 1 && ws.bufferedAmount < 200000) ws.send(await b.arrayBuffer()); }, 'image/jpeg', 0.6);
  },
  image(b) { const u = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })), i = $('retour'), v = i.src; i.src = u; if (v) setTimeout(() => URL.revokeObjectURL(v), 500); },
  suit() { const s = this.etat; if (!s) return; vue = s.vue; const B = document.body.classList; B.toggle('mur', s.vue === 'mur'); B.toggle('large', s.vue === 'ville'); B.toggle('grand', !!s.grand); B.toggle('vr', !!s.vr); $('camera').style.display = s.camera ? 'flex' : 'none'; $('camera').classList.toggle('direct', !!s.direct); ecrit($('camtexte'), s.camtexte || ''); $('pip').style.display = s.pip ? 'block' : 'none'; $('oeil').style.display = s.vr ? 'block' : 'none'; ecrit($('oeil').firstElementChild, s.grand ? 'Mon atelier' : 'Dans mon casque'); }
};

// ---------------------------------------------------------------- textes
let annT; function annonce(h, p, ms = 2600) { const a = $('annonce'); a.children[0].textContent = h; a.children[1].textContent = p || ''; a.classList.add('on'); clearTimeout(annT); annT = setTimeout(() => a.classList.remove('on'), ms); }
const ecrit = (el, t) => { if (el.textContent !== t) el.textContent = t; }, COUL = ['#6d7894', '#1d8a4b', '#2468c8', '#7a3fd0', '#b57a0a'];
const GRATUIT = ['Écris « t-shirt » + ton idée : Louis le dessine en direct', 'Donne une note de 0 à 10 au t-shirt sur le tapis', 'Ton t-shirt reste sur le mur'];
const DONS = ['1 pièce : ton nom cousu sur l’étiquette', '10 pièces : le contour', '100 pièces : le relief', '500 pièces : l’arc-en-ciel', '1000 pièces : l’or', 'Toutes les pièces s’additionnent'];
const PARTAGE = 'Partage le live : à 5 partages, Louis part en moto', ROUTE = ['Écris dans le chat : Louis livre chez toi', 'Partage le live : +5 secondes', 'J’aime, j’aime, j’aime : le turbo !', 'Écris VILLAGE, FORÊT, VILLE ou LUNE : le prochain décor'];
const SPORT = ['Écris dans le chat : ta place dans les estrades', 'Partage le live : +5 secondes', '60 J’aime : format géant', 'Écris QUILLES, BOXE ou BASEBALL : le prochain sport'], SPORTD = ['1 pièce : ta place en or', '10 pièces : format géant', '100 pièces : points ×2', '500 pièces : points ×3', '1000 pièces : points ×5', 'Le coffre plein : +15 secondes'];
// bande d'annonce : elle défile en boucle, deux fois le même texte pour ne jamais voir de trou
const DOUANE = ['Écris ta demande : « Dans cette ville… »', 'Louis tamponne : AUTORISÉ ou REFUSÉ', 'Écris OUI ou NON pour donner ton avis', '100 J’aime : heure de pointe, points ×2'], DOUANED = ['1 pièce : ta maison dans la ville', '10 pièces : pluie d’étoiles', '100 pièces : party disco', '500 pièces : feux d’artifice', '1000 pièces : ta statue en or'];
let bandeCle = ''; function bande(dons, sport, douane) { const l = douane ? [...DOUANE, ...(dons ? DOUANED : [])] : sport ? [...SPORT, ...(dons ? SPORTD : [])] : enRoute ? (dons ? [ROUTE[0], '200 pièces : Louis gèle', ROUTE[1], '300 pièces : piège au sirop', ROUTE[2], '500 pièces : boost', ROUTE[3], '1000 pièces : la totale'] : ROUTE) : dons ? [GRATUIT[0], PARTAGE, ...DONS, GRATUIT[1]] : [...GRATUIT, PARTAGE], cle = l.join(); if (cle === bandeCle) return; bandeCle = cle; const d = () => { const s = document.createElement('span'); s.append(...l.map(t => { const b = document.createElement('b'); b.textContent = t; return b; })); return s; }, B = $('bande').firstElementChild; B.replaceChildren(d(), d()); B.style.animationDuration = cle.length / 9 + 's'; }
let carteCle = '', enRoute = false, voteCle = '';
function suitMission(e) { const j = e.mission || e.sport || e.douane; autre = e.douane ? poste : e.sport ? stade : route; if (j && !enRoute) autre.debut(); enRoute = !!j; if (!j) return; e.evts.forEach(v => autre.effet(v)); autre.recoit(j); }
// les surprises : le montant et l'effet sont toujours affichés d'avance ; ce tableau et le vote du décor passent chacun leur tour
const SURP = [['200', 'Gel', '#9fe6ff', 'M50 8V92M14 29L86 71M86 29L14 71M38 14L50 26L62 14M38 86L50 74L62 86M16 45L32 40L28 24M84 55L68 60L72 76M84 45L68 40L72 24M16 55L32 60L28 76'], ['300', 'Sirop', '#ffb866', 'M50 10C68 38 80 50 80 66A30 26 0 0 1 20 66C20 50 32 38 50 10ZM36 68A14 12 0 0 0 50 80'], ['500', 'Boost', '#ffd23f', 'M58 6L22 56H46L38 94L78 40H52Z'], ['1000', 'La totale', '#dcb0ff', 'M50 8L62 37L93 39L69 59L77 90L50 73L23 90L31 59L7 39L38 37Z'], 'moto', 'Ton cadeau agit sur la moto', 'Écris BOOST ou PIÈGE avant de donner pour choisir'];
const SURPD = [['1', 'Ta maison', '#9fe6ff', 'M50 12L12 48H24V86H42V62H58V86H76V48H88Z'], ['10', 'Étoiles', '#ffd23f', 'M50 8L62 37L93 39L69 59L77 90L50 73L23 90L31 59L7 39L38 37Z'], ['100', 'Party disco', '#dcb0ff', 'M50 6V22M50 22A34 34 0 1 0 50 90A34 34 0 1 0 50 22ZM17 56H83M50 22C30 40 30 72 50 90M50 22C70 40 70 72 50 90'], ['1000', 'Ta statue', '#ffb866', 'M50 8A14 14 0 1 0 50 36A14 14 0 1 0 50 8ZM30 40H70L64 72H36ZM22 74H78V92H22Z'], 'douane', 'Ton cadeau décore la ville', 'Un cadeau ne change jamais la décision'];
const X = 'M22 30L50 70M50 30L22 70', SURPS = [['10', 'Géant', '#9fe6ff', 'M50 8L80 40H63V60H80L50 92L20 60H37V40H20Z'], ['100', 'Points ×2', '#a5f0b8', X + 'M62 44C62 24 88 24 88 42C88 54 62 64 62 76H90'], ['500', 'Points ×3', '#ffd23f', X + 'M62 30H88L74 46C92 46 94 76 74 76C68 76 63 73 61 68'], ['1000', 'Points ×5', '#dcb0ff', X + 'M88 28H66L64 48C84 40 94 58 88 68C82 79 68 78 61 70'], 'sport', '1 pièce : ta place en or dans les estrades', 'Tous les cadeaux remplissent le coffre : du temps en plus'];
function menuSurprises(M, dons) {
  const S = $('msurp'), tour = dons && ('oui' in M ? Math.floor(monde.t / 7) % 3 === 0 : Math.floor(monde.t / 9) % 2 === 0), L = 'oui' in M ? SURPD : M.sport ? SURPS : SURP; if (S.dataset.cle !== L[4]) { S.dataset.cle = L[4]; S.children[0].textContent = L[5]; S.children[2].textContent = L[6]; S.children[1].replaceChildren(); for (const [n, t, c, p] of L.slice(0, 4)) { const d = document.createElement('div'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), q = document.createElementNS('http://www.w3.org/2000/svg', 'path'), x = document.createElement('small'); s.setAttribute('viewBox', '0 0 100 100'); for (const [k, v] of Object.entries({ d: p, fill: t === 'Gel' || t.startsWith('Points') ? 'none' : '#fff', stroke: '#14183a', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' })) q.setAttribute(k, v); s.append(q); d.style.setProperty('--c', c); x.textContent = n + (n === '1' ? ' pièce' : ' pièces'); d.append(s, t, x); S.children[1].append(d); } }
  S.style.display = tour ? 'block' : 'none'; $('mvote').style.display = tour ? 'none' : 'block'; S.style.opacity = $('mvote').style.opacity; $('mlikes').style.display = tour ? 'none' : 'flex'; $('mbord').className = M.effet?.[2] ? M.effet[0] : M.multi > 1 ? 'boost' : '';
}
function hudSport(S, dons) {
  const N = SPORT_NOMS[S.sport], c = JSON.stringify(S.votes), choix = Object.entries(S.votes), libre = !$('annonce').classList.contains('on');
  ecrit($('mtitre'), N.nom.replace('LES ', '').replace('LA ', '').replace('LE ', '').toLowerCase().replace(/^./, x => x.toUpperCase())); ecrit($('mtemps'), S.phase === 'jeu' ? `${Math.floor(S.reste / 60)}:${String(S.reste % 60).padStart(2, '0')}` : ''); $('mtemps').classList.toggle('vite', S.reste < 10); $('mcarte').querySelector('i').style.width = Math.min(100, S.record ? S.points / S.record * 100 : 100) + '%';
  ecrit($('mligne').children[0], `${S.points} point${S.points > 1 ? 's' : ''}${S.multi > 1 ? `, ×${S.multi} pendant ${S.multiT} s` : ''}`); ecrit($('mligne').children[1], S.multi > 1 ? '' : S.record ? `Record : ${S.record}` : `Manche ${S.manche} sur ${S.manches}`); ecrit($('mcombo'), S.phase === 'jeu' && S.serie > 2 ? `${S.serie} de suite !` : ''); ecrit($('compte'), S.phase === 'compte' && S.compte < 3 ? String(S.compte) : '');
  $('mvote').style.opacity = $('mlikes').style.opacity = libre || S.phase === 'fin' ? 1 : 0; if (c !== voteCle) { voteCle = c; const max = Math.max(...Object.values(S.votes)); $('mvote').firstElementChild.textContent = choix.length ? 'Prochain sport ? Écris-le dans le chat' : 'Écris dans le chat : ta place dans les estrades'; $('mchoix').style.gridTemplateColumns = `repeat(${choix.length || 1},1fr)`; $('mchoix').replaceChildren(...choix.map(([d, n]) => { const x = document.createElement('div'), s = document.createElement('small'); x.textContent = SPORT_NOMS[d].mot; s.textContent = `${n} vote${n > 1 ? 's' : ''}`; x.classList.toggle('la', n > 0 && n === max); x.append(s); return x; })); }
  menuSurprises(S, dons && S.phase !== 'fin'); $('mlikes').style.display = 'flex'; ecrit($('mlikes').firstElementChild, dons ? `Coffre : ${S.coffre} pièces sur ${S.coffreBut}, +15 s` : `J’aime pour le format géant : ${S.likes} sur 60`); $('mlikes').querySelector('i').style.width = (dons ? S.coffre / S.coffreBut : S.likes / 60) * 100 + '%'; if ($('msurp').style.display === 'block') $('mlikes').style.display = 'none';
}
// la douane : la carte de la personne au guichet, le gros tampon, et l'avis du chat
function hudDouane(D, dons) {
  const v = D.v, d = $('ddem'), fini = v && (v.e === 'oui' || v.e === 'non'), [o, n] = D.avis, [titre, qui, texte] = [d.children[0], d.children[1], d.children[2]]; d.style.opacity = D.phase === 'jeu' ? 1 : 0; if (!v) { ecrit(titre, 'La douane est ouverte'); qui.style.display = 'none'; const t = 'Écris dans le chat : ton message arrive ici, au guichet !'; if (texte.textContent !== t) { texte.textContent = t; texte.style.fontSize = '45px'; } } else qui.style.display = ''; d.className = 'tissu' + (fini ? ' ' + v.e : ''); ecrit($('compte'), D.phase === 'compte' && D.compte < 4 ? String(D.compte) : '');
  if (v) { ecrit(titre, fini ? (v.e === 'oui' ? 'Bienvenue !' : 'Au suivant !') : D.attente ? `${D.attente} personne${D.attente > 1 ? 's' : ''} en file` : 'Demande d’entrée'); ecrit(qui.children[1], v.nom); const im = qui.children[0]; im.style.display = v.avatar ? '' : 'none'; if (v.avatar && im.getAttribute('src') !== v.avatar) im.src = v.avatar; const t = v.loi ? `Dans cette ville, ${v.texte}` : `« ${v.texte} »`; if (texte.textContent !== t) { texte.textContent = t; texte.style.fontSize = (t.length < 42 ? 54 : t.length < 75 ? 45 : 37) + 'px'; } }
  const T = $('dtampon'); ecrit(T, fini && v.e === 'oui' ? 'AUTORISÉ' : 'REFUSÉ'); T.className = fini && v.t < 1.5 ? 'on ' + v.e : ''; const A = $('davis').lastElementChild; ecrit(A.children[0], `OUI ${o}`); ecrit(A.children[1], `NON ${n}`); A.lastElementChild.style.width = (o + n ? o / (o + n) : 0.5) * 100 + '%';
  menuSurprises(D, dons && D.phase !== 'fin'); $('davis').style.opacity = $('msurp').style.opacity = $('mlikes').style.opacity = D.phase === 'jeu' ? 1 : 0; $('davis').style.display = $('msurp').style.display === 'block' || !v ? 'none' : ''; ecrit($('mlikes').firstElementChild, D.rush ? `Heure de pointe : points ×2, ${D.rush} s` : `J’aime pour l’heure de pointe : ${D.likes} sur ${D.likesBut}`); $('mlikes').querySelector('i').style.width = D.likes / D.likesBut * 100 + '%';
}
function hudMission(M, dons) {
  $('mchoix').style.gridTemplateColumns = ''; ecrit($('mtitre'), 'Mission moto'); if (voteCle && !('village' in M.votes) && !('foret' in M.votes)) voteCle = ''; ecrit($('mvote').firstElementChild, 'Prochain décor ? Écris-le dans le chat');
  ecrit($('mtemps'), M.phase === 'compte' ? '' : `${Math.floor(M.reste / 60)}:${String(M.reste % 60).padStart(2, '0')}`); $('mtemps').classList.toggle('vite', M.reste < 15); $('mcarte').querySelector('i').style.width = Math.min(100, M.livres / M.but * 100) + '%'; ecrit($('mligne').children[0], `${M.livres} livraison${M.livres > 1 ? 's' : ''} sur ${M.but}`); ecrit($('mligne').children[1], MOTO_DECORS[M.decor].nom.toLowerCase().replace(/^./, c => c.toUpperCase()));
  ecrit($('mcombo'), M.phase === 'route' && M.combo > 2 ? `${M.combo} de suite !` : ''); ecrit($('compte'), M.phase === 'compte' && M.compte < 4 ? String(M.compte) : ''); $('mvote').style.opacity = $('mlikes').style.opacity = M.phase !== 'route' || $('annonce').classList.contains('on') ? 0 : 1;
  const c = JSON.stringify(M.votes); if (c !== voteCle) { voteCle = c; const max = Math.max(...Object.values(M.votes)); $('mchoix').replaceChildren(...Object.entries(M.votes).map(([d, n]) => { const x = document.createElement('div'), s = document.createElement('small'); x.textContent = MOTO_DECORS[d].mot; s.textContent = `${n} vote${n > 1 ? 's' : ''}`; x.classList.toggle('la', n > 0 && n === max); x.append(s); return x; })); }
  ecrit($('mlikes').firstElementChild, `J’aime pour le turbo : ${M.likes} sur ${M.likesBut}`); $('mlikes').querySelector('i').style.width = M.likes / M.likesBut * 100 + '%'; menuSurprises(M, dons);
}
function hud(e) {
  document.body.classList.toggle('moto', !!(e.mission || e.sport || e.douane)); document.body.classList.toggle('douane', !!e.douane); bande(e.branches, !!e.sport, !!e.douane); if (e.douane) return hudDouane(e.douane, e.branches); if (e.sport) return hudSport(e.sport, e.branches); if (e.mission) return hudMission(e.mission, e.branches); ecrit($('compte'), '');
  const n = e.niveau, bas = n ? e.seuils[n - 1] : 0, haut = e.seuils[n]; $('jauge').firstChild.style.width = (haut ? Math.min(100, (e.points - bas) / (haut - bas) * 100) : 100) + '%';
  ecrit($('niv').children[0], `Usine niveau ${n + 1}`); ecrit($('niv').children[1], e.turbo ? `Turbo ${e.turbo} s` : `${e.livres} expédié${e.livres > 1 ? 's' : ''}`); ecrit($('suite'), e.suite.length && Math.floor(monde.t / 6) % 2 ? 'Ensuite : ' + e.suite.join(', ') : haut ? `Encore ${haut - e.points} points : ${e.prochaine}` : e.suite.length ? 'Ensuite : ' + e.suite.join(', ') : '');
  const a = e.actuelle, C = $('carte'), cle = JSON.stringify(a); if (cle !== carteCle) { carteCle = cle; C.classList.toggle('non', !a); if (a) { const i = document.createElement(a.avatar ? 'img' : 'span'); if (a.avatar) { i.src = a.avatar; i.onerror = () => { const s = document.createElement('span'); s.textContent = [...a.nom][0]; i.replaceWith(s); }; } else i.textContent = [...a.nom][0]; C.firstElementChild.replaceWith(i); C.querySelector('b').textContent = a.nom; C.querySelector('p').textContent = a.texte; const m = C.querySelector('em'); m.textContent = PEINTURE.NIVEAUX[a.real].nom; C.style.setProperty('--fil', COUL[a.real]); } }
  if (a) ecrit(C.querySelector('u'), e.chrono ? `${Math.floor(e.chrono / 60)}:${String(e.chrono % 60).padStart(2, '0')}` : 'Vite !');
  const M = $('menu'); M.style.display = e.branches ? 'grid' : 'none'; M.style.opacity = $('annonce').classList.contains('on') ? 0 : 1; if (e.branches) { if (!M.firstChild) menu(M); [...M.querySelectorAll('div')].forEach((d, i) => d.classList.toggle('la', e.magie.n === i)); const q = PEINTURE.NIVEAUX[e.magie.n + 1], bas = PEINTURE.NIVEAUX[e.magie.n].min, reste = q && q.min - e.magie.pieces; ecrit(M.querySelector('h2'), q ? `Encore ${reste} pièce${reste > 1 ? 's' : ''} à nous tous : ${PEINTURE.MAGIE[e.magie.n + 1]} !` : 'Ce t-shirt est en or !'); M.querySelector('u').style.width = (q ? (e.magie.pieces - bas) / (q.min - bas) * 100 : 100) + '%'; }
  const V = $('vote'); V.style.display = e.vote && vue !== 'dessin' ? 'block' : 'none'; if (e.vote) { const t = `Le t-shirt de ${e.vote.nom} : ` + (e.vote.n ? `${String(e.vote.moy).replace('.', ',')}/10` : 'une note sur 10 ?'); ecrit(V, t); }
}
// menu : le même chat avec la vraie magie de chaque palier
function menu(M) {
  const cer = (x, y, a, b = a, n = 26) => { const p = []; for (let i = 0; i <= n; i++) p.push(x + Math.cos(i / n * 6.283) * a, y + Math.sin(i / n * 6.283) * b); return p; }, t = 'trait', c = '#f08a24', n = '#111318', oeil = x => ({ t, c: n, e: 0.045, p: [x, 0.45, x + 0.001, 0.45] });
  const chat = [{ t, c, e: 0.03, p: cer(0.5, 0.47, 0.17, 0.15) }, { t, c, e: 0.03, p: [0.35, 0.4, 0.35, 0.23, 0.46, 0.33] }, { t, c, e: 0.03, p: [0.65, 0.4, 0.65, 0.23, 0.54, 0.33] }, { t: 'remplir', c, x: 0.5, y: 0.47 }, { t: 'remplir', c, x: 0.38, y: 0.31 }, { t: 'remplir', c, x: 0.62, y: 0.31 }, oeil(0.43), oeil(0.57), { t, c: '#ffffff', e: 0.026, p: [0.44, 0.53, 0.5, 0.57, 0.56, 0.53] }];
  const h = document.createElement('h2'), j = document.createElement('i'); h.className = 'o'; j.append(document.createElement('u')); M.append(h, j);
  PEINTURE.NIVEAUX.forEach((v, i) => { const d = document.createElement('div'), z = document.createElement('canvas'), b = document.createElement('b'), p = new Peinture(); d.style.setProperty('--c', COUL[i]); z.width = 208; z.height = 184; p.tout(chat, '#ffffff'); p.finition(i, []); p.compose(); z.getContext('2d').drawImage(p.rendu, 0.245 * 768, 0.185 * 768, 0.51 * 768, 0.451 * 768, 0, 0, 208, 184); b.textContent = v.min ? v.min + ' pièces' : 'Gratuit'; d.append(z, b, PEINTURE.MAGIE[i]); M.append(d); });
}
// chaque cadeau lance de la peinture sur l'écran, avec le nom de la personne dedans
function eclabousse(nom, n) {
  const E = $('peintures'); while (E.children.length > 3) E.firstChild.remove(); const S = 'http://www.w3.org/2000/svg', s = document.createElementNS(S, 'svg'), c = PEINTURE.PALETTE[[2, 3, 5, 7, 9, 10][Math.floor(Math.random() * 6)]], p = document.createElementNS(S, 'path'), t = document.createElement('b'), d = document.createElement('div'), T = Math.min(620, 250 + Math.sqrt(n) * 22);
  let q = ''; const bras = 13; for (let i = 0; i < bras * 2; i++) { const a = i * Math.PI / bras, k = i % 2 ? 44 + Math.random() * 6 : 58 + Math.random() * 38, w = 0.11, x = (a, k) => `${(100 + Math.cos(a) * k).toFixed(1)} ${(100 + Math.sin(a) * k).toFixed(1)}`; q += (i ? 'Q' + x(a - Math.PI / bras / 2, 42) + ' ' : 'M') + x(a - w, k) + (i % 2 ? '' : `Q${x(a, k + 13)} ${x(a + w, k)}`); } p.setAttribute('d', q + 'Z'); p.setAttribute('fill', c); s.setAttribute('viewBox', '0 0 200 200'); s.append(p);
  t.className = 'o'; t.textContent = nom; t.style.fontSize = Math.min(54, T * 0.62 / Math.max(4, [...nom].length) * 1.5) + 'px'; d.style.cssText = `width:${T}px;height:${T}px;left:${Math.random() < 0.5 ? -20 + Math.random() * 60 : 1100 - T - Math.random() * 60}px;top:${830 - T / 2 + (Math.random() - 0.5) * 240}px`; d.append(s, t); E.append(d); setTimeout(() => d.remove(), 3600);
}
// merci à chaque personne, même pour une rose ; une rafale garde la même étiquette
const mercis = new Map();
function merci(nom, n) { let m = mercis.get(nom); if (!m) { m = { n: 0, el: document.createElement('div') }; mercis.set(nom, m); $('toasts').append(m.el); if (mercis.size > 3) { const [k, v] = mercis.entries().next().value; clearTimeout(v.t); v.el.remove(); mercis.delete(k); } } m.n += n; m.el.textContent = `Merci ${nom} ! +${m.n}`; clearTimeout(m.t); m.t = setTimeout(() => { m.el.remove(); mercis.delete(nom); }, 4500); }
monde.surEvt = (v, e) => {
  sons(v);
  if (v.k === 'commande') annonce('NOUVELLE COMMANDE', 'Un t-shirt pour ' + v.nom, 2000);
  if (v.k === 'partage') annonce(v.n >= 5 ? 'MISSION MOTO DÉBLOQUÉE !' : `MERCI ${v.nom.toUpperCase()} !`, v.n >= 5 ? 'Louis part livrer les cadeaux' : `Encore ${5 - v.n} partage${v.n < 4 ? 's' : ''} : Louis part en moto`, 3400);
  if (v.k === 'm-depart') annonce('MISSION MOTO', 'Écris dans le chat : Louis livre chez toi', 3400); if (v.k === 'm-go') annonce('C’EST PARTI !', '', 1200); if (v.k === 'm-decor') annonce(MOTO_DECORS[v.d].nom, 'Choisi par le chat', 2000); if (v.k === 'm-nitro') annonce('TURBO !', 'Merci pour les J’aime', 1800); if (v.k === 'm-but') annonce('OBJECTIF ATTEINT !', 'On continue !', 2400);
  if (v.k === 'm-bonus' && v.quoi === 'partage') annonce(`MERCI ${v.nom.toUpperCase()} !`, `Partage : +${v.plus} secondes`, 2400);
  if (v.k === 'd-ouvre') annonce('LA DOUANE', 'Écris ta demande : « Dans cette ville… »', 3800); if (v.k === 'd-go') annonce('C’EST OUVERT !', '', 1200); if (v.k === 'd-rush') annonce('HEURE DE POINTE !', 'Merci pour les J’aime : points ×2', 2200); if (v.k === 'd-partage') annonce(`MERCI ${v.nom.toUpperCase()} !`, 'Merci du partage', 2200); if (v.k === 'd-fin') annonce('LA DOUANE FERME', `${v.oui} autorisé${v.oui > 1 ? 's' : ''}, ${v.non} refusé${v.non > 1 ? 's' : ''}`, 5000);
  if (v.k === 'd-cadeau') annonce(`MERCI ${v.nom.toUpperCase()} !`, { maison: 'Ta maison est dans la ville', pluie: 'Pluie d’étoiles', disco: 'Party disco', feux: 'Feux d’artifice', statue: 'Ta statue en or sur la place' }[v.c], 2400);
  if (v.k === 's-sport') annonce(SPORT_NOMS[v.sport].nom, v.n > 1 ? 'Choisi par le chat' : 'Écris dans le chat : ta place dans les estrades', 3000); if (v.k === 's-go') annonce('C’EST PARTI !', '', 1200); if (v.k === 's-boule' && (v.abat || v.reserve)) annonce(v.abat ? 'ABAT !' : 'RÉSERVE !', '', 1500); if (v.k === 's-ko') annonce('K.-O. !', v.n > 1 ? `${v.n} fois de suite` : 'Le raton est au tapis', 2200); if (v.k === 's-esquive') annonce('ESQUIVÉ !', '', 900); if (v.k === 's-recu') annonce('OUCH !', '', 900);
  if (v.k === 's-frappe' && v.m >= 25) annonce(v.circuit ? 'CIRCUIT !' : `${v.m} MÈTRES`, v.or ? 'Balle en or : points ×3' : v.circuit ? `${v.m} mètres` : '', 1900); if (v.k === 's-cadeau') annonce(`MERCI ${v.nom.toUpperCase()} !`, { vip: 'Ta place en or dans les estrades', geant: 'Format géant', x2: 'Points ×2', x3: 'Points ×3 et feux d’artifice', x5: 'Points ×5 et feux d’artifice' }[v.c], 2400); if (v.k === 's-coffre') annonce('COFFRE PLEIN !', `+${v.plus} secondes, merci à tous`, 2200); if (v.k === 's-partage') annonce(`MERCI ${v.nom.toUpperCase()} !`, `Partage : +${v.plus} secondes`, 2200);
  if (v.k === 's-fin') annonce(v.record ? 'NOUVEAU RECORD !' : `${v.n} POINT${v.n > 1 ? 'S' : ''} !`, v.record && v.avant ? `${v.n} points, avant c’était ${v.avant}` : v.dernier ? `Total : ${v.total} points` : 'Bien joué !', 3500);
  if (v.k === 'm-surprise') annonce(`${v.nom.toUpperCase()} !`, { gel: 'envoie un GEL', sirop: 'envoie un PIÈGE AU SIROP', boost: 'envoie un BOOST', totale: 'envoie LA TOTALE' }[v.e], 1700);
  if (v.k === 'm-effet') annonce(...{ gel: ['LOUIS EST GELÉ !', `Merci ${v.nom} ! Il doit se secouer`, 3200], sirop: ['PRIS DANS LE SIROP !', `Merci ${v.nom} !`, 3200], boost: ['BOOST !', `Merci ${v.nom} ! Les colis partent tout seuls`, 3200], totale: ['LA TOTALE !', `Merci ${v.nom} ! Boost et +${v.plus} secondes`, 4000] }[v.e]);
  if (v.k === 'm-fin') annonce(v.reussi ? 'MISSION RÉUSSIE !' : `${v.n} LIVRAISON${v.n > 1 ? 'S' : ''} !`, e.mission?.livresA?.length ? 'Livré chez ' + [...new Set(e.mission.livresA)].slice(-8).join(', ') : `${v.n} cadeaux livrés`, 8500);
  if (v.k === 'pose') suivi = v.id;
  if (v.k === 'niveau') annonce('L’USINE GRANDIT !', v.quoi, 3400);
  if (v.k === 'realisme') annonce(['', 'LE CONTOUR !', 'LE RELIEF !', 'L’ARC-EN-CIEL !', 'T-SHIRT EN OR !'][v.n], `Merci ${v.nom} ! Ton nom est sur l’étiquette`, 3200);
  if (v.k === 'cadeau') { merci(v.nom, v.pieces); if (vue !== 'mur') eclabousse(v.nom, v.pieces); if (v.attente) annonce(`MERCI ${v.nom.toUpperCase()} !`, 'Tes pièces t’attendent sur ton t-shirt', 3000); }
  if (v.k === 'expedie') { annonce('EXPÉDIÉ !', `${v.nom}` + (v.note !== null ? ` · note du chat : ${String(v.note).replace('.', ',')}/10` : ''), 3000); garde(v); }
};
// garde l'image du t-shirt dans le dossier t-shirts/
function garde(v) { if (apercu) return; const p = monde.peintures.get(v.id); if (!p) return; p.compose(); p.rendu.toBlob(b => { if (b) fetch('/garde?id=' + v.id + '&nom=' + encodeURIComponent(v.nom), { method: 'POST', body: b }).catch(() => {}); }, 'image/png'); }

// ---------------------------------------------------------------- son (fabriqué ici, aucun fichier)
let ac, maitre, muet = P.has('muet'), musique = !P.has('sansmusique'), bruitB, prochaineNote = 0, pasM = 0;
function audio() {
  if (apercu) { $('son').style.display = 'none'; return; }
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
  if (v.k === 'm-compte') note(440, 0, 0.18, 0.16, 'square'); if (v.k === 'm-go') { note(880, 0, 0.5, 0.18, 'square'); souffle(1.2, 500, 0.3); } if (v.k === 'm-lance') souffle(0.22, 1600, 0.22); if (v.k === 'm-livre') [784, 1047, 1319].forEach((f, i) => note(f * (1 + Math.min(v.combo, 8) * 0.03), i * 0.06, 0.25, 0.13)); if (v.k === 'm-bang') { note(120, 0, 0.35, 0.35, 'sine', 45); souffle(0.4, 900, 0.35); } if (v.k === 'm-temps') [988, 1319].forEach((f, i) => note(f, i * 0.08, 0.2, 0.12)); if (v.k === 'm-nitro') { note(180, 0, 0.9, 0.12, 'sawtooth', 700); souffle(0.9, 2600, 0.25); }
  if (v.k === 'd-compte') note(440, 0, 0.18, 0.16, 'square'); if (v.k === 'd-go') note(880, 0, 0.5, 0.18, 'square'); if (v.k === 'd-entre') [659, 523].forEach((f, i) => note(f, i * 0.16, 0.2, 0.1, 'sine'));
  if (v.k === 'd-verdict') { note(95, 0, 0.18, 0.4, 'sine', 45); souffle(0.12, 700, 0.35); (v.oui ? [784, 988, 1319] : [330, 262, 196]).forEach((f, i) => note(f, 0.12 + i * 0.1, 0.26, 0.14, v.oui ? 'triangle' : 'square')); if (v.facon === 'catapulte') note(200, 0.55, 0.9, 0.14, 'triangle', 1500); if (v.facon === 'trappe') note(900, 0.55, 0.9, 0.14, 'triangle', 120); if (v.facon === 'boule') souffle(1.2, 300, 0.4); }
  if (v.k === 'd-cadeau' || v.k === 'd-rush' || v.k === 'd-partage' || v.k === 'd-fin') [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.09, 0.3, 0.14));
  if (v.k === 's-compte') note(440, 0, 0.18, 0.16, 'square'); if (v.k === 's-go') note(880, 0, 0.5, 0.18, 'square'); if (v.k === 's-lance') { note(90, 0, 1.2, 0.2, 'triangle', 60); souffle(1.2, 300, 0.2); } if (v.k === 's-quille') { note(500 + Math.random() * 300, 0, 0.09, 0.14, 'triangle', 300); souffle(0.06, 3000, 0.18); } if (v.k === 's-coup') { note(150 + v.f * 15, 0, 0.14, 0.3, 'sine', 55); souffle(0.09, 1200, 0.3); } if (v.k === 's-bloque') note(240, 0, 0.09, 0.14, 'triangle', 170); if (v.k === 's-attention') [990, 990].forEach((f, i) => note(f, i * 0.14, 0.1, 0.12, 'square')); if (v.k === 's-recu') { note(110, 0, 0.35, 0.35, 'sine', 40); souffle(0.3, 700, 0.3); } if (v.k === 's-frappe') { note(900, 0, 0.07, 0.3, 'triangle', 500); souffle(0.08, 2500, 0.35); } if (v.k === 's-esquive' || v.k === 's-partage') [784, 1175].forEach((f, i) => note(f, i * 0.07, 0.18, 0.12)); if ((v.k === 's-boule' && (v.abat || v.reserve)) || v.k === 's-ko' || v.k === 's-fin' || v.k === 's-coffre' || v.k === 's-cadeau' || (v.k === 's-frappe' && v.circuit)) { [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.08, 0.4, 0.12)); souffle(1.6, 1500, 0.16); }
  if (v.k === 'm-surprise') [660, 880, 660, 880, 1100].forEach((f, i) => note(f, i * 0.12, 0.1, 0.12, 'square')); if (v.k === 'm-libre' && v.e === 'gel') [1800, 2400, 1500, 2800].forEach((f, i) => { note(f, i * 0.04, 0.12, 0.1, 'triangle'); souffle(0.15, 4000, 0.2, i * 0.04); });
  if (v.k === 'm-effet') { if (v.e === 'gel' || v.e === 'sirop') { note(700, 0, 0.8, 0.16, 'triangle', 90); souffle(0.6, v.e === 'gel' ? 5000 : 500, 0.3); } else { note(160, 0, 1.2, 0.14, 'sawtooth', 900); souffle(1.4, 2600, 0.35); } }
  if (v.k === 'm-fin' || v.k === 'm-but' || v.k === 'm-decor' || v.k === 'partage' || v.k === 'm-bonus') [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, i * 0.08, 0.4, 0.12));
  if (v.k === 'cadeau') { note(1319, 0, 0.12, 0.08, 'sine'); note(1760, 0.09, 0.25, 0.08, 'sine'); }
}
// petit air de reel original, en ré, avec la podorythmie
const AIR = 'D5 F5 A5 F5 D5 F5 A5 B5 C6 A5 G5 E5 C5 E5 G5 A5 D5 F5 A5 F5 D6 C6 A5 F5 G5 E5 C5 E5 D5 D5 D5 -'.split(' ');
const DEMI = { C: 0, D: 2, E: 4, F: 6, G: 7, A: 9, B: 11 };
let mot; function moteur() { if (ac?.state !== 'running') return; if (!mot) { const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 300; g.gain.value = 0; o.connect(f).connect(g).connect(maitre); o.start(); mot = { o, g }; } mot.o.frequency.setTargetAtTime(40 + route.v * 7, ac.currentTime, 0.12); mot.g.gain.setTargetAtTime(enRoute && monde.e?.mission?.phase !== 'arrivee' ? 0.07 : 0, ac.currentTime, 0.2); }
function airs() {
  if (!musique || ac?.state !== 'running') { if (ac) moteur(); prochaineNote = 0; return; }
  moteur(); const pas = monde.e?.turbo || enRoute ? 0.122 : 0.145; if (!prochaineNote || prochaineNote < ac.currentTime - 0.5) prochaineNote = ac.currentTime + 0.05;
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
const FIXES = { dessin: [[1.3, 1.95, 1.75], [-0.05, 0.98, -0.95], 54], cartons: [[-2.05, 1.95, 0.45], [-2.72, 0.8, -2.3], 54], ville: [[-0.4, 4.6, 8.6], [-0.4, 1.7, -2], 62], mur: [[-1.35, 2.1, 0.5], [4.1, 1.85, 0.5], 60] };
function choisit(e) {
  if (plan === 'casque') return 'dessin'; if (plan !== 'auto') return plan; const dessine = monde.t - (monde.opT ?? -99) < 2.5;
  // vue d'ensemble : 6 secondes de temps en temps, plus souvent quand personne ne dessine
  if (choisit.large === undefined) choisit.large = monde.t + 20; if (monde.t > choisit.large && !e.enMain && !suivi) { choisit.finLarge = monde.t + 6; choisit.large = monde.t + (dessine ? 50 : 28); } if (monde.t < (choisit.finLarge || 0) && !e.enMain) return 'ville';
  if (dessine && monde.opT > (choisit.t || 0) + 0.2) { suivi = 0; return 'dessin'; }
  const c = suivi && e.chemises.find(x => x[0] === suivi); if (c) { choisit.t = monde.t; return c[1] < 0.97 ? 'usine' : 'cartons'; }
  if (monde.departT > 1.5 && !dessine) { choisit.mur = monde.t + 7.5; return 'cartons'; } if (suivi) suivi = 0;
  // le mur : après chaque envoi, et de temps en temps quand personne ne dessine
  if (!dessine && !e.enMain) { if (monde.t < (choisit.mur || 0)) return 'mur'; const calme = monde.t - Math.max(monde.opT ?? 0, choisit.mur || 0); if (calme > 60) choisit.mur = monde.t + 7; } else choisit.mur = Math.min(choisit.mur || 0, monde.t);
  return 'dessin';
}
function filme(e, dt) {
  cam.clearViewOffset(); const v = choisit(e), coupe = v !== vue; vue = v; let p, c, f; monde.client.visible = !!e.actuelle && v !== 'usine'; if (monde.nomC) monde.nomC.visible = v !== 'usine'; monde.geant.g.visible = v !== 'mur'; document.body.classList.toggle('mur', v === 'mur'); document.body.classList.toggle('large', v === 'ville');   // le client ne cache pas les machines
  if (v === 'usine') { const m = e.chemises.find(x => x[0] === suivi) || e.chemises[0], q = USINE.chemin(m ? m[1] : 0.5), coin = m && m[1] < 0.42; p = coin ? [2.15, 2.05, Math.max(-0.9, q[2] + 1.5)] : [q[0] - 1.25, 2.35, -0.98]; c = [q[0] - (coin ? 0 : 0.15), 0.95, q[2]]; f = coin ? 52 : 66; } else [p, c, f] = v === 'mur' && maCam.mode ? [FIXES.mur[0], [4.1, 2.32, 0.5], 76] : FIXES[v];   // avec la caméra : le mur recule et descend, son titre reste lisible
 
  const a = coupe ? 1 : 1 - Math.exp(-dt * 2.5); pos.lerp(new V3(...p), a); cible.lerp(new V3(...c), a); const large = v === 'ville' ? 1 : 0; cam.position.copy(pos).add(new V3(Math.sin(monde.t * 0.3) * (large ? 1.6 : 0.03), Math.sin(monde.t * 0.23) * (large ? 0.25 : 0.02), 0)); const as = innerWidth / innerHeight; cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.updateProjectionMatrix(); cam.lookAt(cible);
}
// caméras de la route : derrière la moto le plus souvent, puis de face et de côté
const PLANS = [[[0.9, 2.9, 5.2], [0.1, 1.5, -9], 62, 9], [[-1.5, 1.75, -4.6], [0.15, 1.15, 0.6], 56, 4], [[-1, 3.5, 5.6], [-0.1, 1.3, -9], 62, 8], [[3.6, 1.5, 0.6], [-0.4, 1.25, -1.1], 62, 4]]; let nPlan = 0, tPlan = 0;
function filmeRoute(M, dt) {
  if ((tPlan += dt) > PLANS[nPlan][3]) { tPlan = 0; nPlan = (nPlan + 1) % PLANS.length; } if (M.phase === 'compte') { nPlan = 1; tPlan = 0; } else if (M.phase === 'arrivee') { nPlan = 1; tPlan = 0; } else if (M.effet) { nPlan = M.effet[2] && M.effet[0] === 'gel' ? 1 : 0; tPlan = 0; }   // une surprise : de dos pour voir la boîte arriver, de face quand il est gelé
  const [p, c, f] = PLANS[nPlan], sx = route.x * (nPlan % 2 ? 0 : -0.25), as = innerWidth / innerHeight;
  cam.position.set(p[0] + sx + Math.sin(route.t * 0.7) * 0.08, p[1] + Math.sin(route.t * 1.1) * 0.05, p[2] - (M.nitro ? -0.7 : 0)); const F = f + route.v * 0.7; cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(F * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : F; cam.setViewOffset(100, 100, 0, nPlan % 2 ? 9 : 14, 100, 100); cam.updateProjectionMatrix(); cam.lookAt(c[0] + sx, c[1], c[2]);   // tout remonte : le bas de l'écran est caché par le chat de TikTok
}
// la douane : le guichet de face, la file de côté, puis la ville quand la barrière se lève ou que quelqu'un s'envole
function filmeDouane(D, dt) {
  const v = D.v, t = poste.t, h = Math.floor(t / 6.5) % 3, m = D.phase !== 'jeu' ? 'large' : v?.e === 'oui' && v.t > 1 ? 'ville' : v?.e === 'non' ? (v.facon === 'catapulte' && v.t > 0.8 ? 'ciel' : 'refus') : v?.e === 'oui' ? 'refus' : !v ? 'guichet' : ['guichet', 'louis', 'file'][h], [p, c, f] = { large: [[3.4, 3.4, 4.2], [0, 1.8, -5], 62], guichet: [[1.15, 2.15, 1.75], [0, 1.2, -2.3], 60], louis: [[-1.5, 1.75, -3.1], [0.1, 1.2, -0.3], 62], file: [[1.9, 1.9, 0.2], [-1.7, 0.95, -2], 62], refus: [[1.7, 1.9, 1.3], [-0.1, 1.05, -2], 62], ville: [[0.7, 2.9, -0.6], [0, 1.5, -10], 62], ciel: [[1.4, 1.9, 1.4], [1.6, 6, -14], 66] }[m];
  const coupe = m !== planS; planS = m; const k = coupe ? 1 : 1 - Math.exp(-dt * 5); posS.lerp(new THREE.Vector3(...p), k); regardS.lerp(new THREE.Vector3(...c), k); if (m === 'ciel' && poste.vis) regardS.copy(poste.vis.g.position); const as = innerWidth / innerHeight; cam.position.copy(posS).add(new THREE.Vector3(Math.sin(t * 0.6) * 0.08, Math.sin(t * 0.9) * 0.04, 0)); cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.setViewOffset(100, 100, 0, 2, 100, 100); cam.updateProjectionMatrix(); cam.lookAt(regardS);
}
// le stade : un cadrage par sport, et une caméra près des quilles quand la boule arrive
let regardS = new THREE.Vector3(), posS = new THREE.Vector3(1, 2, 3), planS = '';
function filmeSport(S, dt) {
  const t = stade.t, pres = S.sport === 'quilles' && stade.boule.visible && stade.boule.position.z < -4.5, vol = S.sport === 'baseball' && stade.vol, large = S.phase !== 'jeu', alt = S.sport === 'boxe' && Math.floor(t / 7) % 2, cle = [S.sport, pres, large, alt].join(); if (pres) filmeSport.fin = t + 1.1; const zoom = pres || (S.sport === 'quilles' && t < (filmeSport.fin || 0));
  const [p, c, f] = large ? [[1.7, 1.9, -2.9], [-0.1, 1.1, 0.2], 58] : zoom ? [[1.25, 2.5, -3.9], [0, 0.55, -9.4], 54] : { quilles: [[1.05, 2.5, 2.9], [0.1, 0.75, -4.5], 58], boxe: alt ? [[-1.9, 2.3, 1.9], [0.1, 1.35, -0.9], 58] : [[2.6, 1.7, 0.75], [0, 1.32, -0.6], 60], baseball: [[1.5, 2.2, 3], [0.1, 1.55, -5], 60] }[S.sport], P1 = new THREE.Vector3(...p), C = new THREE.Vector3(...c); if (vol) C.lerp(stade.balle.position, 0.75);
  const coupe = cle !== planS || zoom !== filmeSport.z; filmeSport.z = zoom; planS = cle; const k = coupe ? 1 : 1 - Math.exp(-dt * 5); posS.lerp(P1, k); regardS.lerp(C, k); const as = innerWidth / innerHeight; cam.position.copy(posS).add(new THREE.Vector3(Math.sin(t * 0.6) * 0.05, Math.sin(t * 0.9) * 0.03, 0)); cam.fov = as < 0.5625 ? 2 * Math.atan(Math.tan(f * Math.PI / 360) * 0.5625 / as) * 180 / Math.PI : f; cam.setViewOffset(100, 100, 0, 10, 100, 100); cam.updateProjectionMatrix(); cam.lookAt(regardS);
}
function fenetre(id, on, dessin) {
  const d = $(id); d.style.display = on ? 'block' : 'none'; if (!on) return;
  const r = d.getBoundingClientRect(), m = 7 * K, l = r.width - 2 * m, h = r.height - 2 * m, x = r.left + m, y = innerHeight - r.bottom + m;
  rendu.setScissorTest(true); rendu.setScissor(x, y, l, h); rendu.setViewport(x, y, l, h); rendu.clear(); rendu.shadowMap.autoUpdate = false; dessin(l / h); rendu.shadowMap.autoUpdate = true;
}
function image(dt) {
  const e = monde.maj(dt); if (!e) return; if (apercu) { retour.suit(); hud(e); return; } const casque = oeil.suit(e, dt); const jeu2 = e.mission || e.sport || e.douane; if (enRoute && jeu2) { autre.maj(dt, jeu2, { j1: e.j1 }); vue = 'moto'; document.body.classList.remove('mur', 'large'); grand = plan === 'casque' && casque; (e.douane ? filmeDouane : e.sport ? filmeSport : filmeRoute)(jeu2, dt); hud(e); const pt = casque && (grand || oeil.on); document.body.classList.toggle('vr', pt); rendu.setScissorTest(false); rendu.setViewport(0, 0, innerWidth, innerHeight); rendu.clear(); if (grand) oeil.rend(innerWidth / innerHeight); else rendu.render(autre.scene, cam); $('pip').style.display = 'none'; ecrit($('oeil').firstElementChild, grand ? (e.douane ? 'À la douane' : e.sport ? 'Dans le stade' : 'Sur la moto') : 'Dans mon casque'); fenetre('oeil', pt, a => { if (!grand) return oeil.rend(a); const v = cam.aspect; cam.clearViewOffset(); cam.aspect = a; cam.updateProjectionMatrix(); rendu.render(autre.scene, cam); cam.aspect = v; }); retour.envoie(dt); return; } grand = plan === 'casque' && casque; filme(e, dt); hud(e); const petite = casque && (grand || (oeil.on && vue !== 'mur')); document.body.classList.toggle('vr', petite);
  rendu.setScissorTest(false); rendu.setViewport(0, 0, innerWidth, innerHeight); rendu.clear(); if (grand) oeil.rend(innerWidth / innerHeight); else rendu.render(monde.scene, cam);
  fenetre('pip', vue === 'dessin' && !grand && !!e.poste, () => rendu.render(monde.scene, cam2));
  // en grande vue du casque, la petite fenêtre montre Louis dans son atelier
  ecrit($('oeil').firstElementChild, grand ? 'Mon atelier' : 'Dans mon casque');
  fenetre('oeil', petite, a => { if (!grand) return oeil.rend(a); const v = cam.aspect; cam.aspect = a; cam.updateProjectionMatrix(); rendu.render(monde.scene, cam); cam.aspect = v; });
  retour.envoie(dt);
}
if (apercu) document.body.classList.add('apercu'); else if (souvenir('camera')) maCam.bascule(souvenir('camera'));
let avant = performance.now(); const PAS = 1000 / (Number(P.get('ips')) || (apercu ? 8 : 30));
function boucle(n) { requestAnimationFrame(boucle); if (n - avant < PAS - 3) return; const dt = Math.min(0.1, (n - avant) / 1000); avant = n; image(dt); }
if (P.has('pause')) window.unPas = image; else requestAnimationFrame(boucle);
