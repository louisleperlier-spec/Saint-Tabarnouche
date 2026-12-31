// La caméra, les lumières et la mise en scène : traduit l'état du jeu en gestes.
import { THREE, pose, boule, mat, vers, doux, lisse } from './formes.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Decor, PORTE, BANC } from './decor.js'; import { Doorman } from './doorman.js'; import { Client } from './client.js';
const ICI = { x: -1.2, z: 1.75 }, LOIN = { x: -2.1, z: 6.4 };
export class Scene {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); const r = this.r; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.12; this.pr = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(this.pr);
    const s = this.s = new THREE.Scene(); s.background = new THREE.Color('#10183a'); const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.3;
    s.add(new THREE.HemisphereLight('#8fa8ff', '#5a2a4a', 0.55)); const k = new THREE.DirectionalLight('#ffe3bd', 2.5); k.position.set(-3.2, 7.5, 7.5); k.target.position.set(0, 1.4, 0); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -4.5, right: 4.5, top: 6, bottom: -9, near: 1, far: 26 }); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; k.shadow.radius = 5; s.add(k, k.target);
    const c = new THREE.DirectionalLight('#4ab8ff', 1.5); c.position.set(6, 4, -1.5); s.add(c); this.neonL = new THREE.PointLight('#ff8a2a', 9, 6, 1.8); this.neonL.position.set(-0.6, 4.3, 0.9); s.add(this.neonL); this.feteL = new THREE.PointLight('#ff4f8b', 0, 8, 1.4); this.feteL.position.set(0, 3.6, 3); s.add(this.feteL);
    this.decor = new Decor(s); this.gilles = new Doorman(); this.gilles.g.position.set(1.36, 0, 0.35); this.gilles.g.scale.setScalar(1.06); s.add(this.gilles.g);
    this.boule = pose(boule(1, 24), mat('#eef5ff', 0.9), 0, 0, 0); this.boule.visible = false; s.add(this.boule);
    this.cam = new THREE.PerspectiveCamera(32, 0.5, 0.5, 60); this.secousse = 0; this.t = 0; this.client = null; this.taille(1, 1);
  }
  taille(w, h, bas = this.bas || 0.26) { this.bas = bas; this.w = w; this.h = h; this.r.setSize(w, h, false); const c = this.cam, a = w / h; c.aspect = a; const large = 6.2, tan = Math.tan(c.fov * Math.PI / 360); this.dist = Math.max(large / (2 * tan * a), 5.5 / Math.max(0.3, 0.71 - bas) / (2 * tan)); const haut = 2 * tan * this.dist; this.vise = haut * (0.71 - 0.5) + 0.05; c.updateProjectionMatrix(); } // les pieds à 71 % de la hauteur, au-dessus du chat TikTok
  qualite(ms) { if (ms > 30 && this.pr > 1) { this.pr = Math.max(1, this.pr - 0.35); this.r.setPixelRatio(this.pr); this.taille(this.w, this.h); } }
  evt(e, club) {
    const g = this.gilles, d = this.decor;
    if (e.type === 'arrive') { this.sort(); const c = this.client = new Client(e.client.cle); c.g.position.set(LOIN.x, 0, LOIN.z); this.s.add(c.g); c.phase = 'arrive'; g.pose_(club.portes ? 'danse' : 'ecoute'); }
    if (e.type === 'parle') { this.client && (this.client.pose = 'parle', this.client.parle = club.d); g.pose_('ecoute'); }
    if (e.type === 'juge') { if (this.client) { this.client.pose = 'attend'; this.client.parle = 0; } g.pose_('juge'); }
    if (e.type === 'replique') g.parle = e.d;
    if (e.type === 'entre') { if (this.client) { this.client.phase = 'entre'; this.client.pose = 'joie'; } g.pose_(club.portes ? 'danse' : 'pouce'); d.cibleOuvert = 1; if (!club.portes) d.confettis(); else d.confettis(PORTE.x, 2, 1, 40); }
    if (e.type === 'recale' && this.client) { this.client.phase = e.comment; this.client.frappe = false; g.pose_(e.comment === 'panache' ? 'panache' : 'dehors'); }
    if (e.type === 'colere') { g.pose_('colere'); this.secousse = 0.6; } if (e.type === 'calme') g.pose_('croise');
    if (e.type === 'cadeau' && !this.client) g.pose_('salue'); if (e.type === 'minuit') { d.artifice = 90; d.confettis(0, 3, 2); }
    if (e.type === 'efface') this.sort();
  }
  sort() { if (this.client && !this.client.plante) this.client.jette(); this.client = null; this.boule.visible = false; this.decor.trappe.visible = false; }
  pas(dt, club) {
    this.t += dt; const g = this.gilles, d = this.decor, c = this.client, t = club.t; let fete = club.portes > 0 ? 1 : 0; const boss = club.boss;
    if (c && !c.plante) {
      const p = c.g.position; let v = 0;
      if (c.phase === 'arrive') { const k = club.phase === 'arrive' ? doux(t / club.d) : 1; const x = lisse(LOIN.x, ICI.x, k), z = lisse(LOIN.z, ICI.z, k); v = club.phase === 'arrive' ? 1 : 0; p.set(x, 0, z); c.g.rotation.y = vers(c.g.rotation.y, v ? 2.9 : 0.5, v ? 30 : 9, dt); c.regard = vers(c.regard, v ? 0 : 0.2, 8, dt); if (!v && c.pose === 'marche') c.pose = 'debout'; }
      if (c.phase === 'entre') { const f = club.d / 4.2, a = 1.6 * f, b = 3.4 * f; fete = 1; if (t < a) { c.g.rotation.y = vers(c.g.rotation.y, 0.1, 8, dt); if (!club.portes && t > 0.9 && g.nom === 'pouce') g.pose_('danse'); } else { const k = doux((t - a) / (b - a)); v = k < 1 ? 1 : 0; c.g.rotation.y = vers(c.g.rotation.y, Math.PI, 10, dt); p.set(lisse(ICI.x, PORTE.x, k * 2), 0, lisse(ICI.z, -1.0, k)); if (k > 0.97) c.g.visible = false; } }
      if (c.phase === 'panache') { const T0 = 0.56; if (t >= T0) { if (!c.frappe) { c.frappe = true; this.secousse = 0.5; this.impact?.('coup'); c.pose = 'vole'; } const k = Math.min(1, (t - T0) / 1.0), y = 4 * 3.2 * k * (1 - k) + k * 1.42; p.set(lisse(ICI.x, BANC.x, k), y, lisse(ICI.z, BANC.z, k) + Math.sin(k * 3.14) * 0.5); c.g.rotation.set(-Math.PI * 3 * k, 0.7 * (1 - k), 0); if (k >= 1) { c.plante = true; c.g.rotation.set(Math.PI, 0.4, 0.14); const n = this.trou = ((this.trou || 0) + 1) % 3; p.set(BANC.x - 0.45 + n * 0.55, 1.62 + n * 0.1, BANC.z + 0.1); d.plante(c); this.secousse = 0.25; this.impact?.('neige'); } } else { c.pose = 'attend'; c.g.rotation.y = vers(c.g.rotation.y, 0.9, 6, dt); } }
      if (c.phase === 'boule') { const b = this.boule, k = Math.min(1, t / 1.9), x = lisse(-4.6, 5.4, k), R = 0.95; b.visible = k < 1; b.position.set(x, R, ICI.z + 0.25); b.scale.setScalar(R); b.rotation.z = -x / R; if (x > ICI.x - 0.8) { if (!c.frappe) { c.frappe = true; this.secousse = 0.4; this.impact?.('coup'); c.pose = 'vole'; } const a = (x - ICI.x) / R; p.set(x + Math.sin(a) * R * 0.8, R + Math.cos(a) * R * 0.8, ICI.z + 0.3); c.g.rotation.set(0, 0.3, -a); } else { c.pose = t > 0.3 ? 'vole' : 'attend'; c.g.rotation.y = vers(c.g.rotation.y, -0.6, 9, dt); } if (k >= 1) c.g.visible = false; }
      if (c.phase === 'trappe') { d.trappe.visible = t > 0.35 && t < 2.6; d.trappe.position.set(ICI.x, 0.02, ICI.z); const k = Math.max(0, t - 0.75); if (t > 0.35) c.pose = 'vole'; if (k > 0) { if (!c.frappe) { c.frappe = true; this.impact?.('trappe'); } p.y = -6 * k * k; c.g.scale.setScalar(Math.max(0.01, 1.12 * (1 - k * 1.1))); if (p.y < -2.2) c.g.visible = false; } }
      if (c.g.visible && !c.plante) c.pas(dt, v);
    }
    d.cibleOuvert = club.portes > 0 || club.phase === 'verdict-oui' && t < club.d * 0.92 ? 1 : 0;
    if (club.phase === 'vide' && !club.client) { if (c) this.sort(); const n = club.portes ? 'danse' : club.attente < 5 && !club.file.length ? 'ennui' : 'croise'; if (g.nom !== n && !(g.nom === 'salue' && g.depuis < 1.6)) g.pose_(n); }
    if ((g.nom === 'panache' && g.depuis > 2.4) || (g.nom === 'dehors' && g.depuis > 2.6)) g.pose_('croise');
    g.pas(dt, club.agacement / 100); d.pas(dt, fete, club.phase === 'colere' || !!club.compteARebours);
    this.feteL.intensity = d.fete * 9; this.feteL.color.setHSL((this.t * 0.35) % 1, 0.9, 0.6); this.feteL.position.x = Math.sin(this.t * 1.7) * 2.2; this.neonL.intensity = 9 + Math.sin(this.t * 3) * 0.7;
    this.secousse = Math.max(0, this.secousse - dt); const s = this.secousse * 0.22, cam = this.cam, pr = club.phase === 'juge' ? 1 : 0; this.zoom = vers(this.zoom || 0, pr, 3, dt); cam.position.set(Math.sin(this.t * 0.22) * 0.12 + (Math.random() - 0.5) * s, this.vise + 0.95 + (Math.random() - 0.5) * s, this.dist * (1 - this.zoom * 0.035)); cam.lookAt(0, this.vise, 0);
    this.r.render(this.s, cam);
  }
  // où est ce point à l'écran (en fraction)
  ecran(x, y, z) { const v = new THREE.Vector3(x, y, z).project(this.cam); return [(v.x + 1) / 2, (1 - v.y) / 2]; }
}
