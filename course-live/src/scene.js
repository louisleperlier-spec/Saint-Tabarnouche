// La mise en scène : place les coureurs selon le classement, bouge la caméra comme à la télé, garde le présentateur à droite de l'image.
import { THREE, toile, vers, doux } from './formes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Stade } from './stade.js'; import { Coureur } from './coureur.js'; import { Presentateur } from './presentateur.js';
const TETE = -6.2, COL = [0, 1.15, -1.15, 0.45, -2.1, 2.05, -0.6, 1.4, -1.5];
export class Scene {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); const r = this.r; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.15; this.pr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
    const s = this.s = new THREE.Scene(); s.fog = new THREE.Fog('#6a45a8', 26, 70); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.35; s.add(new THREE.HemisphereLight('#c9d4ff', '#5a3a9a', 1.0));
    this.cle = new THREE.DirectionalLight('#fff0d6', 2.3); s.add(this.cle, this.cle.target); this.contre = new THREE.DirectionalLight('#ff8ad8', 1.5); s.add(this.contre, this.contre.target);
    this.stade = new Stade(s); this.coureurs = new Map(); this.cam = new THREE.PerspectiveCamera(50, 0.5, 0.3, 140); s.add(this.cam); this.pres = new Presentateur(); this.cam.add(this.pres.g); this.t = 0; this.mode = 'dos'; this.depuis = 0; this.vit = 1; this.secousse = 0; this.pos = new THREE.Vector3(0, 6, 5); this.but = new THREE.Vector3(0, 1, -6); this.coupe = true; this.taille(1, 1);
  }
  equipes(course) { for (const c of this.coureurs.values()) c.jette(); this.coureurs.clear(); course.equipes.forEach(e => { const c = new Coureur(e); c.g.position.set(COL[e.i % 9], 0, TETE + e.i); c.cx = c.g.position.x; c.etiq = this.etiquette(); c.etiq.position.y = 2.95; c.g.add(c.etiq); this.s.add(c.g); this.coureurs.set(e.id, c); }); this.jeu = course.jeu; }
  etiquette() { const t = toile(320, 84, (x, w, h, a = '', c = '#fff6e2', f = '#1c1426') => { x.clearRect(0, 0, w, h); if (!a) return; let k = 44; do { x.font = `400 ${k}px "Bowlby One", sans-serif`; k -= 2; } while (x.measureText(a).width > w - 44); const l = x.measureText(a).width + 34; x.fillStyle = c; x.beginPath(); x.roundRect((w - l) / 2, 10, l, 62, 31); x.fill(); x.fillStyle = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a, w / 2, 43); }); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t.t, transparent: true, depthWrite: false, fog: false })); s.scale.set(2.1, 0.55, 1); s.dessine = t.dessine; return s; }
  taille(w, h) { this.w = w; this.h = h; this.r.setSize(w, h, false); const c = this.cam; c.aspect = w / h; c.fov = c.aspect < 0.62 ? 56 : 50; c.updateProjectionMatrix(); const d = 7.2, H = 2 * d * Math.tan(c.fov * Math.PI / 360), W = H * c.aspect, k = Math.min(0.75, W * 0.175); this.pres.g.scale.setScalar(k); this.pres.g.position.set(W * 0.5 - 0.86 * k, H * -0.085, -d); this.pres.g.rotation.set(0.12, -0.18, 0); }
  qualite(ms) { if (ms > 30 && this.pr > 1) { this.pr = Math.max(1, this.pr - 0.35); this.r.setPixelRatio(this.pr); this.taille(this.w, this.h); } }
  plan(m) { if (this.mode === m) return; this.mode = m; this.depuis = 0; this.coupe = true; }
  evt(e, course) {
    const c = e.e && this.coureurs.get(e.e.id);
    if (e.type === 'jeu') this.equipes(course); if (e.type === 'metres' && c) c.pousse = Math.max(c.pousse || 0, e.quoi === 'cadeau' ? 3 : e.m > 100 ? 1.6 : 0.5); if (e.type === 'dernier' && c) c.pousse = 3;
    if (e.type === 'gagne') { this.plan('face'); this.stade.confettis(0, 2.5, TETE); this.secousse = 0.4; this.stade.ambiance = 0.5; } if (e.type === 'finale') { this.plan('face'); this.stade.artifice = 40; this.stade.confettis(0, 2.5, TETE); } if (e.type === 'depart' || e.type === 'attends') { this.plan('dos'); }
    if (e.type === 'metres' && e.quoi === 'cadeau' && e.v >= 100) { this.stade.confettis(c.g.position.x, 2.5, c.g.position.z); this.secousse = 0.3; if (course.phase === 'course' && !course.sprint) { this.plan('heros'); this.heros = c; } }
  }
  pas(dt, course, niveau) {
    this.t += dt; this.depuis += dt; const S = this.stade, enCourse = course.phase === 'course', sprint = course.sprint; this.vit = vers(this.vit, enCourse ? (sprint ? 1.5 : 1) : 0, enCourse ? 1.2 : 2.2, dt); S.ambiance = !enCourse ? 0.5 : sprint ? 0.36 : 0.13;
    // réalisation : surtout de dos, parfois de face ou collée au premier
    if (enCourse && !sprint) { const [suite, d] = { dos: [this.tour = this.tour || 'face', 15], face: ['dos', 6.5], heros: ['dos', 5.5] }[this.mode]; if (this.depuis > d) { if (this.mode === 'dos') { this.heros = null; this.tour = this.tour === 'face' ? 'heros' : 'face'; } this.plan(suite); } } else if (sprint && this.mode !== 'dos') this.plan('dos');
    let z = TETE, avant = null; const un = course.rang[0], ech = 12 + Math.max(0, un.m) * 0.12; const gag = !enCourse && course.gagnant;
    course.rang.forEach((e, i) => {
      const c = this.coureurs.get(e.id); if (!c) return; if (avant) z += 0.98 + 1.0 * (1 - Math.exp(-(avant.m - e.m) / ech)); avant = e; c.pousse = Math.max(0, (c.pousse || 0) - dt); let bx = COL[i % 9], bz = z + Math.sin(this.t * 0.9 + e.i * 2) * 0.12, v = this.vit;
      if (course.phase === 'attente') { const r = Math.floor(i / 5), n = Math.min(5, course.rang.length - r * 5); bx = (i % 5 - (n - 1) / 2) * 1.2; bz = TETE + r * 1.75; }
      if (gag) { if (e === gag) { bx = 0; bz = TETE + 0.4; } else if (bz < TETE + 3) bz += 2.4; }
      const p = c.g.position; p.x = vers(p.x, bx, 1.7, dt); p.z += Math.max(-7 * dt, Math.min(5 * dt, (bz - p.z) * Math.min(1, 1.9 * dt))); if (p.z > bz) v += 0.35; c.vit = v + (c.pousse > 0 ? 0.35 : 0); c.joie = gag && e === gag ? 1 : 0; c.cibleEclat = c.joie ? 0.9 : e.x > 1 ? 0.95 : c.pousse > 0 ? 0.6 : 0; c.g.rotation.y = vers(c.g.rotation.y, gag ? (e === gag ? Math.PI + 0.001 : Math.PI + Math.sin(e.i) * 0.3) : Math.PI - (bx - p.x) * 0.25, 6, dt);
      let vu = p.z < this.cam.position.z - 0.5 || this.mode === 'face'; if (this.mode === 'heros') { const hz = (this.heros || this.coureurs.get(un.id)); vu = vu && (c === hz || p.z < hz.g.position.z - 0.4); } c.g.visible = vu; if (vu) c.pas(dt); const pret = course.phase === 'attente', txt = pret ? e.nom : `${i + 1}  ${e.nom}`; if (c.txt !== txt || c.rx !== e.x) { c.txt = txt; c.rx = e.x; c.etiq.dessine(e.x > 1 ? `×${e.x}  ${e.nom}` : txt, i === 0 && !pret ? '#ffb52e' : e.x > 1 ? '#ff5a2e' : '#fff6e2', e.x > 1 && i ? '#ffffff' : '#1c1426'); } c.etiq.visible = i < (this.mode === 'dos' ? 5 : 1) || (e.x > 1 && this.mode === 'dos'); { const d = Math.max(4, this.cam.position.distanceTo(p)) * (i ? 0.115 : 0.15); c.etiq.scale.set(d, d * 0.2625, 1); c.etiq.position.y = 2.45 + d * 0.13; } c.etiq.material.opacity = vers(c.etiq.material.opacity, 1, 5, dt);
    });
    S.arche.visible = sprint && course.reste < 6 || (!enCourse && this.mode === 'face' && course.phase === 'podium'); if (sprint) { this.az = TETE - 0.6 - course.reste * 13.5; S.arche.position.z = this.az; } else if (S.arche.visible) { this.az = Math.min(TETE + 2.2, (this.az || TETE) + this.vit * 9 * dt); S.arche.position.z = this.az; }
    S.pas(dt, this.vit * 9);
    // caméra
    const P = this.pos, B = this.but, s = Math.sin(this.t * 0.3), k = Math.min(1, this.depuis / 6), h = this.mode === 'heros' ? (this.heros || this.coureurs.get(un.id)).g.position : this.coureurs.get(un.id).g.position; const et = this.w / this.h > 0.62 ? 1 : 0;
    let c, b; if (this.mode === 'dos') { c = [s * 0.8 - 0.2, 6.5 - (sprint ? 1.2 : 0), 8.3 - (sprint ? 1.6 : 0)]; b = [s * 0.15 + 0.25, 1.35, TETE + 2.2]; } else if (this.mode === 'face') { c = enCourse ? [-1.0 + k * 1.2, 2.7 + k * 0.8, TETE - 7.6] : [Math.sin(this.depuis * 0.35) * 1.6, 2.6, TETE - 5.6 - k * 0.8]; b = [0.35, enCourse ? 1.5 : 1.75, TETE + 2]; } else { c = [h.x - 1.5 + k * 0.9, 2.6, h.z + 4.6]; b = [h.x + 0.35, 1.45, h.z - 1]; }
    if (et) { c[1] -= 1; } const q = this.coupe ? 1e6 : 3; this.coupe = false; P.set(vers(P.x, c[0], q, dt), vers(P.y, c[1], q, dt), vers(P.z, c[2], q, dt)); B.set(vers(B.x, b[0], q, dt), vers(B.y, b[1], q, dt), vers(B.z, b[2], q, dt)); this.secousse = Math.max(0, this.secousse - dt); const j = this.secousse * 0.25; this.cam.position.set(P.x + (Math.random() - 0.5) * j, P.y + (Math.random() - 0.5) * j, P.z); this.cam.lookAt(B);
    const sens = this.mode === 'face' ? -1 : 1; S.sens = -sens; this.cle.position.set(-5 * sens, 9, B.z + 9 * sens); this.cle.target.position.copy(B); this.contre.position.set(7, 4, B.z - 9 * sens); this.contre.target.position.copy(B); S.dome.position.set(0, 0, P.z);
    this.pres.pas(dt, niveau); if (!this.muet) this.r.render(this.s, this.cam);
  }
}
