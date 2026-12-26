// Le Géant de Saint-Tabarnouche — règles du jeu (aucun lien avec TikTok ni avec l'affichage).
// Tourne dans le serveur : si une fenêtre se ferme ou se recharge, la partie continue.
//
// Repère : mètres, vu par le géant (joueur 1). Il est debout à (0,0,0) et regarde vers -z.

export const REGLAGES = {
  dureeManche: 240,        // secondes
  parMaison: 3,            // cadeaux livrés pour allumer une maison (niveau 1)
  intervalle: 1.7,         // secondes entre deux cadeaux gratuits
  vitesseChute: 0.55,      // m/s
  maxEnLAir: 14,
  premierRaton: 18,        // secondes avant le premier raton
  intervalleRaton: 9,
  pvBoss: 12,
  maisonsAvantBoss: 7,
  traineauZ: -1.9
};

// 12 maisons du village (x, z)
export const MAISONS = [
  [-0.86, -1.2], [0.86, -1.2],
  [-0.8, -2.3], [0, -2.15], [0.8, -2.3],
  [-0.92, -3.1], [-0.33, -3.05], [0.33, -3.05], [0.92, -3.1],
  [-0.6, -3.9], [0, -3.95], [0.6, -3.9]
];

const VALEUR = { normal: 1, or: 3, mega: 6 };
const RAYON = { normal: 0.2, or: 0.22, mega: 0.36 };
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

export class Moteur {
  constructor({ hasard = Math.random, reglages = {} } = {}) {
    this.r = { ...REGLAGES, ...reglages };
    this.hasard = hasard;
    this.t = 0;
    this.id = 1;
    this.record = 0;
    this.noms = [];            // pseudos du chat à écrire sur les prochains cadeaux
    this.file = [];            // cadeaux du live en attente de tomber
    this.joueurs = { 1: 'LE GÉANT', 2: 'LE PILOTE' };
    this.j1 = { vu: -99, mode: 'robot', tete: { x: 0, y: 1.6, z: 0, q: [0, 0, 0, 1] }, mains: [this.mainVide(-1), this.mainVide(1)] };
    this.j2 = { vu: -99, dx: 0, dy: 0 };
    this.robot1 = true;        // un robot joue si personne n'est connecté
    this.robot2 = true;
    this.evts = [];
    this.nouvelle(1);
    this.phase = 'attente';
    this.temps = this.r.dureeManche;
  }

  mainVide(cote) { return { x: cote * 0.35, y: 1.0, z: -0.3, q: [0, 0, 0, 1], f: false, tient: 0, hist: [], libre: 0 }; }
  evt(k, d = {}) { this.evts.push({ k, ...d }); }

  // ---------------------------------------------------------------- partie
  nouvelle(niveau = 1) {
    this.niveau = niveau;
    this.phase = 'jeu';
    this.temps = this.r.dureeManche;
    this.livres = 0;
    if (niveau === 1) { this.total = 0; this.perdus = 0; }
    this.combo = 0; this.comboT = 0; this.meilleurCombo = niveau === 1 ? 0 : this.meilleurCombo;
    this.items = []; this.ratons = []; this.boules = []; this.boss = null; this.bossVu = false;
    this.traineau = { x: 0, y: 1.3, z: this.r.traineauZ, vx: 0, vy: 0, tir: 0 };
    this.prochain = 0.6; this.prochainRaton = this.r.premierRaton / niveau;
    this.finT = 0;
    for (const m of this.j1.mains) m.tient = 0;
    this.evt('debut', { niveau });
  }
  get parMaison() { return this.r.parMaison + this.niveau - 1; }
  get but() { return this.parMaison * MAISONS.length; }
  get allumees() { return Math.min(MAISONS.length, Math.floor(this.livres / this.parMaison)); }

