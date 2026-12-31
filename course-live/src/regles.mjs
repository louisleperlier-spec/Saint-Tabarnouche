// Les règles de la course : équipes, mètres, étapes, turbo, cadeaux. Aucun affichage ici.
import { JEUX, trouve } from './equipes.mjs'; import { EPREUVES, EPREUVE } from './epreuves.mjs';
export const REGLAGES = {
  ETAPE: 150, SPRINT: 20, PODIUM: 11, FETE: 40, // secondes
  MESSAGE: 10, PAUSE_MESSAGE: 2, COEUR: 1, ABONNE: 300, PARTAGE: 150, // mètres
  ATTENTE: 25, // un cadeau d'une personne sans équipe attend ce temps, puis va au dernier
  // [pièces, mètres, turbo ×, durée du turbo]
  CADEAUX: [[1, 500, 1, 0], [5, 2500, 1, 0], [30, 10000, 2, 30], [100, 25000, 3, 45], [1000, 100000, 5, 60]]
};
export const palier = p => REGLAGES.CADEAUX.filter(c => p >= c[0]).at(-1) || REGLAGES.CADEAUX[0];
// Un cadeau entre deux paliers donne au prorata du palier en dessous (10 pièces = 5 000 m).
export const metresCadeau = p => { const c = palier(p); return Math.round(c[1] * Math.max(1, p) / c[0]); };
export class Course {
  constructor({ jeu = 'villes', hasard = Math.random, reprise = null } = {}) {
    this.hasard = hasard; this.evts = []; this.cadeaux = true; this.pause = false; this.etape = 1; this.gens = new Map(); this.attente = new Map(); this.t = 0; this.epreuve = EPREUVES[0].id; this.voulue = null; this.fixe = null; this.don = null; this.pret(jeu); if (reprise) this.reprend(reprise); this.lance();
  }
  pret(jeu) { this.jeu = JEUX[jeu] ? jeu : 'villes'; this.def = JEUX[this.jeu].equipes; this.mot = JEUX[this.jeu].mot; this.equipes = this.def.map((d, i) => ({ id: d.id, nom: d.nom, def: d, i, m: 0, total: 0, etapes: 0, x: 1, xReste: 0, elan: 0, trot: 1.5, vu: 0 })); this.par = new Map(this.equipes.map(e => [e.id, e])); }
  change(jeu) { this.pret(jeu); this.gens.clear(); this.attente.clear(); this.etape = 1; this.lance(); this.evt('jeu'); }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 400) this.evts.splice(0, 200); }
  // Les activités tournent d'une étape à l'autre. voulue : celle que l'animateur demande pour la prochaine ; fixe : toujours la même.
  suivante() { return this.fixe || this.voulue || EPREUVES[(EPREUVES.findIndex(e => e.id === this.epreuve) + 1) % EPREUVES.length].id; }
  choisit(id) { if (!EPREUVE[id]) return; if (this.phase === 'attente') { this.epreuve = id; this.voulue = null; } else this.voulue = this.voulue === id ? null : id; }
  lance() { this.don = null; this.phase = 'course'; this.reste = REGLAGES.ETAPE; this.chef = null; this.sprint = false; for (const e of this.equipes) { e.m = this.hasard() * 3; e.trot = 1.2 + this.hasard(); e.x = 1; e.xReste = 0; e.elan = 0; } for (const g of this.gens.values()) { g.m = 0; g.pieces = 0; } this.classe(); }
  // Avant le départ : tout le monde est à 0 et choisit son équipe. Rien n'avance tant que l'animateur ne lance pas la course.
  attends(zero = false) { if (zero) { this.neuf(); this.attente.clear(); for (const e of this.equipes) e.avance = 0; for (const g of this.gens.values()) { g.avance = 0; g.turbo = null; } } this.lance(); for (const e of this.equipes) e.m = 0; this.classe(); this.phase = 'attente'; this.gagnant = null; this.evts.length = 0; this.evt('attends'); }
  part() { if (this.phase !== 'attente') return; this.pause = false; this.lance(); this.apres(); this.evt('depart'); }
  classe() { this.rang = [...this.equipes].sort((a, b) => b.m - a.m || a.i - b.i); }
  finSoiree() { return this.phase === 'fete'; }

  // ---- le monde du live
  qui(cle, nom, photo = '') { let g = this.gens.get(cle); if (!g) { if (this.gens.size > 4000) this.menage(); g = { cle, nom, photo, eq: null, m: 0, total: 0, dernier: -99, invite: -99 }; this.gens.set(cle, g); } if (nom) g.nom = nom; if (photo) g.photo = photo; return g; }
  menage() { for (const [k, g] of [...this.gens].sort((a, b) => a[1].total - b[1].total).slice(0, 1000)) if (!this.attente.has(k)) this.gens.delete(k); }
  // Donne des mètres à l'équipe de la personne. En sprint, tout compte en double. Entre deux étapes, ça part dans la suivante.
  // Avant le départ, seuls les cadeaux sont gardés, pour que personne ne perde ses pièces.
  donne(g, m, quoi, x = {}) {
    if (this.phase === 'attente' && quoi !== 'cadeau') return 0;
    if (!g.eq) { const a = this.attente.get(g.cle) || { m: 0, t: 0, quoi }; a.m += m; if (quoi === 'cadeau') a.v = (a.v || 0) + (x.v || 0); if (quoi !== 'coeur') a.quoi = quoi; this.attente.set(g.cle, a); if (this.t - g.invite > 12) { g.invite = this.t; this.evt('invite', { g }); } return 0; }
    const e = this.par.get(g.eq), v = Math.round(m * e.x * (this.sprint ? 2 : 1)); if (this.phase !== 'course') { e.avance = (e.avance || 0) + v; g.avance = (g.avance || 0) + v; } else { e.m += v; g.m += v; e.elan += v; } e.total += v; g.total += v; return v;
  }
  chat(cle, nom, texte, photo) {
    const g = this.qui(cle, nom, photo), id = trouve(texte, this.def);
    if (id && id !== g.eq) { const neuf = !g.eq; g.eq = id; const e = this.par.get(id), a = this.attente.get(cle); this.attente.delete(cle); g.dernier = this.t; this.donne(g, REGLAGES.MESSAGE, 'message'); this.evt('rejoint', { g, e, neuf }); if (a) { const v = this.donne(g, a.m, a.quoi); this.evt('metres', { g, e, m: v, quoi: a.quoi, v: a.v }); } return 'rejoint'; }
    if (!g.eq) { if (this.t - g.invite > 12) { g.invite = this.t; this.evt('invite', { g }); } return 'invite'; }
    if (this.t - g.dernier < REGLAGES.PAUSE_MESSAGE) return 'trop vite'; if (this.phase === 'attente') return 'attente'; g.dernier = this.t; this.evt('metres', { g, e: this.par.get(g.eq), m: this.donne(g, REGLAGES.MESSAGE, 'message'), quoi: 'message' }); return 'message';
  }
  jaime(cle, nom, n, photo) { const g = this.qui(cle, nom, photo), v = this.donne(g, Math.max(1, Math.min(n, 500)) * REGLAGES.COEUR, 'coeur'); if (v) this.evt('metres', { g, e: this.par.get(g.eq), m: v, quoi: 'coeur' }); }
  abonne(cle, nom, photo) { const g = this.qui(cle, nom, photo); if (g.suivi || this.phase === 'attente') return; g.suivi = true; this.gros(g, REGLAGES.ABONNE, 'abonne'); }
  partage(cle, nom, photo) { const g = this.qui(cle, nom, photo); if (this.phase === 'attente' || this.t - (g.partage ?? -999) < 60) return; g.partage = this.t; this.gros(g, REGLAGES.PARTAGE, 'partage'); }
  gros(g, m, quoi, x = {}) { const v = this.donne(g, m, quoi, x); this.evt(v ? 'metres' : 'promesse', { g, e: this.par.get(g.eq), m: v || m, quoi, ...x }); }
  cadeau(cle, nom, pieces, n = 1, photo) {
    if (!this.cadeaux) return; const g = this.qui(cle, nom, photo), v = Math.max(1, pieces) * Math.max(1, n), c = palier(v);
    g.pieces = (g.pieces || 0) + v; if (!this.don || g.pieces >= this.don.pieces) this.don = g; this.gros(g, metresCadeau(v), 'cadeau', { v }); if (c[2] > 1) { if (g.eq && this.phase === 'course') this.turbo(this.par.get(g.eq), c[2], c[3], g); else g.turbo = [c[2], c[3]]; }
  }
  turbo(e, x, s, g) { e.x = Math.max(e.xReste > 0 ? e.x : 1, x); e.xReste = Math.min(180, e.xReste + s); this.evt('turbo', { e, g, x: e.x }); }
  calme() { this.cadeaux = !this.cadeaux; if (!this.cadeaux) for (const e of this.equipes) { e.x = 1; e.xReste = 0; } }
  oublie(cle) { this.gens.delete(cle); this.attente.delete(cle); }
  supporters(cles = 3) { return [...this.gens.values()].filter(g => g.total > 0 && g.eq).sort((a, b) => b.total - a.total).slice(0, cles); }
  tableau() { return [...this.equipes].sort((a, b) => b.etapes - a.etapes || b.total - a.total); }

  // ---- le temps
  pas(dt) {
    if (this.pause || dt <= 0) return; this.t += dt; if (this.phase === 'attente') return; this.reste -= dt;
    for (const [k, a] of this.attente) { const g = this.gens.get(k); if (!g) { this.attente.delete(k); continue; } if (g.eq && g.turbo && this.phase === 'course') { this.turbo(this.par.get(g.eq), ...g.turbo, g); g.turbo = null; } a.t += dt; if (a.t > REGLAGES.ATTENTE && this.phase === 'course') { this.attente.delete(k); if (a.quoi === 'coeur' || a.quoi === 'message') continue; const e = this.rang.at(-1); e.m += a.m; e.total += a.m; e.elan += a.m; if (g.turbo) { this.turbo(e, ...g.turbo, g); g.turbo = null; } this.evt('dernier', { g, e, m: a.m }); } }
    if (this.phase !== 'course') { if (this.reste <= 0) { this.epreuve = this.suivante(); this.voulue = null; if (this.phase === 'fete') this.neuf(); else this.etape++; this.lance(); this.apres(); this.evt('depart'); } return; }
    for (const g of this.gens.values()) if (g.turbo && g.eq) { this.turbo(this.par.get(g.eq), ...g.turbo, g); g.turbo = null; }
    for (const e of this.equipes) { e.m += e.trot * dt; if (e.xReste > 0 && (e.xReste -= dt) <= 0) { e.x = 1; e.xReste = 0; } if (e.elan > 0) e.elan = Math.max(0, e.elan - Math.max(8, e.elan * 0.35) * dt); if (this.hasard() < dt / 6) e.trot = 1 + this.hasard() * 1.4; }
    const avant = new Map(this.rang.map((e, i) => [e.id, i])); this.classe(); const un = this.rang[0];
    if (this.chef !== un.id && (un.m - this.rang[1].m > 2 || !this.chef)) { const vieux = this.chef; this.chef = un.id; if (vieux || un.m > 30) this.evt('tete', { e: un }); }
    this.rang.forEach((e, i) => { if (i > 0 && i < avant.get(e.id) && e.elan > 60 && this.t - e.vu > 25) { e.vu = this.t; this.evt('attaque', { e }); } });
    if (!this.sprint && this.reste <= REGLAGES.SPRINT) { this.sprint = true; this.evt('sprint'); }
    if (this.reste <= 0) this.gagne();
  }
  apres() { for (const e of this.equipes) if (e.avance) { e.m += e.avance; e.elan += e.avance; e.avance = 0; } for (const g of this.gens.values()) if (g.avance) { g.m += g.avance; g.avance = 0; } this.classe(); }
  gagne() { const e = this.rang[0]; e.etapes++; this.sprint = false; this.phase = 'podium'; this.reste = REGLAGES.PODIUM; this.gagnant = e; this.heros = [...this.gens.values()].filter(g => g.eq === e.id && g.m > 0).sort((a, b) => b.m - a.m).slice(0, 3); this.evt('gagne', { e, etape: this.etape }); }
  // Fin de la soirée : le plus d'étapes gagnées l'emporte, puis le plus de mètres.
  finale() { if (this.phase === 'fete') return; const e = this.tableau()[0]; this.sprint = false; this.phase = 'fete'; this.reste = REGLAGES.FETE; this.gagnant = e; this.evt('finale', { e }); }
  neuf() { this.etape = 1; for (const e of this.equipes) { e.etapes = 0; e.total = 0; } for (const g of this.gens.values()) g.total = 0; }

  sauve() { return { jeu: this.jeu, etape: this.etape, epreuve: this.epreuve, fixe: this.fixe, eq: this.equipes.map(e => [e.id, e.etapes, Math.round(e.total)]), gens: [...this.gens.values()].filter(g => g.eq).sort((a, b) => b.total - a.total).slice(0, 400).map(g => [g.cle, g.nom, g.eq, Math.round(g.total), g.suivi ? 1 : 0]) }; }
  reprend(r) { if (r.jeu !== this.jeu && JEUX[r.jeu]) this.pret(r.jeu); this.etape = r.etape || 1; if (EPREUVE[r.epreuve]) this.epreuve = r.epreuve; if (EPREUVE[r.fixe]) this.fixe = r.fixe; for (const [id, n, t] of r.eq || []) { const e = this.par.get(id); if (e) { e.etapes = n; e.total = t; } } for (const [c, n, q, t, s] of r.gens || []) if (this.par.has(q)) Object.assign(this.qui(c, n), { eq: q, total: t, suivi: !!s }); }
}
