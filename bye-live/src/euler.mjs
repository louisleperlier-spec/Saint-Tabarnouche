// Le live arrive directement dans la page par Euler Stream, sans ordi. Même connexion (même clé, même mémoire) que le doorman, la course et le train.
import { prepare, enBoucle, brancheMusique, brancheSons, sonDeDon, donJoue } from '../../course-live/src/ma-musique.js';
import { pseudo, cleUser, texteChat, DejaVus, CompteurCadeaux } from '../../train-live/tiktok.mjs';
const photo = d => { const u = d.user || d, p = u.profilePictureMedium || u.profilePicture || u.avatarThumb || {}, x = [].concat(p.urls || p.url || p.urlList || []); return String(x.find(y => /^https:/.test(y)) || ''); };
// Traduit un message d'Euler ({ messages: [{ type: 'WebcastChatMessage', data }] }) en événements simples.
export function traducteur(donne) {
  const vus = new DejaVus(), compteur = new CompteurCadeaux();
  const recu = (type, d) => {
    if (!vus.neuf(d)) return; const e = { type, user: cleUser(d), nickname: pseudo(d), avatar: photo(d) };
    if (type === 'chat') e.comment = texteChat(d); if (type === 'like') { e.likeCount = Number(d.likeCount ?? d.count) || 1; e.totalLikeCount = Number(d.totalLikeCount ?? d.total) || 0; }
    if (type === 'gift') { const g = compteur.lire(d); if (g.nouveaux <= 0) return; e.nouveaux = g.nouveaux; e.coins = g.pieces; } donne(e);
  };
  return function euler(m) {
    if (!m || typeof m !== 'object') return; if (Array.isArray(m.messages)) return m.messages.forEach(euler); const d = m.data; if (!d || typeof d !== 'object') return; const t = String(m.type || '').replace(/^Webcast/, '').replace(/Message$/, '').toLowerCase();
    if (['chat', 'gift', 'like'].includes(t)) return recu(t, d); if (t !== 'social') return; const c = String(d.common?.displayText?.key || d.event?.eventDetails?.displayType || d.displayType || ''); if (/follow/.test(c)) recu('follow', d); else if (/share/.test(c)) recu('share', d);
  };
}
const POURQUOI = { 4404: "ton live n'est pas encore commencé", 4401: 'la clé Euler est refusée', 4403: "la clé Euler n'a pas la permission", 4429: 'trop de connexions ouvertes avec cette clé (ferme les autres lives)', 4400: 'le pseudo est invalide', 4005: 'le live est terminé', 4006: 'aucun message depuis un moment', 4500: 'TikTok a coupé la connexion', 4555: 'connexion trop longue' };
export class Live {
  constructor(donne, etat) { this.euler = traducteur(donne); this.etat = etat; this.gen = 0; }
  ferme() { clearTimeout(this.minuterie); this.gen++; try { this.ws?.close(); } catch {} this.ws = null; }
  get coupe() { return !this.ws || this.ws.readyState > 1; }
  branche(cfg) {
    this.ferme(); const n = this.gen; if (!cfg.key) return this.etat('', "Pas de clé Euler : le chat TikTok n'est pas branché."); this.etat('wait', `Connexion au live de @${cfg.user}…`); let ouvertA = 0;
    const ws = this.ws = new WebSocket('wss://ws.eulerstream.com?' + new URLSearchParams({ uniqueId: cfg.user, apiKey: cfg.key })); ws.onopen = () => { if (n !== this.gen) return; ouvertA = Date.now(); this.etat('wait', 'Connecté à Euler, en attente du live…'); };
    ws.onmessage = e => { if (n !== this.gen || typeof e.data !== 'string') return; try { this.euler(JSON.parse(e.data)); this.etat('ok', `Branché au live de @${cfg.user}`); } catch (x) { console.warn(x); } };
    ws.onclose = e => { if (n !== this.gen) return; const fatal = [4400, 4401, 4403].includes(e.code), s = e.code === 4429 ? 60 : ouvertA && Date.now() - ouvertA > 20000 ? 2 : 15; this.etat(e.code === 4404 ? 'wait' : '', `Pas branché : ${POURQUOI[e.code] || `connexion perdue (${e.code})`}${fatal ? '. Vérifie plus bas.' : `. Nouvel essai dans ${s} s.`}`); if (!fatal) this.minuterie = setTimeout(() => this.branche(cfg), s * 1000); };
  }
}
Object.assign(globalThis, { Live, prepare, enBoucle, brancheMusique, brancheSons, sonDeDon, donJoue });
