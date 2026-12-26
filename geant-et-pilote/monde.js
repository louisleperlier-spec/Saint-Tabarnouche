/* Le Géant de Saint-Tabarnouche — le décor et les personnages en 3D.
   Partagé par l'écran du live (vue: 'ecran') et le casque (vue: 'casque'). Demande three.min.js avant. */
(function () {
  const T = THREE;
  const MAISONS = [[-0.86, -1.2], [0.86, -1.2], [-0.8, -2.3], [0, -2.15], [0.8, -2.3], [-0.92, -3.1], [-0.33, -3.05], [0.33, -3.05], [0.92, -3.1], [-0.6, -3.9], [0, -3.95], [0.6, -3.9]];
  const COULEURS = [0xe8384f, 0x2f7de1, 0x25a55f, 0xf08a24, 0x8a4be0, 0x17b1c4];
  const alea = (g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; })(2026);
  const lerp = (a, b, k) => a + (b - a) * k;

  // ------------------------------------------------------------ fabrique : plein de formes → un seul maillage
  class Fabrique {
    constructor() { this.p = []; this.n = []; this.c = []; }
    ajoute(geo, couleur, pos = [0, 0, 0], rot = [0, 0, 0], ech = [1, 1, 1]) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...ech)));
      const col = new T.Color(couleur), n = g.attributes.position.count;
      this.p.push(g.attributes.position.array); this.n.push(g.attributes.normal.array);
      const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b; }
      this.c.push(c); return this;
    }
    boite(c, l, h, p, pos, rot) { return this.ajoute(new T.BoxGeometry(l, h, p), c, pos, rot); }
    boule(c, r, pos, ech, d = 14) { return this.ajoute(new T.SphereGeometry(r, d, Math.ceil(d * 0.7)), c, pos, [0, 0, 0], ech); }
    cone(c, r, h, pos, rot, d = 9) { return this.ajoute(new T.ConeGeometry(r, h, d), c, pos, rot); }
    cyl(c, r1, r2, h, pos, rot, d = 12) { return this.ajoute(new T.CylinderGeometry(r1, r2, h, d), c, pos, rot); }
    tore(c, r, e, pos, rot, arc = Math.PI * 2) { return this.ajoute(new T.TorusGeometry(r, e, 7, 18, arc), c, pos, rot); }
    geo() {
      const f = l => { const t = new Float32Array(l.reduce((a, x) => a + x.length, 0)); let o = 0; for (const x of l) { t.set(x, o); o += x.length; } return t; };
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(f(this.p), 3)); g.setAttribute('normal', new T.BufferAttribute(f(this.n), 3)); g.setAttribute('color', new T.BufferAttribute(f(this.c), 3));
      return g;
    }
    mesh(mat) { return new T.Mesh(this.geo(), mat || MAT); }
  }
  const MAT = new T.MeshLambertMaterial({ vertexColors: true });

  function toile(w, h, dessin) { const c = document.createElement('canvas'); c.width = w; c.height = h; dessin(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
  const HALO = toile(64, 64, g => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,255,255,1)'); d.addColorStop(0.35, 'rgba(255,255,255,.35)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
  function etiquette(texte, { fond = '#fff', encre = '#1b2347', h = 0.1 } = {}) {
    const m = document.createElement('canvas').getContext('2d'), police = '900 54px Nunito, system-ui, sans-serif'; m.font = police;
    const l = Math.ceil(m.measureText(texte).width) + 50;
    const t = toile(l, 84, g => { g.fillStyle = fond; g.beginPath(); g.roundRect(3, 3, l - 6, 78, 30); g.fill(); g.font = police; g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texte, l / 2, 45); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(h * l / 84, h, 1); s.renderOrder = 10; return s;
  }
  const jette = o => { o.parent?.remove(o); if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } };

  // ------------------------------------------------------------ personnages
  const PEAU = 0xf2b48c;
  function geantTete() {
    const f = new Fabrique();
    f.boule(PEAU, 0.17, [0, 0, 0], [1, 1.02, 0.95], 20);
    f.boule(PEAU, 0.036, [0, -0.01, -0.172], [1.15, 1, 1]);                                       // nez
    f.boule(0xe98f7a, 0.04, [-0.1, -0.03, -0.122], [1, 0.7, 0.6]); f.boule(0xe98f7a, 0.04, [0.1, -0.03, -0.122], [1, 0.7, 0.6]);
    f.boule(PEAU, 0.04, [-0.168, 0, 0]); f.boule(PEAU, 0.04, [0.168, 0, 0]);
    // barbe rousse en boules
    for (let i = 0; i < 13; i++) { const a = (i / 12) * Math.PI; f.boule(0xa6512a, 0.062, [Math.cos(a) * 0.145, -0.055 - Math.sin(a) * 0.09, -0.045 - Math.sin(a) * 0.075], [1, 1.15, 1], 9); }
    f.boule(0xa6512a, 0.075, [0, -0.17, -0.085], [1.3, 1, 1], 10);
    f.boule(0x8f4422, 0.045, [-0.045, -0.052, -0.158], [1.35, 0.55, 0.7], 9); f.boule(0x8f4422, 0.045, [0.045, -0.052, -0.158], [1.35, 0.55, 0.7], 9);
    // tuque bleue à bande blanche et pompon
    f.ajoute(new T.SphereGeometry(0.182, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x1f5fd0, [0, 0.055, 0.005], [0, 0, 0], [1, 1.05, 1]);
    f.tore(0xffffff, 0.172, 0.032, [0, 0.07, 0.005], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; f.boule(0xffffff, 0.022, [Math.sin(a) * 0.16, 0.155, Math.cos(a) * 0.16 + 0.005], [1, 1, 1], 7); }
    f.boule(0xffffff, 0.062, [0, 0.27, 0.005]);
    const g = new T.Group(); g.add(f.mesh());
    const y = new Fabrique();
    for (const c of [-1, 1]) { y.boule(0xffffff, 0.034, [c * 0.062, 0.018, -0.147], [1, 1.2, 0.6]); y.boule(0x1a1a24, 0.018, [c * 0.059, 0.016, -0.167], [1, 1.25, 0.6]); }
    const yeux = y.mesh(); g.add(yeux);
    const so = new Fabrique(); for (const c of [-1, 1]) so.boite(0x8f4422, 0.062, 0.017, 0.02, [c * 0.062, 0.052, -0.165], [0, 0, c * -0.12]);
    const sourcils = so.mesh(); g.add(sourcils);
    const bo = new Fabrique(); bo.boule(0x5a1420, 0.034, [0, -0.095, -0.166], [1.3, 0.7, 0.5]); const bouche = bo.mesh(); g.add(bouche);
    g.userData = { yeux, sourcils, bouche };
    return g;
  }
  function tissuCarreaux() {
    const t = toile(128, 128, g => { g.fillStyle = '#d42a35'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(20,10,20,.55)'; g.fillRect(0, 0, 64, 128); g.fillRect(0, 0, 128, 64); });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  function mitaine(c) {
    const f = new Fabrique();
    f.boule(0xffd23f, 0.075, [0, 0, -0.02], [0.95, 0.8, 1.2]); f.boule(0xffd23f, 0.033, [-c * 0.065, 0.015, -0.035], [1, 1, 1.4], 9);
    f.cyl(0xffffff, 0.06, 0.06, 0.05, [0, 0, 0.075], [Math.PI / 2, 0, 0]); return f.mesh();
  }
  class Geant {
    constructor() {
      this.g = new T.Group();
      const tissu = tissuCarreaux(), mt = r => { const m = tissu.clone(); m.repeat.set(...r); m.needsUpdate = true; return new T.MeshLambertMaterial({ map: m }); };
      this.tete = geantTete(); this.g.add(this.tete);
      this.corps = new T.Group(); this.g.add(this.corps);                        // origine : le cou
      const torse = new T.Mesh(new T.CapsuleGeometry(0.2, 0.26, 8, 20), mt([5, 3])); torse.position.y = -0.34; torse.scale.z = 0.8; this.corps.add(torse);
      const f = new Fabrique();
      f.cyl(PEAU, 0.07, 0.08, 0.1, [0, -0.03, 0]);
      f.ajoute(new T.CylinderGeometry(0.206, 0.2, 0.2, 20), 0x2b3f73, [0, -0.6, 0], [0, 0, 0], [1, 1, 0.82]);
      for (const c of [-1, 1]) { f.boite(0x2b3f73, 0.045, 0.42, 0.02, [c * 0.09, -0.32, -0.157], [0.03, 0, 0]); f.boule(0xffd23f, 0.018, [c * 0.09, -0.49, -0.175]); }
      this.corps.add(f.mesh());
      this.jambes = [-1, 1].map(c => {
        const j = new Fabrique(); j.cyl(0x2b3f73, 0.095, 0.085, 1, [0, 0.5, 0]); const m = j.mesh(); m.position.x = c * 0.105; this.g.add(m);
        const b = new Fabrique(); b.boule(0x6b3d22, 0.1, [0, 0.06, -0.04], [0.95, 0.8, 1.4]); b.cyl(0x6b3d22, 0.095, 0.095, 0.18, [0, 0.14, 0]); b.tore(0xffffff, 0.095, 0.026, [0, 0.23, 0], [Math.PI / 2, 0, 0]); const bm = b.mesh(); bm.position.x = c * 0.105; this.g.add(bm);
        return [m, bm];
      });
      const mb = mt([2, 2]);
      this.bras = [-1, 1].map(c => {
        const haut = new T.Mesh(new T.CylinderGeometry(0.068, 0.075, 1, 12), mb), bas = new T.Mesh(new T.CylinderGeometry(0.052, 0.068, 1, 12), mb);
        const coude = new T.Mesh(new T.SphereGeometry(0.069, 12, 9), mb), ep = new T.Mesh(new T.SphereGeometry(0.085, 12, 9), mb), main = mitaine(c);
        this.g.add(haut, bas, coude, ep, main); return { haut, bas, coude, ep, main, c };
      });
      this.lacet = 0; this.joie = 0; this.cligne = 2;
    }
    maj(e, dt) {
      const [x, y, z, ...q] = e.tete;
      this.tete.position.set(x, y + 0.03, z); this.tete.quaternion.set(...q).normalize();
      const av = new T.Vector3(0, 0, -1).applyQuaternion(this.tete.quaternion), cible = Math.atan2(-av.x, -av.z);
      this.lacet += Math.atan2(Math.sin(cible - this.lacet), Math.cos(cible - this.lacet)) * Math.min(1, dt * 4) * 0.7;
      const cou = y - 0.13; this.corps.position.set(x, cou, z + 0.02); this.corps.rotation.y = this.lacet;
      const hanche = Math.max(0.3, cou - 0.62), cy = Math.cos(this.lacet), sy = Math.sin(this.lacet);
      this.jambes.forEach(([m, b], i) => { const c = i ? 1 : -1; m.scale.y = hanche; m.position.set(x * 0.6 + c * 0.105, 0, z * 0.6 + 0.02); b.position.set(x * 0.6 + c * 0.125, 0, z * 0.6 + 0.02); });
      this.bras.forEach((b, i) => {
        const c = b.c, m = e.mains[i];
        const E = new T.Vector3(x + c * 0.225 * cy, cou - 0.13, z + 0.02 - c * 0.225 * sy), M = new T.Vector3(m[0], m[1], m[2]);
        b.main.position.copy(M); b.main.quaternion.set(m[3], m[4], m[5], m[6]).normalize(); b.main.scale.setScalar(m[7] ? 0.9 : 1.08);
        const P = M.clone().add(new T.Vector3(0, 0, 0.08).applyQuaternion(b.main.quaternion));
        const d = E.distanceTo(P), L = Math.max(0.3, d / 1.96), h = Math.sqrt(Math.max(0, L * L - d * d / 4));
        const dir = P.clone().sub(E).normalize(), bas = new T.Vector3(c * 0.6, -1, 0.25); bas.addScaledVector(dir, -bas.dot(dir)).normalize();
        const C = E.clone().lerp(P, 0.5).addScaledVector(bas, h);
        this.tube(b.haut, E, C); this.tube(b.bas, C, P); b.coude.position.copy(C); b.ep.position.copy(E);
      });
      this.joie = Math.max(0, this.joie - dt); this.cligne -= dt; if (this.cligne < -0.12) this.cligne = 1.5 + Math.random() * 3;
      const u = this.tete.userData; u.yeux.scale.y = this.cligne < 0 ? 0.1 : 1;
      u.bouche.scale.set(1, this.joie > 0 ? 1.0 : 0.35, 1); u.bouche.position.y = this.joie > 0 ? 0 : -0.06; u.sourcils.position.y = this.joie > 0 ? 0.018 : 0;
    }
    tube(m, a, b) { m.position.copy(a).lerp(b, 0.5); m.scale.y = a.distanceTo(b); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); }
  }

  function traineau() {
    const g = new T.Group(), f = new Fabrique();
    // le traîneau (avance vers +x)
    f.boite(0xc9202f, 0.36, 0.13, 0.22, [0, 0, 0]); f.boite(0x9c1522, 0.06, 0.2, 0.22, [-0.19, 0.06, 0], [0, 0, 0.25]);
    f.cyl(0xc9202f, 0.075, 0.075, 0.22, [0.19, 0.02, 0], [Math.PI / 2, 0, 0]);
    f.boite(0xffd23f, 0.38, 0.022, 0.235, [0, 0.07, 0]);
    for (const z of [-0.1, 0.1]) { f.boite(0xffd23f, 0.5, 0.02, 0.022, [0, -0.13, z]); f.tore(0xffd23f, 0.06, 0.011, [0.25, -0.07, z], [0, 0, -Math.PI / 2], Math.PI); for (const x of [-0.12, 0.12]) f.cyl(0xffd23f, 0.009, 0.009, 0.08, [x, -0.095, z]); }
    // la poche où on vise
    f.boule(0x3f7a3a, 0.13, [-0.07, 0.11, 0], [1.05, 0.75, 0.85]); f.tore(0xffffff, 0.115, 0.022, [-0.07, 0.17, 0], [Math.PI / 2, 0, 0]);
    // le pilote
    f.boule(0x2f7de1, 0.062, [0.1, 0.12, 0], [1, 1.25, 1]); f.boule(PEAU, 0.055, [0.1, 0.235, 0]); f.cone(0xe8384f, 0.056, 0.1, [0.1, 0.3, 0], [0, 0, 0.12]); f.tore(0xffffff, 0.05, 0.014, [0.1, 0.262, 0], [Math.PI / 2, 0, 0]); f.boule(0xffffff, 0.02, [0.094, 0.352, 0]);
    for (const z of [-0.022, 0.022]) f.boule(0x1a1a24, 0.009, [0.15, 0.24, z]);
    for (const z of [-0.06, 0.06]) f.cyl(0x2f7de1, 0.018, 0.018, 0.09, [0.14, 0.135, z], [0, 0, 1.2]);
    // l'orignal
    f.boule(0x7a4a2b, 0.1, [0.52, 0.01, 0], [1.35, 0.95, 0.8]); f.cyl(0x7a4a2b, 0.04, 0.055, 0.12, [0.63, 0.09, 0], [0, 0, -0.7]);
    f.boule(0x7a4a2b, 0.055, [0.69, 0.14, 0], [1.1, 1, 0.9]); f.boule(0x5e3720, 0.045, [0.75, 0.115, 0], [1.15, 0.9, 1]); f.boule(0xff3b3b, 0.02, [0.8, 0.13, 0]);
    for (const c of [-1, 1]) {
      f.boule(0x1a1a24, 0.01, [0.725, 0.165, c * 0.036]);
      f.ajoute(new T.SphereGeometry(0.07, 10, 7), 0xd9b27c, [0.68, 0.225, c * 0.115], [c * -0.5, 0, 0], [0.75, 0.3, 1]);
      for (let i = 0; i < 3; i++) f.cone(0xd9b27c, 0.014, 0.06, [0.645 + i * 0.035, 0.265, c * 0.145], [c * 0.5, 0, 0], 6);
    }
    f.cyl(0xffd23f, 0.007, 0.007, 0.3, [0.33, 0.04, 0.07], [0, 0, Math.PI / 2]); f.cyl(0xffd23f, 0.007, 0.007, 0.3, [0.33, 0.04, -0.07], [0, 0, Math.PI / 2]);
    f.tore(0xe8384f, 0.082, 0.014, [0.57, 0.02, 0], [0, Math.PI / 2, 0]);
    g.add(f.mesh());
    const pattes = [];
    for (const [x, z] of [[0.45, -0.045], [0.45, 0.045], [0.59, -0.045], [0.59, 0.045]]) { const p = new Fabrique(); p.cyl(0x5e3720, 0.017, 0.014, 0.15, [0, -0.075, 0]); const m = p.mesh(); m.position.set(x, -0.05, z); g.add(m); pattes.push(m); }
    g.userData.pattes = pattes; return g;
  }
  function raton(roi) {
    const g = new T.Group(), f = new Fabrique(), G = 0x8b8f9c, N = 0x23242e;
    f.boule(G, 0.1, [0, -0.09, 0], [1, 1.1, 0.9]); f.boule(0xc9ccd6, 0.07, [0, -0.09, 0.045], [1, 1.1, 0.8]);
    f.boule(G, 0.095, [0, 0.055, 0.01], [1.15, 0.9, 0.95]); f.boule(0xe9ebf2, 0.05, [0, 0.03, 0.075], [1.1, 0.75, 0.9]); f.boule(N, 0.016, [0, 0.045, 0.125]);
    for (const c of [-1, 1]) {
      f.boule(N, 0.042, [c * 0.045, 0.07, 0.068], [1.15, 0.8, 0.6]); f.boule(0xffffff, 0.019, [c * 0.042, 0.075, 0.093]); f.boule(N, 0.009, [c * 0.039, 0.075, 0.111]);
      f.boule(G, 0.032, [c * 0.085, 0.13, 0]); f.boule(N, 0.019, [c * 0.085, 0.13, 0.018]);
      f.boule(N, 0.03, [c * 0.1, -0.1, 0.075]); f.boule(N, 0.032, [c * 0.05, -0.2, 0.03]);
    }
    for (let i = 0; i < 6; i++) f.boule(i % 2 ? N : G, 0.045 - i * 0.002, [0.05 + i * 0.03, -0.14 + i * 0.032, -0.09 - i * 0.012], [1, 1, 1], 9);
    if (roi) { f.cyl(0xffd23f, 0.075, 0.065, 0.045, [0, 0.15, 0]); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; f.cone(0xffd23f, 0.02, 0.05, [Math.cos(a) * 0.063, 0.19, Math.sin(a) * 0.063], [0, 0, 0], 5); } f.boule(0xe8384f, 0.014, [0, 0.152, 0.075]); }
    else { f.ajoute(new T.SphereGeometry(0.075, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0x25a55f, [0, 0.105, 0]); f.cyl(0xffffff, 0.006, 0.006, 0.06, [0, 0.2, 0]); }
    g.add(f.mesh());
    const h = new Fabrique(); h.boite(0xe8384f, 0.2, 0.008, 0.035, [0, 0, 0]); h.boite(0xffd23f, 0.035, 0.008, 0.2, [0, 0.002, 0]); const he = h.mesh(); he.position.y = roi ? 0.29 : 0.235; g.add(he); g.userData.helice = he;
    if (roi) { const t = new Fabrique(); t.cyl(0xffffff, 0.007, 0.007, 0.1, [0, 0.24, 0]); g.add(t.mesh()); g.scale.setScalar(2.3); } else g.scale.setScalar(1.15);
    return g;
  }
  const GEO_CADEAU = {};
  function cadeau(g, c) {
    const cle = g === 'normal' ? 'n' + c : g;
    if (!GEO_CADEAU[cle]) {
      const f = new Fabrique(), corps = g === 'or' ? 0xffc31f : g === 'mega' ? 0xff4fa0 : COULEURS[c], ruban = g === 'or' ? 0xffffff : g === 'mega' ? 0xffe14a : [0xffffff, 0xffd23f, 0xe8384f, 0xffffff, 0xffd23f, 0xffffff][c];
      f.boite(corps, 0.17, 0.14, 0.17, [0, 0, 0]); f.boite(corps, 0.186, 0.045, 0.186, [0, 0.075, 0]);
      f.boite(ruban, 0.034, 0.2, 0.19, [0, 0.0, 0], [0, 0, 0]); f.boite(ruban, 0.19, 0.2, 0.034, [0, 0.0, 0]);
      for (const s of [-1, 1]) f.ajoute(new T.TorusGeometry(0.034, 0.012, 7, 14), ruban, [s * 0.034, 0.122, 0], [0, 0, s * 0.5], [1, 0.8, 1]); f.boule(ruban, 0.019, [0, 0.112, 0]);
      GEO_CADEAU[cle] = f.geo();
    }
    const m = new T.Mesh(GEO_CADEAU[cle], MAT); m.userData.e = g === 'mega' ? 2.1 : g === 'or' ? 1.15 : 1; m.scale.setScalar(m.userData.e); return m;
  }

  // ------------------------------------------------------------ décor
  function ciel(scene) {
    const g = new T.SphereGeometry(40, 32, 20), haut = new T.Color(0x0a1440), mi = new T.Color(0x2a3f8f), bas = new T.Color(0x9a86c8), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
    for (let i = 0; i < c.length / 3; i++) { const h = g.attributes.position.getY(i) / 40; if (h < 0.22) k.copy(bas).lerp(mi, Math.max(0, h / 0.22)); else k.copy(mi).lerp(haut, Math.min(1, (h - 0.22) / 0.5)); c.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    scene.add(new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, depthWrite: false })));
    const p = []; for (let i = 0; i < 420; i++) { const a = alea() * 6.283, h = 0.18 + alea() * 0.8, r = Math.sqrt(1 - h * h); p.push(Math.cos(a) * r * 38, h * 38, Math.sin(a) * r * 38); }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    scene.add(new T.Points(e, new T.PointsMaterial({ size: 0.24, map: HALO, transparent: true, depthWrite: false, fog: false, color: 0xffffff })));
    const t = toile(256, 128, (x, w, h) => { for (let i = 0; i < w; i++) { const f = 0.35 + 0.65 * Math.abs(Math.sin(i * 0.05) * Math.cos(i * 0.021)), bord = Math.sin(i / w * Math.PI), d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(120,90,255,0)'); d.addColorStop(0.55, `rgba(80,230,190,${0.35 * f * bord})`); d.addColorStop(0.92, `rgba(120,255,190,${0.75 * f * bord})`); d.addColorStop(1, 'rgba(120,255,190,0)'); x.fillStyle = d; x.fillRect(i, 0, 1, h); } });
    const au = [];
    for (const [x, y, z, l, h, r] of [[3, 7, 26, 20, 5, Math.PI + 0.2], [-7, 8.5, 27, 22, 6, Math.PI - 0.3], [-4, 14, -28, 34, 10, 0.1]]) { const m = new T.Mesh(new T.PlaneGeometry(l, h, 24, 1), new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = r; const po = m.geometry.attributes.position; for (let i = 0; i < po.count; i++) po.setZ(i, Math.sin(po.getX(i) * 0.4) * 1.6); scene.add(m); au.push(m); }
    const lune = new T.Mesh(new T.SphereGeometry(0.8, 24, 16), new T.MeshBasicMaterial({ color: 0xfff4d0, fog: false })); lune.position.set(-3.4, 6.6, 28); scene.add(lune);
    const ha = new T.Sprite(new T.SpriteMaterial({ map: HALO, color: 0xffe9b0, transparent: true, opacity: 0.55, depthWrite: false, fog: false })); ha.scale.setScalar(5); ha.position.copy(lune.position); scene.add(ha);
    return au;
  }
  function sapin(f, x, z, h, y = 0) {
    const v = [0x1f6b4a, 0x257a53, 0x1a5c42][Math.floor(alea() * 3)];
    f.cyl(0x5e3720, h * 0.05, h * 0.06, h * 0.2, [x, y + h * 0.1, z], [0, 0, 0], 6);
    for (let i = 0; i < 3; i++) { const r = h * (0.32 - i * 0.08), yy = y + h * (0.33 + i * 0.23); f.cone(v, r, h * 0.36, [x, yy, z]); f.cone(0xf4f8ff, r * 0.62, h * 0.2, [x, yy + h * 0.085, z]); }
  }
  function sol(scene) {
    const f = new Fabrique();
    f.ajoute(new T.CircleGeometry(14, 48), 0xdfe9fb, [0.37, 0, 2.3], [-Math.PI / 2, 0, 0]);
    // rues du village
    const rue = new T.Mesh(new T.PlaneGeometry(0.3, 3.1), new T.MeshLambertMaterial({ color: 0xb9c8e6 })); rue.rotation.x = -Math.PI / 2; rue.position.set(0.02, 0.004, -2.6); rue.scale.x = 0.7; scene.add(rue);
    for (const [z, l] of [[-1.72, 2.4], [-2.68, 2.5], [-3.5, 2.2]]) { const r = new T.Mesh(new T.PlaneGeometry(l, 0.2), rue.material); r.rotation.x = -Math.PI / 2; r.position.set(0, 0.005, z); scene.add(r); }
    // collines, montagnes et forêt autour
    for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + 0.2, d = 8 + alea() * 2; f.boule(0xcfdcf5, 1.6 + alea() * 1.2, [Math.cos(a) * d, -0.5, Math.sin(a) * d], [1.5, 0.75, 1], 14); }
    for (const [x, z, h] of [[-4.2, 12, 3.1], [-0.6, 13.5, 3.9], [3.4, 12.5, 3.3], [7.5, 10, 3], [-8, 9, 3], [-8, -11, 5], [0, -13, 6], [8, -11, 5]]) { f.cone(0x6f86bf, h * 0.62, h, [x, h / 2 - 0.4, z], [0, alea() * 3, 0], 7); f.cone(0xffffff, h * 0.255, h * 0.41, [x, h * 0.8 - 0.4, z], [0, 0.4, 0], 7); }
    for (let i = 0; i < 46; i++) { const a = alea() * 6.283, d = 2.6 + alea() * 3.6, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < 0.9 && Math.abs(x) < 1.75) continue; sapin(f, x, z, 0.6 + alea() * 0.9); }
    for (const [x, z] of [[-0.45, -1.55], [0.42, -1.5], [-1.25, -1.8], [1.25, -1.85], [-0.42, -2.45], [0.42, -2.45], [-1.2, -2.7], [1.22, -2.75], [0.02, -3.45], [-0.95, -3.6], [0.96, -3.62]]) sapin(f, x, z, 0.24 + alea() * 0.14);
    // bonhomme de neige sur la place
    f.boule(0xffffff, 0.075, [0.3, 0.06, -1.75]); f.boule(0xffffff, 0.052, [0.3, 0.165, -1.75]); f.cone(0xf08a24, 0.01, 0.05, [0.3, 0.17, -1.82], [-Math.PI / 2, 0, 0], 6); f.cyl(0x23242e, 0.03, 0.032, 0.045, [0.3, 0.225, -1.75]); f.cyl(0x23242e, 0.048, 0.048, 0.008, [0.3, 0.203, -1.75]);
    // lampadaires
    for (const [x, z] of [[-0.24, -1.72], [0.26, -2.68], [-0.24, -3.5]]) { f.cyl(0x23305c, 0.008, 0.011, 0.24, [x, 0.12, z], [0, 0, 0], 6); f.boule(0xffe7a0, 0.024, [x, 0.25, z]); }
    scene.add(f.mesh());
  }
  function maison(i, [x, z]) {
    const g = new T.Group(), f = new Fabrique(), murs = [0xd9483b, 0x3a7bd5, 0xf2b632, 0x3fa36b, 0xe87aa0, 0x7d5bc7, 0xf0ead8, 0xe0702f, 0x2e9aa6, 0xc94f6d, 0x5b8c3e, 0x4b5fc0][i];
    const l = 0.32 + (i % 3) * 0.02, h = 0.2 + (i % 2) * 0.05, p = 0.26, av = -p / 2;                    // la façade regarde l'écran du live ET le géant (fenêtres des deux côtés)
    f.boite(murs, l, h, p, [0, h / 2, 0]);
    const toit = new T.CylinderGeometry(0.001, 1, 1, 4, 1); toit.rotateY(Math.PI / 4);
    f.ajoute(toit, 0x4a3b52, [0, h + 0.075, 0], [0, 0, 0], [l * 0.84, 0.17, p * 0.88]); f.ajoute(toit, 0xf8fbff, [0, h + 0.098, 0], [0, 0, 0], [l * 0.74, 0.155, p * 0.78]);
    f.boite(0x8c4a3c, 0.05, 0.13, 0.05, [l * 0.27, h + 0.11, 0.03]); f.boite(0xf8fbff, 0.06, 0.02, 0.06, [l * 0.27, h + 0.18, 0.03]);
    for (const s of [-1, 1]) { f.boite(0x6b3d22, 0.062, 0.11, 0.012, [0, 0.055, s * p / 2]); f.boite(0xf8fbff, 0.1, 0.014, 0.05, [0, 0.122, s * (p / 2 + 0.015)]); for (const c of [-1, 1]) f.boite(0xffffff, 0.078, 0.078, 0.01, [c * l * 0.31, h * 0.52, s * p / 2]); }
    g.add(f.mesh());
    const w = new Fabrique();
    for (const s of [-1, 1]) for (const c of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 1]) w.boite(0xffffff, 0.028, 0.028, 0.014, [c * l * 0.31 + a * 0.017, h * 0.52 + b * 0.017, s * p / 2]);
    const vitre = new T.MeshBasicMaterial({ color: 0x1b2347 }); g.add(new T.Mesh(w.geo(), vitre));
    const gu = new Fabrique(), cols = [0xff4d5e, 0xffd23f, 0x4dff88, 0x5ab4ff]; let n = 0;
    for (const s of [-1, 1]) for (let k = 0; k <= 8; k++) gu.boule(cols[n++ % 4], 0.0125, [(k / 8 - 0.5) * l * 1.12, h + 0.002 - Math.sin(k / 8 * Math.PI * 4) ** 2 * 0.012, s * (p / 2 + 0.03)], [1, 1, 1], 6);
    const guirlande = new T.Mesh(gu.geo(), new T.MeshBasicMaterial({ vertexColors: true })); g.add(guirlande);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: HALO, color: 0xffb84a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.setScalar(0.85); halo.position.y = h * 0.6; g.add(halo);
    g.position.set(x, 0, z); g.rotation.y = -x * 0.25;
    guirlande.visible = false; g.userData = { vitre, guirlande, halo, on: false, saut: 0 }; return g;
  }

  // ------------------------------------------------------------ étincelles (une seule grappe de points)
  class Etincelles {
    constructor(n) {
      this.n = n; this.i = 0; this.p = new Float32Array(n * 3).fill(-99); this.c = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.vie = new Float32Array(n); this.g = new Float32Array(n); this.b = new Float32Array(n * 3);
      const g = this.geo = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('color', new T.BufferAttribute(this.c, 3));
      this.pts = new T.Points(g, new T.PointsMaterial({ size: 0.1, map: HALO, vertexColors: true, transparent: true, depthWrite: false, fog: false })); this.pts.frustumCulled = false;
    }
    jet(x, y, z, nb, couleurs, force = 1, g = 1.6, vie = 0.9) {
      const k = new T.Color();
      for (let q = 0; q < nb; q++) { const i = this.i = (this.i + 1) % this.n, a = Math.random() * 6.283, h = Math.random() * 2 - 1, r = Math.sqrt(1 - h * h), f = force * (0.5 + Math.random() * 0.6); this.p.set([x, y, z], i * 3); this.v.set([Math.cos(a) * r * f, h * f, Math.sin(a) * r * f], i * 3); k.set(couleurs[q % couleurs.length]); this.b.set([k.r, k.g, k.b], i * 3); this.vie[i] = vie * (0.7 + Math.random() * 0.5); this.g[i] = g; }
    }
    maj(dt) {
      for (let i = 0; i < this.n; i++) { if (this.vie[i] <= 0) { if (this.p[i * 3 + 1] !== -99) this.p[i * 3 + 1] = -99; continue; } this.vie[i] -= dt; const j = i * 3, k = Math.min(1, this.vie[i] * 2.2); this.v[j + 1] -= this.g[i] * dt; for (let a = 0; a < 3; a++) { this.v[j + a] *= 1 - dt * 0.9; this.p[j + a] += this.v[j + a] * dt; this.c[j + a] = this.b[j + a]; } if (k < 0.15) this.p[j + 1] = -99; }
      this.geo.attributes.position.needsUpdate = this.geo.attributes.color.needsUpdate = true;
    }
  }
  const FETE = [0xff4d5e, 0xffd23f, 0x4dff88, 0x5ab4ff, 0xff7ad9, 0xffffff];

  // ------------------------------------------------------------ le monde
  class Monde {
    constructor({ vue = 'ecran' } = {}) {
      this.vue = vue; this.surEvt = () => {};
      this.scene = new T.Scene(); this.racine = new T.Group(); this.scene.add(this.racine); const r = this.racine;
      this.scene.fog = new T.Fog(0x6f7fc0, 9, 24);
      r.add(new T.HemisphereLight(0xcfdcff, 0x7a78b0, 1.9));
      const l = new T.DirectionalLight(0xffe6c4, 1.9); l.position.set(2.2, 4, -5); r.add(l, l.target);
      const l2 = new T.DirectionalLight(0x8fb4ff, 1.1); l2.position.set(-3, 5, 6); r.add(l2, l2.target);
      this.aurores = ciel(r); sol(r);
      this.maisons = MAISONS.map((m, i) => { const g = maison(i, m); r.add(g); return g; });
      this.traineau = traineau(); this.traineau.scale.setScalar(0.82); r.add(this.traineau);
      this.geant = new Geant(); r.add(this.geant.g); this.geant.g.visible = vue === 'ecran';
      this.mains = vue === 'casque' ? [-1, 1].map(c => { const m = mitaine(c); r.add(m); return m; }) : null;
      this.boss = raton(true); this.boss.visible = false; r.add(this.boss);
      this.et = new Etincelles(vue === 'casque' ? 350 : 700); r.add(this.et.pts);
      const n = vue === 'casque' ? 350 : 650, p = this.neigeP = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(alea() - 0.5) * 9, alea() * 4.5, (alea() - 0.5) * 9 - 0.6], i * 3);
      const g = this.neigeG = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); r.add(new T.Points(g, new T.PointsMaterial({ size: 0.045, map: HALO, transparent: true, depthWrite: false, opacity: 0.9 })));
      this.ombre = new T.Mesh(new T.CircleGeometry(0.3, 20), new T.MeshBasicMaterial({ color: 0x2a3566, transparent: true, opacity: 0.25, depthWrite: false })); this.ombre.rotation.x = -Math.PI / 2; this.ombre.scale.y = 0.5; r.add(this.ombre);
      this.pieds = new T.Mesh(new T.CircleGeometry(0.36, 24), this.ombre.material); this.pieds.rotation.x = -Math.PI / 2; this.pieds.position.y = 0.006; this.pieds.visible = vue === 'ecran'; r.add(this.pieds);
      this.objets = new Map(); this.textes = []; this.feux = 0; this.etats = []; this.t = 0; this.sens = 1; this.e = null;
    }
    recoit(e) {
      const h = performance.now() / 1000;
      if (this.etats.length && e.t < this.etats[this.etats.length - 1].e.t) this.etats = [];     // le serveur a redémarré
      this.etats.push({ h, e }); if (this.etats.length > 12) this.etats.shift();
      // horloge du serveur vue d'ici (suit doucement, encaisse les à-coups du Wi-Fi)
      const dec = h - e.t; this.dec = this.dec === undefined || Math.abs(dec - this.dec) > 0.5 ? dec : this.dec + (dec - this.dec) * 0.05;
      for (const v of e.evts) { this.effet(v); this.surEvt(v, e); }
    }
    effet(v) {
      const E = this.et;
      if (v.k === 'attrape') { E.jet(v.x, v.y, v.z, 12, [0xffffff, 0xffd23f], 0.8); this.geant.joie = 0.6; }
      if (v.k === 'livre') { E.jet(v.x, v.y, v.z, 26, FETE, 1.3); if (v.nom || v.v > 1) this.texte('+' + v.v + (v.nom ? '  ' + v.nom : ''), v.x, v.y + 0.25, v.z, v.v > 1 ? '#ffd23f' : '#fff'); this.geant.joie = 1; }
      if (v.k === 'maison') { const [x, z] = MAISONS[v.i]; E.jet(x, 0.35, z, 40, [0xffd23f, 0xffa53a, 0xffffff], 1.1, 0.8, 1.2); }
      if (v.k === 'eteint') { const [x, z] = MAISONS[v.i]; E.jet(x, 0.3, z, 16, [0x7788aa], 0.6); }
      if (v.k === 'bam') { E.jet(v.x, v.y, v.z, 22, [0xffd23f, 0xff7a2f, 0xffffff], 1.8, 1, 0.5); this.texte(['BAM !', 'PAF !', 'TIENS TOÉ !', 'TABARNOUCHE !'][Math.floor(Math.random() * 4)], v.x, v.y + 0.2, v.z, '#ffd23f'); }
      if (v.k === 'pouf') E.jet(v.x, 0.1, v.z, 14, [0xffffff, 0xdfe9fb], 0.8);
      if (v.k === 'bossKO') { E.jet(v.x, v.y, v.z, 90, FETE, 2.6, 1.2, 1.3); }
      if (v.k === 'feux') this.feux = Math.max(this.feux, 5);
      if (v.k === 'victoire') this.feux = 12;
    }
    texte(t, x, y, z, fond) { const s = etiquette(t, { fond, h: this.vue === 'casque' ? 0.09 : 0.11 }); s.position.set(x, y, z); s.userData.vie = 1.3; this.racine.add(s); this.textes.push(s); if (this.textes.length > 4) jette(this.textes.shift()); }
    // image du jeu ~70 ms dans le passé, lissée entre deux envois
    lisse() {
      const l = this.etats; if (!l.length) return null;
      const t = performance.now() / 1000 - this.dec - 0.07; let b = l.length - 1; while (b > 0 && l[b - 1].e.t >= t) b--;
      const B = l[b].e, A = l[Math.max(0, b - 1)].e, k = B.t > A.t ? Math.max(0, Math.min(1.3, (t - A.t) / (B.t - A.t))) : 1;
      const mel = (a, c, n) => { const r = c.slice(); for (let i = 0; i < n; i++) r[i] = lerp(a[i], c[i], k); return r; };
      const par = L => new Map(L.map(o => [o[0], o])), li = (La, Lb) => { const m = par(La); return Lb.map(o => { const a = m.get(o[0]); if (!a) return o; const r = o.slice(); for (let i = 1; i < 4; i++) r[i] = lerp(a[i], o[i], k); return r; }); };
      return { ...B, tete: mel(A.tete, B.tete, 7), mains: B.mains.map((m, i) => mel(A.mains[i], m, 7)), traineau: mel(A.traineau, B.traineau, 5), items: li(A.items, B.items), ratons: li(A.ratons, B.ratons), boules: li(A.boules, B.boules), boss: B.boss && A.boss ? mel(A.boss, B.boss, 3) : B.boss };
    }
    synchro(liste, prefixe, cree, place) {
      const vus = new Set();
      for (const o of liste) { const cle = prefixe + o[0]; vus.add(cle); let m = this.objets.get(cle); if (!m) { m = cree(o); this.racine.add(m); this.objets.set(cle, m); } place(m, o); }
      for (const [cle, m] of this.objets) if (cle.startsWith(prefixe) && !vus.has(cle)) { this.racine.remove(m); if (m.userData.nom) jette(m.userData.nom); this.objets.delete(cle); }
    }
    maj(dt, mainsLocales) {
      this.t += dt; const t = this.t, e = this.e = this.lisse();
      this.aurores.forEach((a, i) => { a.material.opacity = 0.65 + Math.sin(t * 0.5 + i * 2) * 0.25; });
      const p = this.neigeP; for (let i = 0; i < p.length; i += 3) { p[i + 1] -= dt * (0.25 + (i % 7) * 0.03); p[i] += Math.sin(t + i) * dt * 0.06; if (p[i + 1] < 0) p[i + 1] = 4.5; } this.neigeG.attributes.position.needsUpdate = true;
      this.et.maj(dt);
      if (this.feux > 0) { const a = Math.floor(this.feux * 2.6); this.feux -= dt; if (Math.floor(this.feux * 2.6) !== a) { const av = this.vue === 'casque' ? -1 : 1; this.et.jet((Math.random() - 0.5) * 2.4, 2.1 + Math.random() * 0.9, av * (this.vue === 'casque' ? 2.6 : 1.2), 55, [FETE[Math.floor(Math.random() * 5)], 0xffffff], 1.5, 0.5, 1.4); this.surEvt({ k: 'petard' }); } }
      this.textes = this.textes.filter(s => { s.userData.vie -= dt; s.position.y += dt * 0.22; s.material.opacity = Math.min(1, s.userData.vie * 3); if (s.userData.vie <= 0) { jette(s); return false; } return true; });
      if (!e) return null;
      // maisons
      this.maisons.forEach((m, i) => { const u = m.userData, on = i < e.allumees || e.phase === 'victoire'; if (on !== u.on) { u.on = on; u.saut = 1; u.vitre.color.set(on ? 0xffd76a : 0x1b2347); u.guirlande.visible = on; } u.saut = Math.max(0, u.saut - dt * 1.6); m.scale.y = 1 + Math.sin(u.saut * 12) * u.saut * 0.35; u.halo.material.opacity = lerp(u.halo.material.opacity, on ? 0.6 : 0, Math.min(1, dt * 4)); });
      // traîneau
      const [sx, sy, sz, vx, vy] = e.traineau; if (Math.abs(vx) > 0.25) this.sens = Math.sign(vx);
      const T0 = this.traineau; T0.position.set(sx, sy + Math.sin(t * 3) * 0.012, sz); T0.rotation.y = lerp(T0.rotation.y, this.sens > 0 ? 0 : Math.PI, Math.min(1, dt * 7)); T0.rotation.z = lerp(T0.rotation.z, vy * 0.22, Math.min(1, dt * 6));
      T0.userData.pattes.forEach((q, i) => { q.rotation.z = Math.sin(t * 11 + (i % 2) * Math.PI + (i > 1 ? 1 : 0)) * 0.55; });
      this.ombre.position.set(sx, 0.008, sz);
      // géant
      if (this.vue === 'ecran') { this.geant.maj(e, dt); this.pieds.position.x = e.tete[0] * 0.6; this.pieds.position.z = e.tete[2] * 0.6; }
      const mains = mainsLocales || e.mains;
      if (this.mains) this.mains.forEach((m, i) => { const h = mains[i]; m.visible = !!h; if (h) { m.position.set(h[0], h[1], h[2]); m.quaternion.set(h[3], h[4], h[5], h[6]).normalize(); m.scale.setScalar(h[7] ? 0.88 : 1.05); } });
      // cadeaux
      this.synchro(e.items, 'i', o => { const m = cadeau(o[4], o[5]); if (o[6]) { m.userData.nom = etiquette((o[9] ? '🎁 ' : '') + o[6], { fond: o[9] ? '#ffd23f' : '#fff', h: this.vue === 'casque' ? 0.07 : 0.105 }); this.racine.add(m.userData.nom); } return m; }, (m, o) => {
        const local = o[7] === 'main' && mainsLocales?.[o[8]]; const P = local ? mainsLocales[o[8]] : [o[1], o[2], o[3]];
        const dec = o[7] === 'main' ? 0.05 : 0; m.position.set(P[0], P[1] + dec, P[2] - dec);
        if (o[7] === 'lance') { m.rotation.x -= dt * 7; m.rotation.y += dt * 3; } else { m.rotation.x = o[7] === 'main' ? 0 : Math.sin(t * 1.3 + o[0]) * 0.2; m.rotation.y += o[7] === 'main' ? 0 : dt * 0.9; }
        m.userData.nom?.position.set(P[0], P[1] + (o[4] === 'mega' ? 0.36 : 0.23), P[2]);
      });
      this.synchro(e.ratons, 'r', () => raton(false), (m, o) => { const versGeant = this.vue === 'ecran' ? Math.PI : 0; m.position.set(o[1], o[2], o[3]); m.userData.helice.rotation.y += dt * 26; if (o[4] === 'ko') { m.rotation.z += dt * 12; } else { m.rotation.y = versGeant + Math.sin(t * 2 + o[0]) * 0.5; m.rotation.z = Math.sin(t * 4 + o[0]) * 0.12; } });
      this.synchro(e.boules, 'b', () => { const f = new Fabrique(); f.boule(0xffffff, 0.045, [0, 0, 0], [1, 1, 1], 9); return f.mesh(); }, (m, o) => m.position.set(o[1], o[2], o[3]));
      this.boss.visible = !!e.boss;
      if (e.boss) { this.boss.position.set(e.boss[0], e.boss[1], e.boss[2]); this.boss.userData.helice.rotation.y += dt * 30; this.boss.rotation.y = (this.vue === 'ecran' ? Math.PI : 0) + Math.sin(t * 2) * 0.35; this.boss.rotation.z = Math.sin(t * 5) * 0.08 + (e.boss[5] ? Math.sin(t * 60) * 0.25 : 0); }
      return e;
    }
  }
  window.Monde = Monde; window.etiquetteST = etiquette;
})();