  // ---------------------------------------------------------------- entrées des joueurs
  poseGeant(p, mode = 'casque') {
    const j = this.j1; j.vu = this.t; j.mode = mode;
    Object.assign(j.tete, p.tete);
    p.mains.forEach((n, i) => { if (n) this.bougeMain(j.mains[i], n); });
  }
  bougeMain(m, n) {
    m.x = n.x; m.y = n.y; m.z = n.z; if (n.q) m.q = n.q;
    m.hist.push({ t: this.t, x: n.x, y: n.y, z: n.z });
    while (m.hist.length > 2 && this.t - m.hist[0].t > 0.12) m.hist.shift();
    const f = !!n.f;
    if (m.f && !f && m.tient) this.lance(m);
    m.f = f;
  }
  vitesse(m) {
    const a = m.hist[0], b = m.hist[m.hist.length - 1];
    if (!a || !b || b.t - a.t < 0.02 || this.t - b.t > 0.25) return { x: 0, y: 0, z: 0, n: 0 };
    const d = b.t - a.t, v = { x: (b.x - a.x) / d, y: (b.y - a.y) / d, z: (b.z - a.z) / d };
    v.n = Math.hypot(v.x, v.y, v.z);
    return v;
  }
  pilote(dx, dy) { this.j2.vu = this.t; this.j2.dx = borne(dx, -1, 1); this.j2.dy = borne(dy, -1, 1); }
  tir() {
    this.j2.vu = this.t;
    const s = this.traineau;
    if (this.phase !== 'jeu' || s.tir > 0) return;
    s.tir = 0.45;
    // vise tout seul le raton le plus proche
    const cibles = [...this.ratons.filter(r => r.etat === 'vole'), ...(this.boss ? [this.boss] : [])];
    cibles.sort((a, b) => dist(a, s) - dist(b, s));
    const c = cibles[0] || { x: s.x, y: s.y + 0.4, z: 1.5 };
    const d = dist(c, s) || 1, v = 4.5;
    this.boules.push({ id: this.id++, x: s.x, y: s.y + 0.15, z: s.z, vx: (c.x - s.x) / d * v, vy: (c.y - s.y) / d * v + 0.3, vz: (c.z - s.z) / d * v, vie: 1.2 });
    this.evt('tir', { x: s.x, y: s.y, z: s.z });
  }

