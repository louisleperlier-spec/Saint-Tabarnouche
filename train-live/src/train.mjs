// Les règles du Train en tabarnouche. Aucun affichage ici : le serveur (ou la démo) appelle avance(dt) et lit etat().
import { MONDES, LONGUEUR_MONDE, LONGUEUR_FOURCHE, noMonde, pente } from './piste.mjs';

export const REGLAGES = {
  RAILS_DEPART: 120,
  METRES_PAR_JAIME: 1,
  METRES_TCHOU: 3,            // une fois par personne aux 10 secondes
  METRES_PARTAGE: 20,         // une fois par personne aux 3 minutes
  METRES_ABONNE: 15,
  VITESSE_BASE: 4,            // mètres par seconde quand le chat est tranquille
  VITESSE_MAX: 20,
  FOURCHE_CHAQUE: 350, FOURCHE_ANNONCE: 160, FOURCHE_FERME: 10,
  BONUS_BONNE_VOIE: 40, PIEGE_MAX: 80, PIEGE_PART: 0.6,   // un piège n'arrête jamais le train à lui seul
  RATON_CHAQUE: 150, RATON_DUREE: 25, RATON_VOL: 30,
  DANSE_DUREE: 9, DANSE_REPOS: 20,
  BUT_ABONNES: 20, PARTY_DUREE: 45,
  CHUTE_DUREE: 11,
  MAX_GENS: 20000, MAX_WAGONS: 10, MAX_TOITS: 6, TOIT_DUREE: 180
};
// Paliers des cadeaux, par valeur d'UN cadeau en pièces. L'effet est toujours celui qui est affiché, jamais au hasard.
export const PALIERS = [
  { min: 1000, id: 'aurore' }, { min: 100, id: 'pont' }, { min: 30, id: 'sirop' },
  { min: 10, id: 'toit' }, { min: 5, id: 'freine' }, { min: 0, id: 'accelere' }
];
export const palierDe = pieces => PALIERS.find(p => pieces >= p.min).id;

const sansAccent = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function lisMot(texte) {
  const t = sansAccent(String(texte)).slice(0, 200);
  const v = t.match(/^(?:voie\s*)?([12])(?:\s*[!.]*|(\1)+)$/); if (v) return { voie: Number(v[1]) };
  if (/\bou+ste+\b/.test(t)) return { mot: 'ouste' };
  if (/\bswing|bacaisse|al+o+ doudou/.test(t)) return { mot: 'swing' };
  if (/tch?ou+/.test(t)) return { mot: 'tchou' };
  return null;
}
const jourDe = ms => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };

