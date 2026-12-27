// La douane de Saint-Tabarnouche, « Dans cette ville… » : règles, sans affichage ni TikTok. Tourne dans le serveur.
// Le chat propose une loi, Louis tamponne : main droite = AUTORISÉ, main gauche = REFUSÉ.
// Un cadeau ne fait jamais passer devant et ne change jamais la décision : il décore la ville.
export const REGLES = { arrive: 1.5, attente: 25, sansCasque: 11, verdict: 3.6, rush: 30, likesRush: 100, repos: 45, effet: 16, points: 5 };
export const CADEAUX = [{ min: 1, k: 'maison' }, { min: 10, k: 'pluie' }, { min: 100, k: 'disco' }, { min: 500, k: 'feux' }, { min: 1000, k: 'statue' }];
const borne = (v, a, b) => Math.max(a, Math.min(b, v)), q = v => Math.round(v * 100) / 100;
const net = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const PRUDENCE = /https?:|www\.|\.(com|ca|net|gg)\b|@|(\d[\s.-]?){7,}|\b(suicid\w*|me tuer|tuer|viol\w*|sexe?|sexuel\w*|porno?|nudes?|drogues?|cocaine|crack|heroine|pedo\w*|les (noirs|arabes|juifs|musulmans|chinois|gais|gays|trans|femmes|immigrants?))\b/;
// « Dans cette ville, … » ou une phrase qui commence comme une règle ; sinon ce n'est qu'un message ordinaire
export function lisLoi(texte) {
  const t = String(texte).replace(/\s+/g, ' ').trim(), n = net(t); if (PRUDENCE.test(n)) return null; const m = t.match(/dans (?:cette|c['’]te|notre|ma|la) ville\s*[,:.…!-]*\s*(.*)$/i); let r = m ? m[1] : /^(on|il|ils|elle|tout le monde|tous|toutes|les|le|la|l['’]|personne|chaque|c['’]est|faut|y a|y['’]a|ya|un|une|pas de|aucun|aucune|quand|si)\b/i.test(t) || /^l['’]/i.test(t) ? t : ''; if (!m && r.split(' ').length < 4) return null;
  r = r.replace(/[.!…\s]+$/, '').trim(); if (r.length < 4) return null; r = [...r].slice(0, 90).join(''); return /^[A-ZÀ-Þ][a-zà-ÿ'’ ]/.test(r) ? r[0].toLowerCase() + r.slice(1) : r;
}
// tout message de deux mots ou plus est une demande : une loi si la phrase en est une, sinon le message tel quel (en décembre, un filtre trop strict donnait l'impression que le chat était en panne)
export function lisDemande(texte) { const loi = lisLoi(texte), t = String(texte).replace(/\s+/g, ' ').trim(); if (loi) return { texte: loi, loi: 1 }; return /\S\s+\S/.test(t) && t.length > 5 && /[a-zà-ÿ]{2}/i.test(t) && !PRUDENCE.test(net(t)) && !/^dans cette ville\W*$/i.test(t) ? { texte: [...t].slice(0, 90).join(''), loi: 0 } : null; }
export function lisAvis(texte) { const t = net(texte).trim(); return t.length > 24 ? null : /^(oui|ouais|ouin|yes|autorise\w*|accepte\w*|approuve\w*)\b/.test(t) ? 'oui' : /^(non|nah|refuse\w*|jamais|no)\b/.test(t) ? 'non' : null; }
// une loi autorisée arrive pour vrai : le mot le plus parlant de la phrase choisit l'effet dans la ville
const MOTS = [[/poutine/, 12], [/pizza/, 13], [/burger|hamburger/, 14], [/hot.?dogs?|roteux/, 15], [/beignes?|donut/, 16], [/creme glacee|cornet/, 17], [/frites?|patates?/, 18], [/gateau|cupcake/, 19], [/cafe/, 20], [/banane/, 21], [/fraise/, 22], [/crepes?|sirop|erable/, 23], [/sushi/, 24], [/castor/, 8], [/orignal|chevreuil/, 9], [/motoneige|ski-?doo/, 10], [/\bchats?\b|minou/, 40], [/chiens?|pitou/, 41], [/\bours\b/, 42], [/loups?/, 43], [/renard/, 44], [/raton/, 45], [/lapin/, 46], [/hibou/, 47], [/cochon|bacon/, 48], [/grenouille/, 49], [/panda/, 50], [/manchot|pingouin/, 51], [/baleine/, 52], [/papillon/, 53], [/sapins?|noel/, 3], [/neige|hiver|froid/, 2], [/\broi|reine|maire|couronne/, 6], [/amour|coeur|bisou|calin/, 0], [/argent|riche|dollars?|million|gratuit|or\b/, 1], [/electri|orage|eclair/, 7]];
export function effetDe(texte) {
  const t = net(texte), a = [[/dans(e|er|ent|ant)\b|musique|chant/, 'danse'], [/geants?|enorme|grands?\b|immense/, 'geant'], [/petits?\b|minuscule|nains?\b|mini\b/, 'mini'], [/vol(e|er|ent|ant)\b|gravite|flott|espace|lune/, 'vole'], [/disco|party|fetes?\b/, 'disco'], [/\bnuit|\bnoir\b|dormir|dort/, 'nuit']].find(([r]) => r.test(t)), i = MOTS.find(([r]) => r.test(t)); return { k: a ? a[1] : 'pluie', i: i ? i[1] : a ? -1 : 5 };
}
// quand personne n'attend, le maire propose ses propres lois : aucun faux spectateur
const MAIRE = ['le lundi est remplacé par un deuxième dimanche', 'tout le monde danse quand le train passe', 'les chats ont le droit de vote', 'la poutine est servie au déjeuner', 'les maisons sont géantes', 'on se déplace seulement en motoneige', 'la gravité est coupée le vendredi', 'les ratons ramassent les vidanges', 'il neige des beignes', 'le facteur est un orignal', 'personne ne dit bonjour avant son café', 'les habitants sont minuscules le matin', 'il y a un party disco à chaque coin de rue', 'les lapins dirigent la circulation'];
export const NOM_MAIRE = 'LE MAIRE';

export class Douane {
  constructor({ hasard = Math.random, registre = {}, reglages = {} } = {}) {
    this.r = { ...REGLES, ...reglages }; this.h = hasard; this.evts = []; this.t = 0; this.reg = registre; for (const [k, v] of Object.entries({ oui: 0, non: 0, lois: [], habitants: [], maisons: [], statue: '' })) registre[k] ??= v;
    this.phase = 'compte'; this.compte = 5; this.file = []; this.v = null; this.avisDe = new Map(); this.passes = new Map(); this.id = 1; this.vide = 0; this.rush = 0; this.likes = 0; this.effet = null; this.taille = 1.6; this.mains = [null, null]; this.total = 0; this.serie = 0; this.nMaire = Math.floor(hasard() * MAIRE.length); this.evt('ouvre');
  }
  evt(k, d = {}) { this.evts.push({ k: 'd-' + k, ...d }); }
  // ------------------------------------------------------------ le chat
  entre({ nom, cle, texte, avatar = '', loi = 1 }) { if (this.phase === 'fin' || !nom || !texte || this.v?.cle === cle || this.file.some(f => f.cle === cle) || this.file.length >= 30 || this.t - (this.passes.get(cle) ?? -999) < this.r.repos) return false; this.file.push({ id: this.id++, nom, cle, texte, avatar, loi }); return true; }
  retire(cle) { this.file = this.file.filter(f => f.cle !== cle); if (this.v?.cle === cle && this.v.e !== 'oui' && this.v.e !== 'non') { this.v = null; this.vide = 0; } }
  enleve(id) { this.file = this.file.filter(f => f.id !== id); if (this.v?.id === id && this.v.e !== 'oui' && this.v.e !== 'non') { this.v = null; this.vide = 0; } }
  avis(cle, a) { if (this.v?.e !== 'attend' && this.v?.e !== 'arrive') return false; this.avisDe.set(cle, a); return true; }
  comptes() { let o = 0, n = 0; for (const a of this.avisDe.values()) a === 'oui' ? o++ : n++; return [o, n]; }
  like(n) { this.likes += n; if (this.likes >= this.r.likesRush) { this.likes %= this.r.likesRush; this.rush = Math.min(90, this.rush + this.r.rush); this.evt('rush'); } }
  partage(nom) { this.evt('partage', { nom }); }
  cadeau(nom, n) {
    const k = CADEAUX.findLast(x => n >= x.min)?.k || 'maison', M = this.reg.maisons; if (nom && !M.includes(nom)) { M.push(nom); if (M.length > 14) M.shift(); } if (k === 'statue') this.reg.statue = nom;
    if (k === 'pluie') this.effet = { k: 'pluie', i: 1, t: 12, nom }; if (k === 'disco' || k === 'feux' || k === 'statue') this.effet = { k: 'disco', i: k === 'disco' ? 0 : 6, t: 18, nom }; this.evt('cadeau', { nom, c: k, n });
  }
  // ------------------------------------------------------------ les tampons
  verdict(oui, par = 'louis', main = oui ? 1 : 0) {
    const v = this.v; if (!v || v.e !== 'attend') return false; const [o, n] = this.comptes(); v.e = oui ? 'oui' : 'non'; v.t = 0; v.d = this.r.verdict * (this.rush > 0 ? 0.7 : 1); this.passes.set(v.cle, this.t); this.serie++; this.total += this.r.points * (this.rush > 0 ? 2 : 1);
    if (oui) { const e = effetDe(v.texte); this.effet = { ...e, t: this.r.effet, nom: v.nom }; this.reg.oui++; if (v.loi) this.reg.lois.push(v.texte); if (this.reg.lois.length > 8) this.reg.lois.shift(); if (!v.maire) { this.reg.habitants = this.reg.habitants.filter(x => x !== v.nom); this.reg.habitants.push(v.nom); if (this.reg.habitants.length > 14) this.reg.habitants.shift(); } }
    else { v.facon = ['catapulte', 'trappe', 'boule'][Math.floor(this.h() * 3)]; this.reg.non++; } this.evt('verdict', { oui: oui ? 1 : 0, nom: v.nom, texte: v.texte, facon: v.facon || '', par, main, o, n }); return true;
  }
  get comptoir() { return borne(this.taille * 0.62, 0.6, 1.02); }
  // la vitesse se mesure sur un dixième de seconde : deux messages reçus d'un coup ne font pas un faux coup de tampon
  bouge(tete, mains) {
    if (this.phase === 'compte') this.taille = tete[1];
    mains.forEach((m, i) => { if (!m) { this.mains[i] = null; return; } const T = this.mains[i] ||= []; T.push([this.t, m[1]]); while (T.length > 1 && this.t - T[1][0] >= 0.1) T.shift(); const a = T[0], dt = this.t - a[0]; if (dt < 0.05 || this.v?.e !== 'attend' || this.v.t < 0.4) return; const v = (m[1] - a[1]) / dt; if (v < -0.65 && m[1] < this.comptoir + 0.2 && a[1] >= this.comptoir + 0.08 && Math.abs(m[0]) < 0.36 && m[2] < -0.12 && m[2] > -0.85) this.verdict(i === 1, 'louis', i); });
  }
  fini() { if (this.phase === 'fin') { this.tFin = 0; return; } this.phase = 'fin'; this.tFin = 6; this.evt('fin', { oui: this.reg.oui, non: this.reg.non, n: this.serie }); }
  pas(dt, auto = false) {
    this.t += dt; this.rush = Math.max(0, this.rush - dt); if (this.effet && (this.effet.t -= dt) <= 0) this.effet = null;
    if (this.phase === 'compte') { const a = Math.ceil(this.compte); this.compte -= dt; if (Math.ceil(this.compte) !== a && this.compte > 0 && this.compte < 3) this.evt('compte', { n: Math.ceil(this.compte) }); if (this.compte <= 0) { this.phase = 'jeu'; this.evt('go'); } return true; }
    if (this.phase === 'fin') return (this.tFin -= dt) > 0; const v = this.v, vite = this.rush > 0;
    if (!v) { if (!this.file.length && (this.vide += dt) < 2) return true; this.vide = 0; const f = this.file.shift() || { id: this.id++, nom: NOM_MAIRE, cle: '', texte: MAIRE[this.nMaire++ % MAIRE.length], avatar: '', loi: 1, maire: 1 }; this.avisDe.clear(); this.v = { ...f, e: 'arrive', t: 0, d: this.r.arrive * (vite ? 0.6 : 1) }; this.evt('entre', { nom: f.nom, texte: f.texte }); return true; }
    v.t += dt; if (v.t < v.d) return true;
    if (v.e === 'arrive') { v.e = 'attend'; v.t = 0; v.d = auto ? this.r.sansCasque : this.r.attente * (vite ? 0.5 : 1); return true; }
    if (v.e === 'attend') { const [o, n] = this.comptes(); this.verdict(o === n ? this.h() < 0.65 : o > n, 'chat'); return true; }   // trop long : le chat décide
    this.v = null; this.vide = 0; return true;
  }
  image() {
    const v = this.v, R = this.reg; return { phase: this.phase, compte: Math.ceil(this.compte), ht: q(this.comptoir), v: v && { id: v.id, nom: v.nom, texte: v.texte, avatar: v.avatar, loi: v.loi, e: v.e, t: q(v.t), d: q(v.d), facon: v.facon || '', maire: v.maire || 0 }, avis: this.comptes(), file: this.file.slice(0, 6).map(f => [f.id, f.nom]), attente: this.file.length, oui: R.oui, non: R.non, lois: R.lois.slice(-4), habitants: R.habitants, maisons: R.maisons, statue: R.statue, rush: Math.ceil(this.rush), likes: this.likes, likesBut: this.r.likesRush, effet: this.effet && [this.effet.k, this.effet.i, Math.ceil(this.effet.t)] };
  }
  liste() { return this.file.map(f => ({ id: f.id, nom: f.nom, texte: f.texte })); }
}
