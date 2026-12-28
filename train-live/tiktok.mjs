// Traduit les messages du LIVE TikTok (formats v1, v2 et v3 du connecteur) en messages simples.
const premier = (...v) => v.find(x => x !== undefined && x !== null && x !== '');
const nombre = (...v) => Number(premier(...v) ?? 0) || 0;

const INTERDITS = /(n[i1]gg|n[eè]gre|p[eé]d[eé]|salope|pute|encul|nazi|hitler|fuck|bitch|porn|p[eé]nis|viol(eur)?\b|connard|tarlouze)/i;
export function pseudo(data = {}) {
  const u = data.user || data.sender || data.userInfo || data;
  let n = String(premier(u.nickname, u.nickName, u.displayId, u.uniqueId, u.unique_id, 'Visiteur')).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim();
  if (!n || INTERDITS.test(n)) n = 'Un villageois';
  const c = [...n];
  return c.length > 15 ? c.slice(0, 14).join('') + '…' : n;
}
export const cleUser = (data = {}) => { const u = data.user || data.sender || data; return String(premier(u.uniqueId, u.displayId, u.unique_id, u.userId, u.id, u.nickname, '?')); };
export const texteChat = d => String(premier(d.comment, d.content, d.text, ''));

// À chaque connexion, TikTok renvoie les derniers messages : on retient les numéros déjà vus. Un message sans numéro passe toujours.
export class DejaVus {
  constructor(liste = []) { this.vus = new Set(liste); }
  neuf(d) {
    const id = String(premier(d.common?.msgId, d.event?.msgId, d.msgId, d.baseMessage?.msgId) ?? ''); if (!id || id === '0') return true;
    const cle = `${id}|${premier(d.repeatCount, d.comboCount) ?? ''}|${Number(premier(d.repeatEnd, 0))}`;   // une rafale de cadeaux pourrait garder le même numéro
    if (this.vus.has(cle)) return false;
    this.vus.add(cle); if (this.vus.size > 1000) this.vus.delete(this.vus.values().next().value);
    return true;
  }
  liste() { return [...this.vus].slice(-300); }
}

// TikTok répète un cadeau « en rafale » avec un compteur qui monte : on ne compte que ce qui est nouveau.
export class CompteurCadeaux {
  constructor() { this.vus = new Map(); }
  lire(d, maintenant = Date.now()) {
    const g = d.giftDetails || d.gift || {};
    const nom = String(premier(g.giftName, g.name, d.giftName, 'Cadeau'));
    const pieces = nombre(g.diamondCount, d.diamondCount, d.extendedGiftInfo?.diamond_count);
    const id = premier(d.giftId, g.id, nom);
    const n = Math.max(1, nombre(d.repeatCount, d.comboCount, d.count));
    const groupe = [d.groupId, d.common?.groupId].map(x => String(x ?? '')).find(x => x && x !== '0') || '';
    const cle = `${cleUser(d)}|${id}|${groupe}`;
    const avant = this.vus.get(cle);
    const fini = !!Number(premier(d.repeatEnd, 0));
    const type = premier(g.giftType, g.type, d.giftType);          // 1 = cadeau à rafale
    const seul = type !== undefined && Number(type) !== 1;          // gros cadeau : un message = un envoi
    const repete = avant && n === avant.n && !fini && !groupe;      // même compte sans fin de rafale = nouvel envoi
    const suite = !seul && !repete && avant && maintenant - avant.t < 30000 && n >= avant.n;
    const nouveaux = suite ? n - avant.n : n;
    if (fini && !groupe) this.vus.delete(cle);
    else this.vus.set(cle, { n, t: maintenant });
    if (this.vus.size > 500) for (const [k, v] of this.vus) if (maintenant - v.t > 60000) this.vus.delete(k);
    return { nom: pseudo(d), cadeau: nom, pieces, nouveaux };
  }
}
