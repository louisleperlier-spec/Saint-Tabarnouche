/* Socle 3D de Saint-Tabarnouche : fabrique de formes, ciel, maisons, bonhomme, étincelles. Demande three.min.js avant. */
(function () {
  const T = THREE;
  const alea = (g => () => { g = (g * 16807) % 2147483647; return g / 2147483647; })(2026);
  const lerp = (a, b, k) => a + (b - a) * k;

  // boîte aux coins arrondis : les petites pièces restent carrées, l'œil ne verrait pas la différence
  function boiteRonde(l, h, p) {
    const m = Math.min(l, h, p); if (m < 0.045) return new T.BoxGeometry(l, h, p);
    const r = Math.min(0.045, m * 0.28), g = new T.BoxGeometry(l, h, p, 4, 4, 4), P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3(), c = new T.Vector3(), d = [l / 2, h / 2, p / 2], pas = [-1, -0.72, 0, 0.72, 1];
    for (let i = 0; i < P.count; i++) {
      const q = [P.getX(i), P.getY(i), P.getZ(i)].map((x, a) => { const k = pas[Math.round((x / d[a] + 1) * 2)], s = Math.sign(k); return Math.abs(k) === 1 ? s * d[a] : Math.abs(k) > 0 ? s * (d[a] - r * 0.42) : 0; });
      c.set(...q.map((x, a) => Math.max(-d[a] + r, Math.min(d[a] - r, x)))); v.set(...q).sub(c).normalize(); P.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r); N.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }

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
    boite(c, l, h, p, pos, rot) { return this.ajoute(boiteRonde(l, h, p), c, pos, rot); }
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
    const s = new T.Sprite(new T.SpriteMaterial({ toneMapped: false, map: t, depthTest: false, transparent: true, fog: false })); s.scale.set(h * l / 84, h, 1); s.renderOrder = 10; return s;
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

  // ------------------------------------------------------------ décor
  function ciel(scene) {
    const g = new T.SphereGeometry(40, 32, 20), haut = new T.Color(0x0b1238), mi = new T.Color(0x3a3f9c), bas = new T.Color(0xf09a9c), c = new Float32Array(g.attributes.position.count * 3), k = new T.Color();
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

  window.ST = { Fabrique, MAT, HALO, FETE, toile, etiquette, jette, lerp, alea, ciel, sapin, maison, mitaine, Geant, Etincelles };
})();
