// ================= CHÂTEAU DE GLACE (chateau.js) =================
// Débloqué au live du 28 nov (5k de gifts). Propriétaires : Ilyan.ilychained (étage du haut)
// et darkangel3299 / Cynthia (étage du bas). Plaques, statues dorées et deux chats gardes : Whisky (gris) et Danzo (orange).
// Collé après live25.js (avant espace.js / argile.js / explore.js). La façade regarde la ville (-z).
const CH = {};
{
  const CX = 0, CZ = 225;
  const g = new THREE.Group(); g.position.set(CX, 0, CZ); g.rotation.y = Math.PI; scene.add(g); CH.g = g;
  const ice = mat(0xe9e4d8), iceD = mat(0xc9d6e6), iceL = mat(0xdfe8f2), roof = mat(0x1d2b55), gold = mat(0xd6a531);
  CH.pos = [CX, CZ];
  patch(CX, CZ, 62, 54, 0xb9bec8);          // cour gelée
  patch(CX, CZ - 46, 6, 40, 0x8c6a44);      // chemin depuis le Quartier des Abonnés
  // murs d'enceinte (porte au centre de la façade, 7 m de large)
  box(14.5, 8, 1.6, ice, -10.75, 4, 16, g); box(14.5, 8, 1.6, ice, 10.75, 4, 16, g);
  box(36, 8, 1.6, ice, 0, 4, -16, g); box(1.6, 8, 32, ice, -18, 4, 0, g); box(1.6, 8, 32, ice, 18, 4, 0, g);
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { box(1.3, 1, 1.7, iceL, s * (3.9 + i * 1.85), 8.5, 16, g); }
  for (let i = 0; i < 18; i++) box(1.3, 1, 1.7, iceL, -17 + i * 2, 8.5, -16, g);
  // linteau + balcon au-dessus de la porte
  box(7.4, 2.4, 2.2, iceD, 0, 7.2, 16, g); box(11, 0.5, 4, iceL, 0, 8.65, 16.8, g);
  for (const x of [-5.3, 5.3]) box(0.4, 1.1, 3.6, iceD, x, 9.4, 16.8, g);
  box(10.6, 1.1, 0.4, iceD, 0, 9.4, 18.6, g);
  // tours d'angle + toits
  for (const [x, z] of [[-18, 16], [18, 16], [-18, -16], [18, -16]]) {
    cyl(3.3, 3.5, 22, 12, ice, x, 11, z, g); cyl(3.9, 3.9, 1.2, 12, gold, x, 22.6, z, g); for (let k = 1; k < 20; k += 4) cyl(3.36, 3.36, 0.35, 12, 0x2a3550, x, k, z, g); cyl(0, 3.9, 6.5, 12, roof, x, 26.4, z, g);
    for (let k = 0; k < 3; k++) box(0.9, 1.1, 0.12, 0xffffff, x + (k - 1) * 1.1, 17 - k * 0.3, z + (z > 0 ? 3.45 : -3.45), g);
    const fl = plane(2.2, 1.4, signTex([{ t: '❄', size: 110, y: 100, color: '#ffffff' }], { w: 200, h: 130, bg: '#1f56b8', border: '#ffffff' }), x, 31, z, 0, g); cyl(0.07, 0.07, 3, 6, 0x666666, x, 30.2, z, g);
  }
  // donjon central
  box(16, 16, 14, iceL, 0, 8, -3, g); box(16.8, 1, 14.8, gold, 0, 16.5, -3, g); for (let k = 2; k < 16; k += 3) box(16.08, 0.35, 14.08, 0x2a3550, 0, k, -3, g);
  for (const x of [-5, 0, 5]) box(2.4, 3, 0.15, 0x8fd0ff, x, 11, 4.1, g);
  cyl(2.6, 2.6, 9, 10, ice, 0, 21.5, -3, g); cyl(0, 3.2, 9, 10, roof, 0, 30.5, -3, g);
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.9), new THREE.MeshBasicMaterial({ color: 0xcdeaff })); star.position.set(0, 36, -3); g.add(star); CH.star = star;
  // cristaux de glace dans la cour
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 7 + (i % 4) * 2.2; const c = new THREE.Mesh(new THREE.ConeGeometry(0.6 + (i % 3) * 0.3, 2.5 + (i % 3), 5), iceD); c.position.set(Math.cos(a) * r * 1.5 - 0, 1.2, 8 + Math.sin(a) * r * 0.45); g.add(c); }
  // grande enseigne
  plane(12, 2.2, signTex([{ t: 'LE CHÂTEAU DE GLACE', size: 80, y: 70, color: '#1d2b55' }, { t: 'DÉBLOQUÉ AU LIVE DU 28 NOV · 5 000 GIFTS', size: 36, y: 135, color: '#8a5a1a' }], { w: 900, h: 180, bg: '#f7f1df', border: '#d6a531' }), 0, 13, 16.95, 0, g);
  // === ÉTAGE DU HAUT : Ilyan (balcon) ===
  const ped1 = box(2.2, 1.1, 2.2, iceD, 0, 9.4, 16.4, g);
  const stat = (o, x, y, z) => { const c = character({ ...o, pos: [x, y, z], parent: g }); c.scale.setScalar(1.7); c.traverse((m) => { if (m.isMesh) m.material = gold; }); anim(c, 0, 'idle'); return c; };
  CH.ilyan = stat({ shirt: 0xd6a531, pants: 0xd6a531, hat: 'cap', hatColor: 0xd6a531, boots: 0xd6a531, skin: 0xd6a531 }, 0, 9.95, 16.4);
  plane(5.4, 1.5, signTex([{ t: 'ILYAN.ILYCHAINED', size: 66, y: 62, color: '#1d2b55' }, { t: 'propriétaire · étage du haut', size: 38, y: 118, color: '#8a5a1a' }], { w: 640, h: 160, bg: '#f7f1df', border: '#d6a531' }), 0, 9.55, 18.75, 0, g);
  // === ÉTAGE DU BAS : Cynthia (devant la porte) ===
  box(2.4, 1.1, 2.4, iceD, -6.2, 0.55, 21, g);
  CH.cynthia = stat({ shirt: 0xd6a531, pants: 0xd6a531, hat: 'longhair', hatColor: 0xd6a531, boots: 0xd6a531, skin: 0xd6a531 }, -6.2, 1.1, 21);
  plane(5.4, 1.5, signTex([{ t: 'DARKANGEL3299', size: 66, y: 62, color: '#1d2b55' }, { t: 'Cynthia · propriétaire · étage du bas', size: 34, y: 118, color: '#8a5a1a' }], { w: 640, h: 160, bg: '#f7f1df', border: '#d6a531' }), -6.2, 0.55, 22.25, 0, g);
  // grande plaque des propriétaires au sol (devant le pont)
  const pl = plane(9, 2.6, signTex([{ t: '★ PROPRIÉTAIRES ★', size: 56, y: 52, color: '#d6a531' }, { t: 'Ilyan.ilychained  ·  darkangel3299', size: 44, y: 112, color: '#3a2a10' }, { t: 'merci pour les 5 000 gifts !', size: 38, y: 160, color: '#8a5a1a' }], { w: 760, h: 200, bg: '#f3e2a8', border: '#b8892a' }), 0, 0.05, 27, 0, g); pl.rotation.x = -Math.PI / 2; pl.rotation.z = 0;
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
  chat('WHISKY 🛡️', 0x9a9aa2, -4.6, 19.2, 0, 0x2e9b48);
  chat('DANZO 🛡️', 0xe8892a, 4.6, 19.2, 0, 0x2e9b48);
}
function chateauUpdate(t) {
  if (CH.star) CH.star.rotation.y = t * 1.2;
  if (CH.guards) CH.guards.forEach((c, i) => { c.userData.hd.rotation.y = Math.sin(t * 0.7 + i * 2) * 0.35; c.userData.tl.rotation.x = Math.sin(t * 2.2 + i) * 0.5; });
  if (CH.ilyan) anim(CH.ilyan, t, 'cheer', 0.5);
}
