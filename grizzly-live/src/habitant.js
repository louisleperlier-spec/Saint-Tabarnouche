// Les habitants : chaque pseudo a toujours le même bonhomme (couleurs, cheveux, tuque, linge). Parti du client du doorman, avec la peur en plus.
import { THREE, mat, or, boule, boite, cyl, tour, pose, groupe, Membre, toile, vers, doux } from './formes.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PEAU = ['#f6cba6', '#eab58a', '#cf9264', '#a56a42', '#6f4429', '#fadcc4'], CHEV = ['#2a1a14', '#6b3d1f', '#c9812f', '#e6c069', '#a33a1f', '#3b3b46', '#f07fae', '#4aa7c9'], LINGE = ['#2f7fd1', '#e0503a', '#2ca36b', '#f0b429', '#8657c9', '#e8709c', '#1f9ea3', '#f5f0e2', '#d9622b'], BAS = ['#2b3350', '#4b3a2c', '#30463f', '#5a5f6e', '#1f2028'];
const TORSE = tour([[0, 0.66], [0.27, 0.67], [0.36, 0.82], [0.35, 1.1], [0.29, 1.36], [0.16, 1.5], [0, 1.52]], 24), JUPE = tour([[0, 0.52], [0.44, 0.52], [0.4, 0.68], [0.33, 0.86], [0, 0.88]], 24);
TORSE.userData.garde = JUPE.userData.garde = true;
export function graine(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507) ^ Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; }
export class Habitant {
  constructor(cle) {
    const r = graine(cle), un = l => l[Math.floor(r() * l.length)], peau = mat(un(PEAU), 0.6), chev = mat(un(CHEV), 0.8), linge = mat(un(LINGE), 0.65), bas = mat(un(BAS), 0.7), botte = mat(un(['#5b3a22', '#23252e', '#c23b2e', '#f1ede4']), 0.6), acc = mat(un(LINGE), 0.7);
    const g = this.g = new THREE.Group(), c = this.corps = new THREE.Group(); g.add(c); const jupe = r() < 0.25;
    c.add(pose(TORSE, linge)); if (jupe) c.add(pose(JUPE, bas)); else c.add(pose(boule(1, 18), bas, 0, 0.74, 0, 0.32, 0.18, 0.29));
    const haut = r(); if (haut < 0.35) { c.add(pose(boite(0.05, 0.62, 0.03, 0.012), or(), 0, 1.05, 0.335)); for (const s of [-1, 1]) c.add(pose(boite(0.16, 0.12, 0.05, 0.02), linge, 0.17 * s, 0.9, 0.3)); } else if (haut < 0.6) { const x = pose(boule(1, 14), acc, 0, 1.1, 0.3, 0.13, 0.13, 0.06); c.add(x); } else if (haut < 0.8) c.add(pose(new THREE.TorusGeometry(0.33, 0.055, 8, 24), acc, 0, 1.08, 0)), c.children.at(-1).rotation.x = Math.PI / 2;
    if (r() < 0.45) { const f = pose(new THREE.TorusGeometry(0.2, 0.085, 10, 24), acc, 0, 1.47, 0.02); f.rotation.x = Math.PI / 2; c.add(f, pose(boite(0.13, 0.42, 0.07, 0.03), acc, 0.12, 1.26, 0.31)); }
    // tête
    const t = this.tete = new THREE.Group(); t.position.y = 1.5; c.add(t); t.add(pose(cyl(0.1, 0.12, 0.16), peau, 0, 0.04, 0), pose(boule(1, 26), peau, 0, 0.42, 0, 0.42, 0.4, 0.39), pose(boule(1, 12), peau, 0, 0.38, 0.4, 0.075, 0.07, 0.07)); for (const s of [-1, 1]) t.add(pose(boule(1, 12), peau, 0.41 * s, 0.4, 0, 0.075, 0.1, 0.06), pose(boule(1, 10), mat('#f08a7a', 0.9, { transparent: true, opacity: 0.35 }), 0.25 * s, 0.3, 0.32, 0.075, 0.05, 0.03, false));
    this.yeux = []; this.sour = []; for (const s of [-1, 1]) { const o = groupe(pose(boule(1, 16), mat('#ffffff', 0.35), 0, 0, 0, 0.1, 0.115, 0.05), pose(boule(1, 12), mat('#18100c', 0.2), 0.012, -0.005, 0.04, 0.05, 0.06, 0.022), pose(boule(1, 6), mat('#ffffff', 0.2), 0.03, 0.025, 0.06, 0.014, 0.014, 0.01, false)); o.position.set(0.145 * s, 0.48, 0.345); o.rotation.y = 0.3 * s; t.add(o); this.yeux.push(o); const b = pose(boite(0.15, 0.035, 0.04, 0.016), chev, 0.15 * s, 0.635, 0.36); t.add(b); this.sour.push(b); }
    this.bouche = pose(boule(1, 14), mat('#6b1d1c', 0.6), 0, 0.235, 0.345, 0.075, 0.02, 0.035, false); t.add(this.bouche);
    // cheveux ou tuque
    const calotte = new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), k = r();
    const cal = pose(calotte, chev, 0, 0.46, -0.035, 0.455, 0.41, 0.43); cal.rotation.x = -0.28;
    if (k < 0.3) { const tq = pose(calotte, acc, 0, 0.55, -0.02, 0.45, 0.42, 0.43); tq.rotation.x = -0.12; const bord = pose(new THREE.TorusGeometry(0.42, 0.075, 10, 28), mat('#f5f0e2', 0.9), 0, 0.57, -0.01); bord.rotation.x = Math.PI / 2 - 0.12; t.add(tq, bord, pose(boule(1, 14), mat('#f5f0e2', 0.95), 0, 1.03, -0.07, 0.13)); if (r() < 0.6) for (const s of [-1, 1]) t.add(pose(boule(1, 12), chev, 0.36 * s, 0.32, -0.08, 0.12, 0.24, 0.13)); }
    else if (k < 0.45) { t.add(cal); for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 * 2.4, y = 0.56 + i / 15 * 0.36, q = Math.sqrt(Math.max(0.05, 1 - ((y - 0.45) / 0.5) ** 2)) * 0.42; t.add(pose(boule(1, 10), chev, Math.cos(a) * q, y, Math.sin(a) * q * 0.9 - 0.05, 0.16)); } }
    else if (k < 0.62) { t.add(cal); for (const s of [-1, 1]) t.add(pose(boule(1, 14), chev, 0.33 * s, 0.22, -0.12, 0.15, 0.36, 0.2)); t.add(pose(boule(1, 16), chev, 0, 0.2, -0.24, 0.36, 0.42, 0.2)); const fr = pose(boule(1, 14), chev, 0.12, 0.73, 0.28, 0.26, 0.1, 0.12); fr.rotation.z = -0.3; t.add(fr); }
    else if (k < 0.78) { t.add(cal); for (let i = 0; i < 6; i++) { const m = pose(new THREE.ConeGeometry(0.12, 0.34, 10), chev, -0.3 + i * 0.12, 0.88 - Math.abs(i - 2.5) * 0.03, 0.12); m.rotation.set(0.35, 0, (2.5 - i) * 0.18); t.add(m); } }
    else if (k < 0.9) { t.add(cal); for (const s of [-1, 1]) t.add(pose(boule(1, 14), chev, 0.34 * s, 0.82, -0.05, 0.17)); const fr = pose(boule(1, 14), chev, 0, 0.76, 0.27, 0.32, 0.09, 0.11); t.add(fr); }
    else { t.add(cal); const h = pose(new THREE.ConeGeometry(0.22, 0.5, 20), acc, 0, 1.05, 0); h.rotation.z = 0.12; t.add(h, pose(boule(1, 10), mat('#ffe28a', 0.9), -0.03, 1.31, 0, 0.075)); }
    if (r() < 0.16) for (const s of [-1, 1]) { const l = pose(new THREE.TorusGeometry(0.115, 0.018, 8, 22), mat('#23252e', 0.3), 0.15 * s, 0.48, 0.4); t.add(l); }
    const b = { l1: 0.34, l2: 0.32, r1: 0.105, r2: 0.09, r3: 0.075, m1: linge }; this.bg = new Membre(c, b); this.bd = new Membre(c, b); const gant = r() < 0.5 ? acc : peau; this.mains = [0, 1].map(() => { const m = pose(boule(1, 14), gant, 0, 0, 0, 0.115); c.add(m); return m; });
    const j = { l1: 0.34, l2: 0.36, r1: 0.14, r2: 0.12, r3: 0.1, m1: jupe ? peau : bas }; this.jg = new Membre(g, j); this.jd = new Membre(g, j); this.pieds = [0, 1].map(() => { const p = groupe(pose(boule(1, 16), botte, 0, 0.09, 0.06, 0.14, 0.11, 0.21), pose(cyl(0.12, 0.12, 0.14), botte, 0, 0.17, 0)); g.add(p); return p; });
    this.t = r() * 9; this.pose = 'marche'; this.regard = 0; this.parle = 0; this.k = { g: V(-0.4, 0.85, 0.1), d: V(0.4, 0.85, 0.1) }; g.scale.setScalar(1.12);
  }
  pas(dt, vit = 0) {
    this.t += dt; const T = this.t, s = Math.sin, p = this.pose; let g = [-0.42, 0.86, 0.12], d = [0.42, 0.86, 0.12], y = 0, pen = 0, ph = T * 9;
    if (vit > 0.05) { g = [-0.4, 0.92 + s(ph) * 0.06, s(ph) * 0.32]; d = [0.4, 0.92 - s(ph) * 0.06, -s(ph) * 0.32]; y = Math.abs(s(ph)) * 0.05; }
    if (p === 'parle') { g = [-0.44, 1.12 + s(T * 5) * 0.16, 0.36]; d = [0.5, 1.2 + s(T * 6.3 + 1) * 0.2, 0.4]; pen = s(T * 5) * 0.02; }
    if (p === 'attend') { g = [-0.14, 1.06, 0.42]; d = [0.14, 1.06, 0.42]; pen = 0.04; }
    if (p === 'joie') { g = [-0.5, 1.85 + s(T * 12) * 0.12, 0.1]; d = [0.5, 1.85 - s(T * 12) * 0.12, 0.1]; y = Math.abs(s(T * 9)) * 0.2; }
    if (p === 'peur') { g = [-0.3, 1.66 + s(T * 31) * 0.02, 0.42]; d = [0.3, 1.66 + s(T * 33) * 0.02, 0.42]; pen = -0.05; }
    if (p === 'supplie') { g = [-0.38, 1.2 + s(T * 6) * 0.07, 0.5]; d = [0.38, 1.24 + s(T * 6 + 1) * 0.07, 0.5]; pen = 0.03; }
    if (p === 'ouvre') { d = [0.25, 1.15, 0.6]; }
    if (p === 'vole') { g = [-0.6 + s(T * 17) * 0.1, 1.45 + s(T * 23) * 0.3, 0.1]; d = [0.6, 1.45 + s(T * 21 + 2) * 0.3, 0.1]; }
    const k = this.k; for (const [v, b] of [[k.g, g], [k.d, d]]) v.set(vers(v.x, b[0], 14, dt), vers(v.y, b[1], 14, dt), vers(v.z, b[2], 14, dt));
    const c = this.corps; c.position.y = y; c.rotation.x = pen; this.bg.plie(V(-0.3, 1.32, 0), k.g, V(-0.6, -0.6, -0.5)); this.bd.plie(V(0.3, 1.32, 0), k.d, V(0.6, -0.6, -0.5)); this.mains[0].position.copy(this.bg.po.position); this.mains[1].position.copy(this.bd.po.position);
    [this.jg, this.jd].forEach((j, i) => { const q = i ? 1 : -1; let py = 0, pz = 0; if (p === 'vole') { py = 0.15 + s(T * 19 + i * 3) * 0.12; pz = s(T * 16 + i * 3) * 0.3; } else if (vit > 0.05) { const a = ph + (i ? Math.PI : 0); pz = Math.cos(a) * 0.24; py = Math.max(0, s(a)) * 0.16; } else if (p === 'joie') py = y; const f = V(0.17 * q, 0.12 + py, pz); this.pieds[i].position.set(f.x, py, pz); j.plie(V(0.16 * q, 0.74 + y, 0), f, V(0, 0, 1)); });
    this.parle = Math.max(0, this.parle - dt); const peur = p === 'peur' || p === 'supplie'; const ouv = p === 'vole' ? 1 : p === 'peur' ? 0.9 : peur && !this.parle ? 0.4 : p === 'joie' ? 0.75 : this.parle > 0 ? 0.25 + 0.6 * Math.abs(s(T * 15) * s(T * 6.1)) : 0.08; this.bouche.scale.set(0.075 - ouv * 0.012, 0.014 + ouv * 0.075, 0.035); this.tete.rotation.set(p === 'attend' ? -0.12 : -0.06 + s(T * 2) * 0.02, this.regard, s(T * 1.7) * 0.03); const cl = (T % 3.3) < 0.11 ? 0.1 : 1; this.yeux.forEach(o => { o.scale.y = vers(o.scale.y, cl * (p === 'vole' || peur ? 1.35 : 1), 40, dt); o.scale.x = vers(o.scale.x, peur ? 1.25 : 1, 20, dt); }); c.position.x = p === 'peur' ? s(T * 47) * 0.014 : 0; this.sour.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.z = (p === 'attend' || p === 'vole' || peur ? -0.4 : 0.05) * q; o.position.y = p === 'vole' || p === 'joie' || peur ? 0.7 : 0.635; });
  }
  jette() { this.g.removeFromParent(); this.g.traverse(o => { if (o.geometry && !o.geometry.userData.garde) o.geometry.dispose(); }); }
}