  // ---------------------------------------------------------------- cadeaux
  pseudoChat(nom) {
    if (!nom || this.noms.includes(nom)) return;
    this.noms.push(nom);
    if (this.noms.length > 40) this.noms.shift();
  }
  // Un cadeau du live : seulement un bonus commun, jamais un avantage pour la personne qui donne.
  cadeauLive(nom, pieces) {
    const p = Math.max(1, pieces | 0);
    let lot;
    if (p >= 1000) lot = ['mega', ...Array(8).fill('normal')];
    else if (p >= 300) lot = ['mega', 'normal', 'normal', 'normal'];
    else if (p >= 100) lot = ['or', 'or', 'normal'];
    else if (p >= 20) lot = ['or'];
    else lot = ['normal'];
    for (const g of lot) if (this.file.length < 60) this.file.push({ g, nom });
    this.evt('merci', { nom, pieces: p, gros: p >= 100 });
    if (p >= 1000) this.evt('feux', {});
  }
  tombe(g, nom, live) {
    const h = this.hasard;
    // en alternance à gauche et à droite, toujours à portée de bras
    this.coteChute = -(this.coteChute || 1);
    const x = this.coteChute * (0.1 + h() * 0.45);
    this.items.push({
      id: this.id++, g, nom: nom || '', live: !!live, c: Math.floor(h() * 6), etat: 'chute',
      x, y: 3.1, z: -0.38 - h() * 0.24, vx: 0, vy: -this.r.vitesseChute * (1 + (this.niveau - 1) * 0.15), vz: 0, main: -1
    });
    if (g !== 'normal') this.evt('gros', { g, nom: nom || '' });
  }
  lance(m) {
    const it = this.items.find(i => i.id === m.tient);
    m.tient = 0; m.libre = this.t + 0.25;
    if (!it) return;
    const v = this.vitesse(m), s = this.traineau;
    it.main = -1;
    const versAvant = -v.z;
    if (v.n > 0.7 && versAvant > 0.25) {
      // La direction du bras choisit où ça va; une aide amène une partie du chemin vers le traîneau.
      const T = borne(1.25 - v.n * 0.18, 0.45, 0.95), dz = s.z - it.z;
      const visX = it.x + v.x / versAvant * -dz, visY = it.y + 0.1;
      const cx = borne(visX * 0.45 + (s.x + s.vx * T * 0.6) * 0.55, -0.95, 0.95);
      const cy = borne(visY * 0.25 + (s.y + 0.15) * 0.75, 0.6, 2.1);
      it.etat = 'lance'; it.G = 3.2;
      it.vx = (cx - it.x) / T; it.vz = dz / T; it.vy = (cy - it.y) / T + it.G * T / 2;
      this.evt('lance', { x: it.x, y: it.y, z: it.z });
    } else {
      it.etat = 'lance'; it.G = 5; it.vx = v.x * 0.8; it.vy = v.y * 0.8; it.vz = v.z * 0.8;
    }
  }
  livre(it) {
    const v = VALEUR[it.g];
    const avant = this.allumees;
    this.livres += v; this.total += v;
    this.combo = this.comboT > 0 ? this.combo + 1 : 1; this.comboT = 5;
    this.meilleurCombo = Math.max(this.meilleurCombo, this.combo);
    this.evt('livre', { x: it.x, y: it.y, z: it.z, v, nom: it.nom, combo: this.combo, maison: Math.min(avant, MAISONS.length - 1) });
    for (let i = avant; i < this.allumees; i++) this.evt('maison', { i, nom: it.nom });
    if (this.livres >= this.but) { if (this.phase === 'jeu') this.gagne(); else if (this.phase === 'attente') this.livres = 0; }
  }
  gagne() {
    this.phase = 'victoire'; this.finT = 14; this.boss = null; this.ratons = [];
    this.record = Math.max(this.record, this.total);
    this.evt('victoire', { niveau: this.niveau });
  }

  // ---------------------------------------------------------------- ratons voleurs
  raton() {
    const c = this.hasard() < 0.5 ? -1 : 1;
    this.ratons.push({ id: this.id++, x: c * 1.5, y: 1.4 + this.hasard() * 0.8, z: -0.8, etat: 'vole', prise: 0, sort: c, vie: 0, vx: 0, vy: 0 });
    this.evt('raton', {});
  }
  lanceBoss() {
    if (this.boss || this.phase !== 'jeu') return false;
    this.bossVu = true;
    this.boss = { x: 0, y: 3.2, z: -0.95, pv: this.r.pvBoss, touche: 0, a: 0, vol: 9 };
    this.evt('boss', {});
    return true;
  }
  frappeRaton(r, x, y, z) {
    r.etat = 'ko'; r.vy = 1.8; r.vx = Math.sign(r.x || 1) * 1.4; r.vie = 0;
    const it = this.items.find(i => i.id === r.prise);
    if (it) { it.etat = 'chute'; it.vx = it.vz = 0; it.vy = -0.35; it.x = borne(it.x, -0.55, 0.55); it.z = -0.5; }
    r.prise = 0;
    this.evt('bam', { x, y, z });
  }
  frappeBoss(n, x, y, z) {
    const b = this.boss;
    if (!b || b.touche > 0) return;
    b.pv -= n; b.touche = 0.35;
    this.evt('bam', { x, y, z, boss: true });
    if (b.pv <= 0) {
      this.boss = null;
      this.evt('bossKO', { x: b.x, y: b.y, z: b.z });
      for (let i = 0; i < 8; i++) this.file.unshift({ g: i % 4 ? 'normal' : 'or', nom: '' });
    }
  }

