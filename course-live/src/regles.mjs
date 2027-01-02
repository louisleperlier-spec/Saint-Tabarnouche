// Les règles de la course : équipes, mètres, étapes, turbo, cadeaux. Aucun affichage ici.
import { JEUX, trouve } from './equipes.mjs'; import { EPREUVES, EPREUVE, PISTE } from './epreuves.mjs';
export const REGLAGES = {
  ETAPE: 150, SPRINT: 20, PODIUM: 11, FETE: 40, // secondes
  MESSAGE: 10, PAUSE_MESSAGE: 2, COEUR: 1, ABONNE: 300, PARTAGE: 150, // mètres
  ATTENTE: 25, // un cadeau d'une personne sans équipe attend ce temps, puis va au dernier
  // [pièces, mètres, turbo ×, durée du turbo]
  MICRO: 2000, TOUR: 300, // présentateur : pièces (en un ou plusieurs cadeaux), secondes au micro
  CADEAUX: [[1, 500, 1, 0], [5, 2500, 1, 0], [30, 10000, 2, 30], [100, 25000, 3, 45], [1000, 100000, 5, 60]]
};
// La course des pays : des étapes plus longues et de plus gros chiffres. X multiplie aussi les cadeaux et le petit trot.
export const MONDE = { ...REGLAGES, ETAPE: 180, MESSAGE: 100, COEUR: 10, ABONNE: 6000, PARTAGE: 3000, X: 10 };
export const reglages = jeu => jeu === 'pays' ? MONDE : { ...REGLAGES, X: 1 };
// Les niveaux. Un pays monte avec tous ses mètres de la soirée ; une personne, avec ses cœurs.
export const niveauEquipe = (total, X = 1) => Math.min(30, 1 + Math.floor(Math.pow(Math.max(0, total) / X / 2000, 1 / 1.6) + 1e-9));
export const seuilEquipe = (n, X = 1) => 2000 * X * Math.pow(Math.max(0, n - 1), 1.6);
// Les poursuites : un cadeau lâche des zombies ou un perso du Bye bye sur un adversaire, qui se sauve si son monde tape assez.
export const PERSOS = [['meme', 'Gym Mémé', 1], ['bad', 'Bad Bonhomme', 2], ['celine', 'Céline du motel', 3], ['tijust', 'Ti-Just', 5], ['doc', 'Docteur Fromage', 6], ['enqueteur', "L'Enquêteur", 7], ['raton', 'Le Raton', 10], ['robot', 'Le Maire robot', 11], ['reine', 'La Reine du KD', 13], ['pois', 'Le Duo à pois', 14], ['tarif', 'Monsieur Tarif', 15]].map(([id, nom, voix]) => ({ id, nom, voix }));
export const meute = v => v < 5 ? null : v < 30 ? { sorte: 'zombie', n: 1 } : v < 100 ? { sorte: 'zombie', n: 3 } : v < 1000 ? { sorte: 'perso', n: 1 } : { sorte: 'perso', n: 3 };
export const POURSUITE = { DUREE: 14, MORDU: 20, PRIME: 2000, MAX: 6 }; // secondes, secondes en zombie (cœurs et messages à moitié), mètres si l'équipe s'en sort, file d'attente
// Les skins légendaires : le total des pièces offertes à l'équipe dans la soirée.
export const SKINS = [[100, 'glace', 'Glace éternelle'], [300, 'lave', 'Feu de poutine'], [700, 'galaxie', 'Galaxie'], [1500, 'or', 'Or légendaire']].map(([p, id, nom]) => ({ p, id, nom }));
export const skinDe = p => SKINS.filter(s => p >= s.p).at(-1) || null;
export const COEURS = [30, 100, 250, 500, 900, 1500, 2500, 4000, 6000, 9000];
export const niveauGens = c => 1 + COEURS.filter(x => c >= x).length;
export const palier = p => REGLAGES.CADEAUX.filter(c => p >= c[0]).at(-1) || REGLAGES.CADEAUX[0];
// Un cadeau entre deux paliers donne au prorata du palier en dessous (10 pièces = 5 000 m).
export const metresCadeau = p => { const c = palier(p); return Math.round(c[1] * Math.max(1, p) / c[0]); };
// Ce qu'un présentateur invité écrit s'affiche en gros et se fait lire : les mots grossiers, liens et numéros ne passent pas.
const INTERDITS = /(n[i1]gg|n[eè]gre|\bp[eé]d[eé]s?\b|tapette|tarlouze|gouine|salope|\bput(e|ain)s?\b|encul|nazi|hitler|swastik|fuck|bitch|porn|p[eé]nis|vagin|\bbites?\b|\bsexe?\b|\bnud(e|es)\b|\bviol(er|eur|é)?\b|connard|suicid|me tuer|te tuer|terroris|\bkkk\b|https?:|www\.|\.com\b|\b\d{3}[ .-]?\d{3}[ .-]?\d{4}\b)/i;
export const permis = t => !INTERDITS.test(t) && !INTERDITS.test(t.replace(/[\s._*-]+/g, '').replace(/https?:/g, ''));
export class Course {
  constructor({ jeu = 'villes', hasard = Math.random, reprise = null } = {}) {
    this.hasard = hasard; this.evts = []; this.cadeaux = true; this.pause = false; this.etape = 1; this.gens = new Map(); this.attente = new Map(); this.t = 0; this.don = null; this.cumuls = new Map(); this.micro = null; this.file = []; this.chasses = []; this.meutes = []; this.noChasse = 0; this.pret(jeu); if (reprise) this.reprend(reprise); this.lance();
  }
  pret(jeu) { this.jeu = JEUX[jeu] ? jeu : 'villes'; this.R = reglages(this.jeu); this.voulue = null; this.fixe = this.jeu === 'pays' ? PISTE.id : null; this.epreuve = this.fixe || EPREUVES[0].id; this.def = JEUX[this.jeu].equipes; this.mot = JEUX[this.jeu].mot; this.equipes = this.def.map((d, i) => ({ id: d.id, nom: d.nom, def: d, i, m: 0, total: 0, niv: 1, pieces: 0, skin: null, zombie: 0, etapes: 0, x: 1, xReste: 0, elan: 0, trot: 1.5, vu: 0 })); this.par = new Map(this.equipes.map(e => [e.id, e])); }
  change(jeu) { this.pret(jeu); this.chasses = []; this.meutes = []; this.gens.clear(); this.attente.clear(); this.etape = 1; this.lance(); this.evt('jeu'); }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 400) this.evts.splice(0, 200); }
  // Les activités tournent d'une étape à l'autre. voulue : celle que l'animateur demande pour la prochaine ; fixe : toujours la même.
  suivante() { return this.voulue || this.fixe || EPREUVES[(EPREUVES.findIndex(e => e.id === this.epreuve) + 1) % EPREUVES.length].id; }
  choisit(id) { if (!EPREUVE[id]) return; this.fixe = id === PISTE.id ? id : null; if (this.fixe && this.phase !== 'attente') { this.voulue = null; return; } if (this.phase === 'attente') { this.epreuve = id; this.voulue = null; } else this.voulue = this.voulue === id ? null : id; }
  lance() { this.chasses = []; this.repit = 6; this.don = null; this.phase = 'course'; this.reste = this.R.ETAPE; this.chef = null; this.sprint = false; for (const e of this.equipes) { e.niv0 = e.niv; e.m = this.hasard() * 3; e.trot = (1.2 + this.hasard()) * this.R.X; e.x = 1; e.xReste = 0; e.elan = 0; e.zombie = 0; } for (const g of this.gens.values()) { g.m = 0; g.pieces = 0; } this.classe(); }
  // Avant le départ : tout le monde est à 0 et choisit son équipe. Rien n'avance tant que l'animateur ne lance pas la course.
  attends(zero = false) { if (zero) { this.neuf(); this.attente.clear(); for (const e of this.equipes) e.avance = 0; for (const g of this.gens.values()) { g.avance = 0; g.turbo = null; } } this.lance(); for (const e of this.equipes) e.m = 0; this.classe(); this.phase = 'attente'; this.gagnant = null; this.evts.length = 0; this.evt('attends'); }
  part() { if (this.phase !== 'attente') return; this.pause = false; this.lance(); this.apres(); this.evt('depart'); }
  classe() { this.rang = [...this.equipes].sort((a, b) => b.m - a.m || a.i - b.i); }
  finSoiree() { return this.phase === 'fete'; }

  // ---- le monde du live
  qui(cle, nom, photo = '') { let g = this.gens.get(cle); if (!g) { if (this.gens.size > 4000) this.menage(); g = { cle, nom, photo, eq: null, m: 0, total: 0, coeurs: 0, niv: 1, dernier: -99, invite: -99 }; this.gens.set(cle, g); } g.actif = this.t; if (nom) g.nom = nom; if (photo) g.photo = photo; return g; }
  menage() { for (const [k, g] of [...this.gens].sort((a, b) => a[1].total - b[1].total).slice(0, 1000)) if (!this.attente.has(k)) this.gens.delete(k); }
  // Donne des mètres à l'équipe de la personne. En sprint, tout compte en double. Entre deux étapes, ça part dans la suivante.
  // Avant le départ, seuls les cadeaux sont gardés, pour que personne ne perde ses pièces.
  donne(g, m, quoi, x = {}) {
    if (this.phase === 'attente' && quoi !== 'cadeau') return 0;
    if (!g.eq) { const a = this.attente.get(g.cle) || { m: 0, t: 0, quoi }; a.m += m; if (quoi === 'cadeau') a.v = (a.v || 0) + (x.v || 0); if (quoi !== 'coeur') a.quoi = quoi; this.attente.set(g.cle, a); if (this.t - g.invite > 12) { g.invite = this.t; this.evt('invite', { g }); } return 0; }
    const e = this.par.get(g.eq); if (e.zombie > 0 && (quoi === 'coeur' || quoi === 'message')) m /= 2; const v = Math.round(m * e.x * (this.sprint ? 2 : 1)); if (this.phase !== 'course') { e.avance = (e.avance || 0) + v; g.avance = (g.avance || 0) + v; } else { e.m += v; g.m += v; e.elan += v; } this.ajoute(e, v, g); g.total += v; return v;
  }
  ajoute(e, v, g = null) { e.total += v; const n = niveauEquipe(e.total, this.R.X); if (n > e.niv) { e.niv = n; this.evt('niveau', { e, g, n }); } }
  chat(cle, nom, texte, photo) {
    const g = this.qui(cle, nom, photo), id = trouve(texte, this.def); this.dit(cle, texte);
    if (id && id !== g.eq) { const neuf = !g.eq; g.eq = id; const e = this.par.get(id), a = this.attente.get(cle); this.attente.delete(cle); g.dernier = this.t; if (g.dues) { this.offre(e, g.dues, g); g.dues = 0; } this.donne(g, this.R.MESSAGE, 'message'); this.evt('rejoint', { g, e, neuf }); if (a) { const v = this.donne(g, a.m, a.quoi); this.evt('metres', { g, e, m: v, quoi: a.quoi, v: a.v }); } return 'rejoint'; }
    if (!g.eq) { if (this.t - g.invite > 12) { g.invite = this.t; this.evt('invite', { g }); } return 'invite'; }
    if (this.t - g.dernier < REGLAGES.PAUSE_MESSAGE) return 'trop vite'; if (this.phase === 'attente') return 'attente'; g.dernier = this.t; this.evt('metres', { g, e: this.par.get(g.eq), m: this.donne(g, this.R.MESSAGE, 'message'), quoi: 'message' }); this.aide(g.eq, 5); return 'message';
  }
  // ---- poursuites et skins
  offre(e, v, g) { const a = e.skin; e.pieces += v; const s = skinDe(e.pieces); e.skin = s?.id || null; if (s && s.id !== a) { this.repit = Math.max(this.repit, 4.5); this.evt('legende', { e, g, s }); } }
  lache(g, v) { const m = meute(v); if (!m) return; const d = this.meutes.at(-1); if (this.meutes.length >= POURSUITE.MAX) { if (d.sorte === m.sorte) d.n = Math.min(5, d.n + m.n); else if (m.sorte === 'perso') this.meutes[this.meutes.length - 1] = { ...m, g }; return; } this.meutes.push({ ...m, g }); }
  monde(e) { let n = 0; for (const g of this.gens.values()) if (g.eq === e.id && this.t - (g.actif ?? -999) < 60) n++; return n; }
  poursuit() { const m = this.meutes[0], l = this.rang.slice(0, 8).filter(e => e.id !== m.g.eq && !e.zombie && !this.chasses.some(c => c.e === e)), e = l.find(x => this.monde(x)) || l[0]; if (!e) return; this.meutes.shift(); const k = this.noChasse++, ch = { id: k, ...m, e, reste: POURSUITE.DUREE, fait: 0, besoin: Math.min(900, 25 + 20 * this.monde(e) + 10 * (m.n - 1)) }; if (m.sorte === 'perso') ch.persos = Array.from({ length: Math.min(3, m.n) }, (_, i) => PERSOS[(Math.floor(this.hasard() * PERSOS.length * 0.999) + i * 4) % PERSOS.length]); this.chasses.push(ch); this.repit = 7; this.evt('chasse', { ch, e, g: m.g }); }
  aide(eq, n) { const c = this.chasses.find(x => x.e.id === eq); if (c) { c.fait += n; if (c.fait >= c.besoin) this.finChasse(c, true); } }
  finChasse(c, sauve) { this.chasses = this.chasses.filter(x => x !== c); if (sauve) { const m = POURSUITE.PRIME * this.R.X / 10; c.e.m += m; c.e.elan += m; this.ajoute(c.e, m); } else c.e.zombie = POURSUITE.MORDU; this.evt('chassefin', { ch: c, e: c.e, sauve }); }
  jaime(cle, nom, n, photo) { const g = this.qui(cle, nom, photo), k = Math.max(1, Math.min(n, 500)), v = this.donne(g, k * this.R.COEUR, 'coeur'); if (g.eq) this.aide(g.eq, k); if (this.phase !== 'attente') { g.coeurs += k; const x = niveauGens(g.coeurs); if (x > g.niv) { g.niv = x; if (g.eq) this.evt('perso', { g, n: x, reste: x <= COEURS.length ? COEURS[x - 1] - g.coeurs : 0 }); } } if (v) this.evt('metres', { g, e: this.par.get(g.eq), m: v, quoi: 'coeur' }); }
  abonne(cle, nom, photo) { const g = this.qui(cle, nom, photo); if (g.suivi || this.phase === 'attente') return; g.suivi = true; this.gros(g, this.R.ABONNE, 'abonne'); }
  partage(cle, nom, photo) { const g = this.qui(cle, nom, photo); if (this.phase === 'attente' || this.t - (g.partage ?? -999) < 60) return; g.partage = this.t; this.gros(g, this.R.PARTAGE, 'partage'); }
  gros(g, m, quoi, x = {}) { const v = this.donne(g, m, quoi, x); this.evt(v ? 'metres' : 'promesse', { g, e: this.par.get(g.eq), m: v || m, quoi, ...x }); }
  cadeau(cle, nom, pieces, n = 1, photo) {
    if (!this.cadeaux) return; const g = this.qui(cle, nom, photo), v = Math.max(1, pieces) * Math.max(1, n), c = palier(v);
    this.compteMicro(g, v); g.pieces = (g.pieces || 0) + v; if (!this.don || g.pieces >= this.don.pieces) this.don = g; this.gros(g, metresCadeau(v) * this.R.X, 'cadeau', { v }); if (c[2] > 1) { if (g.eq && this.phase === 'course') this.turbo(this.par.get(g.eq), c[2], c[3], g); else g.turbo = [c[2], c[3]]; }
    if (g.eq) { this.offre(this.par.get(g.eq), v, g); this.aide(g.eq, 50 + v * 10); } else g.dues = (g.dues || 0) + v; this.lache(g, v);
  }
  // ---- le présentateur invité : chaque tranche de 2 000 pièces donne un tour au micro ; s'il est pris, on attend son tour
  compteMicro(g, v) {
    const T = REGLAGES.MICRO, avant = this.cumuls.get(g.cle)?.v || 0, t = avant + v, n = Math.floor(t / T); this.cumuls.set(g.cle, { nom: g.nom, v: t % T }); if (!n) { if (t >= T / 4 && Math.floor(t / 500) > Math.floor(avant / 500)) this.evt('presque', { g, reste: T - t }); return; }
    const m = [this.micro, ...this.file].find(x => x?.cle === g.cle), s = n * REGLAGES.TOUR; if (m) { m.reste += s; if (g.photo) m.photo = g.photo; this.evt('microplus', { g, m }); return; }
    const x = { cle: g.cle, nom: g.nom, photo: g.photo, reste: s, dernier: -99 }; this.file.push(x); if (this.micro) this.evt('microfile', { g, rang: this.file.length });
  }
  dit(cle, texte) { const m = this.micro; if (!m || m.cle !== cle || this.t - m.dernier < 3) return; const t = String(texte).replace(/\s+/g, ' ').trim().slice(0, 90); if (!t || !permis(t)) return; m.dernier = this.t; this.evt('parole', { m, texte: t }); }
  rendMicro() { if (!this.micro) return; const m = this.micro; this.micro = null; this.evt('microfin', { m, suite: this.file.length > 0 }); }
  turbo(e, x, s, g) { e.x = Math.max(e.xReste > 0 ? e.x : 1, x); e.xReste = Math.min(180, e.xReste + s); this.evt('turbo', { e, g, x: e.x }); }
  calme() { this.cadeaux = !this.cadeaux; if (!this.cadeaux) { this.chasses = []; this.meutes = []; } if (!this.cadeaux) for (const e of this.equipes) { e.x = 1; e.xReste = 0; } }
  oublie(cle) { this.gens.delete(cle); this.attente.delete(cle); this.cumuls.delete(cle); this.file = this.file.filter(m => m.cle !== cle); if (this.micro?.cle === cle) this.rendMicro(); }
  supporters(cles = 3) { return [...this.gens.values()].filter(g => g.total > 0 && g.eq).sort((a, b) => b.total - a.total).slice(0, cles); }
  tableau() { return [...this.equipes].sort((a, b) => b.etapes - a.etapes || b.total - a.total); }

  // ---- le temps
  pas(dt) {
    if (this.pause || dt <= 0) return; this.t += dt; if (!this.micro && this.file.length) { this.micro = this.file.shift(); this.evt('micro', { m: this.micro }); } if (this.phase === 'attente') return; if (this.micro && (this.micro.reste -= dt) <= 0) this.rendMicro(); this.reste -= dt;
    for (const [k, a] of this.attente) { const g = this.gens.get(k); if (!g) { this.attente.delete(k); continue; } if (g.eq && g.turbo && this.phase === 'course') { this.turbo(this.par.get(g.eq), ...g.turbo, g); g.turbo = null; } a.t += dt; if (a.t > REGLAGES.ATTENTE && this.phase === 'course') { this.attente.delete(k); if (a.quoi === 'coeur' || a.quoi === 'message') continue; const e = this.rang.at(-1); e.m += a.m; this.ajoute(e, a.m, g); e.elan += a.m; if (g.turbo) { this.turbo(e, ...g.turbo, g); g.turbo = null; } this.evt('dernier', { g, e, m: a.m }); } }
    if (this.phase !== 'course') { if (this.reste <= 0) { this.epreuve = this.suivante(); this.voulue = null; if (this.phase === 'fete') this.neuf(); else this.etape++; this.lance(); this.apres(); this.evt('depart'); } return; }
    for (const g of this.gens.values()) if (g.turbo && g.eq) { this.turbo(this.par.get(g.eq), ...g.turbo, g); g.turbo = null; }
    for (const e of this.equipes) if (e.zombie > 0) e.zombie = Math.max(0, e.zombie - dt);
    for (const c of [...this.chasses]) if ((c.reste -= dt) <= 0) this.finChasse(c, false);
    if ((this.repit -= dt) <= 0 && this.meutes.length && !this.chasses.length && !this.sprint && this.reste > REGLAGES.SPRINT + POURSUITE.DUREE + 1) this.poursuit();
    for (const e of this.equipes) { e.m += e.trot * dt; if (e.xReste > 0 && (e.xReste -= dt) <= 0) { e.x = 1; e.xReste = 0; } if (e.elan > 0) e.elan = Math.max(0, e.elan - Math.max(8, e.elan * 0.35) * dt); if (this.hasard() < dt / 6) e.trot = (1 + this.hasard() * 1.4) * this.R.X; }
    const avant = new Map(this.rang.map((e, i) => [e.id, i])); this.classe(); const un = this.rang[0];
    if (this.chef !== un.id && (un.m - this.rang[1].m > 2 * this.R.X || !this.chef)) { const vieux = this.chef; this.chef = un.id; if (vieux || un.m > 30 * this.R.X) this.evt('tete', { e: un }); }
    this.rang.forEach((e, i) => { if (i > 0 && i < avant.get(e.id) && e.elan > 60 * this.R.X && this.t - e.vu > 25) { e.vu = this.t; this.evt('attaque', { e }); } });
    if (!this.sprint && this.reste <= REGLAGES.SPRINT) { this.sprint = true; this.evt('sprint'); }
    if (this.reste <= 0) this.gagne();
  }
  apres() { for (const e of this.equipes) if (e.avance) { e.m += e.avance; e.elan += e.avance; e.avance = 0; } for (const g of this.gens.values()) if (g.avance) { g.m += g.avance; g.avance = 0; } this.classe(); }
  gagne() { const e = this.rang[0]; this.chasses = []; e.etapes++; this.sprint = false; this.phase = 'podium'; this.reste = REGLAGES.PODIUM; this.gagnant = e; this.heros = [...this.gens.values()].filter(g => g.eq === e.id && g.m > 0).sort((a, b) => b.m - a.m).slice(0, 3); this.evt('gagne', { e, etape: this.etape }); }
  // Fin de la soirée : le plus d'étapes gagnées l'emporte, puis le plus de mètres.
  finale() { if (this.phase === 'fete') return; const e = this.tableau()[0]; this.chasses = []; this.meutes = []; this.sprint = false; this.phase = 'fete'; this.reste = REGLAGES.FETE; this.gagnant = e; this.evt('finale', { e }); }
  neuf() { this.etape = 1; for (const e of this.equipes) { e.etapes = 0; e.total = 0; e.niv = 1; e.pieces = 0; e.skin = null; } for (const g of this.gens.values()) { g.total = 0; g.coeurs = 0; g.niv = 1; } }

  sauve() { return { jeu: this.jeu, etape: this.etape, epreuve: this.epreuve, fixe: this.fixe, cumuls: [...this.cumuls].filter(c => c[1].v), micro: [this.micro, ...this.file].filter(Boolean).map(m => ({ ...m, dernier: -99 })), eq: this.equipes.map(e => [e.id, e.etapes, Math.round(e.total), e.pieces]), gens: [...this.gens.values()].filter(g => g.eq).sort((a, b) => b.total - a.total).slice(0, 400).map(g => [g.cle, g.nom, g.eq, Math.round(g.total), g.suivi ? 1 : 0, g.coeurs]) }; }
  reprend(r) { if (r.jeu !== this.jeu && JEUX[r.jeu]) this.pret(r.jeu); this.etape = r.etape || 1; if (EPREUVE[r.epreuve]) this.epreuve = r.epreuve; if ('fixe' in r) this.fixe = EPREUVE[r.fixe] ? r.fixe : null; this.cumuls = new Map(r.cumuls || []); this.file = r.micro || []; for (const [id, n, t, p = 0] of r.eq || []) { const e = this.par.get(id); if (e) { e.etapes = n; e.pieces = p; e.skin = skinDe(p)?.id || null; e.total = t; e.niv = niveauEquipe(t, this.R.X); } } for (const [c, n, q, t, s, k = 0] of r.gens || []) if (this.par.has(q)) Object.assign(this.qui(c, n), { eq: q, total: t, suivi: !!s, coeurs: k, niv: niveauGens(k) }); }
}
