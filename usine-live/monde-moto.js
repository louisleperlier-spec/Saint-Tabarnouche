/* La mission en moto : la route, les quatre décors, la moto, les maisons à livrer. Partagé par l'écran du live et le casque.
   Repère du pilote : il est à (0,0,0) et regarde vers -z. C'est la route qui bouge, jamais lui. */
(function () {
  const T = THREE, { Fabrique, MAT, HALO, FETE, toile, etiquette, jette, lerp, alea, sapin, maison, mitaine, Geant, Etincelles } = ST, TR = 25, CHANGE = 250, ANNEAU = 4.6;
  const DECORS = {
    village: { nom: 'LE VILLAGE', mot: 'VILLAGE', ciel: [0xf09a9c, 0x4a4fae, 0x0b1238], brume: 0x9a8cca, sol: 0xe6eefc, route: 0xb9c6e6, trait: 0xffffff, banc: 0xffffff, jour: 0xd6ddff, force: 1.75, aurore: 0.25, terre: 0 },
    foret: { nom: 'LA FORÊT', mot: 'FORÊT', ciel: [0x2f9a8c, 0x17406e, 0x060b24], brume: 0x2f6f7c, sol: 0xcfe4ee, route: 0x9cb4c4, trait: 0xf2fbff, banc: 0xeaf6ff, jour: 0xb8fff0, force: 1.6, aurore: 1, terre: 0 },
    ville: { nom: 'LA GRANDE VILLE', mot: 'VILLE', ciel: [0xd0569a, 0x43257e, 0x0c0a2c], brume: 0x5a3590, sol: 0x7d80b0, route: 0x34385e, trait: 0xffd23f, banc: 0xc9cdf0, jour: 0xe6c8ff, force: 1.6, aurore: 0, terre: 0 },
    lune: { nom: 'LA LUNE', mot: 'LUNE', ciel: [0x1c1b3a, 0x0b0b1e, 0x030308], brume: 0x1c1b34, sol: 0xb4b5c6, route: 0x8a8ca4, trait: 0x9ff3ff, banc: 0xc9cad8, jour: 0xf4f6ff, force: 1.9, aurore: 0, terre: 1 } };
  const ORDRE = Object.keys(DECORS);

  // ------------------------------------------------------------ un tronçon de route de 25 m : une forme mate et une forme lumineuse
  function troncon(d, v) {
    const D = DECORS[d], f = new Fabrique(), l = new Fabrique(), z = () => (alea() - 0.5) * TR, plat = [-Math.PI / 2, 0, 0], c = v % 2 ? 1 : -1;
    f.ajoute(new T.PlaneGeometry(150, TR + 0.1), D.sol, [0, 0, 0], plat); f.ajoute(new T.PlaneGeometry(7.4, TR + 0.1), D.route, [0, 0.015, 0], plat);
    for (const s of [-1, 1]) f.ajoute(new T.PlaneGeometry(0.14, TR + 0.1), D.trait, [s * 3.5, 0.03, 0], plat); for (let i = 0; i < 5; i++) f.ajoute(new T.PlaneGeometry(0.18, 2.2), D.trait, [0, 0.03, -10 + i * 5], plat);
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) f.boule(D.banc, 0.42 + alea() * 0.25, [s * (4.15 + alea() * 0.3), 0, -11 + i * 2.75], [1.3, 0.62, 1.7], 8);
    const lampe = (x, zz, col) => { f.cyl(0x23305c, 0.05, 0.08, 4.2, [x, 2.1, zz], [0, 0, 0], 6); l.boule(col, 0.24, [x, 4.3, zz], [1, 1, 1], 8); };
    if (d === 'village') {
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) sapin(f, s * (11 + alea() * 17), z(), 3 + alea() * 4);
      lampe(-3.95, -6, 0xffdf8a); lampe(3.95, 6, 0xffdf8a);
      if (v !== 1) for (let i = 0; i <= 14; i++) { const u = i / 14; l.boule(FETE[i % 5], 0.13, [-4 + u * 8, 5.4 - Math.sin(u * Math.PI) * 0.9, 0], [1, 1.25, 1], 7); } if (v !== 1) for (const s of [-1, 1]) f.cyl(0x8a5c33, 0.07, 0.09, 5.4, [s * 4.05, 2.7, 0], [0, 0, 0], 6);
      if (v === 1) for (const [r, y] of [[0.75, 0.6], [0.52, 1.6], [0.36, 2.3]]) f.boule(0xffffff, r, [c * 6, y, 2]); if (v === 1) { f.cone(0xf08a24, 0.07, 0.4, [c * 6 - c * 0.45, 2.3, 2], [0, 0, c * 1.57], 6); f.cyl(0x23242e, 0.27, 0.3, 0.45, [c * 6, 2.8, 2]); f.cyl(0x23242e, 0.46, 0.46, 0.06, [c * 6, 2.58, 2]); }
    }
    if (d === 'foret') {
      for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) sapin(f, s * (10 + alea() * 16), z(), 6 + alea() * 6); for (let i = 0; i < 2; i++) { const x = s * (5.4 + alea() * 0.6), zz = -9 + i * 13 + alea() * 4; f.cyl(0x6b4a34, 0.2, 0.32, 5.5, [x, 2.75, zz], [0, 0, 0], 7); for (let k = 0; k < 4; k++) f.boule([0xe0702f, 0xd9483b, 0xf2a032][k % 3], 1.1 + alea() * 0.5, [x + (alea() - 0.5) * 1.6, 5.4 + alea() * 1.2, zz + (alea() - 0.5) * 1.6], [1, 0.8, 1], 8); f.cyl(0xc3cad6, 0.17, 0.14, 0.32, [x - s * 0.36, 1.3, zz], [0, 0, 0], 9); } }
      for (let i = 0; i < 10; i++) l.boule(0xe8ff8a, 0.06, [(alea() < 0.5 ? -1 : 1) * (4 + alea() * 6), 0.8 + alea() * 3, z()], [1, 1, 1], 5); lampe(c * 3.95, 0, 0xffa94a);
      if (v === 2) { f.boite(0x8a5c33, 5, 3, 5, [c * 15, 1.5, 0]); f.cone(0x4a3b52, 4.4, 2.6, [c * 15, 4.2, 0], [0, 0.785, 0], 4); f.boite(0x9d4638, 0.7, 2.2, 0.7, [c * 15, 5.2, 1]); for (const q of [-1.3, 1.3]) l.boite(0xffd76a, 0.05, 1, 1, [c * 12.47, 1.7, q]); }
    }
    if (d === 'ville') {
      for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const h = 9 + alea() * 14, L = 8, x = s * (15 + alea() * 2), zz = -6.2 + i * 12.5; f.boite([0x2e3266, 0x3d2c6e, 0x233a6b, 0x4a2a5e][Math.floor(alea() * 4)], L, h, 11, [x, h / 2, zz]); f.boite(0xe8eaff, L + 0.3, 0.3, 11.3, [x, h + 0.1, zz]);
        for (let y = 1; y < h / 2 - 0.6; y++) for (let k = 0; k < 4; k++) { if (alea() < 0.3) continue; l.ajoute(new T.PlaneGeometry(1.3, 1), alea() < 0.75 ? 0xffd98a : 0x8adfff, [x - s * (L / 2 + 0.03), y * 2 + 0.4, zz - 3.9 + k * 2.6], [0, -s * Math.PI / 2, 0]); if (k < 3 && i) l.ajoute(new T.PlaneGeometry(1.3, 1), 0xffc06a, [x - 2.5 + k * 2.5, y * 2 + 0.4, zz + 5.53]); }
        const co = FETE[Math.floor(alea() * 5)]; l.boite(co, 0.25, 2.6 + alea() * 2, 1, [x - s * (L / 2 + 0.7), 5.4, zz + 3]); l.boite(co, 0.2, 0.16, 9.5, [x - s * (L / 2 + 0.12), 2.1, zz]); }
      lampe(-3.95, -6, 0xffffff); lampe(3.95, 6, 0xffffff); if (!v) for (let i = 0; i < 6; i++) f.ajoute(new T.PlaneGeometry(0.75, 3), 0xf4f6ff, [-3 + i * 1.2, 0.028, 0], plat);
    }
    if (d === 'lune') {
      for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const r = 1.5 + alea() * 3, x = s * (12 + alea() * 18), zz = z(); f.tore(0xd3d4e2, r, r * 0.17, [x, 0, zz], plat); f.ajoute(new T.CircleGeometry(r, 18), 0x7d7f96, [x, 0.03, zz], plat); } for (let i = 0; i < 6; i++) f.boule([0x9a9cb2, 0xc6c7d6, 0x85879e][i % 3], 0.4 + alea() * 1.3, [s * (10 + alea() * 18), 0.1, z()], [1.2, 0.8, 1], 7); l.boite(0x7ff0ff, 0.12, 0.12, TR, [s * 3.72, 0.5, 0]); for (const q of [-8, 0, 8]) f.cyl(0x4a4c66, 0.06, 0.06, 0.5, [s * 3.72, 0.25, q], [0, 0, 0], 6); }
      if (v === 0) { f.ajoute(new T.SphereGeometry(3.2, 18, 10, 0, 6.283, 0, 1.571), 0xe8ebf7, [c * 15, 0, 0]); l.boite(0xffd76a, 0.1, 1.2, 1.6, [c * 11.9, 1, 0]); f.cyl(0xc9cad8, 0.08, 0.08, 3, [c * 15, 4.4, 0]); l.boule(0xff4d5e, 0.25, [c * 15, 6, 0]); }
      if (v === 1) { f.cyl(0xffffff, 1, 1.15, 6, [c * 14, 4.2, 0], [0, 0, 0], 14); f.cone(0xe8384f, 1, 2.4, [c * 14, 8.4, 0], [0, 0, 0], 14); for (let i = 0; i < 3; i++) f.boite(0xe8384f, 0.2, 2, 1.4, [c * 14 + Math.sin(i * 2.094) * 1.4, 1.6, Math.cos(i * 2.094) * 1.4], [0, i * 2.094, 0]); l.boule(0x7fd0ff, 0.5, [c * 13.1, 5.4, 0]); }
      if (v === 2) { f.cyl(0xf4f6ff, 0.05, 0.05, 4, [c * 6, 2, 0], [0, 0, 0], 6); f.boite(0x1f5fd0, 0.04, 1, 1.6, [c * 6, 3.4, 0.8]); f.boite(0xffffff, 0.06, 1, 0.22, [c * 6, 3.4, 0.8]); f.boite(0xffffff, 0.06, 0.22, 1.6, [c * 6, 3.4, 0.8]); }
    }
    return [f.geo(), l.geo()];
  }
  function moto() {
    const g = new T.Group(), f = new Fabrique(), rouge = 0xd42a35, noir = 0x1c1d2a, gris = 0x9aa3b8;
    for (const z of [-1.0, 0.72]) { f.tore(noir, 0.3, 0.085, [0, 0.36, z], [0, Math.PI / 2, 0]); f.cyl(gris, 0.17, 0.17, 0.12, [0, 0.36, z], [0, 0, Math.PI / 2], 14); }
    f.boite(noir, 0.3, 0.32, 0.8, [0, 0.45, -0.12]); f.boule(rouge, 0.25, [0, 0.76, -0.28], [0.85, 0.62, 1.5]); f.boite(noir, 0.3, 0.1, 0.72, [0, 0.76, 0.35]); f.boite(rouge, 0.3, 0.16, 0.5, [0, 0.66, 0.72], [0.15, 0, 0]);
    for (const s of [-1, 1]) { f.cyl(gris, 0.03, 0.035, 0.85, [s * 0.11, 0.68, -0.82], [0.42, 0, 0], 8); f.cyl(gris, 0.05, 0.06, 0.85, [s * 0.2, 0.34, 0.5], [Math.PI / 2, 0, 0], 9); f.cyl(noir, 0.022, 0.022, 0.4, [s * 0.2, 1.03, -0.5], [0, s * 0.35, Math.PI / 2], 8); f.cyl(rouge, 0.032, 0.032, 0.14, [s * 0.38, 1.03, -0.44], [0, s * 0.35, Math.PI / 2], 9); f.cyl(gris, 0.01, 0.01, 0.2, [s * 0.33, 1.13, -0.52], [0, 0, s * -0.4], 6); f.boule(gris, 0.05, [s * 0.38, 1.23, -0.52], [1.3, 0.8, 0.4]); }
    f.boule(rouge, 0.2, [0, 0.62, -1.02], [0.7, 0.35, 1.9]); f.boule(rouge, 0.18, [0, 0.93, -0.78], [1.1, 1, 0.8]);
    // caisses de colis : à l'avant sous la main, et derrière
    f.boite(0xb07a45, 0.5, 0.2, 0.34, [0, 0.86, -1.12]); [[-0.13, 0xd42a35], [0.12, 0x1d8a4b]].forEach(([x, c]) => { f.boite(c, 0.2, 0.18, 0.24, [x, 1.0, -1.12]); f.boite(0xffd23f, 0.04, 0.19, 0.25, [x, 1.0, -1.12]); });
    f.boite(0xb07a45, 0.66, 0.34, 0.5, [0, 0.95, 1.02]); [[-0.17, 1.24, 0x1f5fd0], [0.16, 1.22, 0xe0a526], [0, 1.5, 0xd42a35]].forEach(([x, y, c]) => { f.boite(c, 0.28, 0.26, 0.3, [x, y, 1.02]); f.boite(0xfff6e3, 0.05, 0.27, 0.31, [x, y, 1.02]); });
    g.add(f.mesh()); const l = new Fabrique(); l.boule(0xfff3c4, 0.12, [0, 0.93, -0.9], [1, 1, 0.5]); l.boite(0xff3b4a, 0.24, 0.07, 0.03, [0, 0.72, 0.98]); g.add(new T.Mesh(l.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false })));
    const ph = new T.Mesh(new T.PlaneGeometry(5, 9), new T.MeshBasicMaterial({ map: HALO, color: 0xffe9a8, transparent: true, opacity: 0.4, depthWrite: false, blending: T.AdditiveBlending })); ph.rotation.x = -Math.PI / 2; ph.position.set(0, 0.05, -6); g.add(ph); return g;
  }
  function objet(k) {
    const g = new T.Group(), f = new Fabrique();
    if (k === 'neige') { f.boule(0xffffff, 0.75, [0, 0.1, 0], [1.1, 0.8, 0.9]); f.cone(0xf08a24, 0.22, 0.7, [0.1, 1, 0], [0.12, 0, -0.1], 14); f.cyl(0xffffff, 0.12, 0.155, 0.15, [0.11, 1.03, 0], [0.12, 0, -0.1], 14); g.add(f.mesh()); }
    if (k === 'raton') { f.boule(0x7d8294, 0.38, [0, 0.42, 0.1], [0.9, 0.9, 1.3]); f.boule(0x8f94a6, 0.27, [0, 0.95, 0.42], [1.15, 0.95, 0.9]); f.boule(0x23242e, 0.1, [-0.12, 0.98, 0.62], [1.2, 0.8, 0.5]); f.boule(0x23242e, 0.1, [0.12, 0.98, 0.62], [1.2, 0.8, 0.5]); for (const s of [-1, 1]) { f.boule(0xffffff, 0.035, [s * 0.11, 1, 0.68]); f.cone(0x6b7082, 0.09, 0.17, [s * 0.18, 1.23, 0.4], [0, 0, 0], 8); } f.boule(0x111118, 0.045, [0, 0.9, 0.7]); for (let i = 0; i < 5; i++) f.boule(i % 2 ? 0x23242e : 0x9da2b4, 0.17 - i * 0.012, [0, 0.5 + i * 0.16, -0.45 - i * 0.12]); f.boite(0xd42a35, 0.3, 0.24, 0.26, [0, 0.6, 0.72]); f.boite(0xffd23f, 0.06, 0.25, 0.27, [0, 0.6, 0.72]); g.add(f.mesh()); }
    if (k === 'temps') { f.tore(0x4dff9a, 0.42, 0.08, [0, 0, 0]); f.boite(0xffffff, 0.06, 0.28, 0.06, [0, 0.12, 0]); f.boite(0xffffff, 0.2, 0.06, 0.06, [0.09, 0, 0]); g.add(new T.Mesh(f.geo(), new T.MeshBasicMaterial({ vertexColors: true, fog: false }))); const e = etiquette('+3 s', { fond: '#4dff9a', h: 0.34 }); e.position.y = 0.72; g.add(e); g.userData.vole = 1.25; }
    return g;
  }
  function colis() { const f = new Fabrique(); f.boite(0xd42a35, 0.26, 0.2, 0.26, [0, 0, 0]); f.boite(0xffd23f, 0.05, 0.21, 0.27, [0, 0, 0]); f.boite(0xffd23f, 0.27, 0.21, 0.05, [0, 0, 0]); for (const s of [-1, 1]) f.tore(0xffd23f, 0.045, 0.016, [s * 0.05, 0.14, 0], [0.4, 0, s * 0.4]); return f.geo(); }

  class MondeMoto {
    constructor({ vue = 'ecran', chandails = () => [] } = {}) {
      this.vue = vue; this.chandails = chandails; this.scene = new T.Scene(); const r = this.racine = new T.Group(); this.scene.add(r); this.scene.fog = new T.Fog(DECORS.village.brume, 26, 96);
      this.hemi = new T.HemisphereLight(0xd6ddff, 0x8f86a8, 1.75); const s = new T.DirectionalLight(0xffe6c8, 1.9); s.position.set(3, 6, 5); r.add(this.hemi, s, s.target);
      // ciel : trois couleurs qui se mélangent d'un décor à l'autre
      const c3 = a => a.map(x => new T.Color(x)); this.cible = c3(DECORS.village.ciel); this.cielM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: this.cible[0].clone() }, b: { value: this.cible[1].clone() }, c: { value: this.cible[2].clone() } }, vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 a, b, c; varying float h; void main(){ vec3 k = h < .24 ? mix(a, b, clamp(h / .24, 0., 1.)) : mix(b, c, clamp((h - .24) / .5, 0., 1.)); gl_FragColor = vec4(k, 1.);\n#include <colorspace_fragment>\n}' });
      const ci = new T.Mesh(new T.SphereGeometry(110, 32, 20), this.cielM); ci.renderOrder = -5; r.add(ci);
      const p = []; for (let i = 0; i < 380; i++) { const a = alea() * 6.283, h = 0.12 + alea() * 0.85, q = Math.sqrt(1 - h * h); p.push(Math.cos(a) * q * 104, h * 104, Math.sin(a) * q * 104); } const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(p, 3)); r.add(new T.Points(eg, new T.PointsMaterial({ size: 0.75, map: HALO, transparent: true, depthWrite: false, fog: false })));
      const at = toile(256, 128, (x, w, h) => { for (let i = 0; i < w; i++) { const k = (0.35 + 0.65 * Math.abs(Math.sin(i * 0.05) * Math.cos(i * 0.021))) * Math.sin(i / w * Math.PI), d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, 'rgba(120,90,255,0)'); d.addColorStop(0.55, `rgba(80,230,190,${0.4 * k})`); d.addColorStop(0.92, `rgba(120,255,190,${0.85 * k})`); d.addColorStop(1, 'rgba(120,255,190,0)'); x.fillStyle = d; x.fillRect(i, 0, 1, h); } });
      this.aurores = [[-30, 32, -88, 90, 28, 0.25], [34, 38, -86, 80, 30, -0.3]].map(([x, y, z, l, h, a]) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: at, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false, side: T.DoubleSide })); m.position.set(x, y, z); m.rotation.y = a; r.add(m); return m; });
      this.terre = new T.Mesh(new T.CircleGeometry(13, 48), new T.MeshBasicMaterial({ transparent: true, opacity: 0, fog: false, depthWrite: false, map: toile(256, 256, g => { const d = g.createRadialGradient(95, 90, 20, 128, 128, 128); d.addColorStop(0, '#7fd0ff'); d.addColorStop(0.7, '#1f5fd0'); d.addColorStop(1, '#0b1f66'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4fbf6d'; for (const [x, y, a, b, q] of [[90, 80, 46, 30, 0.4], [130, 150, 28, 44, -0.3], [195, 90, 26, 34, 0.6], [60, 170, 26, 14, 0]]) { g.beginPath(); g.ellipse(x, y, a, b, q, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, a] of [[70, 50, 40], [150, 60, 34], [110, 190, 46], [200, 160, 30]]) { g.beginPath(); g.ellipse(x, y, a, 7, 0.2, 0, 7); g.fill(); } }) })); this.terre.position.set(-26, 38, -92); this.terre.lookAt(0, 1.5, 0); r.add(this.terre);
      this.route = new T.Group(); r.add(this.route); this.geos = {}; for (const d of ORDRE) this.geos[d] = [0, 1, 2].map(v => troncon(d, v)); this.clair = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      this.troncons = new Map(); this.libres = []; this.portes = new Map(); this.decors = []; this.modeles = Array.from({ length: 12 }, (_, i) => { const m = maison(i, [0, 0]); m.rotation.y = 0; m.scale.setScalar(9.5); m.userData.vitre.color.set(0xffd76a); return m; });
      this.maisons = new Map(); this.objets = new Map(); this.formes = {}; for (const k of ['neige', 'raton', 'temps']) this.formes[k] = objet(k); this.geoA = new T.TorusGeometry(0.62, 0.09, 9, 28); this.matA = ['#ffffff', '#ffd23f', '#3dff8f'].map(c => new T.MeshBasicMaterial({ color: c, toneMapped: false }));
      this.moto = moto(); r.add(this.moto); this.geoC = colis(); this.vols = []; this.tex = new Map(); this.nColis = 0; this.mainsColis = [0, 1].map(() => { const g = new T.Group(); g.visible = false; r.add(g); return g; });
      if (vue === 'ecran') { this.geant = new Geant(); r.add(this.geant.g); this.pose = { tete: [0, 1.6, 0.05, 0, 0, 0, 1], mains: [[-0.38, 1.07, -0.42, 0, 0, 0, 1, 0], [0.38, 1.07, -0.42, 0, 0, 0, 1, 0]] }; }
      else {
        this.mains = [-1, 1].map(c => { const m = mitaine(c); r.add(m); return m; });
        const pl = (l, h, w, q) => { const c = document.createElement('canvas'); c.width = w; c.height = q; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, fog: false, depthTest: false })); m.renderOrder = 12; r.add(m); return m; };
        this.cadran = pl(0.44, 0.22, 640, 320); this.cadran.position.set(0, 1.17, -0.66); this.cadran.rotation.x = -0.5; this.tableau = pl(3.5, 1.09, 1024, 320); this.tableau.position.set(0, 2.55, -4.2);
        // confort : les bords de la vue s'assombrissent quand ça roule, et le noir se lève au départ
        this.oeillere = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, map: toile(256, 256, g => { const d = g.createRadialGradient(128, 128, 38, 128, 128, 86); d.addColorStop(0, 'rgba(4,6,20,0)'); d.addColorStop(1, 'rgba(4,6,20,1)'); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }) })); this.oeillere.renderOrder = 20; r.add(this.oeillere);
        this.voile = new T.Mesh(new T.SphereGeometry(0.4, 12, 8), new T.MeshBasicMaterial({ color: 0x04061a, side: T.BackSide, transparent: true, depthTest: false, depthWrite: false, fog: false })); this.voile.renderOrder = 30; r.add(this.voile);
      }
      this.et = new Etincelles(vue === 'casque' ? 260 : 600); this.et.pts.material.size = 0.2; this.route.add(this.et.pts);
      const n = vue === 'casque' ? 260 : 520, q = this.vent = new Float32Array(n * 6); this.ventP = Array.from({ length: n }, () => [(alea() - 0.5) * 26, alea() * 9, -alea() * 40]); this.ventG = new T.BufferGeometry(); this.ventG.setAttribute('position', new T.BufferAttribute(q, 3)); const vl = new T.LineSegments(this.ventG, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, fog: false })); vl.frustumCulled = false; r.add(vl);
      this.textes = []; this.t = 0; this.debut();
    }
    debut() { this.s = this.sBut = 0; this.x = 0; this.v = 0; this.pench = 0; this.noir = 1; this.dernierD = ''; for (const m of [this.troncons, this.maisons, this.objets, this.portes]) { for (const o of m.values()) this.enleve(o); m.clear(); } for (const v of this.vols) this.route.remove(v.g); this.vols = []; this.decors = []; this.textes.forEach(jette); this.textes = []; this.actif = false; }
    enleve(o) { this.route.remove(o.g || o); if (o.nom) jette(o.nom); if (o.sup) { o.sup.material.map.dispose(); o.sup.material.dispose(); } }
    // un colis sur deux est un vrai t-shirt du mur
    remplit(g, i) {
      g.clear(); const l = this.chandails(); if (i % 2 && l.length) { const u = '/mur/' + l[Math.floor(i / 2) % Math.min(l.length, 8)].f, im = PEINTURE.image(u, () => {}); if (im) { let t = this.tex.get(u); if (!t) { t = toile(256, 256, c => c.drawImage(im, 0, 0, 256, 256)); this.tex.set(u, t); } const m = new T.Mesh(new T.PlaneGeometry(0.62, 0.62), new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, side: T.DoubleSide, toneMapped: false })); g.add(m); return; } }
      g.add(new T.Mesh(this.geoC, MAT));
    }
    prend(i) { const g = this.mainsColis[i]; g.userData.n = this.nColis++; this.remplit(g, g.userData.n); g.visible = true; }
    lache(i) { this.mainsColis[i].visible = false; }
    texte(t, x, y, z, fond, h = 0.5) { const s = etiquette(t, { fond, h }); s.position.set(x, y, z); s.userData.vie = 1.7; this.route.add(s); this.textes.push(s); if (this.textes.length > 5) jette(this.textes.shift()); }
    affiche(h, p = '', ms = 1800) { if (!this.tableau) return; const t = this.tableau.material.map, g = t.image.getContext('2d'); g.clearRect(0, 0, 1024, 320); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [s, px, y, c] of [[h, 130, p ? 110 : 160, '#ffd23f'], [p, 66, 245, '#ffffff']]) { if (!s) continue; g.font = `900 ${px}px Nunito, system-ui`; g.lineWidth = px * 0.2; g.strokeStyle = '#0a1233'; g.strokeText(s, 512, y, 980); g.fillStyle = c; g.fillText(s, 512, y, 980); } t.needsUpdate = true; this.tabFin = this.t + ms / 1000; }
    effet(v) {
      const k = v.k, E = this.et; if (!k.startsWith('m-')) return;
      if (k === 'm-depart') { this.debut(); this.affiche('MISSION MOTO', 'Penche-toi pour tourner. Lance les colis !', 2600); }
      if (k === 'm-compte') this.affiche(String(v.n), '', 1000); if (k === 'm-go') this.affiche('C’EST PARTI !', '', 1200);
      if (k === 'm-lance') { const g = new T.Group(); this.remplit(g, this.vue === 'casque' ? this.dernierLance ?? 0 : this.nColis++); g.scale.setScalar(1.5); this.route.add(g); this.vols.push({ g, de: v.de, vers: v.vers, T: v.T, t: 0 }); }
      if (k === 'm-livre') { const m = this.maisons.get(v.id); if (m) { E.jet(m.c * ANNEAU, 1.7, -m.s, 46, FETE, 4.5, 4); this.texte(v.nom ? `Livré chez ${v.nom} !` : 'Livré !', m.c * 4.2, 3.4, -m.s, v.or ? '#ffd23f' : '#3dff8f', 0.62); } if (v.combo > 2 && this.vue === 'casque') this.affiche(`${v.combo} DE SUITE !`, '', 900); }
      if (k === 'm-bang') { E.jet(this.x, 0.8, -this.s - 1.5, 40, [0xffffff, 0xcfe0ff], 4, 5); const o = this.objets.get(v.id); if (o) { this.route.remove(o.g); o.parti = true; } this.affiche(v.quoi === 'raton' ? 'OUPS, UN RATON !' : 'DANS LE BANC !', '', 1000); }
      if (k === 'm-temps') { const o = this.objets.get(v.id); if (o) { this.route.remove(o.g); o.parti = true; } E.jet(this.x, 1.3, -this.s - 1.5, 24, [0x4dff9a, 0xffffff], 3); this.affiche('+3 SECONDES', '', 900); }
      if (k === 'm-bonus') { this.affiche(v.quoi === 'partage' ? 'MERCI DU PARTAGE !' : 'MERCI !', `${v.nom}${v.plus ? ` : +${v.plus} secondes` : ''}`, 2200); E.jet(this.x, 4, -this.s - 9, 70, FETE, 6, 3); }
      if (k === 'm-nitro') this.affiche('TURBO !', 'Merci pour les J’aime', 1500); if (k === 'm-decor') this.affiche(DECORS[v.d].nom, '', 2000); if (k === 'm-but') { this.affiche('OBJECTIF ATTEINT !', 'Continue !', 2200); E.jet(this.x, 5, -this.s - 11, 140, FETE, 8, 3); }
      if (k === 'm-fin') { this.affiche(v.reussi ? 'MISSION RÉUSSIE !' : 'BELLE TOURNÉE !', `${v.n} livraison${v.n > 1 ? 's' : ''}`, 9000); this.feux = 7; }
    }
    recoit(M) {
      this.sBut = M.s; this.vBut = M.v; this.xBut = M.x; M.decors.forEach((d, i) => { this.decors[M.iDecor + i] = d; });
      if (!this.actif) { this.actif = true; this.s = M.s; this.x = M.x; }
      // maisons et objets : créés quand le Mac les annonce, enlevés quand ils sont derrière
      const vus = new Set(); for (const [id, s, c, nom, or, mod, fait] of M.maisons) { vus.add(id); let m = this.maisons.get(id); if (!m) { const g = new T.Group(), h = this.modeles[mod].clone(); h.position.set(c * 8.2, 0, 0); h.rotation.y = -c * Math.PI / 2; h.children[2].visible = h.children[3].visible = false; const a = new T.Mesh(this.geoA, this.matA[or]); a.position.set(c * ANNEAU, 1.5, 0); g.add(h, a); g.position.z = -s; this.route.add(g); m = { g, h, a, s, c }; this.maisons.set(id, m); }
        if (nom !== m.texte || or !== m.or) { m.texte = nom; m.or = or; m.a.material = this.matA[fait ? 2 : or]; if (m.nom) jette(m.nom); m.nom = nom ? etiquette(nom, { fond: or ? '#ffd23f' : '#ffffff', h: 0.95 }) : null; if (m.nom) { m.nom.material.depthTest = true; m.nom.position.set(c * 5.6, 4.7, 0.6); m.g.add(m.nom); } }
        if (fait && !m.fait) { m.fait = 1; m.a.material = this.matA[2]; m.h.children[2].visible = m.h.children[3].visible = true; m.saut = 0.6; } }
      for (const [id, m] of this.maisons) if (!vus.has(id)) { this.enleve(m); this.maisons.delete(id); }
      const vo = new Set(); for (const [id, s, x, k, fait] of M.objets) { vo.add(id); if (!this.objets.has(id) && fait !== 1) { const g = this.formes[k].clone(); g.position.set(x, this.formes[k].userData.vole || 0, -s); this.route.add(g); this.objets.set(id, { g, k, x }); } } for (const [id, o] of this.objets) if (!vo.has(id)) { this.route.remove(o.g); this.objets.delete(id); }
    }
    dessineCadran(M) { const cle = [M.reste, M.livres, M.combo, M.nitro, M.phase].join(); if (cle === this.cadCle) return; this.cadCle = cle; const t = this.cadran.material.map, g = t.image.getContext('2d'); g.clearRect(0, 0, 640, 320); g.fillStyle = 'rgba(10,18,51,.92)'; g.beginPath(); g.roundRect(6, 6, 628, 308, 50); g.fill(); g.lineWidth = 9; g.strokeStyle = M.nitro ? '#ffd23f' : '#d42a35'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = M.reste < 15 ? '#ff8a8a' : '#fff'; g.font = '900 108px Nunito, system-ui'; g.fillText(`${Math.floor(M.reste / 60)}:${String(M.reste % 60).padStart(2, '0')}`, 168, 130, 270); g.fillStyle = '#ffd23f'; g.fillText(`${M.livres}/${M.but}`, 468, 130, 290); g.fillStyle = '#c9d4ff'; g.font = '900 44px Nunito, system-ui'; g.fillText('temps', 168, 240); g.fillText(M.combo > 1 ? `${M.combo} de suite` : 'livraisons', 470, 240, 290); t.needsUpdate = true; }
    // M : la mission envoyée par le Mac ; local : tête et mains du casque ; j1 : les mêmes, reçues par l'écran
    maj(dt, M, { local, j1, xLocal } = {}) {
      this.t += dt; const t = this.t, k = v => 1 - Math.exp(-dt * v); this.v = lerp(this.v, this.vBut || 0, k(6)); this.sBut += (this.vBut || 0) * dt; this.s += this.v * dt; const ec = this.sBut - this.s; this.s = Math.abs(ec) > 4 ? this.sBut : this.s + ec * k(3); const x0 = this.x; this.x = lerp(this.x, xLocal ?? this.xBut ?? 0, k(xLocal === undefined ? 10 : 9));
      this.route.position.set(-this.x, 0, this.s); this.pench = lerp(this.pench, Math.max(-0.3, Math.min(0.3, -(this.x - x0) / Math.max(dt, 0.001) * 0.09)), k(8)); this.moto.rotation.z = this.pench * (this.vue === 'casque' ? 0.5 : 1); this.moto.position.y = Math.sin(t * 23) * 0.004 * Math.min(1, this.v / 4);
      // décors
      const ic = Math.floor(this.s / TR), dA = i => this.decors[Math.max(0, Math.min(this.decors.length - 1, Math.floor(i * TR / CHANGE)))] || 'village';
      for (let i = ic - 1; i < ic + 5; i++) if (!this.troncons.has(i)) { const [a, b] = this.geos[dA(i)][((i % 3) + 3) % 3], g = this.libres.pop() || (() => { const q = new T.Group(); q.add(new T.Mesh(a, MAT), new T.Mesh(b, this.clair)); return q; })(); g.children[0].geometry = a; g.children[1].geometry = b; g.position.z = -(i + 0.5) * TR; this.route.add(g); this.troncons.set(i, g); } for (const [i, g] of this.troncons) if (i < ic - 1 || i > ic + 5) { this.route.remove(g); this.libres.push(g); this.troncons.delete(i); }
      for (let i = 1; i < this.decors.length; i++) { const z = i * CHANGE, pres = z > this.s - 12 && z < this.s + 105; if (pres && this.decors[i] && !this.portes.has(i)) { const g = new T.Group(), f = new Fabrique(); for (let q = 0; q <= 16; q++) { const a = q / 16 * Math.PI; f.boule(q % 2 ? 0xd42a35 : 0xffffff, 0.42, [Math.cos(a) * 4.4, Math.sin(a) * 5.4, 0], [1, 1, 1], 9); } g.add(f.mesh()); const e = etiquette(DECORS[this.decors[i]].nom, { fond: '#ffd23f', h: 1.3 }); e.position.y = 6.6; g.add(e); g.position.z = -z; this.route.add(g); this.portes.set(i, g); } if (!pres && this.portes.has(i)) { const g = this.portes.get(i); this.route.remove(g); jette(g.children[1]); this.portes.delete(i); } }
      const D = DECORS[dA(Math.floor((this.s + 8) / TR))], u = this.cielM.uniforms, q = k(1.6), c = new T.Color(); ['a', 'b', 'c'].forEach((n, i) => u[n].value.lerp(c.set(D.ciel[i]), q)); this.scene.fog.color.lerp(c.set(D.brume), q); this.hemi.color.lerp(c.set(D.jour), q); this.hemi.intensity = lerp(this.hemi.intensity, D.force, q); this.aurores.forEach((a, i) => { a.material.opacity = lerp(a.material.opacity, D.aurore * (0.75 + Math.sin(t * 0.6 + i * 2) * 0.25), q); }); this.terre.material.opacity = lerp(this.terre.material.opacity, D.terre, q); this.terre.visible = this.terre.material.opacity > 0.02;
      // maisons, objets, colis en vol
      for (const m of this.maisons.values()) { m.a.rotation.y = t * 2; m.a.position.y = 1.5 + Math.sin(t * 3 + m.s) * 0.08; m.saut = Math.max(0, (m.saut || 0) - dt); m.h.scale.setScalar(9.5 * (1 + Math.sin(m.saut * 16) * m.saut * 0.16)); if (m.nom) m.nom.visible = m.s - this.s < 62; }
      for (const o of this.objets.values()) { if (o.k === 'temps') o.g.rotation.y = t * 2.5; if (o.k === 'raton') { o.g.position.y = Math.abs(Math.sin(t * 6 + o.x)) * 0.12; o.g.rotation.y = Math.sin(t * 4) * 0.25; } }
      this.vols = this.vols.filter(v => { v.t += dt; const p = Math.min(1, v.t / v.T); v.g.position.set(lerp(v.de[0], v.vers[0], p), lerp(v.de[1], v.vers[1], p) + Math.sin(p * Math.PI) * 1.1, -lerp(v.de[2], v.vers[2], p)); v.g.rotation.set(v.t * 7, v.t * 5, 0); if (v.t > v.T + (v.vers[1] < 1 ? 1.5 : 0)) { this.route.remove(v.g); return false; } return true; });
      this.et.maj(dt); this.textes = this.textes.filter(s => { s.userData.vie -= dt; s.position.y += dt * 0.7; s.material.opacity = Math.min(1, s.userData.vie * 3); if (s.userData.vie <= 0) { jette(s); return false; } return true; });
      if (this.feux > 0) { this.feux -= dt; if ((this.feuT = (this.feuT || 0) - dt) < 0) { this.feuT = 0.35; this.et.jet(this.x + (Math.random() - 0.5) * 12, 5 + Math.random() * 4, -this.s - 12 - Math.random() * 6, 60, [FETE[Math.floor(Math.random() * 6)], 0xffffff], 6, 2, 1.2); } }
      // neige et vent : des traits qui s'allongent avec la vitesse
      const L = 0.05 + this.v * (M?.nitro ? 0.11 : 0.035), w = this.vent; this.ventP.forEach((a, i) => { a[2] += dt * (this.v * 1.15 + 0.4); a[1] -= dt * 0.7; if (a[2] > 3 || a[1] < 0) { a[0] = (Math.random() - 0.5) * 26; a[1] = 0.4 + Math.random() * 9; a[2] = -40 + (a[2] > 3 ? 0 : Math.random() * 36); if (Math.abs(a[0]) < 1.4) a[0] += a[0] < 0 ? -1.4 : 1.4; } w.set([a[0], a[1], a[2], a[0], a[1] + 0.02, a[2] - L], i * 6); }); this.ventG.attributes.position.needsUpdate = true;
      // pilote
      if (this.geant) { const P = this.pose, a = j1 ? { tete: j1[0], mains: [j1[1], j1[2]] } : { tete: [0, 1.6, 0.05, 0, 0, 0, 1], mains: [[-0.38, 1.07, -0.42, 0, 0, 0, 1, 1], [0.38, 1.07, -0.42, 0, 0, 0, 1, 1]] }; if (!j1 && this.vols.some(v => v.t < 0.45)) a.mains[this.vols.at(-1).vers[0] > 0 ? 1 : 0] = [this.vols.at(-1).vers[0] > 0 ? 0.75 : -0.75, 1.6, -0.35, 0, 0, 0, 1, 0]; const mel = (A, B, v) => { if (B) for (let i = 0; i < A.length; i++) A[i] = lerp(A[i], B[i], v); }; mel(P.tete, a.tete, k(14)); mel(P.mains[0], a.mains[0], k(18)); mel(P.mains[1], a.mains[1], k(18)); this.geant.maj(P, dt); this.geant.g.rotation.z = this.pench * 0.8;
        if (j1) [0, 1].forEach(i => { const h = j1[i + 1], g = this.mainsColis[i], on = !!h?.[7]; if (on && !g.visible) this.prend(i); if (!on) g.visible = false; if (h) g.position.set(P.mains[i][0], P.mains[i][1] - 0.02, P.mains[i][2] - 0.12); }); else this.mainsColis.forEach(g => { g.visible = false; }); }
      if (this.mains) {
        this.mains.forEach((m, i) => { const h = local?.mains[i]; m.visible = !!h; if (h) { m.position.set(h[0], h[1], h[2]); m.quaternion.set(h[3], h[4], h[5], h[6]).normalize(); m.scale.setScalar(h[7] ? 0.88 : 1); this.mainsColis[i].position.set(h[0], h[1] + 0.02, h[2] - 0.14); } });
        if (M) this.dessineCadran(M); this.tableau.visible = t < (this.tabFin || 0); this.noir = Math.max(0, this.noir - dt * 1.6); this.voile.visible = this.noir > 0; this.voile.material.opacity = this.noir;
        if (local) { const [x, y, z, ...r] = local.tete; this.voile.position.set(x, y, z); this.oeillere.quaternion.set(...r).normalize(); this.oeillere.position.set(0, 0, -0.55).applyQuaternion(this.oeillere.quaternion).add(new T.Vector3(x, y, z)); this.oeillere.material.opacity = Math.min(0.8, this.v / 8 * 0.7); }
      }
    }
  }
  Object.assign(window, { MondeMoto, MOTO_DECORS: DECORS });
})();
