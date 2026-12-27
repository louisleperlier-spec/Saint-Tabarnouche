// La mission en moto — règles, sans affichage ni TikTok. Tourne dans le serveur.
// Repère de la route : s = mètres parcourus, x = position de gauche à droite. Repère de la moto : -z = devant.
export const DECORS = ['village', 'foret', 'ville', 'lune'];
export const MOTO = {
  duree: 120, dureeMax: 300,      // secondes de base, et limite quand le chat en ajoute
  but: 20,                        // livraisons à réussir
  vitesse: 8, nitro: 12,          // mètres par seconde
  tronc: 250,                     // un nouveau décor tous les 250 m
  pas: 16, vue: 110,              // une maison tous les 16 m ; elles naissent 110 m devant
  anneau: 4.6, large: 2.5,        // distance de la boîte à cadeaux ; débattement de la moto
  likesNitro: 60
};
const MOTS = [['village', /\bvillage\b/], ['foret', /\b(foret|bois)\b/], ['ville', /\b(ville|centre[- ]?ville)\b/], ['lune', /\blune\b/]];
export function lisDecor(texte) { const t = String(texte).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return t.length > 40 ? null : MOTS.find(([, r]) => r.test(t))?.[0] || null; }

export class Mission {
  constructor({ hasard = Math.random, noms = [], reglages = {} } = {}) {
    this.r = { ...MOTO, ...reglages }; this.h = hasard; this.evts = []; this.phase = 'compte'; this.compte = 4; this.t = 0; this.reste = this.r.duree; this.ajoute = 0;
    this.s = 0; this.x = 0; this.xBut = 0; this.v = 0; this.nitro = 0; this.choc = 0; this.livres = 0; this.combo = 0; this.mieux = 0; this.lancers = 0; this.likes = 0;
    this.maisons = []; this.objets = []; this.vols = []; this.id = 1; this.sMaison = 40; this.sObjet = 70; this.file = []; this.vus = new Set(); this.livresA = [];
    this.decors = ['village']; this.votes = new Map(); this.autoT = 0;
    for (const n of noms) this.nom(n); this.peuple(); this.evt('depart');
  }
  evt(k, d = {}) { this.evts.push({ k: 'm-' + k, ...d }); }
  // une maison par personne : ceux qui donnent ou partagent passent sur une maison dorée, mais tout le monde qui écrit en a une
  nom(nom, or = false) {
    const cle = String(nom).toLowerCase(); if (!nom) return false;
    if (this.vus.has(cle)) { if (!or) return false; const m = this.maisons.find(m => m.nom === nom && !m.fait && !m.vise) || this.file.find(f => f.nom === nom); if (m) { m.or = 1; return true; } }
    this.vus.add(cle); const libre = this.maisons.find(m => !m.nom && !m.fait && !m.vise && m.s - this.s > 35); if (libre) { libre.nom = nom; libre.or = or ? 1 : 0; return true; }
    if (this.file.length < 60) this.file.push({ nom, or: or ? 1 : 0 }); return true;
  }
  decorA(s) { return this.decors[Math.min(this.decors.length - 1, Math.max(0, Math.floor(s / this.r.tronc)))]; }
  vote(cle, d) { if (!DECORS.includes(d) || d === this.decors.at(-1) || this.phase === 'arrivee') return false; this.votes.set(cle, d); return true; }
  comptes() { const c = {}; for (const d of DECORS) if (d !== this.decors.at(-1)) c[d] = 0; for (const d of this.votes.values()) if (d in c) c[d]++; return c; }
  temps(sec) { const p = Math.max(0, Math.min(sec, this.r.dureeMax - this.r.duree - this.ajoute)); this.ajoute += p; this.reste += p; return Math.round(p); }
  bonus(quoi, nom, n = 1) {
    if (this.phase === 'arrivee') return;
    if (quoi === 'like') { this.likes += n; if (this.likes >= this.r.likesNitro) { this.likes %= this.r.likesNitro; this.nitro = Math.min(12, this.nitro + 5); this.evt('nitro', { nom: 'le chat' }); } return; }
    this.nom(nom, true); const plus = this.temps(quoi === 'partage' ? 5 : Math.min(15, 3 + n * 0.1)); if (quoi === 'cadeau') this.nitro = Math.min(12, this.nitro + 3); this.evt('bonus', { quoi, nom, plus });
  }
  dirige(x) { if (Number.isFinite(x)) this.xBut = Math.max(-this.r.large, Math.min(this.r.large, x)); }
  peuple() {
    while (this.decors.length * this.r.tronc < this.s + this.r.vue + 25) { const c = this.comptes(), max = Math.max(...Object.values(c)), ici = this.decors.at(-1), d = max ? Object.keys(c).find(k => c[k] === max) : DECORS[(DECORS.indexOf(ici) + 1) % DECORS.length]; this.decors.push(d); this.votes.clear(); this.evt('prochain', { d }); }
    while (this.sMaison < this.s + this.r.vue) { const f = this.file.shift(); this.maisons.push({ id: this.id++, s: Math.round(this.sMaison * 10) / 10, c: this.maisons.length ? (this.h() < 0.8 ? -this.maisons.at(-1).c : this.maisons.at(-1).c) : 1, nom: f?.nom || '', or: f?.or || 0, m: Math.floor(this.h() * 12), fait: 0 }); this.sMaison += this.r.pas; }
    while (this.sObjet < this.s + this.r.vue) { const h = this.h(); this.objets.push({ id: this.id++, s: Math.round(this.sObjet * 10) / 10, x: [-1.8, 0, 1.8][Math.floor(this.h() * 3)], k: h < 0.3 ? 'temps' : h < 0.65 ? 'raton' : 'neige', fait: 0 }); this.sObjet += 21 + this.h() * 14; }
    this.maisons = this.maisons.filter(m => m.s > this.s - 14 || m.vise); this.objets = this.objets.filter(o => o.s > this.s - 8);
  }
  // p : la main, v : son élan (repère de la moto). L'aide à la visée choisit la maison dans la direction du geste.
  lance(p, v, auto = false) {
    if (this.phase !== 'route' || this.t - (this.dernier ?? -9) < 0.12 || ![...p, ...v].every(Number.isFinite)) return null; this.dernier = this.t; this.lancers++;
    const elan = Math.hypot(...v), a = Math.hypot(v[0], v[2]) || 1; let mieux = null;
    if (elan > 0.7) for (const m of this.maisons) {
      if (m.fait || m.vise) continue; const X = m.c * this.r.anneau - this.x, z0 = -(m.s - this.s), T = Math.max(0.4, Math.min(1.2, Math.hypot(X - p[0], z0 - p[2]) / 14)), z = z0 + this.v * T; if (z > 3 || z0 < -34) continue;
      const dx = X - p[0], dz = z - p[2], angle = Math.acos(Math.max(-1, Math.min(1, (dx * v[0] + dz * v[2]) / (Math.hypot(dx, dz) * a)))), note = angle + Math.abs(z) * 0.012; if (angle < 0.75 && (!mieux || note < mieux.note)) mieux = { m, T, note };
    }
    const T = mieux ? mieux.T : 0.9, de = [this.x + p[0], p[1], this.s - p[2]], k = Math.min(3.2, 1 + elan * 0.3), vers = mieux ? [mieux.m.c * this.r.anneau, 1.5, mieux.m.s] : [de[0] + v[0] * k, 0.12, de[2] - v[2] * k + this.v * T * 0.5];
    const vol = { id: this.id++, de, vers, T, m: mieux?.m.id || 0, t: 0 }; if (mieux) mieux.m.vise = 1; this.vols.push(vol); this.evt('lance', { id: vol.id, de: de.map(q), vers: vers.map(q), T: q(T), auto }); return vol;
  }
  pas(dt, auto = false) {
    this.t += dt;
    if (this.phase === 'compte') { const a = Math.ceil(this.compte); this.compte -= dt; if (Math.ceil(this.compte) !== a && this.compte > 0) this.evt('compte', { n: Math.ceil(this.compte) }); if (this.compte <= 0) { this.phase = 'route'; this.evt('go'); } return true; }
    if (this.phase === 'arrivee') { this.fin -= dt; this.v += (0 - this.v) * Math.min(1, dt * 1.6); this.s += this.v * dt; this.vole(dt); return this.fin > 0; }
    this.reste -= dt; this.nitro = Math.max(0, this.nitro - dt); this.choc = Math.max(0, this.choc - dt);
    const but = (this.nitro > 0 ? this.r.nitro : this.r.vitesse) * (this.choc > 0 ? 0.45 : 1); this.v += (but - this.v) * Math.min(1, dt * 1.5); this.s += this.v * dt; this.x += (this.xBut - this.x) * Math.min(1, dt * 9);
    if (auto) this.robot(dt);
    for (const o of this.objets) if (!o.fait && o.s < this.s + 0.5) { o.fait = 2; if (Math.abs(o.x - this.x) < 0.85) { o.fait = 1; if (o.k === 'temps') { this.temps(3); this.evt('temps', { id: o.id }); } else { this.choc = 1.4; this.combo = 0; this.evt('bang', { id: o.id, quoi: o.k }); } } }
    this.vole(dt); this.peuple(); const d = Math.floor(this.s / this.r.tronc); if (d !== (this.dIci || 0)) { this.dIci = d; this.evt('decor', { d: this.decorA(this.s) }); }
    if (this.reste <= 0) this.arrive(); return true;
  }
  vole(dt) { for (const v of this.vols) if ((v.t += dt) >= v.T) { v.fini = true; const m = v.m && this.maisons.find(x => x.id === v.m); if (m) { m.fait = 1; m.vise = 0; this.livres++; this.combo++; this.mieux = Math.max(this.mieux, this.combo); if (m.nom) this.livresA.push(m.nom); this.evt('livre', { id: m.id, nom: m.nom, or: m.or, combo: this.combo, n: this.livres }); if (this.livres === this.r.but) this.evt('but'); } else { this.combo = 0; this.evt('rate'); } } this.vols = this.vols.filter(v => !v.fini); }
  arrive() { if (this.phase === 'arrivee') return; this.phase = 'arrivee'; this.reste = 0; this.fin = 9; const n = this.livres + this.vols.filter(v => v.m).length; this.evt('fin', { n, but: this.r.but, reussi: n >= this.r.but, mieux: this.mieux }); }
  // sans casque, la moto se conduit toute seule : pratique pour montrer ou essayer
  robot(dt) {
    const o = this.objets.find(o => !o.fait && o.s > this.s && o.s - this.s < 14); this.xBut = !o ? 0 : o.k === 'temps' ? o.x : o.x > 0.5 ? -1.2 : o.x < -0.5 ? 1.2 : 1.8;
    if ((this.autoT -= dt) > 0) return; const m = this.maisons.find(m => !m.fait && !m.vise && m.s - this.s > 6 && m.s - this.s < 19); if (!m) return; this.autoT = 0.9; this.lance([m.c * 0.4, 1.5, -0.3], [m.c * 4, 1.5, -(m.s - this.s) + 5], true);
  }
  image() {
    return { phase: this.phase, compte: Math.ceil(this.compte), reste: Math.ceil(this.reste), s: q(this.s), x: q(this.x), v: q(this.v), nitro: this.nitro > 0 ? 1 : 0, choc: this.choc > 0 ? 1 : 0, livres: this.livres, but: this.r.but, combo: this.combo, mieux: this.mieux, likes: this.likes, likesBut: this.r.likesNitro,
      decor: this.decorA(this.s), decors: this.decors.slice(-3), iDecor: Math.max(0, this.decors.length - 3), votes: this.comptes(), maisons: this.maisons.map(m => [m.id, m.s, m.c, m.nom, m.or, m.m, m.fait]), objets: this.objets.map(o => [o.id, o.s, o.x, o.k, o.fait]), livresA: this.phase === 'arrivee' ? this.livresA.slice(-14) : undefined };
  }
}
const q = v => Math.round(v * 100) / 100;
