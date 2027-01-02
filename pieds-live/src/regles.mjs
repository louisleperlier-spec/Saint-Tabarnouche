// Les règles de « Tape avec tes pieds » : la liste de chansons, les cadeaux, les tuiles. Aucun affichage ni son ici.
export const PRIX = { PASSER: 30, VITE: 99, GARDE: 299, CHOISIR: 1000 }; // pièces, pour UN cadeau
export const REGLAGES = { MINI: 12, GARDE: 60, GARDE_MAX: 600, VITE: 30, VITE_MAX: 180, PAS: 0.12, PLAFOND: 1.48, CHOIX: 90, DOREES: 20, FILE: 80 };
// Les tounes composées pour Saint-Tabarnouche, libres de droits pour Louis.
export const TOUNES = [
  ['gauche', 'Gauche, droite, tabarnouche'], ['reel', 'Le reel de la cuisine'], ['turbo', 'Turbo bottines'], ['disco', 'Disco du dépanneur'], ['tabar', 'Tabar, tabar, tabarnouche'],
  ['dale', 'Dale, dale, tabarnouche'], ['ote', 'Oté, oté, tabarnouche'], ['djembe', 'Djembé, djembé'], ['xin', 'Xin nian hao, tabarnouche']
].map(([id, titre]) => ({ id, titre }));
const plat = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const g = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
// G gauche, D droite, 2 les deux. Huit temps à la fois : facile dans les bouts doux, plus de DEUX dans les bouts forts.
const DOUX = ['GDGDGDG2', 'GGDDGGD2', 'GDGDGGD2', 'DGDGDDG2'], FORT = ['GD2DGD22', 'G2D2GDG2', 'GDG2DGD2', '2GD2DG22'];
export const motif = (i, force = 0.5, graine = '') => { const m = Math.floor(i / 8), l = force > 0.82 ? FORT : DOUX; return l[Math.floor(g(graine + m) * l.length)][i % 8]; };

export class Partie {
  constructor({ tounes = TOUNES, hasard = Math.random, combo = 0 } = {}) {
    this.hasard = hasard; this.tounes = tounes; this.sac = []; this.encours = null; this.numero = 0; this.joue = 0; this.combo = combo; this.evts = [];
    this.passes = 0; this.garde = 0; this.vite = 0; this.cran = 0; this.dorees = []; this.choix = null; this.voulue = null; this.attend = false; this.pause = false; this.cadeaux = true;
  }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 60) this.evts.shift(); }
  liste(l) { this.tounes = l.length ? l : TOUNES; this.sac = this.sac.filter(id => this.tounes.some(t => t.id === id)); this.prevoit(); }
  toune(id = this.encours) { return this.tounes.find(t => t.id === id) || TOUNES.find(t => t.id === id); }
  // Toutes les chansons passent avant qu'une revienne, et jamais la même deux fois de suite.
  prevoit() { if (!this.sac.length) { this.sac = this.tounes.map(t => t.id); for (let i = this.sac.length - 1; i > 0; i--) { const j = Math.floor(this.hasard() * (i + 1)); [this.sac[i], this.sac[j]] = [this.sac[j], this.sac[i]]; } if (this.sac.length > 1 && this.sac[0] === this.encours) this.sac.push(this.sac.shift()); } return this.voulue || this.sac[0]; }
  // La page charge la chanson annoncée, puis appelle « part » quand elle joue vraiment.
  demande(pourquoi, id) { if (id) this.voulue = id; const s = this.prevoit(); this.attend = true; this.evt('change', { id: s, pourquoi }); }
  part(id) { this.sac = this.sac.filter(x => x !== id); if (this.voulue === id) this.voulue = null; this.encours = id; this.joue = 0; this.numero++; this.attend = false; this.prevoit(); this.evt('part', { id }); }
  brisee(id) { this.tounes = this.tounes.filter(t => t.id !== id); if (!this.tounes.length) this.tounes = [...TOUNES]; this.sac = this.sac.filter(x => x !== id); if (this.voulue === id) this.voulue = null; this.demande('brisee'); }
  finie() { if (this.attend) return; if (this.garde > 0) { this.joue = 0; this.evt('bis'); return 'bis'; } if (this.passes) this.passes--; this.demande('fin'); return 'change'; }
  get vitesse() { return this.vite > 0 ? Math.min(REGLAGES.PLAFOND, 1 + REGLAGES.PAS * this.cran) : 1; }

  doree(nom, photo, n, quoi) { n = Math.min(n, REGLAGES.DOREES); for (let i = 0; i < n && this.dorees.length < REGLAGES.FILE; i++) this.dorees.push({ nom, photo, quoi }); }
  cadeau(cle, nom, pieces, n = 1, photo = '') {
    if (!this.cadeaux || n < 1) return; const p = Math.max(1, pieces); let effet = 'merci';
    if (p >= PRIX.CHOISIR) { effet = 'choisir'; this.choix = { cle, nom, reste: REGLAGES.CHOIX }; }
    else if (p >= PRIX.GARDE) { effet = 'garde'; this.garde = Math.min(REGLAGES.GARDE_MAX, this.garde + REGLAGES.GARDE * n); }
    else if (p >= PRIX.VITE) { effet = 'vite'; if (this.vite <= 0) this.cran = 0; this.vite = Math.min(REGLAGES.VITE_MAX, this.vite + REGLAGES.VITE * n); this.cran = Math.min(4, this.cran + n); }
    else if (p >= PRIX.PASSER) { effet = 'passer'; this.passes = Math.min(99, this.passes + n); }
    this.doree(nom, photo, n, effet); this.evt('cadeau', { cle, nom, photo, effet, n, pieces: p * n });
  }
  abonne(cle, nom, photo = '') { this.doree(nom, photo, 1, 'abonne'); this.evt('abonne', { nom, photo }); }
  partage(cle, nom, photo = '') { this.doree(nom, photo, 1, 'partage'); }
  chat(cle, texte) { // seule la personne qui a payé le choix est écoutée : un numéro, ou un bout du titre
    const c = this.choix; if (!c || c.cle !== cle) return null; const t = plat(texte), n = /^\d{1,3}$/.test(t) ? this.tounes[+t - 1] : null; const x = n || (t.length > 2 && (this.tounes.find(k => plat(k.titre) === t) || this.tounes.find(k => plat(k.titre).includes(t) || t.includes(plat(k.titre)))));
    if (!x) return null; this.choix = null; this.evt('choisie', { nom: c.nom, titre: x.titre }); if (x.id !== this.encours) this.demande('choisie', x.id); return x.id;
  }
  // La prochaine tuile qui entre sur la piste. Les noms passent un temps sur quatre, un sur deux s'il y a du monde.
  tuile(i, force) { const d = this.dorees, q = d.length > 6 ? 2 : 4; if (d.length && i % q === q - 1) return { type: 'or', ...d.shift() }; return { type: motif(i, force, this.encours) }; }
  tape() { this.combo++; }
  pas(dt) {
    if (this.pause || !this.encours) return; this.joue += dt; this.garde = Math.max(0, this.garde - dt); if (this.vite > 0 && (this.vite -= dt) <= 0) { this.vite = 0; this.cran = 0; this.evt('vite-fin'); }
    if (this.choix && (this.choix.reste -= dt) <= 0) { this.evt('choix-fin', { nom: this.choix.nom }); this.choix = null; }
    if (this.passes && !this.attend && !this.garde && this.joue >= REGLAGES.MINI) { this.passes--; this.demande('passe'); }
  }
}