  // ---------------------------------------------------------------- robots (démo ou joueur manquant)
  jouerRobot1(dt) {
    const j = this.j1; j.mode = 'robot';
    j.tete.x = Math.sin(this.t * 0.7) * 0.05; j.tete.y = 1.6; j.tete.z = 0; j.tete.q = [0, Math.sin(this.t * 0.5) * 0.12, 0, 1];
    j.mains.forEach((m, i) => {
      const c = i ? 1 : -1;
      let but = { x: c * 0.38, y: 1.05 + Math.sin(this.t * 2 + i) * 0.04, z: -0.35 }, f = m.f, v = 1.5;
      if (m.tient) {
        m.att = (m.att || 0) + dt;
        if (m.att < 0.55) but = { x: c * 0.4, y: 1.35, z: -0.1 };
        else { but = { x: this.traineau.x * 0.35 + c * 0.1, y: 1.5, z: -0.8 }; v = 3.4; if (m.z < -0.55) f = false; }
      } else {
        m.att = 0; f = false;
        const boss = this.boss && this.boss.y < 2 ? this.boss : null;
        const r = this.ratons.find(o => o.etat === 'vole' && Math.sign(o.x) === c && Math.abs(o.x) < 0.7 && o.z > -0.9);
        const it = this.items.filter(o => o.etat === 'chute' && o.y < 1.95 && o.y > 0.75 && Math.sign(o.x) === c).sort((a, b) => a.y - b.y)[0];
        if (boss && i === (Math.floor(this.t * 2) % 2)) { but = { x: boss.x, y: boss.y, z: boss.z + 0.1 }; v = 3; }
        else if (r) { but = r; v = 2.6; }
        else if (it) { but = { x: it.x, y: it.y - 0.05, z: it.z }; v = 2.2; f = dist(m, it) < 0.17; }
      }
      const d = dist(but, m) || 1, k = Math.min(1, v * dt / d);
      this.bougeMain(m, { x: m.x + (but.x - m.x) * k, y: m.y + (but.y - m.y) * k, z: m.z + (but.z - m.z) * k, q: [0, 0, 0, 1], f });
    });
  }
  jouerRobot2() {
    const s = this.traineau, it = this.items.find(i => i.etat === 'lance' && i.vz < 0);
    let x = Math.sin(this.t * 0.6) * 0.5, y = 1.3;
    if (it) { const T = Math.max(0, (s.z - it.z) / it.vz); x = it.x + it.vx * T; y = it.y + it.vy * T - it.G * T * T / 2 - 0.1; }
    this.j2.dx = borne((x - s.x) * 5, -1, 1); this.j2.dy = borne((y - s.y) * 5, -1, 1);
    if ((this.ratons.length || this.boss) && this.hasard() < 0.02) { const vu = this.j2.vu; this.tir(); this.j2.vu = vu; }
  }
  get j1La() { return this.t - this.j1.vu < 3; }
  get j2La() { return this.t - this.j2.vu < 20; }

