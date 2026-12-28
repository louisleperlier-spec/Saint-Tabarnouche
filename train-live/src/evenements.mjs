// Ce qui arrive du live → le jeu. Sert au serveur du Mac et à la page du téléphone.
import { pseudo, cleUser, texteChat, DejaVus, CompteurCadeaux } from '../tiktok.mjs';

export class Live {
  constructor(jeu, { note = () => {} } = {}) { this.jeu = jeu; this.note = note; this.bloques = new Set(); this.cadeauxActifs = true; this.compteur = new CompteurCadeaux(); this.vus = new DejaVus(); }
  recu(type, d) {
    if (!this.vus.neuf(d)) return;
    const jeu = this.jeu, cle = cleUser(d), nom = pseudo(d); if (this.bloques.has(cle)) return;
    if (type === 'chat') jeu.chat(cle, nom, texteChat(d));
    if (type === 'like') jeu.jaime(cle, nom, Number(d.likeCount ?? d.count) || 1);
    if (type === 'follow') { jeu.abonne(cle, nom); this.note(`💙 ${nom} s'est abonné`); }
    if (type === 'share') { jeu.partage(cle, nom); this.note(`↗️ ${nom} a partagé`); }
    if (type === 'gift') { const g = this.compteur.lire(d); if (g.nouveaux < 1) return; this.note(`🎁 ${nom} : ${g.cadeau} x${g.nouveaux} (${g.pieces} pièce${g.pieces > 1 ? 's' : ''} chacun)`); if (this.cadeauxActifs) jeu.cadeau(cle, nom, g.pieces, g.nouveaux); }
  }
  // Messages d'Euler Stream : { messages: [{ type: 'WebcastChatMessage', data }] }
  euler(m) {
    if (!m || typeof m !== 'object') return;
    if (Array.isArray(m.messages)) { for (const x of m.messages) this.euler(x); return; }
    const d = m.data; if (!d || typeof d !== 'object') return;
    const t = String(m.type || '').replace(/^Webcast/, '').replace(/Message$/, '').toLowerCase();
    if (t === 'chat' || t === 'gift' || t === 'like') return this.recu(t, d);
    if (t !== 'social') return;
    const cle = String(d.common?.displayText?.key || d.event?.eventDetails?.displayType || d.displayType || '');
    if (/follow/.test(cle)) this.recu('follow', d); else if (/share/.test(cle)) this.recu('share', d);
  }
  calme() { this.jeu.calme = !this.jeu.calme; this.cadeauxActifs = !this.jeu.calme; }
  bloque(id) {
    const j = this.jeu, w = [...j.wagons, ...j.toits].find(x => x.id === id); if (!w) return;
    this.bloques.add(w.cle); j.wagons = j.wagons.filter(x => x.cle !== w.cle); j.toits = j.toits.filter(x => x.cle !== w.cle); j.poseurs.delete(w.cle); if (j.roi?.cle === w.cle) j.roi = null;
  }
}
