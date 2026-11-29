// ================= CHÂTEAU DE GLACE (chateau.js) =================
// Débloqué au live du 28 nov (5k de gifts). Propriétaires : Ilyan.ilychained (étage du haut)
// et darkangel3299 / Cynthia (étage du bas). Plaques, statues dorées et deux chats gardes : Whisky (gris) et Danzo (orange).
// Collé après live25.js (avant espace.js / argile.js / explore.js). La façade regarde la ville (-z).
const CH = {};
{
  const CX = 0, CZ = 225;
  const g = new THREE.Group(); g.position.set(CX, 0, CZ); g.rotation.y = Math.PI; scene.add(g); CH.g = g;
  const gold = mat(0xd6a531);
  CH.pos = [CX, CZ];
  const crys = new THREE.MeshPhongMaterial({ color: 0x9fe6ff, emissive: 0x2a7fb8, emissiveIntensity: 0.45, shininess: 120, specular: 0xffffff, transparent: true, opacity: 0.88, flatShading: true });
  const crysD = new THREE.MeshPhongMaterial({ color: 0x5cc4f2, emissive: 0x1a5f99, emissiveIntensity: 0.5, shininess: 120, specular: 0xffffff, transparent: true, opacity: 0.9, flatShading: true });
  const rock = new THREE.MeshLambertMaterial({ color: 0x6f86a6, flatShading: true }), snow = new THREE.MeshLambertMaterial({ color: 0xf4f8ff, flatShading: true });
  const sharp = (m) => { m.userData.noClay = true; m.castShadow = true; return m; };
  const cone = (r, h, seg, m, x, y, z, rx = 0, rz = 0) => { const c = sharp(new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m)); c.position.set(x, y, z); c.rotation.set(rx, 0, rz); g.add(c); return c; };
  const prism = (r, h, m, x, y, z) => { const c = sharp(new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 6), m)); c.position.set(x, y, z); g.add(c); return c; };
  patch(CX, CZ, 62, 54, 0xe8f1fb);
  patch(CX, CZ - 46, 6, 40, 0x8c6a44);
  // ---- montagne enneigée derrière ----
  for (const [x, z, r, h] of [[0, -24, 24, 62], [-19, -17, 15, 40], [19, -19, 16, 46], [-28, -6, 9, 22], [28, -8, 10, 26]]) {
    const m = sharp(new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), rock)); m.position.set(x, h / 2, z); m.rotation.y = x * 0.1; g.add(m);
    const sc = sharp(new THREE.Mesh(new THREE.ConeGeometry(r * 0.46, h * 0.46, 7), snow)); sc.position.set(x, h - h * 0.23 + 0.05, z); sc.rotation.y = x * 0.1; g.add(sc);
  }
  for (const [x, z, r] of [[-12, -6, 10], [12, -8, 11], [0, -10, 13], [-24, 6, 7], [24, 4, 7]]) { const b = sharp(new THREE.Mesh(new THREE.SphereGeometry(r, 9, 6), snow)); b.scale.y = 0.45; b.position.set(x, 0, z); g.add(b); }
  // ---- colline / plateau de neige ----
  const hill = cyl(16, 19, 5, 10, snow, 0, 2.5, -2, g); hill.userData.noClay = true;
  for (let i = 0; i < 6; i++) box(7, 0.55, 1.6, 0xdfeaf6, 0, 0.28 + i * 0.82, 20 - i * 1.15, g);
  // ---- château de cristal ----
  const B = 5; // dessus du plateau
  prism(4, 14, crys, 0, B + 7, -4); cone(4.2, 30, 6, crysD, 0, B + 29, -4);              // flèche centrale
  for (const [x, z, r, h, c] of [[-6, -1, 2.4, 10, 20], [6, -1, 2.4, 10, 20], [-10, -6, 2, 8, 16], [10, -6, 2, 8, 16], [-4, 4, 1.6, 7, 13], [4, 4, 1.6, 7, 13], [-13, 1, 1.3, 5, 10], [13, 1, 1.3, 5, 10], [0, -11, 2.6, 12, 18]]) {
    prism(r, h, crys, x, B + h / 2, z); cone(r * 1.1, c, 6, crysD, x, B + h + c / 2, z);
  }
  // pics de glace inclinés + façade en panneaux
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, d = 14 + (i % 3); cone(0.7 + (i % 3) * 0.3, 5 + (i % 4) * 2.5, 5, crys, Math.cos(a) * d, B + 1.5, -2 + Math.sin(a) * d * 0.8, Math.sin(a) * 0.35, -Math.cos(a) * 0.35); }
  for (const x of [-2.6, 2.6]) { const p = box(0.4, 9, 3, crysD, x, B + 4.5, 3.2, g); p.material = crysD; p.userData.noClay = true; }
  const arch = cone(3.2, 5, 4, crysD, 0, B + 10.5, 3.2); arch.rotation.y = Math.PI / 4;
  const glow = new THREE.PointLight(0x7fd8ff, 60, 50, 1.5); glow.position.set(0, B + 14, 8); g.add(glow); CH.glow = glow;
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), new THREE.MeshBasicMaterial({ color: 0xe8fbff })); star.position.set(0, B + 46, -4); g.add(star); CH.star = star;
  // ---- arche d'entrée + enseigne ----
  for (const x of [-6.5, 6.5]) { prism(0.8, 7, crys, x, 3.5, 27); cone(0.9, 3, 6, crysD, x, 8.5, 27); }
  plane(12, 2.2, signTex([{ t: '❄ LE CHÂTEAU DE GLACE ❄', size: 74, y: 72, color: '#ffffff' }, { t: 'DÉBLOQUÉ AU LIVE DU 28 NOV · 5 000 GIFTS', size: 36, y: 138, color: '#bfeaff' }], { w: 900, h: 180, bg: '#1c4f8f', border: '#bfeaff' }), 0, 6.2, 27.05, 0, g);
  const stat = (o, x, y, z) => { const c = character({ ...o, pos: [x, y, z], parent: g }); c.scale.setScalar(1.7); c.traverse((m) => { if (m.isMesh) m.material = gold; }); anim(c, 0, 'idle'); return c; };
  // === EN HAUT : Ilyan, au bord du plateau devant le château ===
  box(2.4, 0.8, 2.4, 0xdfeaf6, 0, B + 0.4, 12.5, g);
  CH.ilyan = stat({ shirt: 0xd6a531, pants: 0xd6a531, hat: 'cap', hatColor: 0xd6a531, boots: 0xd6a531, skin: 0xd6a531 }, 0, B + 0.8, 12.5);
  plane(5.6, 1.5, signTex([{ t: 'ILYAN.ILYCHAINED', size: 66, y: 62, color: '#1d2b55' }, { t: 'propriétaire · en haut', size: 40, y: 118, color: '#8a5a1a' }], { w: 640, h: 160, bg: '#f7f1df', border: '#d6a531' }), 0, 3.6, 16.9, 0, g);
  // === EN BAS : Cynthia, au pied de l'escalier ===
  box(2.4, 1.1, 2.4, 0xdfeaf6, -8, 0.55, 22, g);
  CH.cynthia = stat({ shirt: 0xd6a531, pants: 0xd6a531, hat: 'longhair', hatColor: 0xd6a531, boots: 0xd6a531, skin: 0xd6a531 }, -8, 1.1, 22);
  plane(5.4, 1.5, signTex([{ t: 'DARKANGEL3299', size: 66, y: 62, color: '#1d2b55' }, { t: 'Cynthia · propriétaire · en bas', size: 36, y: 118, color: '#8a5a1a' }], { w: 640, h: 160, bg: '#f7f1df', border: '#d6a531' }), -8, 0.55, 23.25, 0, g);
  const pl = plane(9, 2.6, signTex([{ t: '★ PROPRIÉTAIRES ★', size: 56, y: 52, color: '#d6a531' }, { t: 'Ilyan.ilychained  ·  darkangel3299', size: 44, y: 112, color: '#3a2a10' }, { t: 'merci pour les 5 000 gifts !', size: 38, y: 160, color: '#8a5a1a' }], { w: 760, h: 200, bg: '#f3e2a8', border: '#b8892a' }), 0, 0.05, 30, 0, g); pl.rotation.x = -Math.PI / 2; pl.rotation.z = 0;
  // === GARDES : Whisky (chat gris) et Danzo (chat orange) ===
  CH.guards = [];
  const chat = (name, F, x, z, ry, eye) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c); const W = 0xf2efe6; c.scale.setScalar(2.1);
    box(0.9, 0.8, 1.1, F, 0, 0.4, 0, c); box(0.7, 0.5, 0.2, W, 0, 0.45, 0.56, c);
    for (const sx of [-0.3, 0.3]) { box(0.28, 0.5, 0.3, F, sx, 0.25, 0.45, c); box(0.3, 0.12, 0.4, W, sx, 0.06, 0.55, c); }
    const hd = new THREE.Group(); hd.position.set(0, 1.15, 0.25); c.add(hd);
    box(0.9, 0.75, 0.8, F, 0, 0, 0, hd); box(0.5, 0.3, 0.1, W, 0, -0.18, 0.41, hd);
    [-0.28, 0.28].forEach((sx) => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.35, 4), mat(F)); e.position.set(sx, 0.5, 0); hd.add(e); const p = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), mat(0xf2a0b0)); p.position.set(sx, 0.48, 0.06); hd.add(p);
      box(0.16, 0.2, 0.05, eye, sx * 0.75, 0.08, 0.41, hd); box(0.06, 0.16, 0.06, 0x111111, sx * 0.75, 0.08, 0.44, hd); });
    box(0.12, 0.08, 0.06, 0xf2a0b0, 0, -0.08, 0.44, hd);
    [-1, 1].forEach((sd) => [0, 1].forEach((k) => { const w = box(0.5, 0.025, 0.025, 0x222222, sd * 0.42, -0.14 + k * 0.08, 0.43, hd); w.rotation.z = sd * (k ? -0.15 : 0.15); }));
    box(1.0, 0.3, 1.0, 0xcdeaff, 0, 0.5, 0, hd); box(0.2, 0.2, 0.2, 0x1f56b8, 0, 0.72, 0, hd);  // petit casque de garde
    const tl = new THREE.Group(); tl.position.set(0, 0.2, -0.5); c.add(tl); cyl(0.09, 0.11, 1.1, 6, F, 0, 0.5, -0.1, tl);
    cyl(0.04, 0.04, 2.6, 6, 0x9aa3b2, 0.7, 1.3, 0.5, c); box(0.18, 0.4, 0.05, 0xe8f2ff, 0.7, 2.7, 0.5, c);
    c.userData = { hd, tl }; CH.guards.push(c);
    plane(3.6, 0.9, signTex([{ t: name, size: 56, y: 58, color: '#fff' }], { w: 400, h: 100, bg: '#1f56b8', border: '#cdeaff' }), x, 0.2 + 4.9, z, 0, g);
    return c;
  };
  chat('WHISKY 🛡️', 0x9a9aa2, -4.8, 23.5, 0, 0x2e9b48);
  chat('DANZO 🛡️', 0xe8892a, 4.8, 23.5, 0, 0x2e9b48);
}
function chateauUpdate(t) {
  if (CH.star) CH.star.rotation.y = t * 1.2;
  if (CH.glow) CH.glow.intensity = 55 + Math.sin(t * 1.5) * 12;
  if (CH.guards) CH.guards.forEach((c, i) => { c.userData.hd.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.35; c.userData.tl.rotation.x = Math.sin(t * 2.2 + i) * 0.5; });
  if (CH.ilyan) { anim(CH.ilyan, t, 'cheer', 0.5); CH.ilyan.position.y += 5.8; }
}
