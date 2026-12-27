// L'usine à t-shirts — règles du jeu, sans TikTok ni affichage. Tourne dans le serveur.
import { nettoie, niveauPour } from './dessin-regles.mjs';
import { Mission } from './moto.mjs';
import { Sport } from './sports.mjs';
import { Douane } from './douane.mjs';

export const REGLAGES = {
  dureeTapis: 16,            // secondes pour traverser l'usine sans aide
  chrono: 180,               // secondes conseillées par t-shirt (rien n'est perdu après)
  pointsTshirt: 50,          // un t-shirt expédié fait avancer la jauge
  secondesParPiece: 0.5, turboMax: 90,
  niveaux: [150, 500, 1200, 2500, 5000]
};
export const AMELIORATIONS = ['Tapis plus rapide', 'Lutin mécanicien', 'Enseigne au néon', 'Presse en or', 'Fusée de livraison'];
export const MACHINES = { imprimante: 0.25, sechoir: 0.57, plieuse: 0.79 };
const TAILLES = ['S', 'M', 'L'], LETTRES = 'ABCDEFGHJKLMNPRSTVXY';

// Comprend une commande écrite dans le chat. Rend null si ce n'en est pas une.
export function lisCommande(texte) {
  const t = String(texte).replace(/\s+/g, ' ').trim(), bas = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const vet = /\b(t[\s-]?shirts?|tee[\s-]?shirts?|chandails?|gilets?|hoodies?|pulls?)\b/, demande = /^!|\b(cree|creer|fais|fait|faire|dessine|dessiner|veux|veut|voudrais|peux|mets|met)\b/;
  if (/\b(photo de (mon )?profil|ma pdp|ma photo|mon profil|ma pp)\b/.test(bas) && (vet.test(bas) || demande.test(bas) || bas.length < 40)) return { type: 'profil', texte: 'Ma photo de profil' };
  if (!vet.test(bas)) return null;
  const m = bas.match(vet), fin = m.index + m[0].length;
  // l'idée est après le mot « t-shirt » ; sinon on garde la phrase au complet
  let idee = bas.length === t.length ? t.slice(fin) : t;
  idee = idee.replace(/^[\s:,.!-]*(((avec|de|du|d['’]un|d['’]une|qui dit|ou il y a)\b)\s*)?/i, '').trim();
  if (idee.length < 2) { if (!demande.test(bas)) return null; idee = 'Surprise !'; }
  return { type: 'idee', texte: [...idee].slice(0, 70).join('') };
}

export class Usine {
  constructor({ hasard = Math.random, reglages = {} } = {}) {
    this.r = { ...REGLAGES, ...reglages }; this.hasard = hasard; this.t = 0; this.id = 1;
    this.evts = []; this.noms = { 1: 'LE DESSINATEUR', 2: 'LE COLLÈGUE' };
    this.j1 = { vu: -99, tete: null, mains: [null, null] }; this.robot2 = true; this.collegueBranche = false;
    this.zero();
  }
  zero() {
    this.commandes = []; this.dessins = new Map(); this.chemises = []; this.poste = null; this.actuelle = null;
    this.dons = new Map(); this.points = 0; this.niveau = 0; this.turbo = 0; this.livres = 0; this.mur = []; this.pause = false; this.merci = new Map(); this.infosT = new Map(); this.redessine = false; this.mission = null; this.sport = null; this.douane = null; this.registre = {}; this.records = {}; this.partages = 0;
    this.neuf();
  }
  evt(k, d = {}) { this.evts.push({ k, ...d }); }

