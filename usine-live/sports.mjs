// Saint-T Sports : quilles, boxe et baseball — règles, sans affichage ni TikTok. Tourne dans le serveur.
// Repère du joueur, en mètres : il est debout à (0,0,0) et regarde vers -z.
export const SPORTS = ['quilles', 'boxe', 'baseball'];
export const REGLES = {
  duree: 75, dureeMax: 180,       // secondes par sport, et limite quand le chat en ajoute
  coffre: 50, coffreTemps: 15,    // toutes les pièces remplissent le coffre : plein = 15 secondes de plus
  likes: 60
};
// Ce que donne chaque cadeau. Le nom de la personne va dans les estrades dès 1 pièce.
export const CADEAUX = [{ min: 1, k: 'vip', s: 0 }, { min: 10, k: 'geant', s: 12 }, { min: 100, k: 'x2', s: 20 }, { min: 500, k: 'x3', s: 25 }, { min: 1000, k: 'x5', s: 30 }];
const PINS = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) PINS.push([(i - r / 2) * 0.3, -8.6 - r * 0.26]);
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), q = v => Math.round(v * 100) / 100;
export function lisSport(texte) { const t = String(texte).toLowerCase(); return t.length > 40 ? null : /\b(quilles?|bowling)\b/.test(t) ? 'quilles' : /\b(boxe|box)\b/.test(t) ? 'boxe' : /\b(baseball|base-ball|balle)\b/.test(t) ? 'baseball' : null; }
// direction d'un bâton tenu dans la main, à partir de l'orientation de la mitaine
export function baton(m) { const [x, y, z, w] = m.slice(3, 7), a = [0, 0.479, -0.878], t = [2 * (y * a[2] - z * a[1]), 2 * (z * a[0] - x * a[2]), 2 * (x * a[1] - y * a[0])]; return [a[0] + w * t[0] + y * t[2] - z * t[1], a[1] + w * t[1] + z * t[0] - x * t[2], a[2] + w * t[2] + x * t[1] - y * t[0]]; }

