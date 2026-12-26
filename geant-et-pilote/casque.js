/* Page ouverte dans le navigateur du Meta Quest : le joueur 1 est le géant.
   Manettes (gâchette ou poignée) ou mains nues (pincer). */
const msg = t => { document.getElementById('msg').textContent = t; }, bouton = document.getElementById('go');
const rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
rendu.setSize(innerWidth, innerHeight); rendu.xr.enabled = true; rendu.xr.setReferenceSpaceType('local-floor'); rendu.xr.setFramebufferScaleFactor(0.9); document.body.append(rendu.domElement);
const cam = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 80); cam.position.set(0, 1.6, 0);
const monde = new Monde({ vue: 'casque' }), V = THREE.Vector3, Q = THREE.Quaternion;

// ---------------------------------------------------------------- lien avec le Mac
let ws, relie = false;
function connecte() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/?role=casque`);
  ws.onopen = () => { relie = true; pret(); };
  ws.onmessage = m => { const e = JSON.parse(m.data); if (e.type === 'etat') monde.recoit(e); };
  ws.onclose = () => { relie = false; if (!rendu.xr.isPresenting) msg('Le Mac ne répond pas. Vérifie que le jeu est lancé et que le casque est sur le même Wi-Fi.'); setTimeout(connecte, 1000); };
}
connecte();
const envoie = o => { if (ws.readyState === 1 && ws.bufferedAmount < 20000) ws.send(JSON.stringify(o)); };

// ---------------------------------------------------------------- entrée dans le casque
async function pret() {
  if (!navigator.xr) return msg(isSecureContext ? 'Ce navigateur ne fait pas de réalité virtuelle. Ouvre cette page dans le Meta Quest.' : 'L’adresse doit commencer par https://');
  const ok = await navigator.xr.isSessionSupported('immersive-vr').catch(() => false);
  bouton.disabled = !ok; msg(ok ? 'Tout est branché !' : 'Aucun casque trouvé : ouvre cette page dans le Meta Quest.');
}
bouton.onclick = async () => {
  try {
    const s = await navigator.xr.requestSession('immersive-vr', { requiredFeatures: ['local-floor'], optionalFeatures: ['hand-tracking'] });
    recentre = 12; await rendu.xr.setSession(s); rendu.xr.setFoveation?.(1);
    s.addEventListener('end', () => { msg('Tu es sorti du jeu. Clique pour y retourner.'); });
  } catch (e) { msg('Le casque a refusé : ' + e.message); }
};

// ---------------------------------------------------------------- panneau dans le ciel
const toile = document.createElement('canvas'); toile.width = 1024; toile.height = 400; const g = toile.getContext('2d'), tex = new THREE.CanvasTexture(toile); tex.colorSpace = THREE.SRGBColorSpace;
const panneau = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.9), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false })); panneau.position.set(0, 2.75, -3.6); panneau.rotation.x = 0.25; monde.racine.add(panneau);
let ecritCle = '', annonce = '', annonceT = 0;
function dessine(e) {
  const s = e.temps, l1 = annonceT > 0 ? annonce : e.phase === 'attente' ? 'Appuie sur A pour commencer' : e.boss ? 'TAPE LE ROI DES RATONS !' : e.combo > 2 ? 'COMBO ×' + e.combo : `Niveau ${e.niveau}`;
  const cle = [s, e.allumees, l1].join('|'); if (cle === ecritCle) return; ecritCle = cle;
  g.clearRect(0, 0, 1024, 400); g.fillStyle = 'rgba(10,18,51,.82)'; g.beginPath(); g.roundRect(6, 6, 1012, 388, 60); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = e.phase === 'jeu' && s <= 30 ? '#ff6b6b' : '#fff'; g.font = '900 150px Nunito, system-ui'; g.fillText(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, 290, 130); g.fillStyle = '#ffd23f'; g.fillText(`${e.allumees}/12`, 740, 130);
  let t = 76; do g.font = `900 ${t}px Nunito, system-ui`; while (g.measureText(l1).width > 940 && (t -= 4) > 30); g.fillText(l1, 512, 300); tex.needsUpdate = true;
}
const dit = (t, s = 2.5) => { annonce = t; annonceT = s; };

// ---------------------------------------------------------------- son et vibrations
let ac; const note = (f, q, d, v = 0.12, vers) => { if (!ac) return; const t = ac.currentTime + q, o = ac.createOscillator(), a = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t); if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + d); a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(0.0005, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d); };
bouton.addEventListener('click', () => { ac ||= new AudioContext(); });
const vibre = (i, force, ms) => { for (const s of rendu.xr.getSession()?.inputSources || []) if (!s.hand && (i < 0 || s.handedness === (i ? 'right' : 'left'))) s.gamepad?.hapticActuators?.[0]?.pulse?.(force, ms); };
monde.surEvt = v => {
  if (v.k === 'attrape') { vibre(v.main, 0.6, 50); note(420, 0, 0.1, 0.12, 640); }
  if (v.k === 'livre') { note(784, 0, 0.12); note(1175, 0.08, 0.2); }
  if (v.k === 'bam') { vibre(-1, 1, 90); note(170, 0, 0.18, 0.35, 50); }
  if (v.k === 'maison') { dit('Maison allumée !', 1.6); [523, 659, 784].forEach((f, i) => note(f, i * 0.09, 0.25)); }
  if (v.k === 'debut') dit(v.niveau > 1 ? 'Niveau ' + v.niveau : 'C’est parti !');
  if (v.k === 'boss') { dit('LE ROI DES RATONS ARRIVE !', 3); vibre(-1, 0.7, 400); }
  if (v.k === 'victoire') dit('VILLAGE ILLUMINÉ !', 12);
  if (v.k === 'fin') dit('Temps écoulé !', 15);
  if (v.k === 'merci') dit('Merci ' + v.nom + ' !', 1.8);
};

// ---------------------------------------------------------------- lecture des mains (repère du jeu = là où tu étais en entrant, ou en appuyant sur B)
let recentre = 0; const boutons = {}, mat = new THREE.Matrix4(), corr = new Q().setFromEuler(new THREE.Euler(-0.5, 0, 0));
const inv = new THREE.Matrix4(), pos = new V(), rot = new Q(), ech = new V();
function local(transform) { mat.fromArray(transform.matrix).premultiply(inv); mat.decompose(pos, rot, ech); return [pos.x, pos.y, pos.z, rot.x, rot.y, rot.z, rot.w]; }
const pinces = {};
function lis(frame) {
  const ref = rendu.xr.getReferenceSpace(), tete = frame.getViewerPose(ref); if (!tete) return null;
  if (recentre > 0 && --recentre === 0) {
    const p = tete.transform.position, o = tete.transform.orientation, av = new V(0, 0, -1).applyQuaternion(new Q(o.x, o.y, o.z, o.w)), y = Math.atan2(-av.x, -av.z);
    monde.racine.position.set(p.x, 0, p.z); monde.racine.rotation.y = y;
  }
  monde.racine.updateMatrixWorld(true); inv.copy(monde.racine.matrixWorld).invert();
  const mains = [null, null];
  for (const s of frame.session.inputSources) {
    const i = s.handedness === 'right' ? 1 : s.handedness === 'left' ? 0 : -1; if (i < 0) continue;
    if (s.hand) {
      const j = n => frame.getJointPose?.(s.hand.get(n), ref), paume = j('middle-finger-phalanx-proximal'), a = j('thumb-tip'), b = j('index-finger-tip'), c = j('middle-finger-tip'), w = j('wrist'); if (!paume || !a || !b || !w) continue;
      const d = (u, v) => Math.hypot(u.transform.position.x - v.transform.position.x, u.transform.position.y - v.transform.position.y, u.transform.position.z - v.transform.position.z);
      // pincer, ou fermer le poing ; deux seuils pour que ça ne clignote pas
      const p = Math.min(d(a, b), c ? Math.max(0, d(c, w) - 0.075) : 1); pinces[i] = pinces[i] ? p < 0.05 : p < 0.026;
      mains[i] = [...local(paume.transform), pinces[i] ? 1 : 0];
    } else {
      const pose = frame.getPose(s.gripSpace || s.targetRaySpace, ref), b = s.gamepad?.buttons; if (!pose) continue;
      const m = local(pose.transform); rot.multiply(corr); mains[i] = [m[0], m[1], m[2], rot.x, rot.y, rot.z, rot.w, b && (b[0]?.value > 0.35 || b[1]?.value > 0.35) ? 1 : 0];
      for (const [k, f] of [[4, () => envoie({ type: 'partir' })], [5, () => { recentre = 1; }]]) { const n = i + '-' + k, on = !!b?.[k]?.pressed; if (on && !boutons[n]) f(); boutons[n] = on; }
    }
  }
  return { tete: local(tete.transform), mains };
}
let avant = 0, envoiT = 0;
rendu.setAnimationLoop((n, frame) => {
  const dt = Math.min(0.1, (n - avant) / 1000 || 0.016); avant = n; annonceT -= dt;
  const l = frame && rendu.xr.isPresenting ? lis(frame) : null;
  if (l) { envoiT += dt; if (envoiT > 0.015) { envoiT = 0; const r = a => a && a.map(v => Math.round(v * 1e4) / 1e4); envoie({ type: 'geant', mode: 'casque', tete: r(l.tete), mains: l.mains.map(r) }); } }
  const e = monde.maj(dt, l?.mains); if (e) dessine(e);
  rendu.render(monde.scene, cam);
});
addEventListener('resize', () => { if (!rendu.xr.isPresenting) { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); rendu.setSize(innerWidth, innerHeight); } });
