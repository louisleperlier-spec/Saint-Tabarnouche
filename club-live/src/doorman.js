// Gros-Gilles, le doorman : un orignal en smoking, lunettes fumées, nœud papillon à carreaux.
import { THREE, mat, or, boule, boite, cyl, tour, pose, groupe, Membre, toile, vers, doux } from './formes.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function carreaux() { return toile(64, 64, (x, w) => { x.fillStyle = '#c4231c'; x.fillRect(0, 0, w, w); x.fillStyle = '#1a090888'; x.fillRect(0, 0, w / 2, w); x.fillRect(0, 0, w, w / 2); }).t; }
function panache(cote) {
  // Bois palmés : une palme ronde avec ses pointes
  const s = new THREE.Shape(); s.moveTo(0, -0.07); s.bezierCurveTo(0.3, -0.12, 0.42, -0.02, 0.55, 0.0);
  s.bezierCurveTo(0.75, -0.1, 0.95, -0.16, 1.1, -0.06); s.bezierCurveTo(1.17, 0.0, 1.08, 0.08, 0.99, 0.1);
  s.bezierCurveTo(1.15, 0.12, 1.36, 0.16, 1.4, 0.28); s.bezierCurveTo(1.4, 0.38, 1.25, 0.34, 1.12, 0.33);
  s.bezierCurveTo(1.25, 0.42, 1.42, 0.6, 1.36, 0.7); s.bezierCurveTo(1.27, 0.78, 1.12, 0.6, 1.0, 0.53);
  s.bezierCurveTo(1.05, 0.68, 1.1, 0.92, 1.0, 0.97); s.bezierCurveTo(0.88, 0.99, 0.84, 0.75, 0.78, 0.62);
  s.bezierCurveTo(0.76, 0.76, 0.72, 0.92, 0.62, 0.9); s.bezierCurveTo(0.52, 0.86, 0.58, 0.6, 0.52, 0.42);
  s.bezierCurveTo(0.42, 0.22, 0.25, 0.12, 0, 0.09);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.045, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 8 }), m = pose(g, mat('#d9b27c', 0.6)); m.scale.set(cote, 1, 1); if (cote < 0) m.material = mat('#d9b27c', 0.6, { side: THREE.DoubleSide }); return groupe(m);
}
export class Doorman {
  constructor() {
    const poil = mat('#7a4a2b', 0.72), poilC = mat('#94603b', 0.7), noir = mat('#1a1c26', 0.42), satin = mat('#343848', 0.25), blanc = mat('#f6f1e6', 0.6), sabot = mat('#2a1c16', 0.4);
    const g = this.g = new THREE.Group(), corps = this.corps = new THREE.Group(); g.add(corps);
    // corps : une grosse poire en smoking
    const profil = [[0, 0.62], [0.62, 0.64], [0.93, 0.95], [1.0, 1.45], [0.94, 1.95], [0.8, 2.35], [0.5, 2.62], [0, 2.68]], buste = pose(tour(profil, 36), noir); buste.scale.z = 0.86; corps.add(buste);
    // chemise : même forme, un quartier devant
    const pl = new THREE.LatheGeometry(new THREE.SplineCurve(profil.map(p => new THREE.Vector2(p[0] + 0.014, p[1]))).getPoints(28).map(p => p.set(Math.max(0, p.x), p.y)), 14, -0.5, 1.0), pa = pl.attributes.position;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), k = Math.min(1, Math.max(0.02, (y - 1.12) / 1.25)), a = Math.atan2(pa.getX(i), pa.getZ(i)) * k, r = Math.hypot(pa.getX(i), pa.getZ(i)); pa.setX(i, Math.sin(a) * r); pa.setZ(i, Math.cos(a) * r); } pl.computeVertexNormals();
    const chemise = pose(pl, blanc); chemise.scale.z = 0.86; corps.add(chemise);
    for (const c of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(0.02, 0); s.bezierCurveTo(0.2, 0.35, 0.34, 0.7, 0.4, 1.12); s.lineTo(0.62, 0.98); s.lineTo(0.47, 0.88); s.lineTo(0.58, 0.78); s.bezierCurveTo(0.42, 0.45, 0.2, 0.15, 0.02, 0);
      const l = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 }), p = l.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 1.3, z = p.getZ(i), pt = new THREE.SplineCurve(profil.map(q => new THREE.Vector2(...q))); const u = Math.min(1, Math.max(0, (y - 0.62) / 2.06)); let R = 0.8; for (let k = 0; k < profil.length - 1; k++) if (y >= profil[k][1] && y <= profil[k + 1][1]) { const f = (y - profil[k][1]) / (profil[k + 1][1] - profil[k][1]); R = profil[k][0] + (profil[k + 1][0] - profil[k][0]) * doux(f) * 0.5 + (profil[k + 1][0] - profil[k][0]) * f * 0.5; } p.setXYZ(i, x * c, y, (Math.sqrt(Math.max(0.01, R * R - x * x)) + 0.04 + z) * 0.86); }
      l.computeVertexNormals(); const m = pose(l, mat('#343848', 0.25, { side: THREE.DoubleSide })); corps.add(m); }
    for (const y of [1.06, 0.86]) corps.add(pose(boule(1, 12), or(), 0, y, (y > 1 ? 0.97 : 0.89) * 0.86 + 0.02, 0.045));
    for (const y of [1.95, 1.65]) corps.add(pose(boule(1, 10), noir, 0, y, (y > 1.8 ? 0.95 : 1.0) * 0.86 + 0.02, 0.03));
    // nœud papillon à carreaux
    const plaid = new THREE.MeshStandardMaterial({ map: carreaux(), roughness: 0.7 }), nd = this.noeud = new THREE.Group(); nd.position.set(0, 2.42, 0.72); for (const c of [-1, 1]) { const b = pose(boule(1, 16), plaid, 0.2 * c, 0, 0, 0.2, 0.15, 0.1); b.rotation.z = 0.25 * c; nd.add(b); } nd.add(pose(boule(1, 12), plaid, 0, 0, 0.06, 0.085)); corps.add(nd);
    // jambes et sabots
    for (const c of [-1, 1]) { g.add(pose(cyl(0.3, 0.24, 0.7), noir, 0.42 * c, 0.5, 0)); const s = pose(boule(1, 18), sabot, 0.45 * c, 0.13, 0.13, 0.3, 0.17, 0.38); g.add(s); g.add(pose(boite(0.03, 0.14, 0.3, 0.012), mat('#0d0806', 0.8), 0.45 * c, 0.15, 0.38)); }
    // tête
    const t = this.tete = new THREE.Group(); t.position.set(0, 2.62, 0.12); corps.add(t);
    const cou = pose(cyl(0.42, 0.56, 0.5), poil, 0, 0.02, -0.05); t.add(cou);
    const cr = this.crane = new THREE.Group(); cr.position.y = 0.36; t.add(cr);
    cr.add(pose(boule(1, 28), poil, 0, 0.3, 0, 0.52, 0.56, 0.5));
    // museau : l'arête du nez, le gros bout rond, les narines et la bouche posées sur sa surface
    const N = { y: -0.05, z: 0.78, a: 0.43, b: 0.34, c: 0.32 }, surf = (x, y) => N.z + N.c * Math.sqrt(Math.max(0.02, 1 - (x / N.a) ** 2 - ((y - N.y) / N.b) ** 2));
    cr.add(pose(boule(1, 24), poil, 0, 0.14, 0.42, 0.33, 0.25, 0.42), pose(boule(1, 30), poilC, 0, N.y, N.z, N.a, N.b, N.c));
    for (const c of [-1, 1]) { const n = pose(boule(1, 16), mat('#24120b', 0.5), 0.17 * c, 0.05, surf(0.17, 0.05) - 0.012, 0.075, 0.055, 0.03); n.rotation.set(-0.3, 0.45 * c, 0.5 * c); cr.add(n); }
    cr.add(pose(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-0.27, -0.18, -0.08, 0.02, 0.12, 0.2, 0.28].map(x => { const y = -0.22 + x * x * 1.1 + x * 0.12; return V(x, y, surf(x, y) + 0.002); })), 24, 0.014, 6), mat('#24120b', 0.6), 0, 0, 0, 1, 1, 1, false));
    const mach = this.machoire = new THREE.Group(); mach.position.set(0, -0.2, 0.28); cr.add(mach); mach.add(pose(boule(1, 20), poil, 0, -0.09, 0.33, 0.34, 0.15, 0.32)); mach.add(pose(boule(1, 16), mat('#5a1518', 0.6), 0, 0.0, 0.36, 0.28, 0.06, 0.28));
    const barbe = this.barbe = pose(tour([[0, -0.5], [0.07, -0.42], [0.15, -0.15], [0.12, 0], [0, 0.04]], 16), poil, 0, -0.14, 0.2); mach.add(barbe);
    // yeux, paupières, sourcils
    this.paup = []; this.sour = [];
    for (const c of [-1, 1]) { cr.add(pose(boule(1, 18), blanc, 0.21 * c, 0.42, 0.4, 0.145, 0.15, 0.1)); const ir = pose(boule(1, 12), mat('#170d08', 0.2), 0.2 * c, 0.41, 0.49, 0.06, 0.065, 0.03); cr.add(ir); (this.iris ||= []).push(ir); const p = pose(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), poil, 0.21 * c, 0.42, 0.4, 0.165, 0.17, 0.125); cr.add(p); this.paup.push(p); const s = pose(boite(0.3, 0.085, 0.12, 0.04), mat('#3c2213', 0.8), 0.22 * c, 0.64, 0.46); cr.add(s); this.sour.push(s); }
    // lunettes fumées
    const lu = this.lunettes = new THREE.Group(); lu.position.set(0, 0.42, 0.56); const verre = mat('#0b0c14', 0.08, { metalness: 0.5 }); for (const c of [-1, 1]) { const v = pose(boite(0.35, 0.24, 0.07, 0.035), verre, 0.215 * c, 0, 0); v.rotation.y = 0.22 * c; lu.add(v); const br = pose(boite(0.03, 0.045, 0.5, 0.012), verre, 0.43 * c, 0.05, -0.26); lu.add(br); const rf = pose(boite(0.05, 0.16, 0.01, 0.004), mat('#ffffff', 0.3, { transparent: true, opacity: 0.5 }), 0.15 * c + 0.03, 0.01, 0.045, 1, 1, 1, false); rf.rotation.set(0, 0.22 * c, -0.5); lu.add(rf); } lu.add(pose(boite(0.12, 0.045, 0.05, 0.02), verre, 0, 0.05, 0.02)); cr.add(lu);
    // oreilles, panache, oreillette
    this.oreilles = []; for (const c of [-1, 1]) { const o = new THREE.Group(); o.position.set(0.46 * c, 0.5, -0.08); o.add(pose(boule(1, 16), poil, 0.2 * c, 0, 0, 0.25, 0.11, 0.09), pose(boule(1, 12), mat('#c98d6b', 0.8), 0.2 * c, 0.0, 0.055, 0.17, 0.065, 0.05)); o.rotation.z = -0.25 * c; cr.add(o); this.oreilles.push(o);
      const b = panache(c); b.position.set(0.24 * c, 0.76, -0.12); b.scale.setScalar(0.76); b.rotation.set(-0.12, 0.28 * -c, 0.0); cr.add(b); }
    const fil = new THREE.CatmullRomCurve3([V(0.47, 0.3, 0.12), V(0.56, 0.12, 0.16), V(0.45, -0.05, 0.16), V(0.54, -0.2, 0.1)]); cr.add(pose(new THREE.TubeGeometry(fil, 24, 0.018, 6), blanc), pose(boule(1, 12), blanc, 0.47, 0.3, 0.12, 0.06));
    // bras
    const bras = { l1: 0.82, l2: 0.78, r1: 0.31, r2: 0.25, r3: 0.19, m1: noir };
    this.bg = new Membre(corps, bras); this.bd = new Membre(corps, bras); this.mains = [];
    for (const c of [-1, 1]) { const m = new THREE.Group(); m.add(pose(cyl(0.2, 0.2, 0.1), blanc, 0, -0.03, 0), pose(boule(1, 18), sabot, 0, 0.17, 0, 0.2, 0.2, 0.17)); for (const d of [-1, 1]) { const o = pose(boule(1, 14), sabot, 0.085 * d, 0.32, 0, 0.09, 0.15, 0.12); m.add(o); } const p = pose(boule(1, 12), sabot, 0.18 * -c, 0.2, 0.05, 0.075, 0.15, 0.075); p.rotation.z = 0.5 * c; m.add(p); m.pouce = p; corps.add(m); this.mains.push(m); }
    this.eg = V(-0.82, 2.18, 0.05); this.ed = V(0.82, 2.18, 0.05); this.etat = { g: V(0.3, 1.52, 0.98), d: V(-0.3, 1.62, 1.06), rg: V(1.2, 0.1, 0.2), rd: V(-1.2, 0.1, 0.2), pg: V(-1, -0.6, -0.2), pd: V(1, -0.6, -0.2), tx: 0, ty: 0, tz: 0, lun: 0, sour: 0.3, paup: 0.35, pench: 0, bouche: 0, y: 0, tour: 0, avance: 0 };
    this.but = {}; this.parle = 0; this.t = 0; this.pose_('croise');
  }
  pose_(nom) { this.nom = nom; this.depuis = 0; }
  // Chaque pose donne les cibles : mains (g, d), direction des mains (rg, rd), tête (tx baisse, ty tourne, tz penche)
  cibles() {
    const t = this.depuis, T = this.t, s = Math.sin, c = { g: [0.34, 1.5, 1.0], d: [-0.34, 1.64, 1.06], rg: [1, 0.12, 0.1], rd: [-1, 0.12, 0.1], tx: 0.04 + s(T * 1.1) * 0.015, ty: s(T * 0.35) * 0.18, tz: 0, lun: 0, sour: 0.25, paup: 0.4, pench: 0, y: 0, tour: 0, avance: 0 };
    switch (this.nom) {
      case 'ecoute': c.ty = -0.5; c.tx = 0.14; c.tz = s(T * 2) * 0.02; break;
      case 'juge': { const k = doux(t / 0.5); c.ty = -0.52; c.tx = 0.22 * k; c.lun = k; c.pench = 0.1 * k; c.sour = 0.55; c.paup = 0.5; c.tour = -0.18; break; }
      case 'pouce': c.ty = -0.4; c.tx = 0.02; c.d = [0.34, 1.5, 1.0]; c.rd = [1, 0.1, 0.1]; c.g = [-1.0, 1.95, 1.05]; c.rg = [-0.1, 0.4, 1]; c.sour = -0.1; c.paup = 0.2; c.d = [-0.3, 1.5, 1.02]; c.rd = [-1, 0.1, 0.1]; break;
      case 'danse': { const b = T * 7.4; c.y = Math.abs(s(b / 2)) * 0.12; c.tour = s(b / 2) * 0.28; c.pench = s(b) * 0.04; c.g = [-1.15, 1.75 + s(b / 2) * 0.45, 0.75]; c.d = [1.15, 1.75 - s(b / 2) * 0.45, 0.75]; c.rg = [-0.3, 1, 0.4]; c.rd = [0.3, 1, 0.4]; c.tz = s(b / 2) * 0.14; c.ty = -0.12; c.sour = -0.2; c.paup = 0.1; c.bouche = 0.4; break; }
      case 'dehors': c.ty = 0.25; c.tour = -0.1; c.d = [1.62, 2.05, 0.9]; c.rd = [1, 0.12, 0.2]; c.g = [0.2, 1.4, 1.02]; c.sour = 0.7; c.paup = 0.45; break;
      case 'panache': { // recule, baisse la tête, charge, relève
        const a = doux(t / 0.42), b = doux((t - 0.42) / 0.16), r = doux((t - 0.85) / 0.6); c.sec = t < 1.4; c.ty = -0.35 * (1 - r); c.tour = (-0.55 - 0.15 * b) * (1 - r); c.pench = (-0.14 * a + 0.72 * b) * (1 - r); c.tx = (0.35 * a + 0.6 * b) * (1 - r); c.avance = (-0.2 * a + 0.75 * b) * (1 - r); c.g = [-0.95, 1.35, 0.35 - 0.6 * b]; c.d = [0.95, 1.35, 0.35 - 0.6 * b]; c.rg = [-0.2, -0.7, 0.5]; c.rd = [0.2, -0.7, 0.5]; c.sour = 0.85; if (t > 1.5) { c.g = [0.34, 1.5, 1.0]; c.d = [-0.34, 1.64, 1.06]; c.rg = [1, 0.12, 0.1]; c.rd = [-1, 0.12, 0.1]; } break; }
      case 'colere': { const b = T * 11; c.y = Math.abs(s(b)) * 0.1; c.g = [-1.2, 2.5 + s(b) * 0.25, 0.7]; c.d = [1.2, 2.5 - s(b) * 0.25, 0.7]; c.rg = [0.2, 1, 0]; c.rd = [-0.2, 1, 0]; c.tz = s(b) * 0.09; c.tx = -0.12; c.sour = 1; c.paup = 0.15; c.lun = 1; c.bouche = 0.8; break; }
      case 'salue': c.d = [0.65, 2.95, 0.75]; c.rd = [-0.7, 0.8, 0.1]; c.ty = -0.1; c.sour = -0.1; break;
      case 'ennui': c.ty = s(T * 0.6) * 0.5; c.tz = 0.1; c.paup = 0.62; c.sour = -0.05; c.lun = 0.6; break;
    }
    return c;
  }
  pas(dt, agac = 0) {
    this.t += dt; this.depuis += dt; const e = this.etat, c = this.cibles(), k = c.sec ? 26 : 9;
    for (const n of ['g', 'd', 'rg', 'rd']) { e[n].x = vers(e[n].x, c[n][0], k, dt); e[n].y = vers(e[n].y, c[n][1], k, dt); e[n].z = vers(e[n].z, c[n][2], k, dt); }
    for (const n of ['tx', 'ty', 'tz', 'lun', 'sour', 'paup', 'pench', 'y', 'tour', 'avance']) e[n] = vers(e[n], c[n], k, dt);
    this.parle = Math.max(0, this.parle - dt); const cible = this.parle > 0 ? 0.25 + 0.55 * Math.abs(Math.sin(this.t * 13) * Math.sin(this.t * 7.3)) : c.bouche || 0; e.bouche = vers(e.bouche, cible, 22, dt);
    const co = this.corps, resp = Math.sin(this.t * 1.7) * 0.012; co.position.set(0, e.y, e.avance); co.rotation.set(e.pench, e.tour, 0); co.scale.set(1 + resp * 0.6, 1 + resp, 1 + resp);
    this.tete.rotation.set(e.tx, e.ty, e.tz + (agac > 0.75 ? Math.sin(this.t * 30) * 0.012 : 0)); this.machoire.rotation.x = e.bouche * 0.42; this.barbe.rotation.x = Math.sin(this.t * 2.2) * 0.08 + e.bouche * 0.3; this.lunettes.position.set(0, 0.42 - e.lun * 0.22, 0.56 + e.lun * 0.13); this.lunettes.rotation.x = e.lun * 0.22;
    const cl = (this.t % 4.1) < 0.12 ? 1 : 0; this.paup.forEach((p, i) => { p.rotation.x = -0.55 + Math.max(e.paup + agac * 0.1, cl) * 1.35; }); this.sour.forEach((s, i) => { const q = i ? 1 : -1; s.rotation.z = (e.sour + agac * 0.25) * 0.55 * q; s.position.y = 0.67 - Math.max(0, e.sour) * 0.045; });
    this.iris.forEach((o, i) => { o.position.x = 0.2 * (i ? 1 : -1) + e.ty * 0.09; }); this.oreilles.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.z = -0.25 * q + (Math.sin(this.t * 0.9 + i * 2) > 0.94 ? Math.sin(this.t * 40) * 0.2 : 0); });
    this.bg.plie(this.eg, e.g, e.pg); this.bd.plie(this.ed, e.d, e.pd);
    const q = new THREE.Vector3(); [[this.mains[0], this.bg, e.rg], [this.mains[1], this.bd, e.rd]].forEach(([m, b, r]) => { m.position.copy(b.po.position); m.quaternion.setFromUnitVectors(V(0, 1, 0), q.copy(r).normalize()); });
    this.mains[0].pouce.scale.y = this.nom === 'pouce' ? 0.26 : 0.15;
  }
}
