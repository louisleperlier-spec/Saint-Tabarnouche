// La musique de la douane : une toune originale en boucle, ou « Choisir ma musique » (le même fichier que la course, le doorman et le grizzly, gardé dans le téléphone).
import { prepare, enBoucle, brancheMusique } from '../../course-live/src/ma-musique.js';
let ctx, gain, perso = null, defaut = null, piste = null, jouee = null, oui = true, parti = false, baisse = () => false;
function reveille() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
    fetch('douane/sons/musique.mp3').then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => prepare(ctx, b)).then(p => { defaut = p; }).catch(e => console.warn('musique', e));
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
function bat() {
  if (!parti || !ctx || ctx.state !== 'running') return; const p = oui ? perso || defaut : null;
  if (p !== jouee) { try { piste?.stop(); } catch {} piste = null; jouee = p; if (p) piste = enBoucle(ctx, p, gain); }
  if (p) gain.gain.setTargetAtTime(baisse() ? 0.07 : 0.24, ctx.currentTime, 0.15); // la voix du douanier et le son de don passent par-dessus
}
setInterval(bat, 150);
const SON = { maMusique: async o => { perso = o ? await prepare(ctx, o) : null; }, aMaMusique: () => !!perso };
// oui : musique allumée au départ ; baisse : vrai quand une voix ou un don joue ; change : après un nouveau choix.
window.MUSIQUE = {
  branche(o) { oui = o.oui; baisse = o.baisse; const m = brancheMusique({ SON, reveille, choisie: () => { oui = true; o.change(); }, revenue: 'La musique de la douane est revenue.' }); this.part = () => { parti = true; reveille(); m.reprend(); }; },
  get oui() { return oui; }, set oui(v) { oui = v; reveille(); bat(); }, reveille: () => { if (parti) reveille(); },
  get etat() { return { ctx: ctx?.state, joue: !!piste, perso: !!perso, vol: gain?.gain.value }; }
};
document.addEventListener('visibilitychange', () => { if (!ctx || !parti) return; if (document.hidden) ctx.suspend(); else reveille(); });
