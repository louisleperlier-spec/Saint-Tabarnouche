/* La palette de dessin : le casque s'en sert pour choisir, l'écran du live la redessine dans « Dans mon casque ».
   s = { etat, pose, real, avatar, enMain, survol } ; A = ce que font les boutons. Rend la liste des boutons. */
const PALETTE_L = 768, PALETTE_H = 1000;
const PALETTE_ETAT = { outil: 'cire', couleur: '#111318', taille: 1, etampe: 0, pochoir: 0, onglet: 0, avant: 'cire', mot: '', clavier: false, min: false };
const TOUCHES = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL’', 'ZXCVBNM,.-', 'ÉÈÊËÀÂÇÎÔÛ', '!?&+#:♥★☺$'], MOTS_VITE = ['SAINT-T', 'TABARNOUCHE', 'JE T’AIME', 'MERCI', 'JOYEUX NOËL', 'BONNE ANNÉE', 'BONNE FÊTE'];
function dessinePalette(g, { etat, pose, real, avatar, enMain, survol, nom }, A) {
  const L = PALETTE_L, H = PALETTE_H, O = PEINTURE, niv = O.NIVEAUX[real];
  g.clearRect(0, 0, L, H); g.fillStyle = '#fff6e3'; g.beginPath(); g.roundRect(4, 4, L - 8, H - 8, 44); g.fill(); g.save(); g.setLineDash([16, 11]); g.lineWidth = 4; g.strokeStyle = 'rgba(212,42,53,.5)'; g.beginPath(); g.roundRect(13, 13, L - 26, H - 26, 36); g.stroke(); g.restore(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const zones = [];
  const b = (x, y, l, h, t, { fond = '#1b2347', encre = '#fff', on = false, px = 31, non = false } = {}, f) => { const k = zones.length; if (!non) zones.push({ x, y, l, h, f }); g.globalAlpha = non ? 0.3 : 1; g.fillStyle = fond; g.beginPath(); g.roundRect(x, y, l, h, 18); g.fill(); if (!t) { g.lineWidth = 3; g.strokeStyle = 'rgba(27,35,71,.45)'; g.stroke(); } if (on || (!non && survol.includes(k))) { g.lineWidth = 9; g.strokeStyle = on ? '#d42a35' : '#2f7de1'; g.stroke(); } if (t) { g.fillStyle = encre; g.font = `900 ${px}px Nunito, "Apple Color Emoji", "Noto Color Emoji", system-ui`; g.fillText(t, x + l / 2, y + h / 2 + 2, l - 10); } g.globalAlpha = 1; };
  if (etat.clavier && etat.outil === 'texte') {                                // le clavier prend toute la palette
    const ecrit = t => { etat.mot = [...etat.mot + t].slice(0, 24).join(''); };
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(24, 26, 720, 104, 22); g.fill(); g.lineWidth = 5; g.strokeStyle = '#d42a35'; g.stroke(); g.fillStyle = etat.mot ? '#1b2347' : '#6d7894'; g.font = `900 ${etat.mot ? 60 : 36}px Nunito, system-ui`; g.fillText(etat.mot ? etat.mot + '|' : 'Écris ton mot ici', L / 2, 81, 690);
    TOUCHES.forEach((r, j) => [...r].forEach((c, i) => { const t = etat.min ? c.toLowerCase() : c; b(24 + i * 72.4, 146 + j * 76, 68, 70, t, { px: 40, fond: j === 0 || j > 3 ? '#4a5690' : '#1b2347' }, () => ecrit(t)); }));
    b(24, 604, 130, 72, etat.min ? 'ABC' : 'abc', { px: 36, fond: '#4a5690' }, () => { etat.min = !etat.min; }); b(162, 604, 330, 72, 'Espace', { px: 34 }, () => ecrit(' ')); b(500, 604, 118, 72, '←', { px: 48, fond: '#8a5230' }, () => { etat.mot = [...etat.mot].slice(0, -1).join(''); }); b(626, 604, 118, 72, 'Vider', { px: 30, fond: '#8a5230' }, () => { etat.mot = ''; });
    [nom || 'LOUIS', ...MOTS_VITE].forEach((m, i) => b(24 + (i % 4) * 183, 690 + Math.floor(i / 4) * 68, 171, 60, m, { px: 24, fond: '#c99a5b', encre: '#1b2347' }, () => { etat.mot = [...m].slice(0, 24).join(''); }));
    b(24, 836, 720, 100, etat.mot ? 'OK, JE LE PLACE' : 'FERMER', { fond: '#d42a35', px: 48 }, () => { etat.clavier = false; }); g.fillStyle = '#1b2347'; g.font = '900 27px Nunito, system-ui'; g.fillText('Puis vise le t-shirt et appuie sur la gâchette', L / 2, 962); return zones;
  }
  g.fillStyle = '#d42a35'; g.font = '900 36px Nunito, system-ui'; g.fillText(etat.outil === 'texte' && etat.mot ? 'À placer : ' + etat.mot : niv.nom, L / 2, 40, 700);
  ['cire', 'trait', 'pixel', 'aqua', 'aero', 'doigt', 'or', 'remplir', 'etampe', 'texte', 'gomme'].forEach((o, i) => b(24 + (i % 4) * 183, 66 + Math.floor(i / 4) * 64, o === 'gomme' ? 354 : 171, 56, O.NOMS[o], { on: etat.outil === o, px: 26, non: !niv.outils.includes(o) }, () => { etat.outil = o; if (o === 'texte') etat.clavier = true; }));
  if (pose) b(24, 260, 720, 58, 'ENLEVER LE POCHOIR', { fond: '#d42a35', px: 34 }, () => { A.enleve(); });
  else if (!real) b(24, 260, 720, 58, 'Pochoirs (dès 10 pièces)', { fond: '#8a5230', px: 32, non: true });
  else O.ONGLETS.forEach((t, k) => b(24 + k * 183, 260, 174, 58, t.nom, { fond: '#8a5230', on: etat.outil === 'pochoir' && etat.onglet === k, px: 25 }, () => { if (etat.outil !== 'pochoir') etat.avant = etat.outil; if (etat.onglet !== k || etat.outil !== 'pochoir') etat.pochoir = t.de; etat.onglet = k; etat.outil = 'pochoir'; }));
  if (etat.outil === 'pochoir') { const forme = (i, x, y, non, dessin) => { b(x, y, 94, 82, '', { fond: '#c99a5b', on: etat.pochoir === i, non }, () => { etat.pochoir = i; }); g.save(); g.globalAlpha = non ? 0.3 : 1; g.translate(x + 14, y + 8); g.scale(0.66, 0.66); g.fillStyle = '#1b2347'; dessin(); g.restore(); };
    O.POCHOIRS.forEach((p, i) => { if (O.ongletDe(i) !== etat.onglet) return; const k = i - O.ONGLETS[etat.onglet].de; forme(i, 24 + (k % 7) * 104, 332 + Math.floor(k / 7) * 92, !O.pochoirPermis(i, real), () => g.fill(p.chemin, 'evenodd')); });
    if (!etat.onglet) forme('u', 24 + 5 * 104, 424, real < 2 || !avatar, () => { g.beginPath(); g.arc(50, 36, 24, 0, 7); g.fill(); g.beginPath(); g.ellipse(50, 92, 42, 28, 0, Math.PI, 0); g.fill(); }); }
  else if (etat.outil === 'etampe') O.ETAMPES.forEach((s, i) => b(24 + (i % 8) * 91, 332 + Math.floor(i / 8) * 92, 82, 82, s, { on: etat.etampe === i, px: 52 }, () => { etat.etampe = i; }));
  else O.PALETTE.forEach((c, i) => b(24 + (i % 7) * 104, 332 + Math.floor(i / 7) * 92, 94, 82, '', { fond: c, on: etat.couleur === c }, () => { etat.couleur = c; }));
  ['Petit', 'Moyen', 'Gros'].forEach((s, i) => b(24 + i * 244, 530, 232, 66, s, { on: etat.taille === i }, () => { etat.taille = i; }));
  g.fillStyle = '#1b2347'; g.font = '900 28px Nunito, system-ui'; g.fillText('Couleur du t-shirt', L / 2, 624); O.TISSUS.forEach((c, i) => b(24 + i * 91, 646, 82, 66, '', { fond: c }, () => A.envoie({ type: 'couleur', c })));
  b(24, 732, 354, 76, 'Annuler', {}, () => A.envoie({ type: 'annule' })); b(390, 732, 354, 76, 'Tout effacer', {}, () => A.envoie({ type: 'vide' }));
  b(24, 824, 720, 104, 'C’EST PRÊT !', { fond: '#d42a35', px: 50, non: enMain }, i => A.decroche(i));
  g.fillStyle = '#1b2347'; g.font = '900 27px Nunito, system-ui'; g.fillText('Puis pose-le sur le tapis, à ta droite', L / 2, 960); return zones;
}
function planchePalette() {
  const c = document.createElement('canvas'); c.width = PALETTE_L; c.height = PALETTE_H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.66 * PALETTE_H / PALETTE_L), new THREE.MeshBasicMaterial({ toneMapped: false, map: t, transparent: true, fog: false })); m.position.set(-0.86, 1.33, -0.52); m.rotation.y = 0.72; return m;
}
const rayonMain = () => new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 1, 6).rotateX(-Math.PI / 2).translate(0, 0, -0.5), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