export class Sport {
  constructor({ premier = 'quilles', seul = false, hasard = Math.random, noms = [], records = {}, reglages = {} } = {}) {
    this.r = { ...REGLES, ...reglages }; this.h = hasard; this.evts = []; this.t = 0; this.total = 0; this.manche = 0; this.manches = seul ? 1 : 3; this.faits = []; this.votes = new Map(); this.records = records;
    this.places = []; this.likes = 0; this.coffre = 0; this.geantT = 0; this.multi = 1; this.multiT = 0; this.tete = null; this.mains = [null, null]; this.vus = -9; for (const n of noms) this.nom(n); this.commence(SPORTS.includes(premier) ? premier : 'quilles');
  }
  evt(k, d = {}) { this.evts.push({ k: 's-' + k, ...d }); }
  commence(k) {
    this.sport = k; this.manche++; this.faits.push(k); this.votes.clear(); this.phase = 'compte'; this.compte = 5; this.reste = this.r.duree; this.ajoute = 0; this.points = 0; this.serie = 0; this.autoT = 1; this.evt('sport', { sport: k, n: this.manche });
    if (k === 'quilles') this.dresse(); if (k === 'boxe') this.boxe = { vie: 100, max: 100, ko: 0, garde: 'haut', gardeT: 2, coup: null, coupT: 3, gants: [0, 0], n: 0 }; if (k === 'baseball') { this.balle = null; this.balleT = 1; this.vols = []; }
  }
  // ------------------------------------------------------------ le chat
  nom(nom, vip = false) { if (!nom) return; const p = this.places.find(x => x.nom === nom); if (p) { if (vip) p.vip = 1; return; } if (this.places.length < 24) this.places.push({ nom, vip: vip ? 1 : 0 }); else { let i = this.places.findIndex(x => !x.vip); if (i < 0) i = vip ? 0 : -1; if (i >= 0) this.places[i] = { nom, vip: vip ? 1 : 0 }; } }
  choix() { return this.manche >= this.manches ? [] : SPORTS.filter(s => !this.faits.includes(s)); }
  vote(cle, s) { if (!this.choix().includes(s)) return false; this.votes.set(cle, s); return true; }
  comptes() { const c = {}; for (const s of this.choix()) c[s] = 0; for (const s of this.votes.values()) if (s in c) c[s]++; return c; }
  temps(sec) { const p = borne(sec, 0, this.r.dureeMax - this.r.duree - this.ajoute); this.ajoute += p; if (this.phase !== 'fin') this.reste += p; return Math.round(p); }
  like(n) { this.likes += n; if (this.likes >= this.r.likes) { this.likes %= this.r.likes; this.geantT = Math.min(30, this.geantT + 6); this.evt('cadeau', { nom: 'les J’aime', c: 'geant' }); } }
  partage(nom) { this.nom(nom, true); this.evt('partage', { nom, plus: this.temps(5) }); }
  cadeau(nom, n) {
    this.nom(nom, true); const c = CADEAUX.findLast(x => n >= x.min) || CADEAUX[0]; if (n >= 10) this.geantT = Math.min(60, Math.max(this.geantT, 0) + Math.max(12, c.s));
    const m = { x2: 2, x3: 3, x5: 5 }[c.k]; if (m) { this.multi = this.multiT > 0 ? Math.max(this.multi, m) : m; this.multiT = Math.min(90, Math.max(0, this.multiT) + c.s); }
    this.evt('cadeau', { nom, c: c.k, n }); this.coffre += n; if (this.coffre >= this.r.coffre) { const pleins = Math.floor(this.coffre / this.r.coffre); this.coffre %= this.r.coffre; this.evt('coffre', { plus: this.temps(pleins * this.r.coffreTemps) }); }
  }
  gagne(n, x = {}) { const m = this.multiT > 0 ? this.multi : 1, p = n * m; this.points = Math.max(0, this.points + p); this.evt('points', { n: p, ...x }); }
  // ------------------------------------------------------------ le corps du joueur
  bouge(tete, mains) {
    const dt = borne(this.t - this.vus, 0.016, 0.2); this.vus = this.t; this.tete = tete; mains.forEach((m, i) => { const a = this.mains[i]; if (m) { const b = baton(m), bout = [0, 1, 2].map(j => m[j] + b[j] * 0.75); m.b = bout; m.v = a ? [0, 1, 2].map(j => (m[j] - a[j]) / dt) : [0, 0, 0]; m.vb = a ? [0, 1, 2].map(j => (bout[j] - a.b[j]) / dt) : [0, 0, 0]; m.a = a; } this.mains[i] = m; if (m) m.a && (m.a.a = null); });
    if (this.phase !== 'jeu') return; if (this.sport === 'boxe') mains.forEach((m, i) => m && this.frappe(i, m)); if (this.sport === 'baseball') mains.forEach((m, i) => m && this.elan(i, m));
  }
  get geant() { return this.geantT > 0; }
  // ------------------------------------------------------------ quilles : de vrais disques qui se cognent
  dresse() { this.quilles = PINS.map(([x, z]) => ({ x, z, vx: 0, vz: 0, bas: 0 })); this.essai = 0; this.boule = null; this.attente = 0; }
  lance(p, v) {
    if (this.sport !== 'quilles' || this.phase !== 'jeu' || this.boule || this.attente > 0 || ![...p, ...v].every(Number.isFinite)) return false; const e = Math.hypot(v[0], v[2]); if (e < 0.6 || v[2] > -0.2) return false;
    const vit = borne(e * 2.2, 5.5, 11), pente = borne(v[0] / -v[2], -1, 1) * 0.16;                 // l'élan est gardé, la direction est adoucie
    this.boule = { x: borne(p[0], -0.5, 0.5), z: -0.6, vx: pente * vit, vz: -vit, r: this.geant ? 0.36 : 0.16, m: this.geant ? 16 : 6, t: 0 }; this.debout = this.quilles.filter(k => !k.bas).length; this.evt('lance'); return true;
  }
  pasQuilles(dt) {
    if (this.attente > 0) { if ((this.attente -= dt) <= 0 && this.refait) { this.refait = false; this.dresse(); this.evt('dresse'); } return; } const b = this.boule; if (!b) return; b.t += dt; const L = 0.72;
    const corps = [b, ...this.quilles.filter(k => !k.parti)]; for (const c of corps) { c.x += c.vx * dt; c.z += c.vz * dt; if (c !== b) { c.vx *= 1 - dt * 2.2; c.vz *= 1 - dt * 2.2; if (Math.abs(c.x) > 1.1 || c.z < -10.6) c.parti = 1; } }
    if (Math.abs(b.x) > L && b.z > -8.2) { b.x = Math.sign(b.x) * L; b.vx *= -0.55; }                  // des bandes de chaque côté : la boule arrive toujours
    for (let i = 0; i < corps.length; i++) for (let j = i + 1; j < corps.length; j++) { const A = corps[i], B = corps[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.001, R = (A.r || 0.075) + 0.075; if (d >= R) continue; const nx = dx / d, nz = dz / d, vr = (B.vx - A.vx) * nx + (B.vz - A.vz) * nz, ma = A.m || 1.5, mb = 1.5; B.x += nx * (R - d); B.z += nz * (R - d); if (vr < 0) { const J = -1.75 * vr / (1 / ma + 1 / mb); A.vx -= J * nx / ma; A.vz -= J * nz / ma; B.vx += J * nx / mb; B.vz += J * nz / mb; if (-vr > 0.25) for (const c of [A, B]) if (c !== b && !c.bas) { c.bas = 1; this.evt('quille'); } } }
    if (b.z < -10.8 || b.t > 4) {
      const n = this.debout - this.quilles.filter(k => !k.bas).length, reste = this.debout - n; this.boule = null; this.essai++; const abat = this.essai === 1 && !reste, reserve = this.essai === 2 && !reste; this.serie = abat ? this.serie + 1 : 0;
      this.evt('boule', { n, abat, reserve }); if (n) this.gagne(n + (abat ? 10 : reserve ? 5 : 0), { quoi: abat ? 'ABAT !' : reserve ? 'RÉSERVE !' : `${n} quille${n > 1 ? 's' : ''}` }); this.quilles.forEach(k => { if (k.bas) k.parti = 1; }); this.attente = 0.9; if (!reste || this.essai >= 2) this.refait = true;
    }
  }
  // ------------------------------------------------------------ boxe : le raton boxeur protège sa tête ou son ventre, et frappe après un avertissement
  frappe(i, m) {
    const B = this.boxe; if (B.ko > 0 || this.t < B.gants[i]) return; const force = -m.v[2]; if (force < 1) return; const g = this.geant ? 1.6 : 1;
    for (const [zone, y] of [['haut', 1.6], ['bas', 1.12]]) { if (Math.hypot(m[0], m[1] - y) > 0.3 * g || m[2] > -0.5 - (g - 1) * -0.25 || m[2] < -1.5) continue; B.gants[i] = this.t + 0.22;
      if (B.garde === zone && !B.coup) { this.serie = 0; return this.evt('bloque', { zone, main: i }); } const f = (force > 3.2 ? 3 : force > 2 ? 2 : 1) + (B.coup ? 1 : 0); this.serie++; B.vie -= (4 + f * 3) * (this.geant ? 1.6 : 1); this.evt('coup', { zone, main: i, f }); this.gagne(f, {}); if (B.coup && this.h() < 0.6) { B.coup = null; B.coupT = 1.4; }
      if (B.vie <= 0) { B.n++; B.ko = 3.2; B.coup = null; this.gagne(20, { quoi: 'K.-O. !' }); this.evt('ko', { n: B.n }); } return; }
  }
  pasBoxe(dt) {
    const B = this.boxe; if (B.ko > 0) { if ((B.ko -= dt) <= 0) { B.max = Math.min(220, 100 + B.n * 30); B.vie = B.max; B.coupT = 2; this.evt('debout'); } return; }
    if ((B.gardeT -= dt) <= 0) { B.garde = B.garde === 'haut' ? 'bas' : 'haut'; B.gardeT = 1.1 + this.h() * 1.4; }
    if (B.coup) { if ((B.coup.t -= dt) <= 0) { const T = this.tete, ok = !T || Math.abs(T[0]) > 0.17 || T[1] < (this.taille || 1.6) - 0.2; if (ok) { this.gagne(3, { quoi: 'ESQUIVÉ !' }); this.evt('esquive'); } else { this.serie = 0; this.points = Math.max(0, this.points - 2); this.evt('recu', { c: B.coup.c }); } B.coup = null; B.coupT = Math.max(1.3, 2.9 - B.n * 0.3) + this.h(); } }
    else if ((B.coupT -= dt) <= 0) { B.coup = { t: 0.95, c: this.h() < 0.5 ? -1 : 1 }; this.evt('attention', { c: B.coup.c }); }
  }
  // ------------------------------------------------------------ baseball : le bonhomme de neige lance, le bâton frappe
  elan(i, m) {
    const b = this.balle; if (!b || b.touche || i !== 1 && this.mains[1]) return; const v = Math.hypot(...m.vb); if (v < 2 || b.z < -1.7 || b.z > 0.25) return; const A = m, d = [0, 1, 2].map(j => m.b[j] - m[j]), L = 0.5625, P = [b.x, b.y, b.z]; let min = 9;
    for (let k = 0; k <= 4; k++) { const f = k / 4 / 30, a = [0, 1, 2].map(j => A[j] - m.v[j] * f), c = [0, 1, 2].map(j => m.b[j] - m.vb[j] * f), e = [0, 1, 2].map(j => c[j] - a[j]), u = borne([0, 1, 2].reduce((s, j) => s + (P[j] - a[j]) * e[j], 0) / L, 0.1, 1.15); min = Math.min(min, Math.hypot(...[0, 1, 2].map(j => a[j] + e[j] * u - P[j]))); }
    if (min > (this.geant ? 0.75 : 0.42)) return; b.touche = 1; this.envole(borne(v * 9 * (1.15 - min), 12, 130), borne(m.vb[0] / 12 + (this.h() - 0.5) * 0.3, -0.75, 0.75), b);
  }
  envole(m, a, b) { m = Math.round(m); const circuit = m >= 75; this.serie++; this.evt('frappe', { m, a: q(a), circuit, or: b.or, de: [q(b.x), q(b.y), q(b.z)] }); this.gagne((circuit ? 10 : m >= 45 ? 5 : m >= 25 ? 3 : 1) * (b.or ? 3 : 1), { quoi: circuit ? `CIRCUIT ! ${m} m` : `${m} mètres` }); this.balle = null; this.balleT = 1.5; }
  pasBaseball(dt) {
    const b = this.balle; if (!b) { if ((this.balleT -= dt) <= 0) { this.balle = { x: 0.1, y: 1.6, z: -13, t: 0, T: 1.45, bx: 0.12 + (this.h() - 0.5) * 0.3, by: 1.0 + this.h() * 0.35, or: this.h() < 0.18 ? 1 : 0 }; this.evt('balle', { or: this.balle.or }); } return; }
    b.t += dt; const p = b.t / b.T; b.x = 0.1 + (b.bx - 0.1) * p; b.y = 1.6 + (b.by - 1.6) * p + Math.sin(Math.min(1, p) * Math.PI) * 0.5; b.z = -13 + 12.4 * p; if (b.z > 0.9) { this.balle = null; this.balleT = 1; this.serie = 0; this.evt('manque'); }
  }
  // ------------------------------------------------------------ sans casque : un joueur automatique, pour montrer ou essayer
  robot(dt) {
    if ((this.autoT -= dt) > 0) return; this.autoT = 0.5;
    if (this.sport === 'quilles') { if (this.lance([(this.h() - 0.5) * 0.5, 0.6, -0.4], [(this.h() - 0.5) * 0.8, 0, -3.5])) this.autoT = 1; }
    if (this.sport === 'boxe' && !(this.boxe.ko > 0)) { const z = this.h() < 0.75 ? (this.boxe.garde === 'haut' ? 1.12 : 1.6) : 1.6, m = Object.assign([0.05, z, -0.9], { v: [0, 0, -1.2 - this.h() * 2.5] }); this.frappe(this.h() < 0.5 ? 0 : 1, m); }
    if (this.sport === 'baseball') { const b = this.balle; this.autoT = 0.05; if (b && b.z > -0.9 && !b.vu) { b.vu = 1; if (this.h() < 0.8) this.envole(18 + this.h() * 90, (this.h() - 0.5) * 1.2, b); } }
  }
  // ------------------------------------------------------------ temps
  fini() { if (this.phase === 'fin') { this.tFin = 0; this.manches = this.manche; return; } this.manches = this.manche; this.termine(); }
  termine() { this.phase = 'fin'; this.reste = 0; this.tFin = 8; this.total += this.points; const avant = this.records[this.sport] || 0, record = this.points > avant; if (record) this.records[this.sport] = this.points; this.boule = this.balle = null; this.evt('fin', { sport: this.sport, n: this.points, record, avant, total: this.total, dernier: this.manche >= this.manches }); }
  pas(dt, auto = false) {
    this.t += dt; this.geantT = Math.max(0, this.geantT - dt); this.multiT = Math.max(0, this.multiT - dt);
    if (this.phase === 'compte') { if (this.tete) this.taille = this.tete[1]; const a = Math.ceil(this.compte); this.compte -= dt; if (Math.ceil(this.compte) !== a && this.compte > 0 && this.compte < 3) this.evt('compte', { n: Math.ceil(this.compte) }); if (this.compte <= 0) { this.phase = 'jeu'; this.evt('go'); } return true; }
    if (this.phase === 'fin') { if ((this.tFin -= dt) > 0) return true; const c = this.comptes(), l = Object.keys(c); if (!l.length) return false; const max = Math.max(...Object.values(c)); this.commence(l.find(s => c[s] === max)); return true; }
    this.reste -= dt; if (auto) this.robot(dt); this.sport === 'quilles' ? this.pasQuilles(dt) : this.sport === 'boxe' ? this.pasBoxe(dt) : this.pasBaseball(dt); if (this.reste <= 0) this.termine(); return true;
  }
  image() {
    const B = this.boxe; return { sport: this.sport, phase: this.phase, compte: Math.ceil(this.compte), reste: Math.ceil(this.reste), manche: this.manche, manches: this.manches, points: this.points, total: this.total + (this.phase === 'fin' ? 0 : this.points), record: this.records[this.sport] || 0, serie: this.serie, geant: Math.ceil(this.geantT), multi: this.multiT > 0 ? this.multi : 1, multiT: Math.ceil(this.multiT), coffre: this.coffre, coffreBut: this.r.coffre, likes: this.likes, votes: this.comptes(), places: this.places.map(p => [p.nom, p.vip]),
      quilles: this.sport === 'quilles' ? this.quilles.map(k => [q(k.x), q(k.z), k.parti ? 2 : k.bas]) : undefined, boule: this.boule ? [q(this.boule.x), q(this.boule.z), this.boule.r] : null, pret: this.sport === 'quilles' && !this.boule && !(this.attente > 0) ? 1 : 0,
      boxe: this.sport === 'boxe' ? { vie: Math.max(0, Math.round(B.vie / B.max * 100)), garde: B.garde, coup: B.coup ? [B.coup.c, q(B.coup.t)] : null, ko: B.ko > 0 ? 1 : 0, n: B.n } : undefined, balle: this.balle ? [q(this.balle.x), q(this.balle.y), q(this.balle.z), this.balle.or] : null };
  }
}
