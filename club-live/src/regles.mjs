// Les règles du doorman : la file, le verdict, l'humeur, les cadeaux. Aucun affichage ici.
import { REPLIQUES } from './repliques.mjs';

export const REGLAGES = {
  PARLE_MIN: 2.4, PARLE_MAX: 6.5, JUGE: 1.5, OUI: 4.2, NON: 4.0, ATTENTE_MANUEL: 25,
  CHANCE: 0.58,            // chance de base de rentrer
  COUPS: 25,               // coups de panache avant les portes ouvertes
  PORTES: 60, MINUIT: 180, // secondes
  ENTRER_ENSEIGNE: 5, GARANTIE: 30, MOIS: 100, BOSS: 1000, BOSS_DUREE: 300,
  FILE_MAX: 200, LONGUEUR: 70
};
const THEMES = [
  ['mechant', /\b(con|conne|cave|niaiseu[xs]e?|épais|epais|laid|laide|gros tas|ta gueule|ferme la|ferme-la|moche|nul|nulle|poche|tasse[ -]toi|bouge)\b/i, -0.4],
  ['an', /(bonne ann[ée]e|nouvel(le)? an|nouvelle ann[ée]e|2027|minuit|r[ée]veillon|jour de l'?an)/i, 0.15],
  ['bouffe', /(poutine|pizza|bouffe|manger|g[âa]teau|tarte|tourti[èe]re|chips|roteux|hot[ -]?dog|sirop|fromage|macaroni|pogo|beigne|faim|bonbon|chocolat|biscuit|kraft)/i, 0.12],
  ['argent', /(argent|piasses?|\$|dollars?|riche|million|pay(e|er|é)\b|cash|billet|vip)/i, -0.08],
  ['seul', /\b(seule?s?|ennuie|ennuyé|personne m)/i, 0.1],
  ['danse', /(dans(e|er|es|eur|euse)|swing|gigue|dj\b|musique|chant(e|er))/i, 0.1],
  ['amour', /(je t'?aime|j't'?aime|amour|crush|blonde|copine|copain|c[œo]e?ur|bisous?|\bbecs?\b|❤|💕|😍)/i, 0.05],
  ['hockey', /(hockey|canadiens?\b|habs|patins?|gardien|but\b|s[ée]rie)/i, 0.1],
  ['jeu', /(roblox|minecraft|fortnite|gta|jeux?\b|jou(e|er|eur)|manette|gamer|console)/i, 0.05],
  ['froid', /(froid|fret(te)?\b|gel(é|e|er)|neige|hiver|tuque|mitaine|tremp)/i, 0.08],
  ['ami', /(amie?s?\b|chums?\b|gang|famille|fr[èe]re|s[œo]e?ur|cousine?|m[èe]re|p[èe]re|m[ée]m[ée])/i, 0.05],
  ['poli', /(s'?il (te|vous) pla[îi]t|\bsvp\b|stp+\b|merci|bonsoir|bonjour|monsieur|please)/i, 0.12]
];
// Une phrase qui contient ça ne monte jamais à l'écran et n'est jamais lue.
const INTERDITS = /(n[i1]gg|n[eè]gre|\bp[eé]d[eé]s?\b|tapette|tarlouze|gouine|salope|\bput(e|ain)s?\b|encul|nazi|hitler|swastik|fuck|bitch|porn|p[eé]nis|vagin|\bbites?\b|\bsexe?\b|\bnud(e|es)\b|\bviol(er|eur|é)?\b|connard|suicid|me tuer|te tuer|terroris|\bkkk\b|https?:|www\.|\.com\b|\b\d{3}[ .-]?\d{3}[ .-]?\d{4}\b)/i;
export const permis = t => !INTERDITS.test(t) && !INTERDITS.test(t.replace(/[\s._*-]+/g, '').replace(/https?:/g, ''));
export function nettoie(t) {
  const s = String(t || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/(.)\1{4,}/gu, '$1$1$1').replace(/\s+/g, ' ').trim(), c = [...s];
  return c.length > REGLAGES.LONGUEUR ? c.slice(0, REGLAGES.LONGUEUR - 1).join('') + '…' : s;
}
export const theme = t => THEMES.find(x => x[1].test(t))?.[0] || 'gen';
const OUI = /^\W*(oui|ouais|ok|yes|rentre|entre|go|1)\b/i, NON = /^\W*(non|nope|no|dehors|recal[ée]|2)\b/i;

export class Club {
  constructor({ hasard = Math.random, reprise = null } = {}) {
    this.hasard = hasard; this.phase = 'vide'; this.t = 0; this.d = 0; this.client = null; this.file = []; this.evts = []; this.dernier = {};
    this.entres = 0; this.recales = 0; this.agacement = 15; this.coups = 0; this.portes = 0; this.enseigne = ''; this.mois = null; this.boss = null;
    this.refus = new Map(); this.vus = new Map(); this.manuel = false; this.cadeaux = true; this.pause = false; this.retient = () => false; this.horloge = 0; this.colereDue = false; this.attente = 6; this.no = 0;
    if (reprise) for (const k of ['file', 'entres', 'recales', 'agacement', 'coups', 'enseigne', 'mois']) if (reprise[k] !== undefined) this[k] = reprise[k];
  }
  sauve() { const { file, entres, recales, agacement, coups, enseigne, mois } = this; return { file: this.client && !this.phase.startsWith('verdict') ? [this.client, ...file] : file, entres, recales, agacement, coups, enseigne, mois }; }
  evt(type, x = {}) { this.evts.push({ type, ...x }); if (this.evts.length > 60) this.evts.shift(); }
  choix(l) { return l[Math.floor(this.hasard() * l.length) % l.length]; }
  aller(p, d) { this.phase = p; this.t = 0; this.d = d; }
  dire(id) { this.dernier[id.replace(/\d$/, '')] = id; this.evt('replique', { id }); return REPLIQUES[id].d; }
  varie(l) { const k = l[0].replace(/\d$/, ''), r = l.filter(x => x !== this.dernier[k]); return this.choix(r.length ? r : l); }

  // ---- ce qui arrive du live
  range() { this.file.sort((a, b) => b.prio - a.prio || a.no - b.no); }
  ajoute(p) { if (this.file.length >= REGLAGES.FILE_MAX) { if (!p.prio) return null; this.file.pop(); } const x = { prio: 0, no: this.no++, ...p }; this.file.push(x); this.range(); return x; }
  chat(cle, nom, texte, photo = '') {
    const s = nettoie(texte), b = this.boss;
    if (b && b.cle === cle && ['parle', 'juge'].includes(this.phase) && (OUI.test(s) || NON.test(s))) { b.vote = OUI.test(s); return 'boss'; }
    if ([...s].filter(c => /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(c)).length < 2 || !permis(s)) return null;
    if (this.client?.cle === cle) return null;
    const deja = this.file.find(x => x.cle === cle); if (deja) { deja.texte = s; return 'change'; }
    if (this.horloge - (this.vus.get(cle) ?? -99) < 15) return null;
    return this.ajoute({ cle, nom, texte: s, photo }) ? 'file' : null;
  }
  jaime(n = 1) { this.agacement = Math.max(0, this.agacement - Math.min(n, 60) * (this.phase === 'colere' ? 0.25 : 0.1)); }
  abonne(cle, nom, photo = '') {
    const x = this.file.find(f => f.cle === cle); if (x) { x.prio = Math.max(x.prio, 1); x.abonne = true; this.range(); } else if (this.client?.cle !== cle) this.ajoute({ cle, nom, texte: "Je viens de m'abonner !", photo, prio: 1, abonne: true });
    this.evt('abonne', { nom });
  }
  partage(cle, nom) { this.agacement = Math.max(0, this.agacement - 5); this.evt('partage', { nom }); }
  cadeau(cle, nom, pieces, n = 1, photo = '') {
    if (!this.cadeaux) return; const v = Math.max(1, pieces * n), garanti = v >= REGLAGES.GARANTIE;
    this.agacement = Math.max(0, this.agacement - 6);
    if (this.client?.cle === cle && !this.phase.startsWith('verdict')) { this.client.cadeau = true; this.client.pieces = (this.client.pieces || 0) + v; if (garanti) this.client.garanti = true; }
    else { let x = this.file.find(f => f.cle === cle); if (!x) x = this.ajoute({ cle, nom, texte: "J'ai un cadeau pour toé !", photo, prio: 2 }); x.prio = Math.max(2, x.prio) + v; x.cadeau = true; x.pieces = (x.pieces || 0) + v; x.garanti ||= garanti; this.range(); }
    if (v >= REGLAGES.ENTRER_ENSEIGNE) this.enseigne = nom;
    if (v >= REGLAGES.MOIS) this.mois = { cle, nom, photo };
    if (v >= REGLAGES.BOSS) { const reste = this.boss?.cle === cle ? this.boss.reste : 0; this.boss = { cle, nom, reste: reste + REGLAGES.BOSS_DUREE, vote: null }; }
    this.evt('cadeau', { nom, v, effet: v >= REGLAGES.BOSS ? 'boss' : v >= REGLAGES.MOIS ? 'mois' : garanti ? 'garantie' : v >= REGLAGES.ENTRER_ENSEIGNE ? 'enseigne' : 'devant' });
  }
  decide(oui) { if (['parle', 'juge'].includes(this.phase)) this.verdictForce = oui; }
  ouvre(s) { this.portes = Math.max(this.portes, s); this.evt('portes', { s }); if (this.phase === 'colere') this.aller('vide', 0); this.agacement = Math.min(this.agacement, 20); }
  minuit() { this.evt('minuit'); this.ouvre(REGLAGES.MINUIT); }
  retire(cle) { this.file = this.file.filter(x => x.cle !== cle); if (this.client?.cle === cle && !this.phase.startsWith('verdict')) { this.client = null; this.evt('efface'); this.aller('vide', 0.4); } if (this.mois && this.mois.cle === cle) this.mois = null; }
  calme() { this.cadeaux = !this.cadeaux; if (!this.cadeaux) this.boss = null; }

  chance(c) { const p = REGLAGES.CHANCE + (THEMES.find(x => x[0] === theme(c.texte))?.[2] || 0) + (c.abonne ? 0.12 : 0) + (c.cadeau ? 0.2 : 0) + 0.15 * (this.refus.get(c.cle) || 0) - this.agacement / 500; return Math.min(0.95, Math.max(0.08, p)); }
  repond(oui) {
    const c = this.client, th = theme(c.texte); c.oui = oui; if (c.garanti && oui) return this.dire('garantie');
    let l = oui ? [`${th}_o`] : th === 'mechant' ? ['mechant_n1', 'mechant_n2'] : [`${th}_n`]; const gen = oui ? ['gen_o1', 'gen_o2', 'gen_o3', 'gen_o4', 'gen_o5'] : ['gen_n1', 'gen_n2', 'gen_n3', 'gen_n4', 'gen_n5', 'gen_n6'];
    if (!REPLIQUES[l[0]] || (l.length === 1 && this.dernier[l[0]] && this.horloge - (this.dites?.[l[0]] ?? -999) < 60)) l = gen;
    const id = this.varie(l); (this.dites ||= {})[id] = this.horloge; return this.dire(id);
  }
  tranche() {
    const c = this.client; c.dehors = undefined;
    if (c.oui) { this.entres++; this.refus.delete(c.cle); this.agacement = Math.max(0, this.agacement - 4); this.aller('verdict-oui', this.portes ? 2 : REGLAGES.OUI); this.evt('entre', { nom: c.nom }); }
    else {
      this.recales++; this.refus.set(c.cle, (this.refus.get(c.cle) || 0) + 1); this.agacement = Math.min(100, this.agacement + 6); const h = this.hasard(); c.dehors = h < 0.7 ? 'panache' : h < 0.85 ? 'boule' : 'trappe';
      if (c.dehors === 'panache') this.coups++; this.aller('verdict-non', REGLAGES.NON); this.evt('recale', { nom: c.nom, comment: c.dehors });
    }
    this.vus.set(c.cle, this.horloge); if (this.vus.size > 1500) this.vus.delete(this.vus.keys().next().value);
  }
  pas(dt) {
    if (this.pause) return; this.t += dt; this.horloge += dt;
    if (this.portes > 0) { this.portes = Math.max(0, this.portes - dt); if (!this.portes) this.evt('portes-fin'); }
    if (this.boss) { this.boss.reste -= dt; if (this.boss.reste <= 0) { this.evt('boss-fin', { nom: this.boss.nom }); this.boss = null; } }
    if (this.phase !== 'colere' && !this.portes && (this.client || this.file.length)) this.agacement = Math.min(100, this.agacement + 0.35 * dt);
    const c = this.client, vite = this.file.length > 8 ? 0.75 : 1;
    switch (this.phase) {
      case 'vide':
        if (this.t < this.d) return;
        if (this.coups >= REGLAGES.COUPS) { this.coups = 0; this.ouvre(REGLAGES.PORTES); }
        if (this.agacement >= 100 && !this.portes) { this.aller('colere', 25); this.dire('colere'); this.evt('colere'); return; }
        if (this.file.length) { this.client = this.file.shift(); this.verdictForce = null; if (this.boss) this.boss.vote = null; this.attente = 12; this.aller('arrive', this.portes ? 0.9 : 1.5 * vite); this.evt('arrive', { client: this.client }); return; }
        this.attente -= dt; if (this.attente <= 0) { this.attente = 45; this.dire(this.varie(['attente1', 'attente2'])); }
        return;
      case 'arrive':
        if (this.t < this.d) return;
        if (this.portes) { c.oui = true; return this.tranche(); }
        this.aller('parle', Math.min(REGLAGES.PARLE_MAX, Math.max(REGLAGES.PARLE_MIN, 1.5 + c.texte.length * 0.055)) * vite); this.evt('parle', { client: c }); return;
      case 'parle': if (this.t < this.d || (this.t < 10 && this.retient())) return; this.aller('juge', REGLAGES.JUGE * vite); this.evt('juge'); return;
      case 'juge': {
        if (this.t < this.d) return; let v = this.verdictForce ?? (c.garanti || this.portes ? true : this.boss?.vote ?? null);
        if (v === null) { if (this.manuel && this.t < REGLAGES.ATTENTE_MANUEL) return; if (this.boss && this.t < 8) return; v = this.hasard() < this.chance(c); }
        this.aller('reponse', Math.max(1.1, this.repond(v) * 0.85)); return;
      }
      case 'reponse': if (this.t >= this.d) this.tranche(); return;
      case 'verdict-oui': case 'verdict-non': if (this.t >= this.d) { this.client = null; this.aller('vide', this.portes ? 0.1 : 0.5); } return;
      case 'colere': this.agacement = Math.max(0, this.agacement - 2.6 * dt); if (this.agacement <= 40 || this.t >= this.d) { this.agacement = Math.min(this.agacement, 40); this.evt('calme'); this.dire('calme'); this.aller('vide', 1.8); } return;
    }
  }
}
