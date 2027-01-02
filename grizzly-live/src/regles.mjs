// Les règles du grizzly : la file, la visite, le verdict, le feu, la bedaine, les cadeaux. Aucun affichage ici.
import { REPLIQUES } from './repliques.mjs'; import { permis } from '../../club-live/src/regles.mjs';
export { permis };
export const REGLAGES = {
  MARCHE: 3.4, COGNE: 2.3, OUVRE: 2.3, PARLE_MIN: 2.6, PARLE_MAX: 7, JUGE: 2, OUI: 4, NON: 5, PLEIN: 8.5, GEANT: 10, ATTENTE_MANUEL: 25,
  CHANCE: 0.36,         // chance de base d'être épargné
  BEDAINE: 10,          // habitants mangés avant le gros rot qui libère tout le monde
  PREMIERS: 5, MIEL: 30, PORTE: 100, GEANT_PIECES: 1000,
  QUESTION: 6,          // visites avant de changer de question
  FILE_MAX: 200, LONGUEUR: 90
};
// Le premier thème qui colle gagne. Le nombre déplace les chances d'être épargné.
const THEMES = [
  ['malade', /(gastro|malade|vomi|grippe|covid|fi[èe]vre|rhume|allergi|microbe|virus)/i, 0.2],
  ['caca', /\b(pipi|caca|pets?|p[ée]t[ée]r?|crotte|chier|toilettes?|bobettes?|couche)\b/i, 0.05],
  ['tabar', /(tabarnouche|tabarnou|saint[- ]t\b)/i, 0.25],
  ['miel', /(\bmiel|abeille|ruche|🍯)/i, 0.3],
  ['gout', /(go[ûu]te|\bpues?\b|\bpuant|d[ée]gueu|bas sales?|pas bons?\b|pas bonne|mauvais|amer|p[ée]rim|lav[ée]|douche|sens (pas )?(bon|mauvais))/i, 0.15],
  ['maigre', /(maigre|la peau et les os|\bos\b|trop mince|pas de viande|r[ée]gime|pas gros)/i, 0.12],
  ['jeune', /(trop (jeune|petit|p'tit)|b[ée]b[ée]|j'?ai (\d{1,2}|dix|huit|neuf|douze) ans|\benfant)/i, 0.1],
  ['parent', /(ton (p[èe]re|fils|fr[èe]re|oncle|cousin|grand)|ta (m[èe]re|fille|s[œo]e?ur|cousine|tante|grand)|ton papa|ta maman|famille)/i, 0.1],
  ['voisin', /(voisine?s?|\b[àa] c[ôo]t[ée]\b|mange (plut[ôo]t|mon|ma|lui|elle|les autres)|prends? (plut[ôo]t|mon|ma))/i, 0],
  ['bagarre', /(bagarr|battre|je te (bats?|tape|frappe)|j'?te (bats?|tape|frappe)|coup de poing|karat[ée]|kung|boxe|fusil|[ée]p[ée]e|combat|plus fort que toi|tasse[ -]toi|m[êe]me pas peur|pas peur)/i, -0.05],
  ['mechant', /\b(con|conne|cave|niaiseu[xs]e?|[ée]pais|laid|laide|gros tas|ta gueule|ferme[- ]la|moche|nul|nulle|poche|puant|stupide|idiot|gros sale)\b/i, -0.15],
  ['bouffe', /(poutine|pizza|bouffe|g[âa]teau|tarte|tourti[èe]re|chips|roteux|hot[ -]?dog|sirop|fromage|macaroni|pogo|beigne|bonbon|chocolat|biscuit|kraft|saumon|poisson|viande|steak|poulet|mcdo|burger)/i, 0.12],
  ['ecole', /([ée]cole|devoirs?\b|examen|prof\b|travail(le)?\b|job\b|boss\b|cours\b|[ée]tudie|bureau)/i, 0.12],
  ['argent', /(argent|piasses?|\$|dollars?|euros?|riche|million|pay(e|er|é)\b|cash|billet|robux)/i, -0.05],
  ['dodo', /(dormir|dodo|fatigu|sommeil|couch[ée]|r[ée]veill|hibern|\blit\b)/i, 0.1],
  ['animal', /(\bours|grizzly|\bchats?\b|\bchiens?\b|\bloups?\b|lapin|orignal|castor|animal|animaux|v[ée]g[ée]|vegan|raton|miaou|wouf)/i, 0.08],
  ['an', /(bonne ann[ée]e|nouvel(le)? an|nouvelle ann[ée]e|2027|r[ée]solution)/i, 0.12],
  ['amour', /(je t'?aime|j't'?aime|amour|crush|blonde|copine|copain|c[œo]e?ur|bisous?|\bbecs?\b|t(u )?'?es (beau|trop beau|mignon|cute|fin)|❤|💕|😍)/i, 0.1],
  ['ami', /(amie?s?\b|chums?\b|\bgang\b|\bpote)/i, 0.1],
  ['hockey', /(hockey|canadiens?\b|habs|patins?|gardien|soccer|football|s[ée]rie)/i, 0.05],
  ['jeu', /(roblox|minecraft|fortnite|\bgta|brawl|jeux?\b|jou(e|er|eur)\b|manette|gamer|console|wifi)/i, 0.05],
  ['danse', /(dans(e|er|es|eur|euse)|swing|gigue|musique|chant(e|er)|tiktok|allo doudou)/i, 0.1],
  ['seul', /\b(seule?s?|ennuie|ennuy[ée]|personne)\b/i, 0.1],
  ['froid', /(froid|fret(te)?\b|gel(é|e|er)|neige|hiver|tuque|congel)/i, 0.08],
  ['poli', /(s'?il (te|vous) pla[îi]t|\bsvp\b|stp+\b|merci|bonsoir|bonjour|monsieur|pardon|piti[ée]|please)/i, 0.12],
  ['question', /\?\s*$/, 0]
];
export function nettoie(t) { const s = String(t || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/(.)\1{4,}/gu, '$1$1$1').replace(/\s+/g, ' ').trim(), c = [...s]; return c.length > REGLAGES.LONGUEUR ? c.slice(0, REGLAGES.LONGUEUR - 1).join('') + '…' : s; }
export const theme = t => THEMES.find(x => x[1].test(t))?.[0] || 'gen';
export const QUESTIONS = ["Pourquoi y te mangerait pas ?", "C'est quoi ta meilleure excuse ?", "Qui y devrait manger à ta place ?", "Dis-y un beau compliment", "Tu goûterais quoi ?", "T'as quoi à y offrir ?", "Fais-le rire !"];
const SANS = ['gen_o1', 'gen_o2', 'gen_o3', 'gen_o4', 'gen_o5', 'gen_o6'], FAIM = ['gen_n1', 'gen_n2', 'gen_n3', 'gen_n4', 'gen_n5', 'gen_n6'];
const VISITE = ['marche', 'cogne', 'ouvre', 'parle', 'juge'];

export class Village {
  constructor({ hasard = Math.random, reprise = null } = {}) {
    Object.assign(this, { hasard, phase: 'vide', t: 0, d: 0, client: null, file: [], evts: [], dernier: {}, dites: {}, epargnes: 0, manges: 0, feu: 60, ventre: [], dons: {}, geants: [], visites: 0, refus: new Map(), vus: new Map(), manuel: false, cadeaux: true, pause: false, retient: () => false, horloge: 0, attente: 6, force: null, apres: null });
    if (reprise) for (const k of ['file', 'epargnes', 'manges', 'feu', 'ventre', 'dons', 'geants', 'visites']) if (reprise[k] !== undefined) this[k] = reprise[k];
  }
  get enVisite() { return VISITE.includes(this.phase); }
  sauve() { const { file, epargnes, manges, feu, ventre, dons, geants, visites } = this; return { file: this.client && this.enVisite ? [this.client, ...file] : file, epargnes, manges, feu, ventre, dons, geants, visites }; }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 60) this.evts.shift(); }
  aller(p, d) { this.phase = p; this.t = 0; this.d = d; }
  dire(id) { this.dernier[id.replace(/\d$/, '')] = id; this.dites[id] = this.horloge; this.evt('replique', { id }); return REPLIQUES[id].d; }
  varie(l) { const k = l[0].replace(/\d$/, ''), r = l.filter(x => x !== this.dernier[k]); const q = r.length ? r : l; return q[Math.floor(this.hasard() * q.length) % q.length]; }
  get question() { return QUESTIONS[Math.floor(this.visites / REGLAGES.QUESTION) % QUESTIONS.length]; }
  get meilleur() { let m = null; for (const d of Object.values(this.dons)) if (!m || d.v > m.v) m = d; return m; }

  // ---- ce qui arrive du live
  ajoute(x) { if (this.file.length >= REGLAGES.FILE_MAX) { const i = this.file.findLastIndex(f => !f.pieces); if (!x.important || i < 0) return null; this.file.splice(i, 1); } this.file.push(x); return x; }
  place(x, i) { const a = this.file.indexOf(x); if (a < 0) return; i = Math.max(0, i); if (i >= a) return; this.file.splice(a, 1); this.file.splice(i, 0, x); }
  chat(cle, nom, texte, photo = '') {
    const s = nettoie(texte); if ([...s].filter(c => /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(c)).length < 2 || !permis(s)) return null;
    const c = this.client;
    if (c?.cle === cle) { if (['marche', 'cogne', 'ouvre'].includes(this.phase)) { c.texte = s; c.defaut = false; return 'change'; } return null; }
    const deja = this.file.find(x => x.cle === cle); if (deja) { deja.texte = s; deja.defaut = false; return 'change'; }
    if (this.horloge - (this.vus.get(cle) ?? -99) < 15) return null;
    return this.ajoute({ cle, nom, texte: s, photo }) ? 'file' : null;
  }
  jaime(n = 1) { this.feu = Math.min(100, this.feu + Math.min(n, 60) * 0.12); }
  abonne(cle, nom, photo = '') { if (this.client?.cle !== cle) { let x = this.file.find(f => f.cle === cle); if (!x) x = this.ajoute({ cle, nom, texte: "Je viens d'emménager au village !", defaut: true, photo, important: true }); if (x) { x.abonne = true; this.place(x, this.file.indexOf(x) - 2); } } this.evt('abonne', { nom }); }
  partage(cle, nom) { this.feu = Math.min(100, this.feu + 6); this.evt('partage', { nom }); }
  cadeau(cle, nom, pieces, n = 1, photo = '') {
    if (!this.cadeaux) return; const R = REGLAGES, v = Math.max(1, pieces * n); const d = this.dons[cle] ||= { nom, v: 0 }; d.v += v; d.nom = nom;
    const effet = v >= R.GEANT_PIECES ? 'geant' : v >= R.PORTE ? 'porte' : v >= R.MIEL ? 'miel' : v >= R.PREMIERS ? 'premiers' : 'place'; this.feu = Math.min(100, this.feu + 4);
    if (effet === 'geant') this.geants.push({ cle, nom, photo });
    const c = this.client?.cle === cle && this.enVisite ? this.client : null; let x = c || this.file.find(f => f.cle === cle);
    if (!x && effet !== 'geant') x = this.ajoute({ cle, nom, texte: "J'ai un cadeau pour toé !", defaut: true, photo, important: true });
    if (x) {
      x.pieces = (x.pieces || 0) + v; if (v >= R.MIEL) x.miel = true;
      if (!c) { const i = this.file.indexOf(x), devant = this.file.filter(f => f !== x && (f.porte || 0) > 0).length; if (effet === 'porte') { x.porte = 1; this.place(x, devant); } else if (effet === 'miel' || effet === 'premiers') this.place(x, Math.max(2, devant)); else if (effet === 'place') this.place(x, Math.max(devant, i - v)); }
    }
    this.evt('cadeau', { nom, v, effet, rang: x && !c ? this.file.indexOf(x) + 1 : 0, ecris: !!x?.defaut });
  }
  decide(oui) { if (['parle', 'juge'].includes(this.phase)) this.force = oui; }
  retire(cle) { this.file = this.file.filter(x => x.cle !== cle); this.geants = this.geants.filter(x => x.cle !== cle); this.ventre = this.ventre.filter(x => x.cle !== cle); delete this.dons[cle]; if (this.client?.cle === cle && this.enVisite) { this.client = null; this.evt('efface'); this.aller('vide', 0.4); } }
  chance(c) { return Math.min(0.95, Math.max(0.06, REGLAGES.CHANCE + (THEMES.find(x => x[0] === theme(c.texte))?.[2] || 0) + (c.abonne ? 0.1 : 0) + 0.1 * (this.refus.get(c.cle) || 0) + (this.feu - 50) / 400)); }
  repond(oui) {
    const c = this.client, th = theme(c.texte); c.oui = oui; if (c.miel && oui) return this.dire('garde');
    const id = `${th}_${oui ? 'o' : 'n'}`; return this.dire(REPLIQUES[id] && this.horloge - (this.dites[id] ?? -999) > 75 ? id : this.varie(oui ? SANS : FAIM));
  }
  tranche() {
    const c = this.client; this.visites++; this.vus.set(c.cle, this.horloge); if (this.vus.size > 1500) this.vus.delete(this.vus.keys().next().value);
    if (c.oui) { this.epargnes++; this.refus.delete(c.cle); this.aller('verdict-oui', REGLAGES.OUI * this.vite); this.evt('epargne', { nom: c.nom }); }
    else { this.manges++; this.refus.set(c.cle, (this.refus.get(c.cle) || 0) + 1); this.ventre.push({ cle: c.cle, nom: c.nom }); this.aller('verdict-non', REGLAGES.NON); this.evt('mange', { nom: c.nom }); }
  }
  libere() { const l = this.ventre; this.ventre = []; return l; }
  get vite() { return this.file.length > 8 ? 0.8 : 1; }
  pas(dt) {
    if (this.pause) return; this.t += dt; this.horloge += dt; this.feu = Math.max(0, this.feu - 0.45 * dt); const c = this.client, R = REGLAGES, v = this.vite;
    switch (this.phase) {
      case 'vide':
        if (this.t < this.d) return;
        if (this.geants.length) { this.client = this.geants.shift(); this.aller('geant', R.GEANT); this.evt('geant', { nom: this.client.nom }); this.dire('geant'); return; }
        if (this.ventre.length >= R.BEDAINE) { this.aller('plein', R.PLEIN); this.evt('plein', { noms: this.ventre.map(x => x.nom) }); this.dire('plein'); return; }
        if (this.file.length) { this.client = this.file.shift(); this.force = null; this.attente = 14; this.aller('marche', R.MARCHE * v); this.evt('marche', { client: this.client }); return; }
        this.attente -= dt; if (this.attente <= 0) { this.attente = 40; this.dire(this.varie(['attente1', 'attente2'])); } return;
      case 'marche': if (this.t >= this.d) { this.aller('cogne', R.COGNE * v); this.evt('cogne'); } return;
      case 'cogne': if (this.t >= this.d) { this.aller('ouvre', R.OUVRE); this.evt('ouvre'); } return;
      case 'ouvre': if (this.t >= this.d) { this.aller('parle', Math.min(R.PARLE_MAX, Math.max(R.PARLE_MIN, 1.6 + c.texte.length * 0.055))); this.evt('parle', { client: c }); } return;
      case 'parle': if (this.t < this.d || (this.t < 12 && this.retient())) return; this.aller('juge', R.JUGE * v); this.evt('juge'); return;
      case 'juge': { if (this.t < this.d) return; let o = this.force ?? (c.miel ? true : null); if (o === null) { if (this.manuel && this.t < R.ATTENTE_MANUEL) return; o = this.hasard() < this.chance(c); } this.aller('reponse', 0); this.d = this.repond(o) + 0.25; return; }
      case 'reponse': if (this.t >= this.d) this.tranche(); return;
      case 'verdict-oui': case 'verdict-non': if (this.t >= this.d) { this.client = null; this.aller('vide', 0.15); } return;
      case 'plein': if (this.ventre.length && this.t >= 3.2) { this.evt('libere', { noms: this.libere().map(x => x.nom) }); } if (this.t >= 5.6 && this.apres !== 'libre') { this.apres = 'libre'; this.dire('libre'); } if (this.t >= this.d) { this.apres = null; this.aller('vide', 0.3); } return;
      case 'geant': if (this.t >= 5 && this.apres !== 'avale') { this.apres = 'avale'; this.evt('avale', { nom: c.nom, noms: this.libere().map(x => x.nom) }); } if (this.t >= this.d) { this.apres = null; this.client = null; this.evt('retour'); this.dire('retour'); this.aller('vide', 2.6); } return;
    }
  }
}
