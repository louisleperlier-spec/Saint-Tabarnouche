// Le grizzly : fourrure en mèches, mâchoire, tuque, bavette et fourchette. Debout, pieds à y = 0, environ 3 de haut, regarde vers +z.
import { THREE, mat, or, boule, boite, cyl, pose, groupe, toile, vers } from './formes.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), { sin, cos, PI, abs, max, min, sqrt, floor } = Math;
const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
const POIL = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82 });
// l : [centre, rayons, foncé, clair, longueur, serré (écart entre mèches), sens du poil, filtre]
function fourrure(l) {
  const pos = [], nor = [], col = [], g = new THREE.Group(), n = V(), A = V(), u = V(), w = V(), f = V(), m = V(), c1 = new THREE.Color(), c2 = new THREE.Color(), c3 = new THREE.Color();
  for (const [c, r, fonce, clair, lon, pasE, sens = [0, -1, 0], ok, rot = [0, 0, 0]] of l) {
    c1.set(fonce); c2.set(clair); const E = new THREE.Euler(...rot), q = pose(boule(1, 26), mat(fonce, 0.9), ...c, ...r.map(x => x * 0.985)); q.rotation.copy(E); g.add(q);
    const S = 4 * PI * (((r[0] * r[1]) ** 1.6 + (r[0] * r[2]) ** 1.6 + (r[1] * r[2]) ** 1.6) / 3) ** (1 / 1.6), N = floor(S / (pasE * pasE));
    for (let i = 0; i < N; i++) {
      const y = 1 - 2 * (i + 0.5) / N, k = sqrt(1 - y * y), a = i * 2.39996; n.set(cos(a) * k, y, sin(a) * k); A.set(n.x * r[0], n.y * r[1], n.z * r[2]).applyEuler(E); n.set(n.x / r[0], n.y / r[1], n.z / r[2]).normalize().applyEuler(E); A.add(V(...c)); if (ok && !ok(A, n)) continue;
      const h1 = hash(i * 1.7 + r[0] * 9), h2 = hash(i * 3.1 + 5), h3 = hash(i * 0.77 + 9); typeof sens === 'function' ? f.copy(sens(A)) : f.set(...sens); f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < 1e-4) f.set(0.01, 0, 0.01); f.normalize(); u.crossVectors(n, f).normalize();
      const L = lon * (0.65 + 0.7 * h1), e = pasE * (0.75 + 0.35 * h2), T = A.clone().addScaledVector(n, L * 0.5).addScaledVector(f, L * 0.85).addScaledVector(u, (h2 - 0.5) * L * 0.5), B = [A.clone().addScaledVector(u, e).addScaledVector(n, -0.015), A.clone().addScaledVector(u, -e).addScaledVector(n, -0.015), A.clone().addScaledVector(n, pasE * 0.55 + L * 0.06).addScaledVector(f, -e * 0.4)];
      const teinte = 0.5 + 0.5 * h3; c3.copy(c1).lerp(c2, teinte);
      for (const [p, s] of [[B[0], B[2]], [B[2], B[1]]]) { pos.push(p.x, p.y, p.z, s.x, s.y, s.z, T.x, T.y, T.z); m.addVectors(p, s).multiplyScalar(0.5).sub(A).normalize().multiplyScalar(0.3).add(n).normalize(); for (let z = 0; z < 3; z++) { nor.push(m.x, m.y, m.z); const q2 = z === 2 ? c3 : c1; col.push(q2.r, q2.g, q2.b); } }
    }
  }
  const b = new THREE.BufferGeometry(); for (const [k, x] of [['position', pos], ['normal', nor], ['color', col]]) b.setAttribute(k, new THREE.Float32BufferAttribute(x, 3)); const o = new THREE.Mesh(b, POIL); o.receiveShadow = true; g.add(o); return g;
}
const F = '#3a1f11', C = '#a5683a', F2 = '#5a341c', C2 = '#dca46a', F3 = '#4a2a17', C3 = '#c08549';
const cone = (r, h, m, x, y, z, rx = 0, rz = 0) => { const o = pose(new THREE.ConeGeometry(r, h, 10), m, x, y, z); o.rotation.set(rx, 0, rz); return o; };
export class Grizzly {
  constructor() {
    const g = this.g = new THREE.Group(), c = this.corps = new THREE.Group(); g.add(c); const noir = mat('#140d0b', 0.25), ivoire = mat('#f3e6c4', 0.4), griffe = mat('#2a211c', 0.35), rouge = mat('#c4231c', 0.85), blanc = mat('#f7f0e2', 0.95);
    // tronc (pivot aux hanches)
    const t = this.tronc = new THREE.Group(); t.position.y = 0.95; c.add(t);
    t.add(fourrure([[[0, 0.95, -0.12], [0.74, 0.7, 0.62], F, C, 0.2, 0.05], [[0, 1.28, -0.3], [0.56, 0.42, 0.44], F3, C2, 0.24, 0.05], ...[-1, 1].map(s => [[0.62 * s, 1.18, 0], [0.34, 0.34, 0.34], F, C, 0.2, 0.05])]));
    this.bed = new THREE.Group(); this.bed.position.set(0, 0.28, 0.06); t.add(this.bed); this.bed.add(fourrure([[[0, 0, 0], [0.84, 0.72, 0.74], F, C, 0.19, 0.05], [[0, 0, 0.16], [0.66, 0.62, 0.66], F2, C2, 0.14, 0.046, [0, -1, 0], (a, n) => n.z > 0.25]]));
    this.bosses = [0, 1, 2].map(i => { const b = fourrure([[[0, 0, 0], [1, 1, 1], F2, C2, 0.5, 0.3, [0, -1, 0]]]); b.position.set([-0.3, 0.32, 0.02][i], [0.1, -0.02, -0.3][i], 0.7); b.scale.setScalar(0.01); this.bed.add(b); return b; });
    // bavette à carreaux
    const car = toile(256, 256, x => { x.fillStyle = '#fff8ea'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(208,34,28,.62)'; if (i % 2) { x.fillRect(i * 32, 0, 32, 256); x.fillRect(0, i * 32, 256, 32); } } }).t;
    const bg = new THREE.PlaneGeometry(1, 1, 14, 14), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = 0.5 - p.getY(i), l = 0.52 * sqrt(max(0.002, 1 - ((y - 0.12) / 0.9) ** 2)) + 0.01; p.setXYZ(i, x * l, -y * 0.86, 0.1 - (x * l) ** 2 * 0.6 + sin(y * 2.6) * 0.17 + 0.014 * sin(x * 9 + y * 4)); } bg.computeVertexNormals();
    const bav = this.bavette = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: car, roughness: 0.85, side: THREE.DoubleSide })); bav.position.set(0, 1.42, 0.5); bav.castShadow = true; bav.receiveShadow = true; t.add(bav); const col = pose(new THREE.TorusGeometry(0.5, 0.075, 10, 30), new THREE.MeshStandardMaterial({ map: car, roughness: 0.85 }), 0, 1.44, 0.04, 1, 1, 1); col.rotation.x = PI / 2 + 0.16; t.add(col);
    // tête
    const h = this.tete = new THREE.Group(); h.position.set(0, 1.58, 0.12); t.add(h);
    const trou = a => !(a.z > 0.05 && abs(a.x) < 0.25 && a.y < 0.2) && !(a.z > 0.25 && abs(abs(a.x) - 0.2) < 0.14 && a.y > 0.36 && a.y < 0.6); const arriere = a => V(a.x * 1.1, a.y - 0.3, -0.75), museau = a => V(a.x * 0.6, a.y * 0.5 + 0.1, -1);
    h.add(fourrure([[[0, 0.38, 0], [0.5, 0.46, 0.45], F, C, 0.12, 0.034, arriere, trou], ...[-1, 1].map(s => [[0.33 * s, 0.24, 0.02], [0.27, 0.32, 0.27], F3, C3, 0.15, 0.036, a => V(a.x * 1.6, a.y - 0.6, -0.5), trou]), [[0, 0.27, 0.5], [0.255, 0.18, 0.34], F2, C2, 0.055, 0.024, museau, a => a.y > 0.15], ...[-1, 1].map(s => [[0.2 * s, 0.635, 0.4], [0.17, 0.065, 0.1], '#22110a', '#6d3f20', 0.075, 0.026, [s, 0.35, -0.2], null, [0, 0, 0.3 * s]])]));
    const nez = pose(boule(1, 20), noir, 0, 0.385, 0.83, 0.125, 0.09, 0.085); h.add(nez, ...[-1, 1].map(s => pose(boule(1, 10), mat('#000000', 0.6), 0.05 * s, 0.37, 0.9, 0.028, 0.02, 0.015, false)));
    this.yeux = []; this.pupilles = []; for (const s of [-1, 1]) { h.add(pose(boule(1, 16), mat('#1b0d07', 0.8), 0.2 * s, 0.5, 0.41, 0.135, 0.12, 0.085)); const o = groupe(pose(boule(1, 18), mat('#ffc22e', 0.25, { emissive: '#ff7a00', emissiveIntensity: 0.55 }), 0, 0, 0, 0.1, 0.1, 0.055)); const pu = groupe(pose(boule(1, 12), mat('#120603', 0.15), 0, 0, 0.05, 0.036, 0.046, 0.014), pose(boule(1, 6), mat('#ffffff', 0.1, { emissive: '#ffffff', emissiveIntensity: 1 }), 0.02, 0.028, 0.061, 0.013)); o.add(pu); o.position.set(0.2 * s, 0.5, 0.465); o.rotation.y = 0.3 * s; h.add(o); this.yeux.push(o); this.pupilles.push(pu); }
    // gueule : palais, dents du haut, mâchoire qui s'ouvre
    const chair = mat('#7d1420', 0.45), gencive = mat('#6a1f26', 0.4), fond = mat('#5c0c16', 0.5); h.add(pose(boule(1, 22), fond, 0, 0.09, 0.2, 0.225, 0.175, 0.29, false), pose(boule(1, 18), mat('#12020a', 1), 0, 0.07, 0.34, 0.13, 0.13, 0.165, false));
    const pal = pose(boule(1, 20), chair, 0, 0.17, 0.5, 0.235, 0.05, 0.325); h.add(pal); const arc = (m, y, sens, k) => { for (let i = 0; i < 13; i++) { const a = (i - 6) / 6 * 1.45, cro = abs(i - 6) === 3, L = (cro ? 0.17 : 0.085 + 0.02 * hash(i + k)); m.add(cone(cro ? 0.034 : 0.027, L, ivoire, sin(a) * 0.205, y + sens * L * 0.42, 0.5 + cos(a) * 0.3, sens < 0 ? PI + 0.08 : -0.08)); } const ge = pose(new THREE.TorusGeometry(1, 0.08, 8, 26, PI), gencive, 0, y - sens * 0.008, 0.5, 0.21, 0.305, 0.22); ge.rotation.x = PI / 2; m.add(ge); };
    arc(h, 0.15, -1, 0); this.luette = groupe(pose(boule(1, 12), gencive, 0, -0.06, 0, 0.022, 0.05, 0.022), pose(boule(1, 12), gencive, 0, -0.11, 0, 0.032)); this.luette.position.set(0, 0.17, 0.5); h.add(this.luette);
    const j = this.machoire = new THREE.Group(); j.position.set(0, 0.14, 0.12); h.add(j); const jb = new THREE.Group(); jb.position.set(0, -0.14, -0.12); j.add(jb); jb.add(fourrure([[[0, 0.055, 0.44], [0.225, 0.1, 0.33], F2, C2, 0.06, 0.026, a => V(a.x * 0.5, -0.5, -0.8), a => a.y < 0.1]]), pose(boule(1, 20), chair, 0, 0.09, 0.46, 0.205, 0.045, 0.31)); arc(jb, 0.1, 1, 7); this.langue = pose(boule(1, 18), mat('#d8596a', 0.35), 0, 0.125, 0.5, 0.11, 0.035, 0.27); jb.add(this.langue); for (const s of [-1, 1]) jb.add(pose(boule(1, 8), mat('#ffffff', 0.1, { transparent: true, opacity: 0.45 }), 0.15 * s, 0.02, 0.72, 0.012, 0.05, 0.012, false));
    // oreilles et tuque
    for (const s of [-1, 1]) { const o = groupe(fourrure([[[0, 0, 0], [0.16, 0.17, 0.08], F, C, 0.09, 0.034, [0, 1, -0.4]]]), pose(boule(1, 14), mat('#8a5a44', 0.9), 0, 0, 0.05, 0.095, 0.1, 0.05)); o.position.set(0.44 * s, 0.72, -0.05); o.rotation.z = -0.5 * s; h.add(o); }
    const tq = this.tuque = new THREE.Group(); tq.position.set(0, 0.76, -0.04); tq.rotation.set(-0.14, 0, 0.1); h.add(tq); const cal = new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2); tq.add(pose(cal, rouge, 0, 0, 0, 0.37, 0.36, 0.35)); for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2; tq.add(pose(boite(0.085, 0.16, 0.07, 0.03), blanc, sin(a) * 0.365, 0.02, cos(a) * 0.345)); tq.children.at(-1).rotation.y = a; } tq.add(fourrure([[[0, 0.42, 0], [0.13, 0.13, 0.13], '#d8cfbc', '#fffaf0', 0.07, 0.034, [0, 0.2, 0]]]));
    // bras : épaule puis coude
    const bras = s => { const e = new THREE.Group(); e.position.set(0.72 * s, 1.16, 0.02); t.add(e); e.add(fourrure([[[0.02 * s, -0.36, 0], [0.235, 0.46, 0.25], F, C, 0.19, 0.05]])); const k = new THREE.Group(); k.position.set(0.02 * s, -0.7, 0); e.add(k); k.add(fourrure([[[0, -0.27, 0], [0.21, 0.4, 0.22], F, C3, 0.19, 0.05], [[0, -0.66, 0.02], [0.21, 0.19, 0.2], F, F2, 0.09, 0.042]])); for (let i = 0; i < 4; i++) k.add(cone(0.036, 0.32, griffe, (i - 1.5) * 0.1, -0.92, 0.14, PI - 0.4)); k.add(pose(boule(1, 14), mat('#3a2620', 0.7), 0, -0.7, 0.16, 0.12, 0.11, 0.07)); return { e, k }; }; this.bg = bras(-1); this.bd = bras(1);
    const fo = this.fourchette = new THREE.Group(), ar = mat('#cfd6de', 0.25, { metalness: 0.9 }); fo.add(pose(cyl(0.028, 0.035, 0.85), mat('#8a5424', 0.6), 0, 0, -0.1), pose(boite(0.24, 0.12, 0.04, 0.02), ar, 0, 0.42, -0.1)); for (let i = 0; i < 4; i++) fo.add(pose(cyl(0.012, 0.022, 0.3), ar, (i - 1.5) * 0.068, 0.6, -0.1)); fo.position.set(0, -0.68, 0.24); fo.rotation.set(1.35, 0, 0); this.bd.k.add(fo);
    const jambe = s => { const e = new THREE.Group(); e.position.set(0.37 * s, 0.86, 0); c.add(e); e.add(fourrure([[[0, -0.3, 0], [0.34, 0.5, 0.36], F, C, 0.19, 0.05], [[0, -0.74, 0.12], [0.25, 0.13, 0.36], F, F2, 0.09, 0.045]])); for (let i = 0; i < 4; i++) e.add(cone(0.032, 0.17, griffe, (i - 1.5) * 0.11, -0.77, 0.56, PI / 2 + 0.25)); return e; }; this.jg = jambe(-1); this.jd = jambe(1);
    // ombre : des formes simples, pas les mèches (iPhone)
    g.traverse(o => { if (o.material === POIL) o.castShadow = false; });
    this.t = 0; this.nom = 'repos'; this.depuis = 0; this.parle = 0; this.gueule = 0; this.plein = 0; this.regard = [0, 0]; this.enerve = 0;
    this.k = { tx: 0, ty: 0, tz: 0, hx: 0, hy: 0, hz: 0, a: [0.1, 0.25, 0.5], b: [0.1, 0.25, 0.5], y: 0 };
  }
  pose_(n) { if (this.nom !== n) { this.nom = n; this.depuis = 0; } }
  // vit : vitesse de marche ; force : 0 à 1, vitesse des transitions
  pas(dt, vit = 0) {
    this.t += dt; this.depuis += dt; const T = this.t, u = this.depuis, k = this.k, n = this.nom; let tx = 0.05, ty = 0, tz = 0, hx = 0, hy = 0, hz = sin(T * 0.9) * 0.05, a = [0.1, 0.22, 0.55], b = [0.1, 0.22, 0.55], gu = 0.06, y = sin(T * 1.7) * 0.012, v = 8; // a, b : épaule avant, épaule côté, coude
    if (vit) { const s = sin(T * 6.2); tz = s * 0.07; ty = s * 0.1; a = [0.15 - s * 0.55, 0.2, 0.5]; b = [0.15 + s * 0.55, 0.2, 0.7]; y = abs(cos(T * 6.2)) * 0.06; hz = -s * 0.06; tx = 0.16; hx = -0.1; gu = 0.14; }
    if (n === 'renifle') { tx = 0.42; hx = -0.2 + sin(T * 13) * 0.035; hy = sin(T * 2.2) * 0.3; gu = 0.1; a = [0.5, 0.35, 0.8]; b = [0.5, 0.35, 0.8]; }
    if (n === 'cogne') { tx = 0.3; const q = (u * 2.1) % 1; b = [0.4, 0.3, 0.7]; a = [1.75 + (q < 0.3 ? -0.35 : 0.1), 0.15, 0.7]; hx = -0.05; v = 18; }
    if (n === 'surgit') { const q = min(1, u / 0.35); tx = 0.34 * q; a = [1.2, 0.95, 0.9]; b = [1.2, 0.95, 0.9]; gu = u > 0.45 && u < 1.75 ? 0.85 + sin(T * 40) * 0.05 : 0.15; hx = -0.18; hz = u < 1.75 && u > 0.45 ? sin(T * 30) * 0.03 : 0.1; v = 14; }
    if (n === 'ecoute') { tx = 0.3; hz = 0.22 + sin(T * 1.4) * 0.07; hx = 0.02; a = [0.45, 0.35, 1.15]; b = [0.7, 0.3, 1.5]; gu = 0.08; }
    if (n === 'juge') { tx = 0.34; hz = sin(T * 1.5) * 0.24; hx = 0.05 + sin(T * 9) * 0.02; hy = sin(T * 1.1) * 0.22; gu = 0.12 + 0.1 * max(0, sin(T * 3)); a = [1.35, 0.25, 1.9]; b = [0.6, 0.35, 1.3]; }
    if (n === 'parle') { tx = 0.34; hz = sin(T * 2.3) * 0.1; hx = sin(T * 4.7) * 0.05; hy = sin(T * 1.6) * 0.12; a = [0.7 + sin(T * 3) * 0.2, 0.45, 1.3]; b = [0.9 + sin(T * 2.4 + 1) * 0.2, 0.4, 1.3]; }
    if (n === 'bye') { tx = 0.1; hz = 0.15; a = [0.2, 0.3, 0.5]; b = [0.35, 2.2 + sin(T * 9) * 0.3, 0.5]; gu = 0.3; }
    if (n === 'croque') { const q = min(1, u / 0.5); tx = 0.05 + 0.75 * q; hx = -0.55 + 0.75 * max(0, (u - 0.35) / 0.3); gu = 1; a = b = [1.5, 0.8, 0.5]; v = 16; }
    if (n === 'digere') { tx = -0.1; const q = u < 1.4; gu = q ? 0.1 + 0.28 * max(0, sin(T * 14)) : u > 2.1 && u < 2.9 ? 0.95 : 0.08; hx = u > 2.1 && u < 2.9 ? -0.35 : 0.08; a = [0.75, -0.1 + 0.1 * sin(T * 7), 1.35]; b = [0.5, 0.35, 1.2]; hz = sin(T * 3) * 0.06; }
    if (n === 'plein') { tx = -0.16; a = b = [0.6, 0.1, 1.15]; hx = 0.15; tz = sin(T * 5) * 0.06; gu = 0.2; y = sin(T * 22) * 0.012; }
    if (n === 'rote') { tx = u < 0.25 ? -0.35 : 0.28; hx = -0.5; gu = 1; a = b = [-0.5, 0.9, 0.3]; hz = sin(T * 36) * 0.03; v = 18; }
    if (n === 'peur') { tx = -0.2; hx = -0.4; a = b = [1.7, 0.4, 2.0]; gu = 0.5; tz = sin(T * 38) * 0.02; }
    if (n === 'vole') { tx = 0; a = [2.7, 0.7 + sin(T * 17) * 0.4, 0.3]; b = [2.7, 0.7 + sin(T * 19 + 2) * 0.4, 0.3]; gu = 0.9; hz = sin(T * 15) * 0.15; v = 20; }
    if (this.parle > 0) { this.parle -= dt; gu = 0.14 + 0.42 * abs(sin(T * 11) * sin(T * 4.3 + 1)); }
    const m = (c, x) => vers(k[c], x, v, dt); k.tx = m('tx', tx); k.ty = m('ty', ty); k.tz = m('tz', tz); k.hx = m('hx', hx); k.hy = m('hy', hy); k.hz = m('hz', hz); for (const [q, l] of [[k.a, a], [k.b, b]]) for (let i = 0; i < 3; i++) q[i] = vers(q[i], l[i], v, dt);
    this.gueule = vers(this.gueule, gu, 26, dt); this.corps.position.y = y; this.tronc.rotation.set(k.tx, k.ty, k.tz); this.tete.rotation.set(k.hx - k.tx * 0.75, k.hy, k.hz); this.bg.e.rotation.set(-k.a[0], 0, -k.a[1]); this.bg.k.rotation.x = -k.a[2]; this.bd.e.rotation.set(-k.b[0], 0, k.b[1]); this.bd.k.rotation.x = -k.b[2];
    this.machoire.rotation.x = this.gueule * 0.95; this.langue.scale.y = 0.035 + this.gueule * 0.02; this.langue.position.y = 0.125 - this.gueule * 0.02; this.luette.rotation.z = sin(T * 21) * 0.4 * this.gueule; this.tuque.rotation.x = -0.14 - this.gueule * 0.03;
    const s = vit ? sin(T * 6.2) : 0; this.jg.rotation.x = -s * 0.5; this.jd.rotation.x = s * 0.5; this.jg.position.y = 0.86 + (vit ? max(0, cos(T * 6.2)) * 0.08 : 0); this.jd.position.y = 0.86 + (vit ? max(0, -cos(T * 6.2)) * 0.08 : 0);
    this.gros = vers(this.gros || 0, this.plein, 5, dt); const pl = this.gros, re = 1 + pl * 0.42 + sin(T * 1.7) * 0.012; this.bed.scale.set(re, 1 + pl * 0.22, 1 + pl * 0.62); this.bavette.position.z = 0.5 + pl * 0.16; this.bavette.rotation.x = -pl * 0.3; this.bosses.forEach((o, i) => { const q = pl > 0.05 ? max(0, sin(T * (5 + i * 1.7) + i * 2)) : 0; o.scale.setScalar(0.01 + q * 0.13 * min(1, pl * 3)); });
    const cl = (T % 4.1) < 0.12 ? 0.1 : n === 'digere' && u > 0.4 && u < 1.9 ? 0.15 : 1; this.yeux.forEach(o => { o.scale.y = vers(o.scale.y, cl, 40, dt); }); this.pupilles.forEach(p => { p.position.x = vers(p.position.x, this.regard[0] * 0.03, 10, dt); p.position.y = vers(p.position.y, this.regard[1] * 0.03, 10, dt); p.scale.setScalar(vers(p.scale.x, n === 'croque' || n === 'peur' ? 0.55 : n === 'juge' ? 1.35 : 1, 9, dt)); });
  }
  bouche() { return this.langue.getWorldPosition(new THREE.Vector3()); }
}