export class Train {
  constructor({ carnet = {}, reprise = null, hasard = Math.random, horloge = Date.now } = {}) {
    this.hasard = hasard; this.horloge = horloge;
    this.carnet = { record: 0, mondes: ['village'], gens: {}, ...carnet };
    this.t = 0; this.evts = []; this.noId = 1;
    this.difficulte = 1; this.calme = false; this.pause = false;
    this.wagons = []; this.toits = []; this.gens = new Map();
    this.abonnes = 0; this.butAbonnes = REGLAGES.BUT_ABONNES; this.party = 0;
    this.roi = null; this.dons = new Map(); this.camps = new Map();
    this.depart();
    if (reprise) this.reprend(reprise);
  }
  depart() {
    Object.assign(this, { d: 0, rails: REGLAGES.RAILS_DEPART, v: 2, activite: 0, gagne: 0, chute: 0, poseurs: new Map(),
      accelere: 0, freine: 0, sirop: 0, aurore: 0, danse: 0, reposDanse: 0, dernierGeste: -99, meme: false,
      fourche: null, prochaineFourche: 260, monde: 0, raton: { reste: 0, dans: REGLAGES.RATON_CHAQUE, compte: 0, but: 0, qui: new Set() } });
    this.evt('depart');
  }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 200) this.evts.shift(); }
  vide() { const e = this.evts; this.evts = []; return e; }

  // ---- les gens
  personne(cle, nom) {
    let p = this.gens.get(cle);
    if (!p) { p = { nom, tchou: -99, partage: -999, vu: false }; this.gens.set(cle, p); if (this.gens.size > 5000) this.gens.delete(this.gens.keys().next().value); }
    p.nom = nom; return p;
  }
  // revenir un autre jour donne un wagon d'argent, puis d'or à partir du troisième jour
  visite(cle, nom) {
    const p = this.personne(cle, nom); if (p.vu) return; p.vu = true;
    const jour = jourDe(this.horloge()), g = this.carnet.gens[cle] ||= { jours: 0, dernier: '' };
    if (g.dernier !== jour) { g.jours++; g.dernier = jour; delete this.carnet.gens[cle]; this.carnet.gens[cle] = g; }
    const cles = Object.keys(this.carnet.gens); if (cles.length > REGLAGES.MAX_GENS) delete this.carnet.gens[cles[0]];
    if (g.jours >= 2) { const genre = g.jours >= 3 ? 'or' : 'argent'; this.wagon(cle, nom, genre); this.evt('revient', { nom, jours: g.jours, genre }); }
  }
  pose(cle, nom, m) {
    if (this.chute || m <= 0) return;
    this.rails += m; this.gagne += m; this.dernierGeste = this.t; this.meme = false;
    if (cle) { const p = this.poseurs.get(cle) || { nom, m: 0 }; p.nom = nom; p.m += m; this.poseurs.set(cle, p); }
    this.evt('rails', { m });
  }
  wagon(cle, nom, genre = 'bois') {
    const deja = this.wagons.find(w => w.cle === cle);
    if (deja) { const rang = { bois: 0, argent: 1, or: 2 }; if (rang[genre] > rang[deja.genre]) deja.genre = genre; return deja; }
    const w = { id: this.noId++, cle, nom, genre }; this.wagons.unshift(w);
    if (this.wagons.length > REGLAGES.MAX_WAGONS) this.wagons.pop();
    return w;
  }
  enleve(id) { this.wagons = this.wagons.filter(w => w.id !== id); this.toits = this.toits.filter(w => w.id !== id); }

  // ---- ce qui arrive du live
  jaime(cle, nom, n = 1) { this.pose(cle, nom, Math.min(50, Math.max(1, n)) * REGLAGES.METRES_PAR_JAIME); }
  chat(cle, nom, texte) {
    this.visite(cle, nom);
    const l = lisMot(texte); if (!l) return null;
    const p = this.personne(cle, nom); this.dernierGeste = this.t;
    if (l.voie) {
      const f = this.fourche; if (!f || f.choix || this.chute) return null;
      f.votes.delete(cle); f.votes.set(cle, { nom, voie: l.voie }); return 'vote';
    }
    if (l.mot === 'ouste') {
      const r = this.raton; if (!r.reste || this.chute) return null;
      if (this.t - (p.ouste ?? -9) < 0.8) return null; p.ouste = this.t;
      r.compte++; r.qui.add(nom); this.evt('ouste', { nom });
      if (r.compte >= r.but) { r.reste = 0; r.dans = REGLAGES.RATON_CHAQUE; this.pose(null, '', 15); this.evt('raton-parti', { nom }); }
      return 'ouste';
    }
    if (l.mot === 'swing') {
      if (this.danse || this.reposDanse > 0 || this.chute) return null;
      this.danse = REGLAGES.DANSE_DUREE; this.reposDanse = REGLAGES.DANSE_DUREE + REGLAGES.DANSE_REPOS; this.evt('danse', { nom }); return 'swing';
    }
    if (this.t - p.tchou < 10) return null; p.tchou = this.t;
    this.pose(cle, nom, REGLAGES.METRES_TCHOU); this.evt('tchou', { nom }); return 'tchou';
  }
  abonne(cle, nom) {
    if (this.personne(cle, nom).abonne) return; this.personne(cle, nom).abonne = true;
    this.abonnes++; this.wagon(cle, nom); this.pose(cle, nom, REGLAGES.METRES_ABONNE); this.evt('wagon', { nom });
    if (this.abonnes >= this.butAbonnes) { this.butAbonnes += REGLAGES.BUT_ABONNES; this.party = REGLAGES.PARTY_DUREE; this.evt('party', { n: this.abonnes }); }
  }
  partage(cle, nom) {
    const p = this.personne(cle, nom); if (this.t - p.partage < 180) return; p.partage = this.t;
    this.pose(cle, nom, REGLAGES.METRES_PARTAGE); this.evt('partage', { nom });
  }
  cadeau(cle, nom, pieces, n = 1) {
    n = Math.max(1, Math.min(999, Math.floor(n)));
    const id = palierDe(pieces), bon = id !== 'accelere';
    this.dernierGeste = this.t;
    const tot = (this.dons.get(cle)?.pieces || 0) + pieces * n; this.dons.set(cle, { nom, pieces: tot });
    if (tot > 0 && (!this.roi || tot > this.roi.pieces || this.roi.cle === cle)) { const nouveau = this.roi?.cle !== cle; this.roi = { cle, nom, pieces: tot }; if (nouveau) this.evt('roi', { nom }); }
    this.camps.set(cle, bon ? 'sauveur' : 'saboteur');
    const plus = (cle, base, max) => { this[cle] = Math.min(max, this[cle] + base * n); };
    if (id === 'accelere') plus('accelere', 6, 30);
    if (id === 'freine') { plus('freine', 10, 60); this.accelere = 0; this.pose(cle, nom, Math.min(10 * n, 200)); }
    if (id === 'toit') { this.toits = this.toits.filter(x => x.cle !== cle); this.toits.unshift({ id: this.noId++, cle, nom, reste: Math.min(900, REGLAGES.TOIT_DUREE * n) }); this.toits.length = Math.min(this.toits.length, REGLAGES.MAX_TOITS); this.pose(cle, nom, Math.min(15 * n, 200)); }
    if (id === 'sirop') plus('sirop', 20, 120);
    if (id === 'pont') this.pose(cle, nom, Math.min(1.5 * pieces * n, 1500));
    if (id === 'aurore') { plus('aurore', 45, 240); this.pose(cle, nom, 200); this.wagon(cle, nom, 'or'); }
    this.evt('cadeau', { id, nom, n });
    return id;
  }

  // ---- le temps qui passe
  avance(dt) {
    if (this.pause) return;
    this.t += dt;
    for (const k of ['danse', 'reposDanse', 'party', 'accelere', 'freine', 'sirop', 'aurore']) this[k] = Math.max(0, this[k] - dt);
    this.toits = this.toits.filter(x => (x.reste -= dt) > 0);
    if (this.chute) { this.chute = Math.max(0, this.chute - dt); this.v = 0; if (!this.chute) this.depart(); return; }
    const k = 1 - Math.exp(-dt / 6); this.activite += (this.gagne / dt - this.activite) * k; this.gagne = 0;
    let v = REGLAGES.VITESSE_BASE + 0.6 * this.activite + 0.15 * Math.min(12, noMonde(this.d)) + Math.max(0, this.rails - 150) / 40;
    v = Math.min(REGLAGES.VITESSE_MAX, v) * this.difficulte * (1 - 0.9 * pente(this.d));
    if (this.accelere) v = v * 1.7 + 1.5;
    if (this.freine) v *= 0.5;
    if (this.aurore) v = Math.max(v, 16);
    if (this.rails < 25 && !this.aurore) v *= 0.45 + 0.55 * this.rails / 25;       // Mémé met les freins quand il en reste peu
    this.v += (v - this.v) * (1 - Math.exp(-dt / 0.7));
    const pas = Math.min(this.v * dt, this.sirop || this.aurore ? Infinity : this.rails);
    this.d += pas;
    if (!this.sirop && !this.aurore) this.rails -= pas;
    // Personne ne joue : Mémé pose ses rails elle-même, le train ne tombe jamais dans le vide tout seul.
    this.meme = !this.sirop && !this.aurore && this.rails < 20 && this.t - this.dernierGeste > 15;
    if (this.meme) this.rails = Math.min(20, this.rails + (this.v + 0.4) * dt);
    this.bougeFourche(); this.bougeRaton(dt);
    const m = noMonde(this.d);
    if (m !== this.monde) { this.monde = m; const w = MONDES[m % MONDES.length], neuf = !this.carnet.mondes.includes(w.id); if (neuf) this.carnet.mondes.push(w.id); this.evt('monde', { nom: w.nom, id: w.id, neuf }); }
    if (this.d > this.carnet.record) { if (!this.bat && this.carnet.record > 200) { this.bat = true; this.evt('record'); } this.carnet.record = this.d; }
    if (this.rails <= 0.01) this.tombe();
  }
  tombe() {
    this.rails = 0; this.chute = REGLAGES.CHUTE_DUREE; this.v = 0; this.bat = false; this.raton.reste = 0;
    this.evt('chute', { d: Math.round(this.d), record: this.d >= this.carnet.record, top: this.top() });
  }
  bougeFourche() {
    const f = this.fourche, R = REGLAGES;
    if (!f) {
      if (this.d < this.prochaineFourche - R.FOURCHE_ANNONCE) return;
      // jamais à cheval sur la porte d'un monde
      let s = this.prochaineFourche; const reste = s % LONGUEUR_MONDE; if (reste > LONGUEUR_MONDE - LONGUEUR_FOURCHE - 20) s += LONGUEUR_MONDE - reste + 30;
      this.fourche = { debut: s, piege: this.hasard() < 0.5 ? 1 : 2, votes: new Map(), choix: 0, dit: false }; this.evt('fourche'); return;
    }
    if (!f.choix && this.d >= f.debut - R.FOURCHE_FERME) {
      const n = this.compteVotes(); f.auHasard = n[0] === n[1];
      f.choix = f.auHasard ? (this.hasard() < 0.5 ? 1 : 2) : n[0] > n[1] ? 1 : 2; this.evt('voie', { voie: f.choix, meme: f.auHasard });
    }
    if (f.choix && !f.dit && this.d >= f.debut + 14) {
      f.dit = true; f.pris = f.choix === f.piege;
      if (!f.pris) { this.pose(null, '', R.BONUS_BONNE_VOIE); this.evt('bonne-voie', { m: R.BONUS_BONNE_VOIE }); }
      else if (this.sirop || this.aurore) this.evt('piege-rate');
      else { const m = Math.min(R.PIEGE_MAX, this.rails * R.PIEGE_PART); this.rails -= m; this.evt('piege', { m: Math.round(m) }); }
    }
    if (this.d > f.debut + LONGUEUR_FOURCHE + 25) { this.fourche = null; this.prochaineFourche = f.debut + R.FOURCHE_CHAQUE; }
  }
  compteVotes() { const n = [0, 0]; for (const v of this.fourche?.votes.values() || []) n[v.voie - 1]++; return n; }
  bougeRaton(dt) {
    const r = this.raton, R = REGLAGES;
    if (r.reste) { r.reste = Math.max(0, r.reste - dt); if (!r.reste) { r.dans = R.RATON_CHAQUE; const m = Math.min(R.RATON_VOL, this.rails * 0.5); this.rails -= m; this.evt('raton-vole', { m: Math.round(m) }); } return; }
    r.dans = Math.max(0, r.dans - dt);
    if (!r.dans && !this.fourche) {
      const actifs = [...this.gens.values()].filter(p => this.t - Math.max(p.tchou, p.ouste ?? -99) < 90).length;
      Object.assign(r, { reste: R.RATON_DUREE, compte: 0, but: Math.max(3, Math.min(25, actifs * 2)), qui: new Set() }); this.evt('raton');
    }
  }
  top() { return [...this.poseurs.values()].sort((a, b) => b.m - a.m).slice(0, 3).map(p => ({ nom: p.nom, m: Math.round(p.m) })); }

  // ---- photo de la partie, envoyée à l'écran dix fois par seconde
  etat() {
    const f = this.fourche, n = this.compteVotes(), r = this.raton, a = v => Math.round(v * 100) / 100;
    const camps = [...this.camps.values()], sauveurs = camps.filter(c => c === 'sauveur').length;
    const dernier = v => { let x = ''; for (const o of f?.votes.values() || []) if (o.voie === v) x = o.nom; return x; };
    return {
      d: a(this.d), v: a(this.v), rails: a(this.rails), chute: a(this.chute), meme: this.meme, pause: this.pause, calme: this.calme,
      accelere: a(this.accelere), freine: a(this.freine), sirop: a(this.sirop), aurore: a(this.aurore), danse: a(this.danse), reposDanse: a(this.reposDanse), party: a(this.party),
      // la voie piégée n'est jamais envoyée avant d'être révélée
      fourche: f && { debut: f.debut, votes: n, noms: [dernier(1), dernier(2)], choix: f.choix, piege: f.dit ? f.piege : 0, pris: !!f.pris },
      raton: { reste: a(r.reste), dans: a(r.dans), compte: r.compte, but: r.but },
      monde: this.monde, trouves: this.carnet.mondes.length, prochainConnu: this.carnet.mondes.includes(MONDES[(this.monde + 1) % MONDES.length].id),
      record: Math.round(this.carnet.record), top: this.top(), sauveurs, saboteurs: camps.length - sauveurs,
      wagons: this.wagons.map(({ id, nom, genre }) => ({ id, nom, genre })), toits: this.toits.map(({ id, nom }) => ({ id, nom })),
      roi: this.roi && { nom: this.roi.nom, pieces: this.roi.pieces }, abonnes: this.abonnes, butAbonnes: this.butAbonnes, difficulte: this.difficulte
    };
  }
  sauve() {
    return { d: this.d, rails: this.rails, wagons: this.wagons, toits: this.toits, roi: this.roi, abonnes: this.abonnes, butAbonnes: this.butAbonnes, difficulte: this.difficulte, calme: this.calme,
      noId: this.noId, poseurs: [...this.poseurs], dons: [...this.dons], camps: [...this.camps], abonnesCles: [...this.gens].filter(([, p]) => p.abonne).map(([c, p]) => [c, p.nom]) };
  }
  reprend(s) {
    for (const k of ['d', 'rails', 'wagons', 'toits', 'roi', 'abonnes', 'butAbonnes', 'difficulte', 'calme', 'noId']) if (s[k] !== undefined) this[k] = s[k];
    this.rails = Math.max(60, this.rails); this.monde = noMonde(this.d); this.prochaineFourche = this.d + 220;
    this.poseurs = new Map(s.poseurs); this.dons = new Map(s.dons); this.camps = new Map(s.camps);
    for (const [c, nom] of s.abonnesCles || []) this.personne(c, nom).abonne = true;
  }
}
