/* Scène 3D du Chef en tabarnouche (three.js local, sans internet)
   Chef Ti-Guy, la foule de villageois en tuques, la table, l'assiette, la cloche et la bouffe.
   API : C3.expr('neutre'|'goute'|'content'|'fache'|'furax'|'tel'), C3.colere(0-100), C3.parle(ms, force)
         C3.cloche(true/false), C3.plat(['🌮','🍗'], sauce), C3.lancer(['🍝',…]), C3.foule('joie'|'peur'|'normal'), C3.toque('TI-GUY') */
'use strict';
const C3 = (() => {
  const Q3 = new URLSearchParams(location.search);
  const canvas = document.getElementById('gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: Q3.has('film') });
  const basse = Q3.get('qualite') === 'basse';
  renderer.setPixelRatio(basse ? 0.75 : Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1080 / 1000, 0.1, 60);
  camera.position.set(0, 2.75, 8.8);
  camera.lookAt(0, 2.4, 0);
  function taille() { renderer.setSize(canvas.clientWidth || 1080, canvas.clientHeight || 1000, false); }
  taille(); addEventListener('resize', taille);

  // Lumières : clé chaude, contre-jour violet, ciel/sol
  scene.add(new THREE.HemisphereLight(0xfff1e0, 0x4a2a6a, 1.25));
  const cle = new THREE.DirectionalLight(0xffe2c0, 2.2); cle.position.set(3, 6, 7); scene.add(cle);
  const rim = new THREE.DirectionalLight(0xb48cff, 1.6); rim.position.set(-4, 4, -5); scene.add(rim);
  const rim2 = new THREE.DirectionalLight(0xffb070, 0.9); rim2.position.set(5, 2, -3); scene.add(rim2);

  const M = (color, rough = 0.55, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  const SEG = basse ? 18 : 32;
  const sphere = (r, mat, seg = SEG) => new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
  const capsule = (r, l, mat) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, SEG), mat);

  // Texture émoji (pour la bouffe)
  const cacheTex = {};
  function texEmoji(e) {
    if (cacheTex[e]) return cacheTex[e];
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '200px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    x.fillText(e, 128, 140);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return (cacheTex[e] = t);
  }
  const sprite = (e, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEmoji(e), transparent: true, depthWrite: false })); sp.scale.set(s, s, s); return sp; };

  // ---------- Table ----------
  const damier = document.createElement('canvas'); damier.width = damier.height = 256;
  { const x = damier.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f4f1ea' : '#d8262f'; x.fillRect(i * 32, j * 32, 32, 32); } }
  const tDamier = new THREE.CanvasTexture(damier); tDamier.colorSpace = THREE.SRGBColorSpace; tDamier.wrapS = tDamier.wrapT = THREE.RepeatWrapping; tDamier.repeat.set(4, 1.6);
  const table = new THREE.Mesh(new THREE.BoxGeometry(9, 0.12, 2.6), M(0xffffff, 0.8, { map: tDamier }));
  table.position.set(0, 1.0, 1.25); scene.add(table);
  const tDamier2 = tDamier.clone(); tDamier2.repeat.set(5, 0.6); tDamier2.needsUpdate = true;
  const nappe = new THREE.Mesh(new THREE.BoxGeometry(9, 1.2, 0.05), M(0xffffff, 0.85, { map: tDamier2 }));
  nappe.position.set(0, 0.4, 2.55); scene.add(nappe);
  // poivrier / salière
  [[-2.2, 0x6b3b1f], [-1.85, 0xf4f4f4], [2.3, 0x6b3b1f]].forEach(([x, c]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.5, 16), M(c, 0.4)); p.position.set(x, 1.31, 1.4); scene.add(p); const t = sphere(0.11, M(c, 0.4), 12); t.position.set(x, 1.58, 1.4); scene.add(t); });
  // petite cloche de comptoir dorée
  const ding = new THREE.Group(); ding.position.set(2.0, 1.06, 1.7); scene.add(ding);
  { const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(0xffc21a, 0.25, { metalness: 0.8 })); ding.add(b); const k = sphere(0.05, M(0x333333, 0.3), 10); k.position.y = 0.24; ding.add(k); }

  // ---------- Assiette, bouffe, cloche ----------
  const assiette = new THREE.Group(); assiette.position.set(0, 1.07, 1.45); scene.add(assiette);
  const plateau = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.07, 48), M(0xffffff, 0.25)); assiette.add(plateau);
  const rebord = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.05, 10, 48), M(0xe8e8f2, 0.25)); rebord.rotation.x = Math.PI / 2; rebord.position.y = 0.05; assiette.add(rebord);
  const sauce = sphere(0.55, M(0x6b3410, 0.3)); sauce.scale.set(1, 0.12, 0.8); sauce.position.y = 0.06; sauce.visible = false; assiette.add(sauce);
  const bouffe = new THREE.Group(); bouffe.position.y = 0.45; assiette.add(bouffe);
  const cloche = new THREE.Group(); assiette.add(cloche);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.92, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M(0xdfe3ee, 0.18, { metalness: 0.85 }));
  dome.scale.y = 0.85; dome.position.y = 0.04; cloche.add(dome);
  const poignee = sphere(0.12, M(0xffc21a, 0.25, { metalness: 0.8 }), 16); poignee.position.y = 0.86; cloche.add(poignee);

  // ---------- Chef Ti-Guy ----------
  const peauBase = new THREE.Color(0xf3c39c), peauRouge = new THREE.Color(0xe63a2a);
  const mPeau = M(0xf3c39c, 0.6), mBlanc = M(0xfbfbfb, 0.7), mRouge = M(0xd62828, 0.6), mBrun = M(0x3b2210, 0.7), mNoir = M(0x111111, 0.3);
  const chef = new THREE.Group(); scene.add(chef);
  const corps = new THREE.Group(); chef.add(corps);
  const torse = capsule(0.78, 0.9, mBlanc); torse.position.y = 1.15; torse.scale.set(1, 1, 0.8); corps.add(torse);
  // boutons
  [[-0.22, 1.35], [0.22, 1.35], [-0.22, 1.0], [0.22, 1.0]].forEach(([x, y]) => { const b = sphere(0.06, mNoir, 10); b.position.set(x, y, 0.62); corps.add(b); });
  const foulard = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 12, 32), mRouge); foulard.rotation.x = Math.PI / 2; foulard.position.y = 1.92; corps.add(foulard);
  const noeud = sphere(0.16, mRouge, 16); noeud.scale.set(1.3, 0.8, 0.7); noeud.position.set(0, 1.82, 0.43); corps.add(noeud);
  // tête
  const tete = new THREE.Group(); tete.position.y = 2.62; corps.add(tete);
  const cou = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.4, 16), mPeau); cou.position.y = -0.5; tete.add(cou);
  const crane = sphere(0.66, mPeau); crane.scale.set(1, 1.02, 0.95); tete.add(crane);
  [-1, 1].forEach((s) => { const o = sphere(0.15, mPeau, 16); o.scale.set(0.6, 1, 0.8); o.position.set(s * 0.65, 0.02, 0); tete.add(o); });
  const nez = sphere(0.17, M(0xeea98a, 0.5), 20); nez.position.set(0, -0.05, 0.66); tete.add(nez);
  const joues = [-1, 1].map((s) => { const j = sphere(0.14, M(0xff8a8a, 0.6, { transparent: true, opacity: 0.0 }), 14); j.scale.z = 0.3; j.position.set(s * 0.38, -0.12, 0.55); tete.add(j); return j; });
  const yeux = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.24, 0.15, 0.56); tete.add(g);
    const blanc = sphere(0.13, M(0xffffff, 0.2), 20); blanc.scale.z = 0.55; g.add(blanc);
    const pup = sphere(0.065, mNoir, 14); pup.position.z = 0.06; g.add(pup);
    const reflet = sphere(0.02, M(0xffffff, 0.1, { emissive: 0xffffff, emissiveIntensity: 1 }), 8); reflet.position.set(0.025, 0.03, 0.11); g.add(reflet);
    return g;
  });
  const sourcils = [-1, 1].map((s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.075, 0.08), mBrun); b.position.set(s * 0.25, 0.37, 0.58); tete.add(b); return b; });
  const moustache = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.17, -0.21, 0.6); g.rotation.z = s * -0.25; tete.add(g);
    const m = sphere(0.14, mBrun, 18); m.scale.set(1.5, 0.55, 0.6); g.add(m);
    const bout = sphere(0.07, mBrun, 12); bout.position.set(s * 0.22, 0.06, -0.02); g.add(bout);
    return g;
  });
  const bouche = new THREE.Group(); bouche.position.set(0, -0.38, 0.57); tete.add(bouche);
  const levre = sphere(0.14, M(0x5a0f12, 0.5), 18); levre.scale.set(1.3, 0.25, 0.4); bouche.add(levre);
  const dents = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.05, 0.05), M(0xffffff, 0.3)); dents.position.set(0, 0.03, 0.03); bouche.add(dents);
  const langue = sphere(0.07, M(0xd9535f, 0.5), 12); langue.scale.set(1.3, 0.5, 0.6); langue.position.set(0, -0.025, 0.02); bouche.add(langue);
  // toque
  const toque = new THREE.Group(); toque.position.y = 0.55; tete.add(toque);
  const bande = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.38, 32, 1, true), mBlanc); bande.position.y = 0.12; toque.add(bande);
  [[0, 0.62, 0, 0.5], [-0.33, 0.52, 0.12, 0.36], [0.33, 0.52, 0.12, 0.36], [-0.2, 0.55, -0.25, 0.38], [0.2, 0.55, -0.25, 0.38], [0, 0.5, 0.3, 0.34], [0, 0.88, 0, 0.36]].forEach(([x, y, z, r]) => { const p = sphere(r, mBlanc); p.position.set(x, y, z); toque.add(p); });
  const nomCan = document.createElement('canvas'); nomCan.width = 512; nomCan.height = 96;
  const tNom = new THREE.CanvasTexture(nomCan); tNom.colorSpace = THREE.SRGBColorSpace;
  const nomPlan = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.18), new THREE.MeshBasicMaterial({ map: tNom, transparent: true }));
  nomPlan.position.set(0, 0.12, 0.585); toque.add(nomPlan);
  function toqueNom(t) {
    const x = nomCan.getContext('2d'); x.clearRect(0, 0, 512, 96);
    x.font = '900 70px Nunito, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let f = 70; while (x.measureText(t).width > 490 && f > 30) { f -= 4; x.font = `900 ${f}px Nunito, system-ui, sans-serif`; }
    x.fillStyle = '#d62828'; x.fillText(t, 256, 52); tNom.needsUpdate = true;
  }
  toqueNom('TI-GUY');
  // bras
  function bras(s) {
    const epaule = new THREE.Group(); epaule.position.set(s * 0.78, 1.62, 0); corps.add(epaule);
    const haut = capsule(0.2, 0.55, mBlanc); haut.position.y = -0.38; epaule.add(haut);
    const coude = new THREE.Group(); coude.position.y = -0.72; epaule.add(coude);
    const avant = capsule(0.18, 0.5, mBlanc); avant.position.y = -0.3; coude.add(avant);
    const main = sphere(0.18, mPeau, 16); main.position.y = -0.66; coude.add(main);
    epaule.rotation.z = s * 0.35; coude.rotation.x = -1.2;
    return { epaule, coude, main };
  }
  const brasD = bras(1), brasG = bras(-1);
  const cuillere = new THREE.Group(); cuillere.position.set(0, -0.66, 0.05); brasD.coude.add(cuillere);
  { const manche = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 8), M(0xc0c4d0, 0.25, { metalness: 0.9 })); manche.position.y = 0.3; cuillere.add(manche);
    const creux = sphere(0.1, M(0xd0d4e0, 0.2, { metalness: 0.9 }), 14); creux.scale.set(0.8, 1.2, 0.4); creux.position.y = 0.74; cuillere.add(creux); }
  const tel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.06), M(0x222233, 0.3)); tel.position.set(0, -0.72, 0.12); tel.visible = false; brasG.coude.add(tel);
  // vapeur
  const vapeurs = [];
  const mVap = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
  for (let i = 0; i < 10; i++) { const v = sphere(0.12, mVap.clone(), 10); v.visible = false; v.userData = { s: i % 2 ? 1 : -1, ph: i / 10 }; chef.add(v); vapeurs.push(v); }

  // ---------- Foule de villageois ----------
  const peaux = [0xf3c39c, 0xe0a77a, 0xa86b45, 0x6b4229, 0xf2d2b6, 0xc88a5e];
  const tuques = [0xd62828, 0x1d6fd6, 0x1faa4b, 0xffcf33, 0xff7ae0, 0x7b3fe4, 0xff8a00];
  const manteaux = [0x2a4fa8, 0x8a1f3d, 0x1f7a5a, 0x6a3fb0, 0xc45a12, 0x2f2f40, 0xb02a2a];
  const foule = [];
  const places = [[-3.3, -1.4], [-2.2, -2.1], [-1.2, -2.6], [1.2, -2.6], [2.2, -2.1], [3.3, -1.4], [-4.1, -0.3], [4.1, -0.3], [-2.7, -0.5], [2.7, -0.5], [-0.0, -3.4], [-3.6, -3.0], [3.6, -3.0]];
  places.forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const s = 0.82 + (i % 3) * 0.06; g.scale.setScalar(s);
    const corpsV = capsule(0.5, 0.8, M(manteaux[i % 7], 0.75)); corpsV.position.y = 1.1; g.add(corpsV);
    const t = new THREE.Group(); t.position.y = 2.15; g.add(t);
    const tt = sphere(0.48, M(peaux[i % 6], 0.6)); t.add(tt);
    const tq = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(tuques[i % 7], 0.8)); tq.position.y = 0.08; tq.scale.y = 1.15; t.add(tq);
    const rb = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.09, 10, 24), M(0xffffff, 0.9)); rb.rotation.x = Math.PI / 2; rb.position.y = 0.1; t.add(rb);
    const pp = sphere(0.14, M(0xffffff, 0.95), 12); pp.position.y = 0.72; t.add(pp);
    [-1, 1].forEach((k) => { const e = sphere(0.06, mNoir, 10); e.position.set(k * 0.16, -0.02, 0.43); t.add(e); });
    const b = sphere(0.09, M(0x5a0f12, 0.5), 12); b.scale.set(1.4, 0.35, 0.5); b.position.set(0, -0.2, 0.43); t.add(b);
    foule.push({ g, t, b, ph: i * 1.7, y0: 0 });
  });

  // ---------- État d'animation ----------
  let expr = 'neutre', colereV = 0, parleFin = 0, parleForce = 1, humeurFoule = 'normal', humeurFin = 0;
  let clocheCible = 0, clocheV = 0, bouffeCible = 0, bouffeV = 0;
  let amplitude = null;      // fonction qui retourne le volume de la voix (0-1) si dispo
  const projectiles = [];
  const clock = new THREE.Clock();
  const L = (a, b, k) => a + (b - a) * k;

  function plat(emojis, avecSauce) {
    while (bouffe.children.length) bouffe.remove(bouffe.children[0]);
    const pos = [[0, 0.05, 0.25, 1.15], [-0.42, -0.07, 0.1, 0.85], [0.42, -0.05, 0.05, 0.8]];
    emojis.slice(0, 3).forEach((e, i) => { const sp = sprite(e, pos[i][3]); sp.position.set(pos[i][0], pos[i][1], pos[i][2]); bouffe.add(sp); });
    sauce.visible = !!avecSauce;
  }
  function lancer(emojis) {
    for (let i = 0; i < 18; i++) {
      const sp = sprite(emojis[i % emojis.length], 0.7);
      sp.position.set((Math.random() - 0.5) * 1.2, 1.6, 1.4);
      scene.add(sp);
      projectiles.push({ sp, v: new THREE.Vector3((Math.random() - 0.5) * 9, 5 + Math.random() * 5, 2 + Math.random() * 5), r: (Math.random() - 0.5) * 10, vie: 2.2 });
    }
  }

  let derniere = 0;
  const FPS = basse ? 24 : 30;
  function boucle(now) {
    requestAnimationFrame(boucle);
    if (now - derniere < 1000 / FPS - 2) return;
    derniere = now;
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    const k = 1 - Math.pow(0.001, dt);       // lissage
    const fache = expr === 'fache' || expr === 'furax';
    const rougeur = Math.min(1, colereV / 100 * 0.8 + (expr === 'furax' ? 0.6 : expr === 'fache' ? 0.25 : 0));
    mPeau.color.copy(peauBase).lerp(peauRouge, rougeur);
    // respiration / posture
    corps.position.y = Math.sin(t * 2) * 0.02;
    corps.rotation.z = expr === 'furax' ? Math.sin(t * 40) * 0.03 : Math.sin(t * 0.8) * 0.02;
    const parle = performance.now() < parleFin;
    let ouv = 0;
    if (parle) ouv = amplitude ? Math.min(1, amplitude() * 3.2) : (0.35 + 0.65 * Math.abs(Math.sin(t * 17)) * Math.abs(Math.sin(t * 5.3)));
    if (parle) ouv = Math.max(ouv, 0.08) * parleForce;
    const hurle = parle && fache;
    tete.rotation.x = L(tete.rotation.x, hurle ? -0.12 + ouv * 0.12 : expr === 'goute' ? 0.1 : 0, k * 0.6);
    tete.position.z = L(tete.position.z, hurle ? 0.25 : 0, k * 0.5);
    tete.rotation.y = L(tete.rotation.y, expr === 'goute' ? 0 : Math.sin(t * 0.6) * 0.15, k * 0.3);
    if (hurle) { tete.position.x = Math.sin(t * 50) * 0.025 * ouv; } else tete.position.x = 0;
    // bouche
    const ouvCible = parle ? ouv : expr === 'content' ? 0.35 : expr === 'furax' ? 0.6 : expr === 'goute' ? 0.12 : 0.05;
    levre.scale.y = L(levre.scale.y, 0.2 + ouvCible * 1.3, 0.5);
    levre.scale.x = L(levre.scale.x, 1.3 + (fache ? 0.35 : 0) + (expr === 'content' ? 0.3 : 0), 0.3);
    dents.visible = fache || expr === 'content';
    dents.position.y = 0.03 + levre.scale.y * 0.05;
    bouche.rotation.z = 0;
    // yeux
    const ferme = expr === 'goute';
    const cligne = (t % 4) < 0.12;
    yeux.forEach((y, i) => { y.scale.y = L(y.scale.y, ferme || cligne ? 0.12 : fache ? 0.75 : expr === 'content' ? 0.85 : 1, 0.5); y.scale.x = fache ? 1.1 : 1; });
    // sourcils
    sourcils.forEach((s, i) => {
      const sg = i === 0 ? 1 : -1;
      const rot = fache ? sg * -0.45 : expr === 'content' ? sg * 0.15 : expr === 'goute' ? sg * 0.2 : 0;
      s.rotation.z = L(s.rotation.z, rot + (hurle ? sg * -0.1 * ouv : 0), k);
      s.position.y = L(s.position.y, fache ? 0.3 : expr === 'content' ? 0.43 : 0.37, k);
    });
    moustache.forEach((m, i) => { const sg = i === 0 ? -1 : 1; m.rotation.z = sg * (0.25 + (parle ? ouv * 0.25 : 0) + (expr === 'content' ? -0.15 : 0)); });
    joues.forEach((j) => { j.material.opacity = L(j.material.opacity, expr === 'content' ? 0.7 : 0, k); });
    // bras
    const goute = expr === 'goute';
    brasD.epaule.rotation.x = L(brasD.epaule.rotation.x, goute ? -1.25 : fache && parle ? -0.6 + Math.sin(t * 9) * 0.5 : 0, k * 0.7);
    brasD.epaule.rotation.z = L(brasD.epaule.rotation.z, goute ? 0.05 : 0.35, k * 0.7);
    brasD.coude.rotation.x = L(brasD.coude.rotation.x, goute ? -1.9 : fache && parle ? -1.6 : -1.2, k * 0.7);
    const telOn = expr === 'tel';
    tel.visible = telOn;
    brasG.epaule.rotation.x = L(brasG.epaule.rotation.x, telOn ? -1.0 : expr === 'furax' ? -2.4 + Math.sin(t * 12) * 0.4 : expr === 'content' ? -2.6 : 0, k * 0.7);
    brasG.epaule.rotation.z = L(brasG.epaule.rotation.z, telOn ? 0.2 : expr === 'furax' || expr === 'content' ? -0.4 : -0.35, k * 0.7);
    brasG.coude.rotation.x = L(brasG.coude.rotation.x, telOn ? -2.3 : -1.2, k * 0.7);
    // vapeur
    const vap = expr === 'furax' || colereV >= 85 || (fache && parle);
    vapeurs.forEach((v) => {
      v.visible = vap;
      if (!vap) return;
      const p = (t * 0.9 + v.userData.ph) % 1;
      v.position.set(v.userData.s * (0.75 + p * 0.25), 2.65 + p * 1.1, 0);
      v.scale.setScalar(0.6 + p * 1.6);
      v.material.opacity = 0.85 * (1 - p);
    });
    // chef qui saute quand furax
    chef.position.y = L(chef.position.y, 0, k);
    // cloche et bouffe
    clocheV = L(clocheV, clocheCible, k * 0.5);
    cloche.position.y = clocheV * 3.2; cloche.position.x = clocheV * 1.6; cloche.rotation.z = -clocheV * 0.7;
    cloche.visible = clocheV < 0.98;
    bouffeV = L(bouffeV, bouffeCible, k * 0.6);
    bouffe.scale.setScalar(Math.max(0.001, bouffeV));
    bouffe.position.y = 0.45 + Math.sin(t * 2.5) * 0.03;
    // foule
    const hum = performance.now() < humeurFin ? humeurFoule : 'normal';
    foule.forEach((f, i) => {
      const saut = hum === 'joie' ? Math.abs(Math.sin(t * 7 + f.ph)) * 0.45 : 0;
      f.g.position.y = saut + Math.sin(t * 1.5 + f.ph) * 0.03;
      f.g.rotation.x = L(f.g.rotation.x, hum === 'peur' ? -0.25 : 0, k);
      f.t.rotation.y = Math.sin(t * 0.7 + f.ph) * 0.25;
      f.t.rotation.z = hum === 'peur' ? Math.sin(t * 30 + f.ph) * 0.05 : 0;
      f.b.scale.y = L(f.b.scale.y, hum === 'joie' ? 1.1 : hum === 'peur' ? 1.4 : 0.35, k);
    });
    // projectiles
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i]; p.vie -= dt;
      p.v.y -= 12 * dt; p.sp.position.addScaledVector(p.v, dt); p.sp.material.rotation += p.r * dt;
      if (p.vie <= 0) { scene.remove(p.sp); p.sp.material.dispose(); projectiles.splice(i, 1); }
    }
    ding.rotation.y += dt * 0.5;
    renderer.render(scene, camera);
  }
  requestAnimationFrame(boucle);

  return {
    expr(e) { expr = e || 'neutre'; if (e === 'furax') { chef.position.y = 0.4; } },
    colere(v) { colereV = v; },
    parle(ms, force = 1) { parleFin = performance.now() + ms; parleForce = force; },
    amplitude(fn) { amplitude = fn; },
    cloche(leve) { clocheCible = leve ? 1 : 0; },
    montrerBouffe(on) { bouffeCible = on ? 1 : 0; },
    plat, lancer,
    foule(h, ms = 3000) { humeurFoule = h; humeurFin = performance.now() + ms; },
    toque: toqueNom
  };
})();