  // ------------------------------------------------------------ commandes du chat
  commande({ nom, cle, type, texte, avatar = '', accepte = false }) {
    if (cle && this.commandes.some(c => c.cle === cle)) return null;                        // une demande à la fois par personne
    if (this.commandes.length >= 60) return null;
    const c = { id: this.id++, nom, cle, type, texte, avatar, ok: accepte, pieces: this.dons.get(cle) || 0, real: niveauPour(this.dons.get(cle) || 0) }; this.commandes.push(c);
    if (accepte && !this.actuelle && !this.dessin.ops.length) this.suivante();
    return c;
  }
  accepte(id) { const c = this.commandes.find(x => x.id === id); if (!c) return; c.ok = true; if (!this.actuelle && !this.dessin.ops.length) this.suivante(); }
  refuse(id) { this.commandes = this.commandes.filter(x => x.id !== id); }
  prend(id) {
    const i = this.commandes.findIndex(x => x.id === id && x.ok); if (i < 0) return;
    if (this.enMain) return;
    this.actuelle = this.commandes.splice(i, 1)[0]; this.chrono = this.r.chrono; this.evt('commande', { nom: this.actuelle.nom }); if (this.actuelle.pieces) this.magie(this.actuelle.nom, Math.max(0, this.actuelle.pieces - this.dessin.pieces)); else this.outils();
  }
  // Réalisme : monte avec les pièces de la personne, ou à la main par le collègue.
  get real() { return this.actuelle ? this.actuelle.real : 4; }
  realisme(id, n) { const c = this.actuelle?.id === id ? this.actuelle : this.commandes.find(x => x.id === id); if (c && n >= 0 && n <= 4) c.real = Math.floor(n); }
  // le carton du pochoir s'enlève toujours avant de partir
  sansPochoir() { const p = this.dessin.ops.findLast(o => o.t === 'pochoir'); if (p && p.i !== -1) { this.dessin.ops.push({ t: 'pochoir', i: -1 }); this.redessine = true; } }
  suivante() { const c = this.commandes.find(x => x.ok); if (c) this.prend(c.id); return !!c; }

