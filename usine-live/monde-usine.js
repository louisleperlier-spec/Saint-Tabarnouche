/* La ville, l'atelier et l'usine. Partagé par l'écran du live et le casque.
   Repère : le dessinateur est debout à (0,0,0) et regarde vers -z. */
(function () {
  const T = THREE, { Fabrique, MAT, HALO, FETE, toile, etiquette, jette, lerp, alea, ciel, sapin, maison, mitaine, Geant, Etincelles } = ST, PEAU = 0xf2b48c;
  const CHEVALET = { x: 0, y: 1.34, z: -0.85, t: 0.98 };                       // centre et taille du t-shirt à dessiner
  const POSE = { x: 0.88, y: 0.9, z: -0.15 };                                  // début du tapis, à droite du dessinateur
  const L1 = 2.05, L2 = 3.3, FOND = -2.2;
  function chemin(s) { const d = s * (L1 + L2); return d < L1 ? [POSE.x, POSE.y, POSE.z - d] : [POSE.x - (d - L1), POSE.y, FOND]; }
  const brique = (() => { const t = toile(256, 256, g => { g.fillStyle = '#7e3b34'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { const v = alea(); g.fillStyle = v < 0.3 ? '#a9503f' : v < 0.7 ? '#b85b47' : '#9d4638'; g.beginPath(); g.roundRect(x * 64 + (y % 2) * 32 + 2, y * 32 + 2, 60, 28, 4); g.fill(); } }); t.wrapS = t.wrapT = T.RepeatWrapping; return t; })();

  function bonhomme(chandail, tuque, peau = PEAU) {
    const g = new T.Group(), f = new Fabrique();
    for (const c of [-1, 1]) { f.cyl(0x2b3f73, 0.085, 0.075, 0.6, [c * 0.095, 0.38, 0]); f.boule(0x3c2a22, 0.09, [c * 0.095, 0.06, 0.04], [1, 0.7, 1.4]); }
    f.ajoute(new T.CapsuleGeometry(0.19, 0.3, 6, 16), chandail, [0, 0.92, 0], [0, 0, 0], [1, 1, 0.8]); f.cyl(peau, 0.06, 0.07, 0.1, [0, 1.25, 0]); g.add(f.mesh());
    const t = new Fabrique(); t.boule(peau, 0.17, [0, 0, 0], [1, 1.05, 0.95], 18); t.boule(peau, 0.03, [0, -0.01, 0.165]); for (const c of [-1, 1]) { t.boule(0x1a1a24, 0.02, [c * 0.06, 0.03, 0.15], [1, 1.35, 0.6]); t.boule(0xe98f7a, 0.032, [c * 0.095, -0.035, 0.125], [1, 0.7, 0.5]); } t.boule(0x5a1420, 0.03, [0, -0.075, 0.148], [1.4, 0.5, 0.5]);
    t.ajoute(new T.SphereGeometry(0.182, 18, 9, 0, 6.283, 0, 1.571), tuque, [0, 0.085, 0]); t.tore(0xffffff, 0.168, 0.03, [0, 0.1, 0], [Math.PI / 2, 0, 0]); t.boule(0xffffff, 0.055, [0, 0.265, 0]);
    const tete = t.mesh(); tete.position.y = 1.44; g.add(tete);
    const bras = [-1, 1].map(c => { const b = new Fabrique(); b.cyl(chandail, 0.055, 0.05, 0.4, [0, -0.2, 0]); b.boule(peau, 0.058, [0, -0.43, 0]); const m = b.mesh(); m.position.set(c * 0.215, 1.14, 0); m.rotation.z = c * 0.12; g.add(m); return m; });
    g.userData = { tete, bras }; return g;
  }
  function ville(r) {
    const f = new Fabrique();
    f.ajoute(new T.CircleGeometry(34, 56), 0xdfe9fb, [0.37, 0, 2.3], [-Math.PI / 2, 0, 0]);
    for (const [x, z, h] of [[-14, -27, 12], [-3, -30, 15], [9, -28, 13], [21, -22, 11], [-25, -18, 11], [-24, 8, 10], [24, 6, 10], [0, 30, 12], [-14, 26, 10], [14, 26, 11]]) { f.cone(0x6f86bf, h * 0.7, h, [x, h / 2 - 0.6, z], [0, alea() * 3, 0], 7); f.cone(0xffffff, h * 0.29, h * 0.41, [x, h * 0.8 - 0.6, z], [0, 0.4, 0], 7); }
    for (let i = 0; i < 40; i++) { const a = alea() * 6.283, d = 13 + alea() * 9; sapin(f, Math.cos(a) * d, Math.sin(a) * d, 2.4 + alea() * 2.6); }
    for (const [x, z] of [[2.9, -1], [3.2, 1.5], [-5.4, 0.2], [-3.2, 2.7], [2.7, -4.6], [-6.4, -4.4]]) sapin(f, x, z, 1.6 + alea() * 0.9);
    for (const [x, z] of [[3.1, 0.9], [-3.6, 0.6], [2.4, -3.6]]) { f.cyl(0x23305c, 0.03, 0.045, 2.5, [x, 1.25, z], [0, 0, 0], 8); f.boule(0xffe7a0, 0.13, [x, 2.55, z]); f.cone(0x23305c, 0.17, 0.13, [x, 2.7, z]); }
    f.boule(0xffffff, 0.34, [3.0, 0.28, 2.2]); f.boule(0xffffff, 0.24, [3.0, 0.75, 2.2]); f.boule(0xffffff, 0.17, [3.0, 1.1, 2.2]); f.cone(0xf08a24, 0.03, 0.17, [2.85, 1.1, 2.26], [0, 0, 1.4], 6); f.cyl(0x23242e, 0.12, 0.13, 0.2, [3.0, 1.32, 2.2]); f.cyl(0x23242e, 0.2, 0.2, 0.03, [3.0, 1.23, 2.2]);
    // chemin damé jusqu'à l'atelier et plancher de bois
    f.boite(0xb9c8e6, 3, 0.012, 9, [0, 0.003, 5.2]); for (let i = 0; i < 17; i++) f.boite(i % 2 ? 0xb58552 : 0xa87846, 0.34, 0.03, 4.4, [-4 + i * 0.35, 0.012, -1.45]);
    r.add(f.mesh());
    [[-9, -9.5, 0.4], [-4.6, -11, 0.1], [0.4, -11.5, 0], [5.2, -10.5, -0.2], [9, -7, -0.7], [10, -1, -1.4], [9, 5, -2], [-10.5, -4, 1.1], [-10, 2, 1.7], [-7, 8, 2.4], [6, 10, -2.7], [-1, 13, 3.1]].forEach(([x, z, a], i) => { const m = maison(i, [0, 0]); m.scale.setScalar(8.5); m.position.set(x, 0, z); m.rotation.y = a; const u = m.userData; u.vitre.color.set(0xffd76a); u.guirlande.visible = true; u.halo.material.opacity = 0.35; r.add(m); });
  }
  function usine(r) {
    const f = new Fabrique(), bx = -1.35, L = 6.2;
    const mur = new T.Mesh(new T.PlaneGeometry(L, 3.1), new T.MeshLambertMaterial({ map: brique })); brique.repeat.set(L / 1.1, 2.8); mur.position.set(bx, 1.55, -3.35); r.add(mur);
    for (const x of [bx - L / 2, bx, bx + L / 2]) f.boite(0x3a4470, 0.14, 3.2, 0.14, [x, 1.6, -3.2]);
    for (const x of [bx - L / 2, bx + L / 2]) f.boite(0x3a4470, 0.14, 3.2, 0.14, [x, 1.6, -1.35]);
    f.boite(0x3a4470, L + 0.3, 0.18, 0.16, [bx, 3.15, -1.35]);
    for (let i = 0; i < 5; i++) { const x = bx - L / 2 + 0.62 + i * 1.24; f.ajoute(new T.CylinderGeometry(0.72, 0.72, 2.15, 3), 0x4a5690, [x, 3.5, -2.35], [Math.PI / 2, Math.PI, 0], [1, 1, 0.72]); f.boite(0xf4f8ff, 0.9, 0.07, 2.2, [x - 0.2, 3.72, -2.35], [0, 0, 0.72]); }
    f.cyl(0xa9503f, 0.24, 0.3, 2.6, [1.3, 4.3, -2.9]); f.cyl(0xffffff, 0.29, 0.29, 0.14, [1.3, 5.6, -2.9]);
    f.boite(0x4a3b52, L, 0.02, 0.02, [bx, 2.72, -3.18]);
    // tapis roulant : châssis et pattes
    const c = 0x39426e; f.boite(c, 0.62, 0.1, L1 + 0.62, [POSE.x, 0.82, POSE.z - L1 / 2]); f.boite(c, L2 + 0.6, 0.1, 0.62, [POSE.x - L2 / 2, 0.82, FOND]);
    for (const s of [-1, 1]) { f.boite(0xffd23f, 0.035, 0.06, L1 + 0.6 - (s < 0 ? 0.6 : 0), [POSE.x + s * 0.31, 0.89, POSE.z - L1 / 2 + (s < 0 ? 0.3 : 0)]); f.boite(0xffd23f, L2 + 0.6 - (s > 0 ? 0.6 : 0), 0.06, 0.035, [POSE.x - L2 / 2 - (s > 0 ? 0.3 : 0), 0.89, FOND + s * 0.31]); }
    for (const [x, z] of [[0.62, 0.05], [1.14, 0.05], [0.62, -1.1], [1.14, -1.1], [1.14, -2.45], [-0.6, -1.95], [-0.6, -2.45], [-1.7, -1.95], [-1.7, -2.45]]) f.cyl(0x5a659a, 0.03, 0.03, 0.8, [x, 0.4, z], [0, 0, 0], 8);
    f.boule(0xe8384f, 0.055, [1.24, 0.98, 0.1]);
    // établi des cartons et piles de boîtes
    f.boite(0xb07a45, 1.15, 0.07, 0.75, [-2.78, 0.84, -2.2]); for (const [x, z] of [[-3.28, -1.9], [-2.3, -1.9], [-3.28, -2.5], [-2.3, -2.5]]) f.boite(0x8a5c33, 0.07, 0.8, 0.07, [x, 0.42, z]);
    for (const [x, y, z, l] of [[-3.95, 0.2, -3, 0.4], [-3.5, 0.2, -3.05, 0.42], [-3.75, 0.58, -3.02, 0.36], [-2.9, 0.18, -3.1, 0.36]]) { f.boite(0xc99558, l, l * 0.95, l, [x, y, z]); f.boite(0xe7c58c, l * 1.01, l * 0.97, 0.06, [x, y, z]); }
    r.add(f.mesh());
    const m = {};
    { // imprimante
      const [x, y, z] = chemin(0.25), g = new T.Group(), p = new Fabrique(); for (const s of [-1, 1]) p.boite(0x2f7de1, 0.13, 0.95, 0.62, [s * 0.43, 0.25, 0]); p.boite(0x2f7de1, 1, 0.24, 0.66, [0, 0.77, 0]); p.boite(0xffffff, 0.84, 0.03, 0.04, [0, 0.56, 0]); [0xe8384f, 0xffd23f, 0x17b1c4, 0x23242e].forEach((c, i) => p.cyl(c, 0.07, 0.07, 0.24, [-0.33 + i * 0.22, 1.0, 0])); g.add(p.mesh());
      const t = new Fabrique(); t.boite(0x23242e, 0.17, 0.16, 0.2, [0, 0.5, 0]); t.boite(0xe8384f, 0.17, 0.03, 0.21, [0, 0.43, 0]); m.tete = t.mesh(); g.add(m.tete); g.position.set(x, y, z); r.add(g); m.imprimante = g;
    }
    { // séchoir
      const [x, y, z] = chemin(0.57), g = new T.Group(), p = new Fabrique(); for (const s of [-1, 1]) p.boite(0xe0702f, 0.86, 0.62, 0.12, [0, 0.22, s * 0.38]); p.ajoute(new T.CylinderGeometry(0.44, 0.44, 0.86, 20, 1, false, 0, Math.PI), 0xe0702f, [0, 0.52, 0], [Math.PI / 2, 0, Math.PI / 2], [1, 1, 0.75]); p.cyl(0x8d95a8, 0.09, 0.09, 0.4, [0.2, 0.95, 0]); p.cone(0x8d95a8, 0.15, 0.1, [0.2, 1.2, 0]); g.add(p.mesh());
      m.chaleur = new T.Mesh(new T.PlaneGeometry(0.62, 0.42), new T.MeshBasicMaterial({ color: 0xff9a3a, transparent: true, opacity: 0.6 })); m.chaleur.rotation.y = Math.PI / 2; m.chaleur.position.set(0.05, 0.25, 0); g.add(m.chaleur);
      const eti = etiquette('SÉCHOIR', { fond: '#ffd23f', h: 0.15 }); eti.material.depthTest = true; eti.position.set(0, 0.42, 0.5); g.add(eti); g.position.set(x, y, z); r.add(g); m.sechoir = g;
    }
    { // plieuse
      const [x, y, z] = chemin(0.79), g = new T.Group(), p = new Fabrique(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.cyl(0x8d95a8, 0.035, 0.035, 0.9, [a * 0.33, 0.42, b * 0.37]); p.boite(0x25a55f, 0.8, 0.2, 0.86, [0, 0.93, 0]); p.boule(0xffd23f, 0.06, [0, 1.07, 0]); g.add(p.mesh());
      const q = new Fabrique(); q.boite(0xffffff, 0.56, 0.07, 0.56, [0, 0, 0]); q.cyl(0xffffff, 0.05, 0.05, 0.45, [0, 0.25, 0]); m.presseM = new T.MeshLambertMaterial({ vertexColors: true, color: 0xb9c2dd }); m.presse = new T.Mesh(q.geo(), m.presseM); g.add(m.presse); g.position.set(x, y, z); r.add(g); m.plieuse = g;
    }
    // enseigne
    const tx = toile(1024, 200, g => { g.font = '900 118px Nunito, system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.shadowColor = '#ff4fa0'; g.shadowBlur = 34; g.fillStyle = '#ffd6ea'; for (let i = 0; i < 3; i++) g.fillText('USINE À T-SHIRTS', 512, 104, 980); });
    m.neonM = new T.MeshBasicMaterial({ map: tx, transparent: true, color: 0x59638f, fog: false }); const en = new T.Mesh(new T.PlaneGeometry(3.6, 0.7), m.neonM); en.position.set(-1.1, 2.88, -1.24); r.add(en);
    return m;
  }
  function camion() {
    const g = new T.Group(), f = new Fabrique(); f.boite(0xd42a35, 1.15, 0.95, 1, [0, 0.95, 0]); f.boite(0xffffff, 1.17, 0.12, 1.02, [0, 0.62, 0]); f.boite(0x1f5fd0, 0.55, 0.7, 0.95, [-0.86, 0.75, 0]); f.boite(0xbfe3ff, 0.03, 0.3, 0.75, [-1.14, 0.88, 0]); f.boite(0xbfe3ff, 0.3, 0.28, 0.97, [-0.92, 0.88, 0]); f.boite(0x5a3a26, 0.02, 0.7, 0.8, [0.575, 0.95, 0]);
    for (const x of [-0.8, 0.3]) for (const z of [-0.45, 0.45]) { f.cyl(0x1a1a24, 0.2, 0.2, 0.14, [x, 0.2, z], [Math.PI / 2, 0, 0], 16); f.cyl(0xffd23f, 0.08, 0.08, 0.16, [x, 0.2, z], [Math.PI / 2, 0, 0], 10); } g.add(f.mesh());
    const e = new T.Mesh(new T.PlaneGeometry(1.05, 0.3), new T.MeshBasicMaterial({ transparent: true, map: toile(512, 146, c => { c.fillStyle = '#fff'; c.font = '900 58px Nunito, system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAINT-TABARNOUCHE', 256, 74, 490); }) })); e.position.set(0, 1.12, 0.505); g.add(e); return g;
  }
  function fusee() { const g = new T.Group(), f = new Fabrique(); f.cyl(0xffffff, 0.3, 0.34, 1.5, [0, 1.15, 0], [0, 0, 0], 20); f.cone(0xe8384f, 0.3, 0.6, [0, 2.2, 0], [0, 0, 0], 20); f.tore(0xe8384f, 0.33, 0.05, [0, 0.55, 0], [Math.PI / 2, 0, 0]); f.boule(0x7fd0ff, 0.15, [0.22, 1.5, 0.2]); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; f.boite(0xe8384f, 0.05, 0.6, 0.35, [Math.sin(a) * 0.42, 0.45, Math.cos(a) * 0.42], [0, a, 0]); } f.cyl(0x39426e, 0.18, 0.26, 0.25, [0, 0.3, 0]); g.add(f.mesh()); return g; }
  // un carton qui se monte : fond, rabats, ruban, étiquette
  function carton() {
    const g = new T.Group(), f = new Fabrique(), c = 0xd0a062, L = 0.44, H = 0.2; f.boite(0xb98a50, L, 0.012, L, [0, 0.006, 0]); for (const s of [-1, 1]) { f.boite(c, L, H, 0.014, [0, H / 2, s * L / 2]); f.boite(c, 0.014, H, L, [s * L / 2, H / 2, 0]); } g.add(f.mesh());
    const rab = [-1, 1].map(s => { const p = new T.Group(), q = new Fabrique(); q.boite(0xdcb074, L / 2, 0.012, L, [-s * L / 4, 0, 0]); p.add(q.mesh()); p.position.set(s * L / 2, H, 0); g.add(p); return p; });
    const ru = [-0.11, 0, 0.11].map(z => { const q = new Fabrique(); q.boite(0xffffff, L * 1.02, 0.012, 0.07, [0, H + 0.012, z]); const m = q.mesh(); g.add(m); return m; });
    const et = new T.Mesh(new T.PlaneGeometry(0.3, 0.15), new T.MeshBasicMaterial({ transparent: true })); et.position.set(0, H / 2, L / 2 + 0.012); g.add(et); g.userData = { rab, ru, et, nom: '' }; return g;
  }

  class MondeUsine {
    constructor({ vue = 'ecran' } = {}) {
      this.vue = vue; this.surEvt = () => {}; this.scene = new T.Scene(); this.racine = new T.Group(); this.scene.add(this.racine); const r = this.racine;
      this.scene.fog = new T.Fog(0x6f7fc0, 16, 60);
      r.add(new T.HemisphereLight(0xdbe4ff, 0x8a80a8, 2)); const l = new T.DirectionalLight(0xffe6c4, 1.7); l.position.set(3, 6, 5); r.add(l, l.target); const l2 = new T.DirectionalLight(0x8fb4ff, 0.8); l2.position.set(-4, 5, -6); r.add(l2, l2.target);
      this.cielG = new T.Group(); this.cielG.scale.setScalar(1.9); this.cielG.rotation.y = Math.PI; r.add(this.cielG); this.aurores = ciel(this.cielG);
      ville(r); this.m = usine(r);
      // lattes du tapis
      this.lattes = new T.InstancedMesh(new T.BoxGeometry(0.55, 0.02, 0.105), new T.MeshLambertMaterial({ color: 0x222a4d }), 44); this.lattes.frustumCulled = false; r.add(this.lattes); this.def = 0;
      // chevalet
      const f = new Fabrique(); f.boite(0x8a5c33, 0.05, 1.95, 0.05, [-0.33, 0.95, CHEVALET.z - 0.08], [-0.05, 0, -0.1]); f.boite(0x8a5c33, 0.05, 1.95, 0.05, [0.33, 0.95, CHEVALET.z - 0.08], [-0.05, 0, 0.1]); f.boite(0x8a5c33, 0.05, 1.9, 0.05, [0, 0.9, CHEVALET.z - 0.42], [0.35, 0, 0]); f.boite(0xb07a45, 1.0, 0.06, 0.1, [0, 0.82, CHEVALET.z - 0.03]); f.boite(0xe9dcc4, 1.06, 1.06, 0.025, [0, CHEVALET.y, CHEVALET.z - 0.035]); f.boite(0xb07a45, 1.12, 0.05, 0.05, [0, CHEVALET.y + 0.545, CHEVALET.z - 0.03]); r.add(f.mesh());
      this.peintures = new Map(); this.plans = new Map(); this.cour = 0;
      this.carteT = document.createElement('canvas'); this.carteT.width = 1024; this.carteT.height = 300; this.carteX = new T.CanvasTexture(this.carteT); this.carteX.colorSpace = T.SRGBColorSpace;
      this.carte = new T.Mesh(new T.PlaneGeometry(1.12, 0.328), new T.MeshBasicMaterial({ map: this.carteX, transparent: true, fog: false })); this.carte.position.set(0, 2.1, CHEVALET.z - 0.02); this.carte.rotation.x = 0.12; this.carte.visible = vue === 'casque'; r.add(this.carte);
      this.client = bonhomme(0x8a4be0, 0xffd23f); this.client.position.set(-1.62, 0, -1.25); this.client.rotation.y = 0.75; r.add(this.client);
      this.collegue = bonhomme(0x25a55f, 0xe8384f); this.collegue.position.set(-2.78, 0, -2.85); r.add(this.collegue);
      this.lutin = bonhomme(0x25a55f, 0x25a55f); this.lutin.scale.setScalar(0.6); this.lutin.position.set(-0.05, 0, -2.95); this.lutin.visible = false; r.add(this.lutin);
      this.camion = camion(); this.camion.position.set(-4.5, 0, -2.2); r.add(this.camion); this.fusee = fusee(); this.fusee.position.set(-4.3, 0, -2.2); this.fusee.visible = false; r.add(this.fusee);
      this.carton = carton(); this.carton.position.set(-2.78, 0.88, -2.12); this.carton.visible = false; r.add(this.carton); this.parti = null;
      if (vue === 'ecran') { this.geant = new Geant(); r.add(this.geant.g); this.pose = { tete: [0, 1.66, 0.12, -0.05, 0, 0, 1], mains: [[-0.33, 0.95, -0.15, 0, 0, 0, 1, 0], [0.33, 1.1, -0.35, 0, 0, 0, 1, 0]] }; this.pointe = null; }
      else this.mains = [-1, 1].map(c => { const m = mitaine(c); r.add(m); return m; });
      this.et = new Etincelles(vue === 'casque' ? 300 : 600); r.add(this.et.pts); this.fumee = [];
      const n = vue === 'casque' ? 350 : 650, p = this.neigeP = new Float32Array(n * 3); for (let i = 0; i < n; i++) p.set([(alea() - 0.5) * 16, alea() * 7, (alea() - 0.5) * 16], i * 3); this.neigeG = new T.BufferGeometry(); this.neigeG.setAttribute('position', new T.BufferAttribute(p, 3)); r.add(new T.Points(this.neigeG, new T.PointsMaterial({ size: 0.06, map: HALO, transparent: true, depthWrite: false, opacity: 0.9 })));
      this.textes = []; this.t = 0; this.e = null; this.mach = {}; this.departT = 0;
    }
    // ---------------------------------------------------------- messages du serveur
    peinture(id) { let p = this.peintures.get(id); if (!p) { p = new Peinture(); p.tex = new T.CanvasTexture(p.rendu); p.tex.colorSpace = T.SRGBColorSpace; p.tex.generateMipmaps = false; p.tex.minFilter = T.LinearFilter; this.peintures.set(id, p); } return p; }
    recoit(m) {
      if (m.type === 'dessin') { this.peinture(m.id).tout(m.ops, m.couleur); this.cour = Math.max(this.cour, m.id); }
      else if (m.type === 'op') { this.peinture(m.id).ajoute(m.op); this.vuOp(m.op); }
      else if (m.type === 'etat') { this.e = m; this.cour = m.dessin; for (const v of m.evts) { this.effet(v); this.surEvt(v, m); } this.menage(); }
    }
    vuOp(o) { this.opT = this.t; const x = o.p ? o.p[o.p.length - 2] : o.x, y = o.p ? o.p[o.p.length - 1] : o.y; if (x !== undefined) this.pointe = this.surToile(x, y); if (o.c && o.t !== 'gomme') this.encre = o.c; }
    surToile(x, y) { return [CHEVALET.x + (x - 0.5) * CHEVALET.t, CHEVALET.y - (y - 0.5) * CHEVALET.t, CHEVALET.z]; }
    menage() { const e = this.e, u = new Set([e.dessin, ...e.chemises.map(c => c[0]), ...e.mur.map(c => c.id), this.parti?.id]); for (const [id, p] of this.peintures) if (!u.has(id) && id < this.cour) { p.tex.dispose(); this.peintures.delete(id); const m = this.plans.get(id); if (m) { this.racine.remove(m); m.geometry.dispose(); m.material.dispose(); this.plans.delete(id); } } }
    effet(v) {
      const E = this.et;
      if (v.k === 'pose') E.jet(POSE.x, 1.05, POSE.z, 24, FETE, 1);
      if (v.k === 'machine') { this.mach[v.m] = 1.6; const g = this.m[v.m].position; E.jet(g.x, g.y + 0.6, g.z, 20, v.m === 'sechoir' ? [0xffa53a, 0xffd23f] : FETE, 1.1); }
      if (v.k === 'ruban' || v.k === 'carton' || v.k === 'lettre') { E.jet(-2.78, 1.15, -2.1, 8, [0xffffff, 0xffd23f], 0.7); this.tape = 0.25; }
      if (v.k === 'rate') { this.texte('Oups !', -2.78, 1.6, -2.1, '#ff8a8a'); }
      if (v.k === 'expedie') { E.jet(-3.4, 1.2, -2.1, 60, FETE, 1.8); this.departT = 5; this.texte(v.nom, -2.9, 1.8, -2, '#ffd23f'); this.parti = { id: v.id, t: 0 }; }
      if (v.k === 'niveau') { E.jet(-0.6, 2, -1.6, 140, FETE, 3); }
      if (v.k === 'realisme') E.jet(0, 1.4, -0.7, 80, [0xffd23f, 0xffffff, 0xff7ad9], 1.8);
      if (v.k === 'cadeau') E.jet(1.3, 5.8, -2.9, 30, FETE, 1.6);
    }
    texte(t, x, y, z, fond) { const s = etiquette(t, { fond, h: 0.2 }); s.position.set(x, y, z); s.userData.vie = 1.6; this.racine.add(s); this.textes.push(s); if (this.textes.length > 4) jette(this.textes.shift()); }
    plan(id) { let m = this.plans.get(id); if (!m) { m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this.peinture(id).tex, transparent: true, side: T.DoubleSide, alphaTest: 0.02, fog: false })); this.racine.add(m); this.plans.set(id, m); } return m; }
    dessineCarte(e) {
      const a = e.actuelle, i = a?.avatar ? PEINTURE.image(a.avatar, () => { this.carteCle = ''; }) : null, cle = JSON.stringify([a, e.chrono > 0 ? 0 : 1, !!i]); if (cle === this.carteCle) return; this.carteCle = cle;
      const g = this.carteT.getContext('2d'); g.clearRect(0, 0, 1024, 300); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(8, 8, 1008, 284, 46); g.fill(); g.lineWidth = 12; g.strokeStyle = ['#9aa3b5', '#25a55f', '#2f7de1', '#8a4be0', '#e0a526'][a ? a.real : 0]; g.stroke(); g.textBaseline = 'middle';
      if (!a) { g.fillStyle = '#1b2347'; g.textAlign = 'center'; g.font = '900 74px Nunito, system-ui'; g.fillText('Dessin libre', 512, 104); g.font = '900 44px Nunito, system-ui'; g.fillStyle = '#56608a'; g.fillText('En attente d’une commande du chat', 512, 200); }
      else {
        g.save(); g.beginPath(); g.arc(146, 150, 104, 0, 7); g.fillStyle = '#d5defa'; g.fill(); g.clip(); if (i) g.drawImage(i, 42, 46, 208, 208); else { g.fillStyle = '#1b2347'; g.font = '900 120px Nunito, system-ui'; g.textAlign = 'center'; g.fillText([...a.nom][0]?.toUpperCase() || '?', 146, 158); } g.restore();
        g.textAlign = 'left'; g.fillStyle = '#d42a35'; g.font = '900 58px Nunito, system-ui'; g.fillText(a.nom, 276, 66, 720); g.fillStyle = '#1b2347';
        let h = 56, l; do { g.font = `900 ${h}px Nunito, system-ui`; l = ['']; for (const m of a.texte.split(' ')) { const s = l[l.length - 1]; if (s && g.measureText(s + ' ' + m).width > 710) l.push(m); else l[l.length - 1] = s ? s + ' ' + m : m; } } while (l.length > 2 && (h -= 4) > 26);
        l.slice(0, 3).forEach((s, k) => g.fillText(s, 276, 132 + k * h * 1.08, 720)); g.font = '900 38px Nunito, system-ui'; g.fillStyle = g.strokeStyle; g.fillText(PEINTURE.NIVEAUX[a.real].nom, 276, 256);
      }
      this.carteX.needsUpdate = true;
    }
    // photo du client collée sur sa tête (ronde), sinon un visage normal
    visage(e) {
      const a = e.actuelle, i = a?.avatar ? PEINTURE.image(a.avatar, () => { this.visCle = ''; }) : null, cle = (a?.id || 0) + (i ? 'i' : ''); if (cle === this.visCle) return; this.visCle = cle; this.client.visible = !!a;
      if (this.vis) { this.client.remove(this.vis); this.vis.material.map.dispose(); this.vis = null; } if (this.nomC) { jette(this.nomC); this.nomC = null; } this.client.userData.tete.visible = !i; if (!a) return;
      if (i) { this.vis = new T.Mesh(new T.CircleGeometry(0.25, 32), new T.MeshBasicMaterial({ map: toile(256, 256, g => g.drawImage(i, 0, 0, 256, 256)), side: T.DoubleSide })); this.vis.position.set(0, 1.5, 0.05); this.client.add(this.vis); }
      this.nomC = etiquette(a.nom, { h: 0.15 }); this.nomC.material.depthTest = true; this.nomC.position.set(-1.62, 1.95, -1.25); this.racine.add(this.nomC); this.et.jet(-1.62, 1.2, -1.2, 20, FETE, 0.9);
    }
    // ---------------------------------------------------------- une image
    maj(dt, local) {
      this.t += dt; const t = this.t, e = this.e, k = v => 1 - Math.exp(-dt * v);
      this.aurores.forEach((a, i) => { a.material.opacity = 0.65 + Math.sin(t * 0.5 + i * 2) * 0.25; });
      const p = this.neigeP; for (let i = 0; i < p.length; i += 3) { p[i + 1] -= dt * (0.4 + (i % 7) * 0.04); p[i] += Math.sin(t + i) * dt * 0.08; const abri = p[i + 2] < -1.3 && p[i + 2] > -3.4 && p[i] > -4.6 && p[i] < 1.9; if (p[i + 1] < (abri ? 3.3 : 0)) p[i + 1] = 7; } this.neigeG.attributes.position.needsUpdate = true;
      this.et.maj(dt); this.textes = this.textes.filter(s => { s.userData.vie -= dt; s.position.y += dt * 0.25; s.material.opacity = Math.min(1, s.userData.vie * 3); if (s.userData.vie <= 0) { jette(s); return false; } return true; });
      for (const q of this.peintures.values()) if (q.compose()) q.tex.needsUpdate = true;
      if (!e) return null;
      this.dessineCarte(e); this.visage(e);
      // tapis et machines
      this.def = (this.def + dt * 0.09 * (e.turbo ? 2.8 : 1)) % 1; const M = new T.Matrix4(), Q = new T.Quaternion(), ax = new T.Vector3(0, 1, 0), un = new T.Vector3(1, 1, 1); for (let i = 0; i < 44; i++) { const s = (i / 44 + this.def / 4) % 1, c = chemin(s); Q.setFromAxisAngle(ax, s * (L1 + L2) < L1 ? 0 : Math.PI / 2); M.compose(new T.Vector3(c[0], c[1] - 0.02, c[2]), Q, un); this.lattes.setMatrixAt(i, M); } this.lattes.instanceMatrix.needsUpdate = true;
      for (const n in this.mach) this.mach[n] = Math.max(0, this.mach[n] - dt); const a = n => (this.mach[n] || 0) > 0;
      this.m.tete.position.x = Math.sin(t * (a('imprimante') ? 14 : 2)) * 0.3; this.m.chaleur.material.opacity = 0.45 + Math.sin(t * 9) * 0.12 + (a('sechoir') ? 0.35 : 0); this.m.presse.position.y = lerp(this.m.presse.position.y, a('plieuse') && Math.sin(t * 16) > 0 ? 0.14 : 0.6, k(20));
      for (const n of ['imprimante', 'sechoir', 'plieuse']) { const v = a(n) ? 0.03 : e.turbo ? 0.012 : 0; this.m[n].scale.set(1 - Math.sin(t * 30) * v, 1 + Math.sin(t * 30) * v, 1); }
      this.lutin.visible = e.niveau >= 2; this.lutin.position.y = Math.abs(Math.sin(t * 5)) * 0.08; this.lutin.userData.bras.forEach((b, i) => { b.rotation.x = -1.2 + Math.sin(t * 8 + i * 3) * 0.6; });
      this.m.neonM.color.set(e.niveau >= 3 ? (Math.sin(t * 7) > -0.96 ? 0xffffff : 0x8a6a90) : 0x7d86b8); this.m.presseM.color.set(e.niveau >= 4 ? 0xffc93a : 0xb9c2dd);
      // fumée de la cheminée
      if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = e.turbo ? 0.35 : 1; const s = new T.Sprite(new T.SpriteMaterial({ map: HALO, color: e.turbo ? 0xffc9e0 : 0xe8edf8, transparent: true, opacity: 0.6, depthWrite: false })); s.position.set(1.3, 5.7, -2.9); s.userData.v = 0; this.racine.add(s); this.fumee.push(s); } this.fumee = this.fumee.filter(s => { s.userData.v += dt; s.position.y += dt * 0.6; s.position.x += dt * 0.25; s.scale.setScalar(0.5 + s.userData.v * 0.5); s.material.opacity = 0.6 * (1 - s.userData.v / 4); if (s.userData.v > 4) { this.racine.remove(s); s.material.dispose(); return false; } return true; });
      // t-shirt en cours : chevalet, ou dans la main
      const S = this.plan(e.dessin), h = e.enMain, main = h && (local?.mains[h.main] || e.j1?.[h.main + 1]);
      if (h) { const c = main || this.posee || (this.posee = [POSE.x - 0.25, 1.3, -0.35]); S.position.lerp(new T.Vector3(c[0], c[1] - 0.18, c[2] - 0.05), local ? 1 : k(16)); S.scale.setScalar(lerp(S.scale.x, 0.55, k(10))); S.rotation.set(-0.25 + Math.sin(t * 6) * 0.05, 0, Math.sin(t * 5) * 0.05); }
      else { S.position.set(CHEVALET.x, CHEVALET.y, CHEVALET.z); S.rotation.set(0, 0, 0); S.scale.setScalar(CHEVALET.t); }
      for (const [id, s] of e.chemises) { const m = this.plan(id), c = chemin(s), plie = s > 0.79; if (!m.userData.s || Math.abs(m.userData.s - s) > 0.2) m.userData.s = s; m.userData.s = lerp(m.userData.s, s, k(12)); const d = chemin(m.userData.s), post = e.poste?.id === id; m.visible = !(post && e.poste.etape > 1); const x = post ? -2.78 : d[0], y = post ? (e.poste.etape ? 0.98 : 1.0) : d[1] + 0.012; m.position.set(x, y, post ? -2.12 : d[2]); m.rotation.set(-Math.PI / 2, 0, 0); const g = plie ? 0.36 : 0.56; m.scale.setScalar(lerp(m.scale.x, g, k(10))); }
      // mur des créations
      e.mur.forEach((c, i) => { const m = this.plan(c.id); m.visible = true; const x = -4.05 + (i % 8) * 0.76; m.position.lerp(new T.Vector3(x, 2.36, -3.14), k(4)); m.rotation.set(0, 0, Math.sin(t * 1.2 + i) * 0.03); m.scale.setScalar(lerp(m.scale.x, 0.7, k(4))); });
      // cartons
      const po = e.poste, B = this.carton, u = B.userData; B.visible = !!po && po.etape > 0; if (B.visible) { const f = po.etape > 1 ? 1 : po.tape ? 1 : 0; u.rab.forEach((q, i) => { q.rotation.z = lerp(q.rotation.z, f ? 0 : (i ? -1 : 1) * -2.2, k(12)); }); u.ru.forEach((q, i) => { q.visible = po.tape > i; }); u.et.visible = po.lettres > 0; if (u.et.visible && u.nom !== po.code + po.lettres) { u.nom = po.code + po.lettres; u.et.material.map?.dispose(); u.et.material.map = toile(256, 128, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#111'; g.textAlign = 'center'; g.font = '900 42px Nunito, system-ui'; g.fillText(po.nom, 128, 48, 240); g.font = '900 54px Nunito, system-ui'; g.fillText(po.code.slice(0, po.lettres), 128, 108); }); u.et.material.needsUpdate = true; } const c = { S: 0.85, M: 1, L: 1.15 }[po.taille]; B.scale.setScalar(c); }
      this.tape = Math.max(0, (this.tape || 0) - dt); this.collegue.userData.bras.forEach((b, i) => { b.rotation.x = lerp(b.rotation.x, po ? -1.15 - (this.tape && (Math.floor(t * 12) + i) % 2 ? 0.5 : 0) : -0.15 + Math.sin(t * 2 + i) * 0.06, k(16)); }); this.collegue.userData.tete.rotation.x = po ? 0.35 : 0;
      this.client.userData.bras.forEach((b, i) => { b.rotation.x = i ? -2.4 + Math.sin(t * 7) * 0.3 : -0.1; }); this.client.position.y = Math.abs(Math.sin(t * 3.2)) * 0.05;
      // départ du camion ou de la fusée
      this.departT = Math.max(0, this.departT - dt); const q = this.departT > 0 ? 5 - this.departT : 0, fu = e.niveau >= 5; this.camion.visible = !fu; this.fusee.visible = fu; const av = q < 2.6 ? q * q * 1.6 : 0, re = q >= 2.6 ? Math.max(0, (5 - q) / 2.4) * 6 : 0; this.camion.position.x = -4.5 - (av || re); this.fusee.position.y = q < 2.6 ? q * q * 1.7 : Math.max(0, (5 - q) / 2.4) * 9; if (fu && q && q < 2) this.et.jet(-4.3, this.fusee.position.y + 0.2, -2.2, 4, [0xff7a2f, 0xffd23f], 0.8);
      // dessinateur
      if (this.geant) { const P = this.pose, d = this.t - (this.opT ?? -99) < 1.6 && this.pointe, c = e.j1 ? { tete: e.j1[0], mains: [e.j1[1], e.j1[2]] } : { tete: [0.02, 1.66, 0.12, -0.06, 0, 0, 1], mains: [[-0.33, 0.98 + Math.sin(t * 2) * 0.02, -0.18, 0, 0, 0, 1, 0], h ? [POSE.x - 0.25, 1.3, -0.35, 0, 0, 0, 1, 1] : d ? [d[0] + 0.05, d[1] - 0.05, d[2] + 0.2, 0, 0, 0, 1, 1] : [0.34, 1.08 + Math.sin(t * 2.3) * 0.02, -0.32, 0, 0, 0, 1, 0]] }; const mel = (A, B, v) => { if (B) for (let i = 0; i < A.length; i++) A[i] = lerp(A[i], B[i], v); }; mel(P.tete, c.tete, k(14)); mel(P.mains[0], c.mains[0], k(18)); mel(P.mains[1], c.mains[1], k(18)); this.geant.maj(P, dt); }
      if (this.mains) this.mains.forEach((m, i) => { const h = local?.mains[i]; m.visible = !!h; if (h) { m.position.set(h[0], h[1], h[2]); m.quaternion.set(h[3], h[4], h[5], h[6]).normalize(); m.scale.setScalar(h[7] ? 0.88 : 1); } });
      return e;
    }
  }
  Object.assign(window, { MondeUsine, USINE: { CHEVALET, POSE, chemin } });
})();