  // ---------------------------------------------------------------- un pas de temps
  pas(dt) {
    this.t += dt;
    if (!this.j1La && (this.robot1 || this.phase === 'attente')) this.jouerRobot1(dt);
    if (!this.j2La) { if (this.robot2 || this.phase === 'attente') this.jouerRobot2(); else this.j2.dx = this.j2.dy = 0; }

    // traîneau
    const s = this.traineau, k = Math.min(1, dt * 8);
    s.vx += (this.j2.dx * 1.7 - s.vx) * k; s.vy += (this.j2.dy * 1.3 - s.vy) * k;
    s.x = borne(s.x + s.vx * dt, -0.8, 0.8); s.y = borne(s.y + s.vy * dt, 0.85, 1.85);
    s.tir = Math.max(0, s.tir - dt);

    if (this.phase === 'victoire' || this.phase === 'fin') {
      this.finT -= dt;
      if (this.finT <= 0) { if (this.phase === 'victoire') this.nouvelle(this.niveau + 1); else this.attente(); }
    }
    const actif = this.phase === 'jeu' || this.phase === 'attente';
    if (this.phase === 'jeu') {
      this.temps -= dt;
      if (this.temps <= 0) {
        this.temps = 0; this.phase = 'fin'; this.finT = 20; this.boss = null; this.ratons = [];
        const nouveau = this.total > this.record; this.record = Math.max(this.record, this.total);
        this.evt('fin', { nouveau });
      }
      this.prochainRaton -= dt;
      if (this.prochainRaton <= 0 && this.ratons.length < 2 + (this.niveau > 1 ? 1 : 0) && !this.boss) { this.raton(); this.prochainRaton = this.r.intervalleRaton / (1 + (this.niveau - 1) * 0.3); }
      if (!this.bossVu && this.allumees >= this.r.maisonsAvantBoss) this.lanceBoss();
    }
    this.comboT = Math.max(0, this.comboT - dt); if (!this.comboT) this.combo = 0;

    // chute des cadeaux : ceux du live passent en premier, un peu plus vite s'il y en a beaucoup
    this.prochain -= dt;
    if (actif && this.prochain <= 0 && this.items.length < this.r.maxEnLAir) {
      const l = this.phase === 'jeu' ? this.file.shift() : null;
      if (l) this.tombe(l.g, l.nom, true);
      else this.tombe(this.hasard() < 0.06 ? 'or' : 'normal', this.phase === 'jeu' ? this.noms.shift() : '');
      this.prochain = l ? (this.file.length > 6 ? 0.6 : 0.9) : this.r.intervalle;
    }
    this.pasItems(dt); this.pasRatons(dt); this.pasBoules(dt); this.pasBoss(dt);
  }
  attente() { this.nouvelle(1); this.evts.pop(); this.phase = 'attente'; this.temps = this.r.dureeManche; }