  // ------------------------------------------------------------ dessin en cours
  neuf() { this.dessin = { id: this.id++, couleur: '#ffffff', ops: [], pieces: 0, fini: 0, mains: [] }; this.dessins.set(this.dessin.id, this.dessin); this.enMain = null; }
  op(brut) {
    if (this.enMain) return null;
    const o = nettoie(brut, this.real); if (!o) return null;
    const ops = this.dessin.ops, der = ops[ops.length - 1];
    if (o.t === 'suite') { if (!der || !der.p || der.p.length > 6000) return null; der.p.push(...o.p); return o; }
    if (ops.length >= 1500) return null;
    ops.push(o); return o;
  }
  annule() { if (!this.enMain) this.dessin.ops.pop(); }
  vide() { if (!this.enMain) this.dessin.ops = []; }
  couleur(c) { if (!this.enMain && /^#[0-9a-f]{6}$/i.test(c)) this.dessin.couleur = c; }

  // ------------------------------------------------------------ décrocher, poser sur le tapis
  decroche(main = 1) { if (!this.enMain && !this.ailleurs) { this.sansPochoir(); this.enMain = { main: main ? 1 : 0 }; this.evt('decroche'); } }
  raccroche() { if (this.enMain) { this.enMain = null; this.evt('raccroche'); } }
  pose() {
    this.sansPochoir(); const d = this.dessin, c = this.actuelle || { nom: 'Saint-Tabarnouche', texte: 'Création maison' };
    this.chemises.push({ id: d.id, s: 0, nom: c.nom, cle: c.cle, real: c.real ?? 4, pieces: c.pieces || 0, texte: c.texte, notes: new Map(), vus: {} });
    if (c.cle) this.dons.delete(c.cle);                                                       // les pièces ont servi pour ce t-shirt-là
    this.actuelle = null; this.evt('pose', { id: d.id, nom: c.nom }); this.neuf(); this.suivante();
  }
  note(cle, n) {
    const c = this.chemises[this.chemises.length - 1]; if (!c || !(n >= 0 && n <= 10)) return false;
    c.notes.set(cle, n); return true;
  }
  moyenne(c) { let s = 0; for (const n of c.notes.values()) s += n; return c.notes.size ? Math.round(s / c.notes.size * 10) / 10 : null; }

  // ------------------------------------------------------------ poste des cartons (clavier du collègue)
  ouvrePoste(c) {
    const h = this.hasard, code = Array.from({ length: 3 }, () => LETTRES[Math.floor(h() * LETTRES.length)]).join('');
    this.poste = { id: c.id, nom: c.nom, texte: c.texte, etape: 0, taille: TAILLES[Math.floor(h() * 3)], code, tape: 0, lettres: 0, real: c.cle || c.pieces ? c.real : 0, papier: 0, robotT: this.collegueBranche ? 12 : 1.4 };
    this.evt('poste', { nom: c.nom });
  }
  // Étape 1.5 : emballage cadeau (papier 1 à 4), seulement pour les personnes qui ont donné.
  // touche : '1' '2' '3' (carton), 'espace' (ruban), une lettre (étiquette), 'entree' (camion)
  touche(k, deRobot = false) {
    const p = this.poste; if (!p) return false; if (!deRobot) p.robotT = 12;                 // le robot n'aide que si personne ne touche au clavier
    const rate = () => { this.evt('rate'); return false; };
    if (p.etape === 0) { if (!'123'.includes(k)) return false; if (TAILLES[k - 1] !== p.taille) return rate(); p.etape = 1; this.evt('carton'); }
    else if (p.etape === 1) { if (k !== 'espace') return false; p.tape++; this.evt('ruban'); if (p.tape >= 3) p.etape = p.real ? 1.5 : 2; }
    else if (p.etape === 1.5) { if (!/^[1-4]$/.test(k)) return false; if (Number(k) > p.real) return rate(); p.papier = Number(k); p.etape = 2; this.evt('emballe', { n: p.papier, nom: p.nom }); }
    else if (p.etape === 2) { if (!/^[a-z]$/i.test(k)) return false; if (k.toUpperCase() !== p.code[p.lettres]) return rate(); p.lettres++; this.evt('lettre'); if (p.lettres >= 3) p.etape = 3; }
    else if (p.etape === 3) { if (k !== 'entree') return false; this.expedie(); }
    return true;
  }
  expedie() {
    const p = this.poste, c = this.chemises.find(x => x.id === p.id); this.poste = null;
    this.chemises = this.chemises.filter(x => x !== c); this.livres++;
    this.mur.push({ id: p.id, nom: p.nom }); while (this.mur.length > 8) this.dessins.delete(this.mur.shift().id);
    this.infosT.set(p.id, { nom: p.nom, note: this.moyenne(c), real: c.real });
    this.evt('expedie', { id: p.id, nom: p.nom, note: this.moyenne(c), n: this.livres });
    this.gagne(this.r.pointsTshirt);
  }
  robot(dt) {
    const p = this.poste; if (!p || !this.robot2) return;
    if ((p.robotT -= dt) > 0) return; p.robotT = 0.7;
    this.touche(p.etape === 0 ? String(TAILLES.indexOf(p.taille) + 1) : p.etape === 1 ? 'espace' : p.etape === 1.5 ? String(p.real) : p.etape === 2 ? p.code[p.lettres] : 'entree', true);
  }

  // ------------------------------------------------------------ cadeaux
  // La magie : toutes les pièces données pendant un t-shirt l'embellissent (contour, relief, arc-en-ciel, or), et le nom de chaque personne est cousu sur l'étiquette.
  magie(nom, pieces) {
    const d = this.dessin; d.pieces += pieces; const n = niveauPour(d.pieces);
    if (nom && !d.mains.includes(nom) && d.mains.length < 200) { d.mains.push(nom); this.finiNeuf = true; }
    if (n > d.fini) { d.fini = n; this.finiNeuf = true; this.evt('realisme', { nom, n }); }
    this.outils();
  }
  outils() { const c = this.actuelle; if (c && this.dessin.fini > c.real) c.real = this.dessin.fini; }
  // Le cadeau va à la commande en attente de la personne si elle en a une, sinon au t-shirt en cours. L'ordre des commandes ne change jamais.
  cadeau(nom, pieces, cle = '') {
    const p = Math.max(1, Math.floor(pieces) || 1);
    // sa commande : par son compte, ou par son nom si le collègue l'a écrite à la main
    const sienne = x => x && (cle && x.cle === cle || !x.cle && x.nom.toLowerCase() === nom.toLowerCase()), c = sienne(this.actuelle) ? this.actuelle : this.commandes.find(sienne);
    const total = (c && !c.cle ? c.pieces : this.dons.get(cle) || 0) + p, n = niveauPour(total); if (cle && (!c || c.cle)) this.dons.set(cle, total);
    if (c) { c.pieces = total; if (n > c.real) c.real = n; }
    if (!c || c === this.actuelle) this.magie(nom, p);
    this.merci.set(nom, (this.merci.get(nom) || 0) + p); if (this.merci.size > 2000) this.merci.clear();
    this.turbo = Math.min(this.r.turboMax, this.turbo + Math.max(2, p * this.r.secondesParPiece));
    this.evt('cadeau', { nom, pieces: p, attente: !!c && c !== this.actuelle }); this.gagne(p); this.mission?.bonus('cadeau', nom, p, cle || nom); this.sport?.cadeau(nom, p); this.douane?.cadeau(nom, p);
  }
  gagne(n) {
    this.points += n;
    while (this.niveau < this.r.niveaux.length && this.points >= this.r.niveaux[this.niveau]) { this.niveau++; this.evt('niveau', { n: this.niveau, quoi: AMELIORATIONS[this.niveau - 1] }); }
  }

  // ------------------------------------------------------------ garder la partie si le jeu redémarre
  sauve() {
    const { id, commandes, actuelle, chrono, dessin, points, niveau, turbo, livres, mur, noms, robot2, records, registre } = this;
    return { id, commandes, actuelle, chrono, dessin: dessin.id, dessins: [...this.dessins.values()], points, niveau, turbo, livres, mur, noms, robot2, records, registre, dons: [...this.dons], merci: [...this.merci], infosT: [...this.infosT], chemises: this.chemises.map(c => ({ ...c, notes: [...c.notes] })) };
  }
  restaure(s) {
    const d = s.dessins.map(x => ({ pieces: 0, fini: 0, mains: [], ...x })), cour = d.find(x => x.id === s.dessin); if (!cour) return false;
    for (const k of ['commandes', 'actuelle', 'chrono', 'points', 'niveau', 'turbo', 'livres', 'mur', 'noms', 'robot2', 'records', 'registre']) if (s[k] !== undefined) this[k] = s[k];
    this.id = Math.max(s.id, ...d.map(x => x.id + 1)); this.dessins = new Map(d.map(x => [x.id, x])); this.dessin = cour; for (const k of ['dons', 'merci', 'infosT']) this[k] = new Map(s[k] || []);
    this.chemises = (s.chemises || []).map(c => ({ ...c, notes: new Map(c.notes) })); this.poste = null; this.enMain = null; return true;
  }

  // ------------------------------------------------------------ mission en moto (règles dans moto.mjs)
  get ailleurs() { return !!(this.mission || this.sport || this.douane); }                    // Louis n'est pas dans l'atelier
  partEnMission(noms = [], reglages) { if (this.ailleurs) return false; this.raccroche(); this.partages = 0; this.mission = new Mission({ hasard: this.hasard, noms, reglages }); return true; }
  finMission() { if (this.mission?.phase === 'arrivee') this.mission = null; else this.mission?.arrive(); }
  // ------------------------------------------------------------ Saint-T Sports (règles dans sports.mjs)
  joue({ premier, seul, noms = [], reglages } = {}) { if (this.ailleurs) return false; this.raccroche(); this.sport = new Sport({ premier, seul, noms, reglages, hasard: this.hasard, records: this.records }); return true; }
  // ------------------------------------------------------------ la douane, « Dans cette ville… » (règles dans douane.mjs)
  ouvreDouane(reglages) { if (this.ailleurs) return false; this.raccroche(); this.douane = new Douane({ hasard: this.hasard, registre: this.registre, reglages }); return true; }
  partage(nom) { if (this.douane) this.douane.partage(nom); else if (this.sport) this.sport.partage(nom); else if (this.mission) this.mission.bonus('partage', nom); else { this.partages++; this.evt('partage', { nom, n: this.partages }); } }

  // ------------------------------------------------------------ temps
  geant(tete, mains) { this.j1.vu = this.t; this.j1.tete = tete; this.j1.mains = mains; this.mission?.secoue(mains); this.sport?.bouge(tete, mains.map(m => m && [...m])); this.douane?.bouge(tete, mains); }
  get j1La() { return this.t - this.j1.vu < 3; }
  pas(dt) {
    this.t += dt; if (this.pause) return;
    if (this.mission) { const m = this.mission, avant = m.livres; if (!m.pas(dt, !this.j1La)) this.mission = null; if (m.livres > avant) this.gagne(10 * (m.livres - avant)); this.evts.push(...m.evts.splice(0)); }
    if (this.sport) { const s = this.sport, avant = s.total; if (!s.pas(dt, !this.j1La)) this.sport = null; if (s.total > avant) this.gagne(s.total - avant); this.evts.push(...s.evts.splice(0)); }
    if (this.douane) { const d = this.douane; if (!d.pas(dt, !this.j1La)) this.douane = null; const plus = d.total - (d.verse ?? 0); d.verse = d.total; if (plus > 0) this.gagne(plus); this.evts.push(...d.evts.splice(0)); }
    if (this.actuelle && !this.enMain && !this.ailleurs) this.chrono = Math.max(0, this.chrono - dt);
    this.turbo = Math.max(0, this.turbo - dt);
    const v = (1 + (this.niveau >= 1 ? 0.35 : 0) + (this.turbo > 0 ? 1.6 : 0)) / this.r.dureeTapis;
    let devant = 1.07;
    for (const c of this.chemises) {                                                        // la plus avancée d'abord ; les autres font la file
      const max = Math.min(1, devant - 0.07), avant = c.s; c.s = Math.max(c.s, Math.min(max, c.s + v * dt)); devant = c.s;
      for (const [m, s] of Object.entries(MACHINES)) if (avant < s && c.s >= s) this.evt('machine', { m, id: c.id });
    }
    const p = this.chemises[0]; if (p && p.s >= 1 && !this.poste) this.ouvrePoste(p);
    this.robot(dt);
  }
  image() {
    const c = this.chemises[this.chemises.length - 1], n = v => Math.round(v * 1000) / 1000;
    const i = {
      type: 'etat', t: n(this.t), dessin: this.dessin.id, enMain: this.enMain, chrono: Math.ceil(this.chrono || 0), actuelle: this.actuelle && { nom: this.actuelle.nom, id: this.actuelle.id, real: this.actuelle.real, pieces: this.actuelle.pieces, type: this.actuelle.type, texte: this.actuelle.texte, avatar: this.actuelle.avatar },
      suite: this.commandes.filter(x => x.ok).slice(0, 3).map(x => x.nom), chemises: this.chemises.map(x => [x.id, n(x.s), x.nom]), vote: c && c.s < 1 ? { nom: c.nom, n: c.notes.size, moy: this.moyenne(c) } : null,
      poste: this.poste, magie: { n: this.dessin.fini, pieces: this.dessin.pieces, mains: this.dessin.mains.length }, points: this.points, niveau: this.niveau, seuils: this.r.niveaux, prochaine: AMELIORATIONS[this.niveau] || '', turbo: Math.ceil(this.turbo), livres: this.livres, mur: this.mur, merci: [...this.merci].sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]), noms: this.noms, mission: this.mission?.image() || null, sport: this.sport?.image() || null, douane: this.douane?.image() || null, partages: this.partages,
      j1: this.j1La ? [this.j1.tete, ...this.j1.mains] : null, evts: this.evts
    };
    this.evts = []; return i;
  }
}
