// Scène 3D « Douane de Noël » de Saint-Tabarnouche (three.js global)
window.creerScene = function (canvas, W, H) {
  const T = THREE;
  const R = new T.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(1); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  if ('outputColorSpace' in R) R.outputColorSpace = T.SRGBColorSpace;
  let api_wheel = null, setRecruteur = () => {}; const S = new T.Scene(); S.background = new T.Color('#b9c6ea'); S.fog = new T.Fog('#c9d3f0', 40, 110);
  const cam = new T.PerspectiveCamera(48, W / H, 0.1, 300);
  const camBase = new T.Vector3(1.4, 5.6, 15.5), camLook = new T.Vector3(1.6, 3.3, -6);
  cam.position.copy(camBase); const curLook = camLook.clone();
  const hemi = new T.HemisphereLight('#ffffff', '#9aa6c8', 0.95); S.add(hemi);
  const sun = new T.DirectionalLight('#fff1dc', 1.0); sun.position.set(-10, 18, 12); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, far: 70 }); S.add(sun);
  const M = c => new T.MeshLambertMaterial({ color: c });
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  function box(w, h, d, c, x, y, z, p) { const m = new T.Mesh(new T.BoxGeometry(w, h, d), Array.isArray(c) ? c : (c.isMaterial ? c : M(c))); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; (p || S).add(m); return m; }
  function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }
  const font = s => `900 ${s}px "Nunito","Arial Black",system-ui,sans-serif`;
  function outlined(g, txt, x, y, size, fill, stroke, lw) { g.font = font(size); g.lineJoin = 'round'; g.lineWidth = lw ?? size / 5; g.strokeStyle = stroke || '#111'; if (g.lineWidth) g.strokeText(txt, x, y); g.fillStyle = fill || '#fff'; g.fillText(txt, x, y); }
  // ---------- sol, route, neige ----------
  const ground = new T.Mesh(new T.PlaneGeometry(300, 300), M('#f3f6fc')); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  const road = new T.Mesh(new T.PlaneGeometry(8.5, 140), M('#3d4250')); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -50); road.receiveShadow = true; S.add(road);
  for (let z = 6; z > -110; z -= 3.2) { const l = new T.Mesh(new T.PlaneGeometry(0.22, 1.6), M('#f4f4f4')); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.02, z); S.add(l); }
  for (const sx of [-4.5, 4.5]) { const b = box(0.35, 0.3, 140, '#fdfdfd', sx, 0.15, -50); b.castShadow = false; }
  const pave = tex(512, 512, (g, w, h) => { g.fillStyle = '#7b7f8a'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const o = (y % 2) * 32; g.fillStyle = `hsl(225,6%,${48 + Math.random() * 14}%)`; g.beginPath(); g.roundRect ? g.roundRect(x * 64 + o + 3, y * 64 + 3, 58, 58, 12) : g.rect(x * 64 + o + 3, y * 64 + 3, 58, 58); g.fill(); } });
  pave.wrapS = pave.wrapT = T.RepeatWrapping; pave.repeat.set(6, 3);
  const plaza = new T.Mesh(new T.PlaneGeometry(40, 14), new T.MeshLambertMaterial({ map: pave })); plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.03, 11); plaza.receiveShadow = true; S.add(plaza);
  // collines enneigées + sapins
  for (let i = 0; i < 14; i++) { const h = new T.Mesh(new T.SphereGeometry(rnd(10, 22), 16, 10), M('#ffffff')); h.position.set(rnd(-90, 90), -rnd(4, 8), rnd(-110, -70)); S.add(h); }
  function sapin(x, z, s) { s = s || 1; const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g); box(0.35, 0.7, 0.35, '#6b4226', 0, 0.35, 0, g); for (let i = 0; i < 3; i++) { const c = new T.Mesh(new T.ConeGeometry(1.3 - i * 0.32, 1.4, 7), M('#1f7a4a')); c.position.y = 1.1 + i * 0.75; c.castShadow = true; g.add(c); const sn = new T.Mesh(new T.ConeGeometry(0.95 - i * 0.26, 0.5, 7), M('#ffffff')); sn.position.y = 1.55 + i * 0.75; g.add(sn); } return g; }
  for (let z = -2; z > -90; z -= rnd(3, 6)) { sapin(rnd(-14, -6.5), z, rnd(0.8, 1.6)); sapin(rnd(6.5, 14), z - 1, rnd(0.8, 1.6)); }
  // maisons de village enneigées au loin
  const wallC = ['#f6d6a8', '#ffffff', '#ffb3c7', '#a8d8ff', '#ffe08a', '#c8f0c0'], roofC = ['#c0392b', '#2e5aa8', '#6b3cff', '#e67e22', '#1f8a5a'];
  for (let z = -24; z > -80; z -= rnd(7, 9)) for (const sx of [-1, 1]) { const g = new T.Group(); g.position.set(sx * rnd(8.5, 10), 0, z); S.add(g); const w = rnd(4, 5.5), h = rnd(3, 5); box(w, h, 4.5, pick(wallC), 0, h / 2, 0, g); const r = new T.Mesh(new T.ConeGeometry(w * 0.8, 2, 4), M('#ffffff')); r.rotation.y = Math.PI / 4; r.position.y = h + 1; g.add(r); box(0.05, 0.8, 0.9, '#ffe9a8', -sx * (w / 2 + 0.01), 1.6, 0, g).castShadow = false; }
  // grand sapin de la place + étoile
  const gs = sapin(-1.5, -34, 4.2); const star = new T.Mesh(new T.OctahedronGeometry(0.9), new T.MeshBasicMaterial({ color: '#ffd23a' })); star.position.set(-1.5, 13.6, -34); S.add(star);
  // ---------- arche JOYEUX NOËL ----------
  const candy = tex(64, 256, (g, w, h) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e02f3a'; for (let y = -64; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 32); g.lineTo(w, y + 56); g.lineTo(0, y + 24); g.fill(); } });
  candy.wrapT = T.RepeatWrapping; candy.repeat.set(1, 2);
  const AZ = -13;
  for (const sx of [-5.8, 4.6]) { box(1.1, 8, 1.1, new T.MeshLambertMaterial({ map: candy }), sx, 4, AZ); box(1.5, 0.5, 1.5, '#ffd23a', sx, 8.2, AZ); }
  const nomT = tex(1024, 200, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7b3cff'); gr.addColorStop(1, '#4d1fb8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; outlined(g, 'SAINT-TABARNOUCHE', w / 2, h / 2 - 4, 70, '#ffd23a', '#3a138f', 14); });
  const purple = M('#5a26d0');
  box(11.6, 2.1, 0.8, [purple, purple, purple, purple, new T.MeshBasicMaterial({ map: nomT }), purple], -0.6, 8.0, AZ);
  const noelT = tex(512, 128, (g, w, h) => { g.fillStyle = '#d92b3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.textAlign = 'center'; g.textBaseline = 'middle'; outlined(g, 'JOYEUX NOËL', w / 2, h / 2 + 4, 74, '#fff', '#7a0f18', 10); });
  const noel = new T.Mesh(new T.PlaneGeometry(4.4, 1.1), new T.MeshBasicMaterial({ map: noelT })); noel.position.set(-3.0, 9.75, AZ + 0.2); S.add(noel);
  // guirlande lumineuse
  const bulbs = []; const bulbC = ['#ff3b5c', '#ffd23a', '#3ff2ff', '#3cff6a', '#ff8af0', '#ffffff'];
  function guirlande(a, b, n, sag) { for (let i = 0; i <= n; i++) { const t = i / n; const p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * sag; const m = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: bulbC[i % 6] })); m.position.copy(p); S.add(m); bulbs.push(m); } }
  guirlande(new T.Vector3(-5.8, 6.8, AZ + 0.6), new T.Vector3(4.6, 6.8, AZ + 0.6), 26, 0.9);
  // ---------- guichet de douane (cabine vitrée face à la caméra) ----------
  const D = new T.Group(); D.position.set(3.4, 0, -2.6); D.rotation.y = -0.32; S.add(D);
  const hazard = tex(256, 32, (g, w, h) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let x = -32; x < w; x += 32) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 16, 0); g.lineTo(x + 32, 0); g.lineTo(x + 16, h); g.fill(); } });
  hazard.wrapS = T.RepeatWrapping; hazard.repeat.set(3, 1);
  const hz = new T.MeshLambertMaterial({ map: hazard }), ilot = M('#c9ced8');
  box(4.4, 0.3, 4.2, [hz, hz, ilot, ilot, hz, hz], 0, 0.15, 0.2, D);            // îlot
  const bleu = M('#2346b8'), bleuF = M('#16288a'), verre = new T.MeshLambertMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.32 });
  box(3.4, 3.1, 0.15, bleuF, 0, 1.85, -1.3, D);                               // mur du fond
  const winBack = new T.Mesh(new T.PlaneGeometry(2.6, 1.1), M('#9fd8ff')); winBack.position.set(0, 2.4, -1.21); D.add(winBack);
  for (const sx of [-1.65, 1.65]) { box(0.15, 1.1, 2.6, bleu, sx, 0.85, 0, D); box(0.06, 1.95, 2.5, verre, sx, 2.4, 0, D); }   // côtés + vitres
  for (const [x, z] of [[-1.65, -1.3], [1.65, -1.3], [-1.65, 1.3], [1.65, 1.3]]) box(0.16, 3.5, 0.16, '#ffffff', x, 2.05, z, D);
  // comptoir avant
  const frontT = tex(512, 192, (g, w, h) => { g.fillStyle = '#2346b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, 18); g.textAlign = 'center'; g.textBaseline = 'middle'; outlined(g, window.EMBAUCHE ? 'EMBAUCHE' : 'DOUANE', w / 2 - 30, 100, window.EMBAUCHE ? 74 : 92, '#ffd23a', '#111', 14);
    g.fillStyle = '#ffd23a'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 22 : 50, an = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(440 + Math.cos(an) * r, 100 + Math.sin(an) * r); } g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#111'; g.stroke(); });
  box(3.3, 1.1, 0.4, [bleu, bleu, bleu, bleu, new T.MeshLambertMaterial({ map: frontT }), bleu], 0, 0.85, 1.25, D);
  box(3.5, 0.14, 0.75, '#f4f6fb', 0, 1.47, 1.15, D);                         // dessus du comptoir
  box(0.9, 0.62, 0.08, '#1a1f2e', -0.55, 1.88, 0.95, D);                      // écran
  const ecran = new T.Mesh(new T.PlaneGeometry(0.8, 0.52), new T.MeshBasicMaterial({ color: '#5ec8ff' })); ecran.position.set(-0.55, 1.88, 0.995); ecran.rotation.y = Math.PI; D.add(ecran);
  box(0.14, 0.2, 0.14, '#1a1f2e', -0.55, 1.6, 0.95, D);
  box(0.08, 0.32, 0.08, '#222', 0.95, 1.7, 1.25, D); const bouton = new T.Mesh(new T.SphereGeometry(0.13, 12, 10), M('#e02f3a')); bouton.position.set(0.95, 1.9, 1.25); D.add(bouton);
  // toit + guirlandes
  box(3.9, 0.3, 3.4, '#ffffff', 0, 3.9, 0, D); box(3.7, 0.28, 3.2, '#2346b8', 0, 3.66, 0, D);
  for (let i = 0; i <= 14; i++) { const m = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: bulbC[i % 6] })); m.position.set(-1.85 + i * 3.7 / 14, 3.46 - Math.sin(i / 14 * Math.PI) * 0.18, 1.62); D.add(m); bulbs.push(m); }
  for (let i = 0; i <= 14; i++) { const m = new T.Mesh(new T.SphereGeometry(0.13, 8, 6), new T.MeshBasicMaterial({ color: bulbC[(i + 3) % 6] })); m.position.set(-1.85 + i * 3.7 / 14, 4.12, 1.6); D.add(m); bulbs.push(m); }
  const lampV = new T.Mesh(new T.SphereGeometry(0.24, 12, 10), new T.MeshBasicMaterial({ color: '#555' })); lampV.position.set(1.5, 4.3, 1.3); D.add(lampV);
  // bollards jaunes
  for (const [x, z] of [[-2.0, 2.55], [2.0, 2.55]]) { const bo = new T.Mesh(new T.CylinderGeometry(0.26, 0.28, 1.0, 14), M('#ffd23a')); bo.position.set(x, 0.8, z); bo.castShadow = true; D.add(bo); const bd = new T.Mesh(new T.CylinderGeometry(0.285, 0.285, 0.14, 14), M('#111')); bd.position.set(x, 0.85, z); D.add(bd); const tp = new T.Mesh(new T.SphereGeometry(0.26, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffd23a')); tp.position.set(x, 1.3, z); D.add(tp); }
  // panneau à gros chiffre (habitants)
  const numC = document.createElement('canvas'); numC.width = 512; numC.height = 256; const numT = new T.CanvasTexture(numC); if ('colorSpace' in numT) numT.colorSpace = T.SRGBColorSpace;
  function drawNum(n) { const g = numC.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 256); g.lineWidth = 14; g.strokeStyle = '#111'; g.strokeRect(7, 7, 498, 242); g.textAlign = 'center'; g.textBaseline = 'middle'; outlined(g, String(n), 256, 140, n > 999 ? 150 : 190, '#21b04b', '#0b5c22', 10); numT.needsUpdate = true; }
  drawNum(0);
  const numP = new T.Mesh(new T.PlaneGeometry(2.2, 1.1), new T.MeshBasicMaterial({ map: numT })); numP.position.set(0.55, 1.0, 2.62); D.add(numP);
  box(2.3, 1.2, 0.08, '#2346b8', 0.55, 1.0, 2.57, D);
  // barrière (part de la cabine, traverse la voie)
  const BAR = new T.Group(); BAR.position.set(1.0, 1.25, -0.5); S.add(BAR);
  box(0.5, 1.25, 0.5, '#ffd23a', 1.0, 0.62, -0.5); box(0.55, 0.15, 0.55, '#222', 1.0, 1.3, -0.5);
  const stripes = tex(512, 32, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e02f3a'; g.fillRect(i * 32, 0, 32, h); } });
  const arm = box(5.6, 0.24, 0.24, new T.MeshLambertMaterial({ map: stripes }), -2.8, 0, 0, BAR);
  let barOpen = 0, barT = 0;
  // voiture dans la file
  const car = new T.Group(); S.add(car); const carC = ['#2f7bff', '#e02f3a', '#3cb95a', '#ffb300', '#7b3cff', '#ff6fb5', '#ffffff'];
  const carBody = M('#2f7bff'), carTop = M('#2f7bff');
  box(1.9, 0.75, 3.6, carBody, 0, 0.75, 0, car); box(1.6, 0.7, 1.8, carTop, 0, 1.45, -0.2, car);
  box(1.5, 0.5, 0.05, '#bfe9ff', 0, 1.47, 0.71, car); box(1.5, 0.5, 0.05, '#bfe9ff', 0, 1.47, -1.11, car); box(0.05, 0.5, 1.5, '#bfe9ff', 0.81, 1.47, -0.2, car); box(0.05, 0.5, 1.5, '#bfe9ff', -0.81, 1.47, -0.2, car);
  box(1.92, 0.12, 3.62, '#ffffff', 0, 1.05, 0, car);
  for (const x of [-0.6, 0.6]) { const ph = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), new T.MeshBasicMaterial({ color: '#fff6a8' })); ph.position.set(x, 0.8, 1.82); car.add(ph); }
  for (const [x, z] of [[-0.95, 1.15], [0.95, 1.15], [-0.95, -1.15], [0.95, -1.15]]) { const w = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.28, 14), M('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.4, z); car.add(w); }
  const sapinToit = new T.Mesh(new T.ConeGeometry(0.35, 0.8, 7), M('#1f7a4a')); sapinToit.position.set(0, 2.2, -0.2); car.add(sapinToit);
  const CAR_SPOT = new T.Vector3(-1.9, 0, -4.8); car.position.copy(CAR_SPOT);
  let carAnim = null;
  function nouvelleVoiture() { const c = pick(carC); carBody.color.set(c); carTop.color.set(c); car.position.set(-1.9, 0, -40); car.rotation.y = 0; carAnim = { phase: 'arrive' }; }
  // ---------- personnages ----------
  const skin = ['#f5c89a', '#e0a878', '#c68a5a', '#8d5a3a', '#ffd9b8'], shirt = ['#e94c8f', '#6b3cff', '#3cb95a', '#ff7b2e', '#2fa8ff', '#e02f3a', '#ffd23a', '#1d2b55', '#00b3a4'], pants = ['#2b3a67', '#333', '#4a3a2a', '#1f4f8a'], hair = ['#2a1a10', '#6b3e1e', '#e8c15a', '#111', '#b5542a', '#ff7bc0'];
  function faceTex(sk, o) { return tex(128, 128, g => { g.fillStyle = sk; g.fillRect(0, 0, 128, 128); g.fillStyle = '#111';
    if (o.sad) { g.beginPath(); g.arc(44, 54, 7, 0, 7); g.arc(84, 54, 7, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#111'; g.beginPath(); g.arc(64, 104, 20, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); return; }
    g.beginPath(); g.ellipse(44, 52, 7, 10, 0, 0, 7); g.ellipse(84, 52, 7, 10, 0, 0, 7); g.fill();
    if (o.moustache) { g.fillRect(36, 74, 56, 12); g.lineWidth = 6; g.strokeStyle = '#111'; g.beginPath(); g.moveTo(48, 98); g.lineTo(80, 98); g.stroke(); return; }
    g.beginPath(); g.moveTo(36, 76); g.quadraticCurveTo(64, 112, 92, 76); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(44, 78, 40, 7); }); }
  function perso(o) {
    o = o || {}; const g = new T.Group(); const sk = o.skin || pick(skin), sh = M(o.shirt || pick(shirt)), pa = M(o.pants || pick(pants)), skm = M(sk);
    const legL = new T.Group(), legR = new T.Group(), armL = new T.Group(), armR = new T.Group();
    legL.position.set(-0.19, 0.8, 0); legR.position.set(0.19, 0.8, 0); armL.position.set(-0.57, 1.55, 0); armR.position.set(0.57, 1.55, 0);
    box(0.37, 0.8, 0.38, pa, 0, -0.4, 0, legL); box(0.37, 0.8, 0.38, pa, 0, -0.4, 0, legR);
    box(0.37, 0.78, 0.38, sh, 0, -0.36, 0, armL); box(0.37, 0.78, 0.38, sh, 0, -0.36, 0, armR);
    g.add(legL, legR, armL, armR); box(0.76, 0.8, 0.38, sh, 0, 1.2, 0, g);
    const head = new T.Group(); head.position.y = 1.6; g.add(head);
    const fOk = new T.MeshLambertMaterial({ map: faceTex(sk, o) }), fSad = new T.MeshLambertMaterial({ map: faceTex(sk, { sad: 1 }) });
    const hm = box(0.56, 0.52, 0.56, [skm, skm, skm, skm, fOk, skm], 0, 0.28, 0, head);
    if (o.cap) { box(0.62, 0.22, 0.62, '#1d3a8a', 0, 0.62, 0, head); box(0.62, 0.05, 0.3, '#1d3a8a', 0, 0.52, 0.4, head); box(0.14, 0.14, 0.02, '#ffd23a', 0, 0.63, 0.32, head); }
    else if (o.hairC) { box(0.6, 0.18, 0.6, o.hairC, 0, 0.62, -0.01, head); box(0.6, 0.3, 0.14, o.hairC, 0, 0.42, -0.24, head); }
    else if (Math.random() < 0.55) { const tc = pick(['#e02f3a', '#2fa8ff', '#3cb95a', '#ffd23a', '#e94c8f']); box(0.6, 0.24, 0.6, tc, 0, 0.64, 0, head); const pom = new T.Mesh(new T.SphereGeometry(0.12, 8, 6), M('#ffffff')); pom.position.y = 0.84; head.add(pom); }
    else { const hc = pick(hair); box(0.6, 0.16, 0.6, hc, 0, 0.6, -0.01, head); box(0.6, 0.34, 0.14, hc, 0, 0.42, -0.24, head); }
    if (o.shades) { box(0.5, 0.12, 0.04, '#0a0a0a', 0, 0.36, 0.3, head); }
    if (o.tie) { box(0.3, 0.7, 0.04, '#ffffff', 0, 1.25, 0.2, g); box(0.12, 0.6, 0.06, o.tie, 0, 1.22, 0.22, g); }
    if (o.foulard !== 0 && Math.random() < 0.5) box(0.8, 0.14, 0.42, pick(['#e02f3a', '#3cb95a', '#ffffff']), 0, 1.56, 0, g);
    S.add(g); return { g, legL, legR, armL, armR, head, hm, fOk, fSad, path: [], speed: 2.6, t: Math.random() * 9, dance: 0, jump: 0 };
  }
  function sprite(lines, size, opts) {
    opts = opts || {}; const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = font(size);
    const lw = Math.max(...lines.map(l => g.measureText(l).width)) + size * 0.8, lh = size * 1.15; c.width = Math.ceil(lw); c.height = Math.ceil(lh * lines.length + size * 0.5);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (opts.bg) { g.fillStyle = opts.bg; g.beginPath(); g.roundRect ? g.roundRect(2, 2, c.width - 4, c.height - 4, size * 0.4) : g.rect(2, 2, c.width - 4, c.height - 4); g.fill(); }
    lines.forEach((l, i) => outlined(g, l, c.width / 2, size * 0.25 + lh * (i + 0.5), size, opts.fill || '#fff', opts.stroke || '#111', opts.lw ?? size / 4.5));
    const t = new T.CanvasTexture(c); if ('colorSpace' in t) t.colorSpace = T.SRGBColorSpace;
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.renderOrder = 10; const k = opts.scale || 0.006; s.scale.set(c.width * k, c.height * k, 1); return s;
  }
  function wrap(txt, n) { const w = txt.split(/\s+/), out = []; let cur = ''; for (const x of w) { if ((cur + ' ' + x).trim().length > n) { if (cur) out.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); } if (cur) out.push(cur); return out.slice(0, 4); }
  // douanier
  const off = window.EMBAUCHE ? perso({ shirt: '#1c1c28', pants: '#14141c', skin: '#e9b48a', hairC: '#1b120c', shades: 1, tie: '#ffc928', foulard: 0 }) : perso({ shirt: '#1d3a8a', pants: '#1d2b55', skin: '#f5c89a', cap: 1, moustache: 1, foulard: 0 }); off.officer = 1;
  D.add(off.g); off.g.position.set(0.25, 0.3, 0.15); off.g.rotation.y = 0; off.g.scale.setScalar(1.15);
  const bulle = sprite(['…'], 90, { bg: '#ffffff', fill: '#111', stroke: '#111', lw: 2, scale: 0.006 }); bulle.position.set(-0.9, 3.25, 0.6); bulle.visible = false; D.add(bulle);
  if (window.EMBAUCHE) {
    // ===== décor de nuit comme la vidéo « Entrevue d'embauche avec DY28 » =====
    const skyC = document.createElement('canvas'); skyC.width = 4; skyC.height = 512; { const g = skyC.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#1a1c5c'); gr.addColorStop(0.55, '#7b5cc9'); gr.addColorStop(0.8, '#ff9fb8'); gr.addColorStop(1, '#ffc2d0'); g.fillStyle = gr; g.fillRect(0, 0, 4, 512); }
    const skyT = new T.CanvasTexture(skyC); if ('colorSpace' in skyT) skyT.colorSpace = T.SRGBColorSpace; S.background = skyT;
    S.fog.color.set('#6a5ab8'); S.fog.near = 30; S.fog.far = 95; hemi.color.set('#c9d6ff'); hemi.groundColor.set('#6a5aa8'); hemi.intensity = 1.05; sun.color.set('#ffd9b0'); sun.intensity = 0.85;
    { const g = new T.BufferGeometry(), p = []; for (let i = 0; i < 260; i++) p.push(rnd(-90, 90), rnd(18, 60), rnd(-120, -70)); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); S.add(new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.35, fog: false }))); }
    D.visible = false;
    const O = new T.Group(); O.position.copy(D.position); O.rotation.y = D.rotation.y; S.add(O);
    O.add(off.g); off.g.position.set(0, 0, -0.1); off.g.scale.setScalar(1.25); O.add(bulle); bulle.position.set(-0.9, 3.4, 0.2);
    const txt = (lines, w, h, bg) => tex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach(([t, sz, y, col, st]) => outlined(g, t, w / 2, y, sz, col, st || '#111', sz / 7)); });
    const deskF = new T.MeshLambertMaterial({ map: txt([['DY28', 120, 95, '#2a1a6e', '#ffffff'], ['RECRUTEUR OFFICIEL', 44, 200, '#c8102e', '#ffffff']], 768, 260, '#ffc928') });
    setRecruteur = n => { n = String(n).toUpperCase().slice(0, 14); deskF.map = txt([[n, n.length > 8 ? 84 : 120, 95, '#2a1a6e', '#ffffff'], ['RECRUTEUR OFFICIEL', 44, 200, '#c8102e', '#ffffff']], 768, 260, '#ffc928'); deskF.needsUpdate = true; };
    const jaune = M('#ffc928');
    box(3.6, 1.45, 1.3, [jaune, jaune, M('#ffd75a'), jaune, deskF, jaune], 0, 0.72, 1.15, O);
    box(3.9, 0.14, 1.55, '#8a5a2b', 0, 1.52, 1.15, O);
    box(0.8, 0.04, 1.0, '#ffffff', -0.9, 1.61, 1.2, O); box(0.8, 0.04, 1.0, '#f3f0e0', -0.75, 1.64, 1.15, O);
    for (let k = 0; k < 7; k++) box(0.75, 0.05, 0.95, k % 2 ? '#ffffff' : '#eef3ff', 1.1 + Math.sin(k) * 0.05, 1.63 + k * 0.05, 1.15, O);
    const tamp = new T.Group(); tamp.position.set(0.55, 1.6, 1.3); O.add(tamp); box(0.14, 0.4, 0.14, '#6b3a1c', 0, 0.3, 0, tamp); box(0.4, 0.14, 0.4, '#c8102e', 0, 0.07, 0, tamp);
    box(1.6, 2.7, 0.3, '#7a1020', 0, 1.6, -0.9, O);                                  // chaise
    for (const sx of [-2.6, 2.6]) for (let k = 0; k < 12; k++) box(0.45, 0.42, 0.45, k % 2 ? '#ffffff' : '#ff2d55', sx, 0.21 + k * 0.42, -1.2, O);   // poteaux sucre d'orge
    const signM = new T.MeshBasicMaterial({ map: txt([["BUREAU D'EMBAUCHE", 92, 82, '#ffd23f'], ['VILLE DE SAINT-TABARNOUCHE', 44, 172, '#ffffff']], 1024, 220, '#1d3fbf') });
    const bl = M('#1d3fbf'); box(3.9, 0.85, 0.22, [bl, bl, bl, bl, signM, bl], 0.4, 4.3, -1.2, O);
    for (let i = 0; i <= 18; i++) { const m = new T.Mesh(new T.SphereGeometry(0.1, 8, 6), new T.MeshBasicMaterial({ color: bulbC[i % 6] })); m.position.set(-1.55 + i * 3.9 / 18, 4.82 - Math.sin(i / 18 * Math.PI) * 0.06, -1.05); O.add(m); bulbs.push(m); }
    const tapis = new T.Mesh(new T.PlaneGeometry(1.6, 14), M('#d8102e')); tapis.rotation.x = -Math.PI / 2; tapis.position.set(1.0, 0.04, -8); S.add(tapis);
    // grand sapin illuminé derrière le bureau
    const gsT = sapin(3.0, -9.5, 2.3); for (let i = 0; i < 22; i++) { const b = new T.Mesh(new T.SphereGeometry(0.11, 8, 6), new T.MeshBasicMaterial({ color: bulbC[i % 6] })); const y = 1.0 + (i % 11) * 0.27; const r = 1.25 - (y - 1.0) * 0.36; const a = i * 2.4; b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); gsT.add(b); bulbs.push(b); }
    const st2 = new T.Mesh(new T.OctahedronGeometry(0.4), new T.MeshBasicMaterial({ color: '#ffd23a' })); st2.position.y = 3.8; gsT.add(st2);
    // grande roue
    const wheel = new T.Group(); wheel.position.set(-15, 15, -48); S.add(wheel); api_wheel = wheel;
    const rim = new T.Mesh(new T.TorusGeometry(8, 0.28, 8, 48), new T.MeshBasicMaterial({ color: '#ff7ad9' })); wheel.add(rim);
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; const sp = new T.Mesh(new T.BoxGeometry(0.16, 8, 0.16), new T.MeshBasicMaterial({ color: '#ffffff' })); sp.position.set(Math.cos(a) * 4, Math.sin(a) * 4, 0); sp.rotation.z = a + Math.PI / 2; wheel.add(sp);
      const cab = new T.Mesh(new T.SphereGeometry(0.6, 10, 8), new T.MeshBasicMaterial({ color: bulbC[i % 5] })); cab.position.set(Math.cos(a) * 8, Math.sin(a) * 8, 0); wheel.add(cab); }
    box(0.5, 15, 0.5, '#26284a', -16.8, 7.5, -48); box(0.5, 15, 0.5, '#26284a', -13.2, 7.5, -48);
    // maisons colorées éclairées
    const WALL = ['#ff9ec4', '#8fe3c8', '#ffd36e', '#b9a3ff', '#8cc8ff', '#ff9f7a'], ROOF = ['#2d3a8c', '#d8264b', '#2d8c5a', '#8a2bd8'];
    const win = new T.MeshBasicMaterial({ color: '#ffd77a' });
    [[-9, -8, 0.6], [9.5, -14, -0.5], [-10, -18, 0.3], [-4.5, -24, 0.1], [8, -24, -0.2], [12, -6, -0.9]].forEach(([x, z, ry], i) => {
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); const h = 2.6 + (i % 3) * 0.7;
      box(3.4, h, 3, WALL[i % 6], 0, h / 2, 0, g); const r = new T.Mesh(new T.ConeGeometry(2.7, 1.6, 4), M(ROOF[i % 4])); r.rotation.y = Math.PI / 4; r.position.y = h + 0.8; r.scale.set(1, 1, 0.88); g.add(r);
      box(0.7, 1.2, 0.1, '#6b3a1c', 0, 0.6, 1.52, g); for (const sx of [-1.1, 1.1]) { box(0.7, 0.65, 0.08, '#ffffff', sx, 1.2, 1.52, g); const w = new T.Mesh(new T.PlaneGeometry(0.58, 0.52), win); w.position.set(sx, 1.2, 1.57); g.add(w); }
      for (let k = 0; k <= 8; k++) { const m = new T.Mesh(new T.SphereGeometry(0.08, 6, 5), new T.MeshBasicMaterial({ color: bulbC[k % 6] })); m.position.set(-1.7 + k * 3.4 / 8, h - Math.sin(k / 8 * Math.PI) * 0.15, 1.55); g.add(m); bulbs.push(m); } });
  }
  // prison
  const PR = new T.Group(); PR.position.set(-5.6, 0, -8); PR.rotation.y = 0.55; S.add(PR);
  box(3.4, 0.2, 2.6, '#8a8f99', 0, 0.1, 0, PR); box(3.4, 2.6, 0.2, '#9aa0aa', 0, 1.3, -1.3, PR); box(0.2, 2.6, 2.6, '#9aa0aa', -1.7, 1.3, 0, PR); box(0.2, 2.6, 2.6, '#9aa0aa', 1.7, 1.3, 0, PR); box(3.6, 0.25, 2.8, '#ffffff', 0, 2.7, 0, PR);
  for (let x = -1.55; x <= 1.56; x += 0.31) box(0.07, 2.5, 0.07, '#222', x, 1.3, 1.28, PR);
  const prT = tex(512, 128, (g, w, h) => { g.fillStyle = '#e02f3a'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; outlined(g, 'PRISON', w / 2, h / 2 + 4, 84, '#fff', '#111', 12); });
  const prS = new T.Mesh(new T.PlaneGeometry(2.4, 0.6), new T.MeshBasicMaterial({ map: prT })); prS.position.set(0, 3.2, 1.3); PR.add(prS);
  const prisonniers = []; const cellSpot = i => PR.localToWorld(new T.Vector3(-1.1 + (i % 4) * 0.72, 0, -0.5 + Math.floor(i / 4) * 0.6)); const door = () => PR.localToWorld(new T.Vector3(0, 0, 2.2));
  // ---------- bus ----------
  const bus = new T.Group(); bus.visible = false; S.add(bus);
  const busWin = tex(512, 128, (g, w, h) => { g.fillStyle = '#7b3cff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = '#bfe9ff'; g.fillRect(16 + i * 82, 18, 66, 58); } g.fillStyle = '#ffd23a'; g.fillRect(0, 96, w, 14); });
  const busM = M('#7b3cff'); box(2.6, 2.7, 7.5, [new T.MeshLambertMaterial({ map: busWin }), new T.MeshLambertMaterial({ map: busWin }), busM, busM, busM, busM], 0, 1.75, 0, bus);
  const busF = tex(256, 256, (g, w, h) => { g.fillStyle = '#7b3cff'; g.fillRect(0, 0, w, h); g.fillStyle = '#bfe9ff'; g.fillRect(20, 20, 216, 110); g.fillStyle = '#fff6a8'; g.beginPath(); g.arc(46, 200, 22, 0, 7); g.arc(210, 200, 22, 0, 7); g.fill(); g.textAlign = 'center'; outlined(g, 'SAINT-T', 128, 170, 34, '#ffd23a', '#111', 6); });
  const bf = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: busF })); bf.position.set(0, 1.75, 3.76); bus.add(bf);
  for (const [x, z] of [[-1.3, 2.4], [1.3, 2.4], [-1.3, -2.4], [1.3, -2.4]]) { const w = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 0.3, 16), M('#222')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.5, z); bus.add(w); }
  let busAnim = null;
  // ---------- tsunami / nuke ----------
  const waveT = tex(256, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.15, '#7fd6ff'); gr.addColorStop(1, '#1560c9'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const wave = new T.Mesh(new T.BoxGeometry(60, 9, 3), new T.MeshLambertMaterial({ map: waveT, transparent: true, opacity: 0.85 })); wave.visible = false; S.add(wave); let waveT0 = 0;
  const boom = new T.Group(); boom.position.set(0, 0, -55); boom.visible = false; S.add(boom);
  const fire = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({ color: '#ff8a1f', transparent: true, fog: false }));
  const stem = new T.Mesh(new T.CylinderGeometry(0.6, 1.2, 1, 14), new T.MeshBasicMaterial({ color: '#ffb347', transparent: true, fog: false })); boom.add(fire, stem); let nukeT = 0, shakeT = 0;
  // ---------- foule ----------
  const chars = new Map(), partants = new Set(); const FRONT = new T.Vector3(1.25, 0, -2.0);
  const slot = i => new T.Vector3(0.7 - (i % 2) * 0.7, 0, -7.2 - 1.3 * i);
  function getC(p) { let c = chars.get(p.user); if (!c) { c = perso(); c.g.position.set(rnd(-1, 2), 0, -40); c.id = p.user; const tag = sprite(['@' + String(p.user).slice(0, 18)], 44, { scale: 0.0046 }); tag.position.y = 2.5; c.g.add(tag); chars.set(p.user, c); } return c; }
  function arrive(c, max) { return new Promise(r => { const t0 = performance.now(); (function chk() { if (!c.path.length || performance.now() - t0 > (max || 7000)) { if (c.path.length) { c.g.position.copy(c.path[c.path.length - 1]); c.path = []; } r(); } else setTimeout(chk, 80); })(); }); }
  const api = {};
  api.sync = (queue, current) => { const keep = new Set(); queue.slice(0, 12).forEach((p, i) => { const c = getC(p); keep.add(p.user); c.path = [slot(i + 1)]; c.faceTarget = FRONT; }); if (current) keep.add(current.user);
    for (const [id, c] of chars) if (!keep.has(id)) { S.remove(c.g); chars.delete(id); } };
  api.vers = async p => { const c = getC(p); c.path = [FRONT.clone()]; await arrive(c, 7000); c.faceTarget = new T.Vector3(3.4, 0, -2.6); bulle.visible = true; };
  api.parle = (p, txt) => { const c = getC(p); if (c.bubble) c.g.remove(c.bubble); c.bubble = sprite(wrap(txt, 22), 50, { scale: 0.0056 }); c.bubble.position.y = 3.1; c.g.add(c.bubble); };
  function quitte(p) { const c = chars.get(p.user); if (!c) return null; chars.delete(p.user); partants.add(c); if (c.bubble) setTimeout(() => { c.g.remove(c.bubble); }, 1800); return c; }
  api.verdict = (p, kind) => { const c = quitte(p); bulle.visible = false; carAnim = { phase: kind === 'approved' ? 'passe' : 'recule', t: 0 }; if (kind === 'approved') { barOpen = 1; barT = 3.2; } lampV.material.color.set(kind === 'prison' ? '#ff9a1f' : kind === 'approved' ? '#2bff6a' : '#ff2b2b'); setTimeout(() => lampV.material.color.set('#555'), 2600); off.stamp = 1; setTimeout(() => off.stamp = 0, 450);
    if (!c) return;
    if (kind === 'approved') { c.jump = 1.6; c.dance = 1.2; setTimeout(() => { c.speed = 3.2; c.path = [new T.Vector3(0.4, 0, 1.5), new T.Vector3(rnd(-3, 2), 0, 26)]; setTimeout(() => { S.remove(c.g); partants.delete(c); }, 7000); }, 1100); }
    else if (kind === 'prison') { c.hm.material[4] = c.fSad; c.shake = 1; setTimeout(() => { c.speed = 3.4; c.path = [door(), cellSpot(prisonniers.length % 8)]; prisonniers.push(c); if (prisonniers.length > 8) { const q = prisonniers.shift(); q.path = [door(), new T.Vector3(-14, 0, -20)]; setTimeout(() => { S.remove(q.g); partants.delete(q); }, 6000); } setTimeout(() => c.faceTarget = new T.Vector3(c.g.position.x + 1, 0, 10), 5000); }, 900); }
    else { c.hm.material[4] = c.fSad; c.shake = 1.2; setTimeout(() => { c.speed = 2.6; c.path = [new T.Vector3(-2.5, 0, -4), new T.Vector3(-2.8, 0, -45)]; setTimeout(() => { S.remove(c.g); partants.delete(c); }, 9000); }, 1300); }
  };
  api.compteur = n => drawNum(n);
  api.recruteur = n => setRecruteur(n);
  api.retire = p => { const c = quitte(p); if (c) { c.path = [new T.Vector3(-2.8, 0, -45)]; setTimeout(() => { S.remove(c.g); partants.delete(c); }, 8000); } };
  api.bus = () => { bus.visible = true; bus.position.set(-2.1, 0, -75); busAnim = { phase: 0, t: 0 }; };
  api.tsunami = () => { wave.visible = true; wave.position.set(0, 4, -70); waveT0 = 4.2; shakeT = 1; };
  api.nuke = () => { nukeT = 7; boom.visible = true; shakeT = 2.5; for (const c of [...chars.values()]) c.fly = { vy: rnd(6, 11), vx: rnd(-3, 3), vz: rnd(-3, 3), spin: rnd(-8, 8) }; };
  api.fete = () => { for (const c of [off, ...chars.values()]) { c.dance = 4; c.jump = 1; } };
  // ---------- neige ----------
  const SN = 1400, sg = new T.BufferGeometry(), sp = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { sp[i * 3] = rnd(-25, 25); sp[i * 3 + 1] = rnd(0, 20); sp[i * 3 + 2] = rnd(-50, 16); }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3)); S.add(new T.Points(sg, new T.PointsMaterial({ color: '#fff', size: 0.12 })));
  // ---------- boucle ----------
  const clock = new T.Clock(), tmp = new T.Vector3();
  function anim(c, dt) {
    c.t += dt; let moving = false;
    if (c.path.length) { tmp.copy(c.path[0]).sub(c.g.position); tmp.y = 0; const d = tmp.length(); if (d < 0.08) c.path.shift(); else { moving = true; tmp.normalize().multiplyScalar(Math.min(d, c.speed * dt)); c.g.position.add(tmp); c.face = Math.atan2(tmp.x, tmp.z); } }
    else if (c.faceTarget) c.face = Math.atan2(c.faceTarget.x - c.g.position.x, c.faceTarget.z - c.g.position.z);
    if (c.face !== undefined && !c.officer) { let a = c.face - c.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); c.g.rotation.y += a * Math.min(1, dt * 10); }
    const sw = moving ? Math.sin(c.t * 9) * 0.7 : 0;
    c.legL.rotation.x = sw; c.legR.rotation.x = -sw; c.armL.rotation.x = -sw; c.armR.rotation.x = sw; c.armL.rotation.z = 0; c.armR.rotation.z = 0;
    if (c.dance > 0) { c.dance -= dt; c.armL.rotation.z = -2.6 + Math.sin(c.t * 12) * 0.4; c.armR.rotation.z = 2.6 - Math.sin(c.t * 12) * 0.4; }
    if (c.officer) { c.armR.rotation.x = c.stamp ? -1.9 : -0.5; c.armL.rotation.x = -0.5; c.head.rotation.y = Math.sin(c.t * 0.7) * 0.2; }
    let y = c.officer ? 0.25 : 0; if (c.jump > 0) { c.jump -= dt; y += Math.abs(Math.sin(c.jump * 6)) * 0.55; }
    if (c.shake > 0) { c.shake -= dt; c.head.rotation.y = Math.sin(c.t * 22) * 0.5; } else if (!c.officer) c.head.rotation.y = 0;
    if (c.fly) { const f = c.fly; f.vy -= 14 * dt; c.g.position.x += f.vx * dt; c.g.position.z += f.vz * dt; c.flyY = (c.flyY || 0) + f.vy * dt; c.g.rotation.x += f.spin * dt; if (c.flyY <= 0 && f.vy < 0) { c.flyY = 0; c.g.rotation.x = 0; delete c.fly; } }
    c.g.position.y = y + (c.flyY || 0);
  }
  function loop() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    anim(off, dt); for (const c of chars.values()) anim(c, dt); for (const c of partants) anim(c, dt);
    const a = sg.attributes.position.array; for (let i = 0; i < SN; i++) { a[i * 3 + 1] -= dt * 1.3; a[i * 3] += Math.sin(t + i) * dt * 0.2; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 20; } sg.attributes.position.needsUpdate = true;
    bulbs.forEach((b, i) => b.material.color.set(bulbC[(i + Math.floor(t * 3)) % 6]));
    star.rotation.y += dt; if (api_wheel) api_wheel.rotation.z = t * 0.12;
    // barrière
    if (barT > 0) { barT -= dt; if (barT <= 0) barOpen = 0; }
    BAR.rotation.z += ((barOpen ? -1.35 : 0) - BAR.rotation.z) * Math.min(1, dt * 5);
    // voiture
    if (carAnim) { const k = carAnim; k.t = (k.t || 0) + dt;
      if (k.phase === 'passe') { if (k.t > 0.6) car.position.z += dt * 14; if (car.position.z > 30) nouvelleVoiture(); }
      else if (k.phase === 'recule') { if (k.t > 0.8) { car.position.z -= dt * 10; car.position.x -= dt * 0.4; } if (car.position.z < -40) nouvelleVoiture(); }
      else if (k.phase === 'arrive') { car.position.z += Math.min(dt * 16, CAR_SPOT.z - car.position.z); car.position.x = CAR_SPOT.x; if (car.position.z >= CAR_SPOT.z - 0.01) carAnim = null; } }
    // bus
    if (busAnim) { const b = busAnim; b.t += dt; if (b.phase === 0) { bus.position.z += dt * 22; if (bus.position.z >= -14) { b.phase = 1; b.t = 0; } } else if (b.phase === 1) { if (b.t > 3) b.phase = 2; } else { bus.position.z += dt * 24; bus.position.x += dt * -0.6; if (bus.position.z > 30) { bus.visible = false; busAnim = null; } } }
    // tsunami
    if (waveT0 > 0) { waveT0 -= dt; wave.position.z += dt * 24; wave.position.y = 4 + Math.sin(t * 6) * 0.3; for (const c of chars.values()) if (!c.fly && Math.abs(c.g.position.z - wave.position.z) < 2) c.fly = { vy: rnd(7, 11), vx: rnd(-2, 2), vz: 6, spin: rnd(-6, 6) }; if (waveT0 <= 0) wave.visible = false; }
    // nuke
    if (nukeT > 0) { nukeT -= dt; const k = 7 - nukeT; const r = Math.min(8, k * 6); fire.scale.setScalar(r); fire.position.y = 4 + Math.min(10, k * 5); stem.scale.set(r / 4, fire.position.y, r / 4); stem.position.y = fire.position.y / 2; const o = nukeT < 2 ? nukeT / 2 : 1; fire.material.opacity = o; stem.material.opacity = o; if (nukeT <= 0) boom.visible = false; }
    cam.position.set(camBase.x + Math.sin(t * 0.25) * 0.3, camBase.y + Math.sin(t * 0.4) * 0.06, camBase.z);
    if (shakeT > 0) { shakeT -= dt; cam.position.x += (Math.random() - .5) * 0.35; cam.position.y += (Math.random() - .5) * 0.35; }
    cam.lookAt(curLook); R.render(S, cam); requestAnimationFrame(loop);
  }
  loop();
  return api;
};