  pasItems(dt) {
    const s = this.traineau, mains = this.j1.mains, garde = [];
    for (const it of this.items) {
      if (it.etat === 'chute') {
        it.y += it.vy * dt;
        for (let i = 0; i < 2 && it.etat === 'chute'; i++) {
          const m = mains[i];
          if (m.f && !m.tient && this.t > m.libre && dist(m, it) < RAYON[it.g]) {
            m.tient = it.id; it.etat = 'main'; it.main = i;
            this.evt('attrape', { x: it.x, y: it.y, z: it.z, main: i, g: it.g });
          }
        }
      }
      if (it.etat === 'main') { const m = mains[it.main]; it.x = m.x; it.y = m.y; it.z = m.z; }
      if (it.etat === 'lance') {
        it.vy -= it.G * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.z += it.vz * dt;
        const r = it.g === 'mega' ? 0.42 : 0.34;
        if (Math.abs(it.z - s.z) < 0.2 && Math.abs(it.x - s.x) < r && Math.abs(it.y - s.y - 0.12) < 0.38) { if (this.phase === 'jeu' || this.phase === 'attente') this.livre(it); continue; }
      }
      if (it.y < 0.08) {
        if (this.phase === 'jeu') this.perdus++;
        this.evt('pouf', { x: it.x, y: 0.08, z: it.z }); continue;
      }
      garde.push(it);
    }
    this.items = garde;
  }
  pasRatons(dt) {
    const v = 0.55 + this.niveau * 0.1;
    for (const r of this.ratons) {
      r.vie += dt;
      if (r.etat === 'ko') { r.vy -= 6 * dt; r.x += r.vx * dt; r.y += r.vy * dt; continue; }
      const it = this.items.find(i => i.id === r.prise);
      let but;
      if (it) { but = { x: r.sort * 2.4, y: 2.6, z: -0.9 }; }
      else {
        r.prise = 0;
        const c = this.items.filter(i => i.etat === 'chute' && i.y < 2.4 && i.y > 0.7).sort((a, b) => dist(a, r) - dist(b, r))[0];
        but = c || { x: Math.sin(this.t + r.id) * 0.6, y: 1.7, z: -0.8 };
        if (c && dist(c, r) < 0.16) { r.prise = c.id; c.etat = 'vole'; this.evt('vole', { x: r.x, y: r.y, z: r.z }); }
      }
      const d = dist(but, r) || 1, p = Math.min(d, v * dt);
      r.x += (but.x - r.x) / d * p; r.y += (but.y - r.y) / d * p; r.z += (but.z - r.z) / d * p;
      if (it) { it.x = r.x; it.y = r.y - 0.2; it.z = r.z; }
      for (const m of this.j1.mains) if (r.etat === 'vole' && !m.tient && dist(m, r) < 0.24 && this.vitesse(m).n > 0.6) this.frappeRaton(r, r.x, r.y, r.z);
      if (it && Math.abs(r.x) > 1.9) { this.items = this.items.filter(i => i !== it); if (this.phase === 'jeu') this.perdus++; r.parti = true; this.evt('sauve', {}); }
      if (r.vie > 25) r.parti = true;
    }
    this.ratons = this.ratons.filter(r => !r.parti && r.y > -0.5);
  }
  pasBoules(dt) {
    for (const b of this.boules) {
      b.vie -= dt; b.vy -= 0.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      for (const r of this.ratons) if (b.vie > 0 && r.etat === 'vole' && dist(b, r) < 0.26) { b.vie = 0; this.frappeRaton(r, r.x, r.y, r.z); }
      if (b.vie > 0 && this.boss && dist(b, this.boss) < 0.42) { b.vie = 0; this.frappeBoss(1, b.x, b.y, b.z); }
    }
    this.boules = this.boules.filter(b => b.vie > 0);
  }
  pasBoss(dt) {
    const b = this.boss; if (!b) return;
    b.a += dt; b.touche = Math.max(0, b.touche - dt);
    const x = Math.sin(b.a * 0.9) * 0.45, y = 1.45 + Math.sin(b.a * 1.7) * 0.15, k = Math.min(1, dt * 2);
    b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (-0.72 - b.z) * k;
    for (const m of this.j1.mains) if (dist(m, b) < 0.36 && this.vitesse(m).n > 0.8) this.frappeBoss(2, m.x, m.y, m.z);
    if (!this.boss) return;
    b.vol -= dt;
    if (b.vol <= 0) {
      b.vol = 9;
      if (this.allumees > 0) { const i = this.allumees - 1; this.livres = i * this.parMaison; this.evt('eteint', { i }); }
    }
  }

  // ---------------------------------------------------------------- image envoyée aux écrans
  image() {
    const n = v => Math.round(v * 1000) / 1000, p = o => [n(o.x), n(o.y), n(o.z)], q = a => a.map(n);
    const s = this.traineau, j = this.j1;
    const img = {
      type: 'etat', t: n(this.t), phase: this.phase, temps: Math.ceil(this.temps), niveau: this.niveau,
      livres: this.livres, but: this.but, pm: this.parMaison, allumees: this.allumees, total: this.total, perdus: this.perdus,
      record: this.record, combo: this.combo, meilleur: this.meilleurCombo, attente: this.file.length, finT: Math.ceil(this.finT),
      joueurs: this.joueurs, j1: this.j1La ? j.mode : '', j2: this.j2La,
      tete: [...p(j.tete), ...q(j.tete.q)],
      mains: j.mains.map(m => [...p(m), ...q(m.q), m.f ? 1 : 0, m.tient]),
      traineau: [...p(s), n(s.vx), n(s.vy)],
      items: this.items.map(i => [i.id, ...p(i), i.g, i.c, i.nom, i.etat, i.main, i.live ? 1 : 0]),
      ratons: this.ratons.map(r => [r.id, ...p(r), r.etat, r.prise ? 1 : 0]),
      boules: this.boules.map(b => [b.id, ...p(b)]),
      boss: this.boss ? [...p(this.boss), this.boss.pv, this.r.pvBoss, this.boss.touche > 0 ? 1 : 0] : null,
      evts: this.evts
    };
    this.evts = [];
    return img;
  }
}
