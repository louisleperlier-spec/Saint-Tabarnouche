// La caméra, les lumières et la mise en scène : traduit l'état du jeu en plans de cinéma.
import { THREE, pose, boule, mat, vers, doux, lisse } from './formes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Rue, Chalet, PAS } from './decor.js'; import { Grizzly } from './grizzly.js'; import { Habitant } from './habitant.js';
const { sin, cos, PI, min, max, abs } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z); const TAILLE = 1.24; // du grizzly
export class Scene {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; this.pr = min(devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#0c1434'); s.fog = new THREE.Fog('#26376f', 16, 46); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.hemi = new THREE.HemisphereLight(); this.cle = new THREE.DirectionalLight(); this.contre = new THREE.DirectionalLight(); this.p1 = new THREE.PointLight('#ff8a2a', 1, 14, 1.5); this.p2 = new THREE.PointLight('#ffd08a', 1, 14, 1.5); const k = this.cle; k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); k.shadow.bias = -0.0008; k.shadow.normalBias = 0.04; k.shadow.radius = 5; s.add(this.hemi, k, k.target, this.contre, this.contre.target, this.p1, this.p2);
    this.rue = new Rue(s); this.chalet = new Chalet(s); const g = this.ours = new Grizzly(); g.g.scale.setScalar(TAILLE); s.add(g.g);
    this.cam = new THREE.PerspectiveCamera(36, 0.5, 0.04, 90); this.pos = V(0, 2, 10); this.vise = V(0, 2, 0); this.t = 0; this.secousse = 0; this.maison = 0; this.x = 0; this.hab = null; this.noir = 0; this.plan = ''; this.volants = []; this.noms = []; this.chute = null;
    // confettis
    const n = this.nc = 110, ig = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n); ig.frustumCulled = false; ig.visible = false; const c = new THREE.Color(); for (let i = 0; i < n; i++) ig.setColorAt(i, c.set(['#ffc22e', '#e23b2e', '#3ad1a0', '#4ab8ff', '#ff7ab8'][i % 5])); s.add(ig); this.conf = ig; this.cp = Array.from({ length: n }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), r: 0 })); this.cf = 0;
    this.taille(1, 1);
  }
  taille(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w / h > 0.75 ? 34 : 40; this.cam.updateProjectionMatrix(); }
  qualite(ms) { if (ms > 30 && this.pr > 1) { this.pr = max(1, this.pr - 0.35); this.r.setPixelRatio(this.pr); this.taille(this.w, this.h); } }
  dedans(v) { // change de décor
    if (this.int === v) return; this.int = v; this.rue.g.visible = !v; this.chalet.g.visible = v; const s = this.s, k = this.cle; this.expo = v ? 1.05 : 1.12; s.environmentIntensity = v ? 0.22 : 0.26;
    if (v) { s.fog.near = 30; s.fog.far = 90; this.hemi.color.set('#ffd9a8'); this.hemi.groundColor.set('#5a2a14'); this.hemi.intensity = 0.55; k.color.set('#ffdcae'); k.intensity = 1.9; this.contre.color.set('#6f9dff'); this.contre.intensity = 1.5; }
    else { s.fog.near = 16; s.fog.far = 46; this.hemi.color.set('#8fa8ff'); this.hemi.groundColor.set('#3a4a86'); this.hemi.intensity = 0.75; k.color.set('#cddcff'); k.intensity = 1.7; this.contre.color.set('#ffa64a'); this.contre.intensity = 1.2; }
  }
  confettis(x, y, z) { this.cf = 3.2; this.conf.visible = true; this.cp.forEach((c, i) => { c.p.set(x, y, z); const a = i * 2.4, r = 1 + (i % 7) * 0.45; c.v.set(cos(a) * r, 3 + (i % 5) * 0.9, sin(a) * r); c.r = i; }); }
  habitant(cle) { this.hab?.jette(); this.hab = null; if (cle !== undefined) { this.hab = new Habitant(cle); this.s.add(this.hab.g); } return this.hab; }
  coupe() { this.franc = true; } // le prochain plan arrive sans glisser
  evt(e, jeu) {
    const o = this.ours;
    if (e.type === 'marche') { this.depart = this.x; this.maison++; this.noms[this.maison] = e.client.nom; this.noms.length > 400 && this.noms.splice(0, 200, ...Array(200).fill('')); this.habitant(); this.dedans(false); this.coupe(); this.chalet.angle = 0; }
    if (e.type === 'cogne') { o.pose_('renifle'); this.coupe(); }
    if (e.type === 'ouvre') { const h = this.habitant(jeu.client.cle); this.dedans(true); this.coupe(); this.chalet.angle = 0; this.ouvert = 0; h.pose = 'ouvre'; h.g.position.set(0.62, 0, 3.3); h.g.rotation.set(0, PI, 0); o.pose_('repos'); o.g.position.set(-0.1, 0, -1.4); o.g.rotation.y = 0.1; }
    if (e.type === 'parle') { this.coupe(); if (this.hab) { this.hab.pose = 'supplie'; this.hab.parle = jeu.d; this.hab.g.rotation.y = PI - 0.25; } o.pose_('ecoute'); }
    if (e.type === 'juge') { this.coupe(); o.pose_('juge'); if (this.hab) { this.hab.pose = 'peur'; this.hab.parle = 0; } }
    if (e.type === 'replique') { o.parle = e.d; if (jeu.phase === 'reponse') o.pose_('parle'); }
    if (e.type === 'epargne') { this.coupe(); o.pose_('bye'); if (this.hab) this.hab.pose = 'attend'; }
    if (e.type === 'mange') { this.coupe(); o.pose_('croque'); this.avale = false; }
    if (e.type === 'efface') this.habitant();
    if (e.type === 'plein') { this.habitant(); this.dedans(false); this.coupe(); o.pose_('plein'); }
    if (e.type === 'libere') { o.pose_('rote'); this.secousse = 1.2; this.lance(e.noms, this.x, 3, 3); }
    if (e.type === 'geant') { this.dedans(false); this.coupe(); const h = this.habitant(jeu.client.cle); h.pose = 'debout'; h.g.scale.setScalar(4.2); h.g.position.set(this.x + 2.6, 0, -2); h.g.rotation.y = -0.15; o.pose_('peur'); }
    if (e.type === 'avale') { this.secousse = 0.8; this.confettis(this.x + 2, 6, 0); }
    if (e.type === 'retour') { this.habitant(); o.g.scale.setScalar(TAILLE); o.pose_('repos'); this.coupe(); }
  }
  lance(noms, x, y, z) { noms.slice(0, 7).forEach((n, i) => { const h = new Habitant(n); h.pose = 'vole'; h.g.visible = false; h.de = V(x, y, z); h.q = -i * 0.2; h.a = (i - 3) * 0.62 + sin(i * 9) * 0.2; this.s.add(h.g); this.volants.push(h); }); }
  pas(dt, jeu) {
    this.t += dt; const o = this.ours, h = this.hab, ph = jeu.phase, t = jeu.t, d = jeu.d, T = this.t, f = jeu.feu / 100; let marche = 0, P = null, W = null, fov = 40, gl = 4, dec = 0.17; this.noir = 0;
    o.plein = min(1, jeu.ventre.length / 10) * (o.nom === 'rote' ? 0 : 1); o.regard[0] = o.regard[1] = 0; if (this.int === undefined) { this.dedans(false); this.coupe(); }
    if (this.botte && ph !== "verdict-non") this.botte.visible = false; const g = o.g, mx = this.maison * PAS;
    if (ph === 'vide') { // il se promène
      if (this.int) { this.dedans(false); this.habitant(); this.coupe(); } if (['bye', 'digere', 'rote', 'vole', 'croque'].includes(o.nom)) o.pose_('repos'); const rode = jeu.file.length ? 0 : 1; g.position.set(this.x, 0, 2.5); g.rotation.y = vers(g.rotation.y, 0.25 + sin(T * 0.5) * 0.5 * rode, 5, dt); o.pose_(rode && sin(T * 0.4) > 0.3 ? 'renifle' : 'repos'); P = V(this.x + 1.2 + sin(T * 0.2) * 0.6, 1.7, 9.6); W = V(this.x + 0.1, 2.15, 0);
    }
    if (ph === 'marche') {
      const k = doux(t / d * 1.08), x = this.x = lisse(this.depart, mx - 0.15, k); marche = k < 0.98 ? 1 : 0; o.pose_('repos'); g.position.set(x, 0, 2.5 - 0.35 * sin(k * PI) - 0.5 * doux(k * 2 - 1)); g.rotation.y = vers(g.rotation.y, t < 0.15 ? 1.1 : marche ? 1.05 : PI * 0.9, 9, dt); const q = doux(t / d); P = V(x + 3.3 - q * 1.2, 1.25 + q * 0.7, 9.2 - q * 0.9); W = V(x + 0.75 - q * 0.6, 2.35, 0.8); gl = 9;
    }
    if (ph === 'cogne') { if (t > d * 0.42) o.pose_('cogne'); this.x = mx - 0.15; g.position.set(mx - 0.2, 0, 1.9); g.rotation.y = vers(g.rotation.y, PI * 0.93, 9, dt); P = V(mx + 5.2 - t * 0.2, 2.1, 7 - t * 0.35); W = V(mx + 0.55, 2.5, 1); dec = 0.15; }
    if (ph === 'ouvre') { this.ouvert = t > 0.65 ? 1 : 0; const k = doux((t - 0.7) / 0.5); if (t > 0.75) o.pose_('surgit'); if (t > 1.15 && !this.choc) { this.choc = true; this.secousse = 0.7; } if (t < 1) this.choc = false; g.position.set(-0.15, 0, lisse(-1.9, 0.15, k)); g.rotation.y = 0.14; if (h && t > 1) h.pose = 'peur'; P = V(-0.55, 1.85, 7.6 - t * 0.35); W = V(0.05, 2.05, 0); }
    if (ph === 'parle') { this.ouvert = 1; g.position.set(-0.15, 0, 0.3); P = V(-0.55 + sin(T * 0.6) * 0.08, 2.05, 0.05 + t * 0.06); W = V(0.68, 1.66, 3.3); dec = 0.07; fov = 42; if (h) { h.g.rotation.y = PI - 0.1; h.regard = sin(T * 1.3) * 0.12; h.g.position.x = 0.45; } g.visible = false; } else g.visible = true;
    if (ph === 'juge' || ph === 'reponse') { this.ouvert = 1; g.position.set(-0.15, 0, 0.75); g.rotation.y = 0.12; const q = ph === 'juge' ? t * 0.1 : 0.25 + min(0.25, t * 0.06); P = V(0.25 + sin(T * 0.7) * 0.05, 2.5, 6.7 - q); W = V(-0.02, 2.85, 0.9); dec = ph === 'juge' ? 0.11 : 0.08; fov = 36; if (h) h.g.visible = false; o.regard[1] = -0.5; gl = 3; } else if (h && ph !== 'verdict-non') h.g.visible = true;
    if (ph === 'verdict-oui') { const k = doux((t - 0.9) / 1.1); this.ouvert = t < 1.3 ? 1 : 0; g.position.set(-0.15, 0, lisse(0.1, -2.2, k)); g.rotation.y = 0.14; if (h) { h.g.position.set(t > d * 0.45 ? vers(h.g.position.x, 0.1, 5, dt) : 0.5, 0, 3.3); h.g.rotation.y = vers(h.g.rotation.y, t > d * 0.45 ? 0.15 : PI + 0.25, 7, dt); h.pose = t > d * 0.5 ? 'joie' : 'attend'; } P = V(-0.5, 1.9, 7.6); W = V(0.05, 2, 0); }
    if (ph === 'verdict-non') {
      this.ouvert = 1; const C = 0.95; // avant C : on est dans les souliers de l'habitant, la gueule arrive
      if (t < C) { if (h) h.g.visible = false; const k = t / C; g.position.set(0, 0, lisse(0.6, 1.3, k)); g.rotation.y = 0; o.g.updateMatrixWorld(true); const b = o.bouche(), e = (max(0, k - 0.25) / 0.75) ** 2.4; P = V(lisse(0.1, b.x, e), lisse(2.2, b.y + 0.15, e), lisse(5.1, b.z + 0.12, e)); W = V(0, lisse(2.7, b.y + 0.05, e), lisse(0.9, b.z - 1, e)); fov = 40 + k * 22; gl = 60; this.noir = k > 0.82 ? min(1, (k - 0.82) / 0.1) : 0; dec = 0.13 * (1 - e); }
      else { if (!this.avale) { this.avale = true; this.coupe(); this.secousse = 0.5; o.pose_('digere'); this.chute = 1; } this.noir = t < C + 0.45 ? 1 : max(0, 1 - (t - C - 0.45) * 6); g.position.set(0, 0, 1.2); g.rotation.y = 0.22 + sin(T * 1.3) * 0.08; if (this.noir >= 1) { this.coupe(); o.depuis = 0; } P = V(0.5, 1.9, 7.9 - (t - C) * 0.08); W = V(0, 2.1, 1.2); dec = 0.19;
        if (h) { const k = t - C - 2.55; h.g.visible = k > 0; if (k > 0) { this.tuqueVole(h, k); } } if (o.nom === 'digere' && t - C > 2.5 && t - C < 2.6) this.secousse = 0.5; }
    }
    if (ph === 'plein') { g.position.set(this.x, 0, 2.5); g.rotation.y = 0.1; if (t > 6 && o.nom === 'rote') o.pose_('repos'); P = V(this.x + 0.4, 1.7, t < 3.2 ? 9.8 - t * 0.4 : 10.8); W = V(this.x, 2.35, 0); gl = 7; }
    if (ph === 'geant' && h) {
      const X = this.x; P = V(X + 0.9, 2.2, 15.5); W = V(X + 1.5, 4.9, 0); fov = 44; h.g.position.set(X + 2.3, lisse(-9, 0, doux(t / 1.5)), -2.3); if (t < 1.4) { this.secousse = max(this.secousse, 0.25); } const k = doux((t - 2.7) / 1.5), B = V(X + 2.3, 4.2 * 1.75, -0.6);
      if (t < 2.7) { h.pose = 'debout'; g.position.set(X - 0.6, 0, 2.5); g.rotation.y = 2.4; o.pose_('peur'); } else if (t < 5) { h.pose = 'attend'; h.parle = 0.3; o.pose_('vole'); g.position.set(lisse(X - 0.6, B.x, k), lisse(0, B.y - 0.3, k) + sin(k * PI) * 2.3, lisse(2.5, B.z, k)); g.rotation.set(k * 5, 2.4, k * 3); g.scale.setScalar(TAILLE * lisse(1, 0.16, k)); g.visible = t < 4.3; } else { g.visible = false; g.rotation.set(0, 0, 0); h.pose = 'joie'; }
    }
    if (ph !== 'geant') g.rotation.x = g.rotation.z = 0;
    o.pas(dt, marche); if (h && h.g.visible && h.corps.visible) h.pas(dt, 0);
    for (const v of this.volants) { v.q += dt; if (v.q > 0) { v.g.visible = true; const k = v.q; v.g.position.set(v.de.x + sin(v.a) * k * 2.6, v.de.y + 4.5 * k - 4.4 * k * k, v.de.z + 0.4 + cos(v.a) * k * 1.7); v.g.rotation.set(-k * 7, v.a, k * 4); v.pas(dt, 0); } if (v.g.position.y < -2.5) { v.jette(); v.fini = true; } } this.volants = this.volants.filter(v => !v.fini);
    if (this.cf > 0) { this.cf -= dt; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), E = new THREE.Euler(), u = V(1, 1, 1); this.cp.forEach((c, i) => { c.v.y -= 5 * dt; c.v.multiplyScalar(1 - 0.9 * dt); c.p.addScaledVector(c.v, dt); this.conf.setMatrixAt(i, M.compose(c.p, q.setFromEuler(E.set(T * 5 + c.r, c.r, T * 4)), u)); }); this.conf.instanceMatrix.needsUpdate = true; if (this.cf <= 0) this.conf.visible = false; }
    // décor et lumières
    const vac = 0.85 + 0.15 * sin(T * 11) * sin(T * 7.3);
    if (this.int) { this.chalet.pas(dt, T, this.ouvert || 0, f, this.ouvert ? 9 : 6); this.cle.position.set(-2.4, 6.5, 8); this.cle.target.position.set(0, 1, 1.5); this.contre.position.set(1.5, 4, -5); this.contre.target.position.set(0, 1.5, 2); this.p1.position.set(1.9, 1.1, 6.6); this.p1.intensity = (4 + f * 26) * vac; this.p2.position.set(-0.4, 3.6, 3.6); this.p2.intensity = 7; if (ph === 'parle') { this.cle.position.set(-1.5, 5.5, -4); this.cle.target.position.set(0, 1, 3.5); } }
    else { const i = this.maison, file = jeu.file; this.rue.place(i, j => j <= i ? this.noms[j] || 'À vendre' : file[j - i - 1]?.nom || 'À vendre'); this.rue.pas(dt, T, this.cam.position.x); const x = g.position.x; this.cle.position.set(x + 5, 9, 9); this.cle.target.position.set(x, 1, 0); this.contre.position.set(x - 4, 3, -1); this.contre.target.position.set(x, 1.5, 2); this.p1.position.set(mx + 1.5, 2.8, 1.4); this.p1.intensity = 9; this.p2.position.set(mx - 2, 2.2, 1.6); this.p2.intensity = 6; }
    if (P) { const k = this.franc ? 1 : 1 - Math.exp(-gl * dt); this.net = this.franc; this.franc = false; this.pos.lerp(P, k); this.vise.lerp(W, k); this.fv = vers(this.fv || fov, fov, k === 1 ? 999 : 6, dt); }
    this.secousse = max(0, this.secousse - dt); const s = min(0.5, this.secousse) * 0.22, c = this.cam; c.position.copy(this.pos); c.position.x += (Math.random() - 0.5) * s; c.position.y += (Math.random() - 0.5) * s; c.fov = this.w / this.h > 0.75 ? this.fv * 0.8 : this.fv; c.fov = min(100, c.fov * 1.2); c.setViewOffset(this.w, this.h, 0, -this.h * (this.decale = vers(this.decale || 0, dec, this.net ? 999 : 6, dt)), this.w, this.h); c.lookAt(this.vise); this.r.toneMappingExposure = this.expo * (1 - this.noir); if (!this.muet) this.r.render(this.s, c);
  }
  tuqueVole(h, k) { h.g.visible = false; if (!this.botte) { this.botte = new THREE.Group(); this.botte.add(pose(boule(1, 16), mat('#5b3a22', 0.6), 0, 0.1, 0.1, 0.16, 0.13, 0.26), pose(boule(1, 16), mat('#5b3a22', 0.6), 0, 0.28, -0.03, 0.14, 0.24, 0.15), pose(new THREE.TorusGeometry(0.13, 0.05, 8, 18), mat('#fff8ea', 0.95), 0, 0.47, -0.03)); this.botte.children[2].rotation.x = PI / 2; this.s.add(this.botte); } const b = this.botte; b.visible = k < 2; b.position.set(0.1 + k * 0.9, max(0, 3 + 2.2 * k - 5.5 * k * k), 3.5 + min(k, 0.95) * 2.2); b.rotation.set(-k * 6 * (k < 0.95), k * 3, 0); this.bot = 1; }
}
