// Vérifie chaque coup de pinceau reçu par le réseau avant de le garder ou de le renvoyer.
export const NB_ETAMPES = 16;
// Niveaux de réalisme : pièces données par la personne → outils permis sur SON t-shirt.
export const NIVEAUX = [
  { pieces: 0, nom: 'Dessin d’enfant', outils: ['cire', 'texte', 'gomme'] },
  { pieces: 10, nom: 'Bande dessinée', outils: ['cire', 'gomme', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir'] },
  { pieces: 100, nom: 'Peinture', outils: ['cire', 'gomme', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'aqua'] },
  { pieces: 500, nom: 'Réaliste', outils: ['cire', 'gomme', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'aqua', 'aero', 'doigt'] },
  { pieces: 1000, nom: 'Chef-d’œuvre', outils: ['cire', 'gomme', 'trait', 'pixel', 'remplir', 'etampe', 'texte', 'pochoir', 'aqua', 'aero', 'doigt', 'or'] }
];
// Pochoirs : réservés aux t-shirts des personnes qui donnent. Nombre permis par niveau ; le visage (photo de profil) à partir du niveau 2.
export const POCHOIRS = [0, 4, 8, 12, 12], ALIMENTS = [0, 5, 10, 14, 14], RESTOS = [0, 5, 10, 14, 14], ANIMAUX = [0, 5, 10, 14, 14]; // formes : numéros 0 à 11 ; nourriture : 12 à 25 ; restos : 26 à 39 ; animaux : 40 à 53
export const niveauPour = pieces => { let n = 0; NIVEAUX.forEach((v, i) => { if (pieces >= v.pieces) n = i; }); return n; };
const TRAITS = ['trait', 'pixel', 'gomme', 'cire', 'aqua', 'aero', 'doigt', 'or'];
const n = (v, a, b) => (Number.isFinite(v) ? Math.max(a, Math.min(b, Math.round(v * 1e4) / 1e4)) : null);
const couleur = c => (/^#[0-9a-f]{6}$/i.test(c) ? c : '#000000');
const points = p => { if (!Array.isArray(p) || !p.length || p.length % 2 || p.length > 400) return null; const r = p.map(v => n(v, -0.2, 1.2)); return r.includes(null) ? null : r; };
export function nettoie(o, niveau = 4) {
  if (!o || typeof o !== 'object') return null;
  if (o.t !== 'suite' && !NIVEAUX[niveau].outils.includes(o.t)) return null;
  if (TRAITS.includes(o.t)) { const p = points(o.p); return p && { t: o.t, c: couleur(o.c), e: n(o.e, 0.004, 0.2) ?? 0.02, p }; }
  if (o.t === 'suite') { const p = points(o.p); return p && { t: 'suite', p }; }
  if (o.t === 'pochoir' && o.i === -1) return { t: o.t, i: -1 };
  const x = n(o.x, 0, 1), y = n(o.y, 0, 1); if (x === null || y === null) return null;
  if (o.t === 'remplir') return { t: o.t, c: couleur(o.c), x, y };
  const e = n(o.e, 0.05, 0.8) ?? 0.25;
  if (o.t === 'etampe') { const i = Math.floor(o.i); return i >= 0 && i < NB_ETAMPES ? { t: o.t, i, x, y, e } : null; }
  if (o.t === 'texte') return { t: o.t, c: couleur(o.c), x, y, e, s: String(o.s || '').replace(/[\u0000-\u001f]/g, '').slice(0, 24) };
  if (o.t === 'pochoir') {
    if (o.u) return niveau >= 2 && /^\/avatar\/[a-z0-9]{1,24}$/.test(o.u) ? { t: o.t, u: o.u, x, y, e } : null;
    const i = Math.floor(o.i); return i >= 0 && (i < 12 ? i < POCHOIRS[niveau] : i < 26 ? i - 12 < ALIMENTS[niveau] : i < 40 ? i - 26 < RESTOS[niveau] : i - 40 < ANIMAUX[niveau]) ? { t: o.t, i, x, y, e } : null;
  }
  return null;
}
