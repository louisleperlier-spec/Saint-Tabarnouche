// Tous les sons sont fabriqués ici : rien à télécharger, rien qui appartient à quelqu'un d'autre.
let ctx, sortie, bruit, muet = false, prochainPouf = 0, danseFin = 0, derniereNote = 0, rang = 0;
export function reveille() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createGain(); sortie.gain.value = 0.5; const c = ctx.createDynamicsCompressor(); sortie.connect(c); c.connect(ctx.destination);
    bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
}
export const coupe = v => { muet = v; if (sortie) sortie.gain.value = v ? 0 : 0.5; };
export const estMuet = () => muet;
const pret = () => ctx && ctx.state === 'running' && !muet;
function note(f, t, d, vol = 0.15, type = 'triangle', glisse = 0) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(sortie); o.start(t); o.stop(t + d + 0.02);
}
function souffle(t, d, vol, f, q = 0.8) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(sortie); s.start(t, Math.random() * 0.5); s.stop(t + d);
}
// Un petit reel composé pour le jeu (en ré), joué pendant la danse
const REEL = [74, 78, 81, 78, 74, 78, 81, 86, 85, 81, 78, 81, 79, 76, 73, 69, 74, 78, 81, 78, 83, 79, 76, 79, 81, 78, 76, 73, 74, 69, 74, 0];
export const sons = {
  roule(v) { if (!pret() || v < 0.3) return; const t = ctx.currentTime; if (t >= prochainPouf) { prochainPouf = t + Math.max(0.09, 1.5 / v); rang++; souffle(t, 0.13, rang % 4 ? 0.13 : 0.24, rang % 2 ? 420 : 620); } },
  tchou() { if (!pret()) return; const t = ctx.currentTime; for (const [a, d] of [[0, 0.28], [0.36, 0.75]]) { for (const f of [311, 370, 466, 554]) note(f, t + a, d, 0.07, 'sawtooth', 0.985); souffle(t + a, d, 0.1, 2400); } },
  rail() { if (!pret()) return; const t = ctx.currentTime; if (t - derniereNote < 0.07) return; derniereNote = t; note([587, 659, 740, 880, 988][Math.floor(Math.random() * 5)], t, 0.12, 0.05); souffle(t, 0.04, 0.09, 3200, 3); },
  danse(duree) { if (!pret()) return; const t0 = ctx.currentTime + 0.05; if (t0 < danseFin) return; danseFin = t0 + duree; const pas = 0.135; for (let i = 0; i * pas < duree; i++) { const n = REEL[i % 32], t = t0 + i * pas; if (n) { note(440 * 2 ** ((n - 69) / 12), t, 0.16, 0.085, 'sawtooth'); } if (i % 2 === 0) souffle(t, 0.05, 0.22, i % 4 ? 2600 : 180, 2); if (i % 8 === 0) note([73, 73, 98, 110][Math.floor(i / 8) % 4], t, 0.4, 0.2); } },
  bon() { if (!pret()) return; [523, 659, 784, 1047].forEach((f, i) => note(f, ctx.currentTime + i * 0.08, 0.3, 0.13)); },
  cadeau() { if (!pret()) return; [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, ctx.currentTime + i * 0.06, 0.4, 0.11)); },
  mauvais() { if (!pret()) return; [330, 262, 196, 131].forEach((f, i) => note(f, ctx.currentTime + i * 0.13, 0.32, 0.13, 'square', 0.9)); },
  alerte() { if (!pret()) return; const t = ctx.currentTime; note(988, t, 0.09, 0.07, 'square'); note(740, t + 0.12, 0.09, 0.07, 'square'); },
  freins() { if (!pret()) return; note(2100, ctx.currentTime, 0.9, 0.05, 'sawtooth', 0.7); souffle(ctx.currentTime, 0.9, 0.12, 4000, 4); },
  chute() { if (!pret()) return; const t = ctx.currentTime; note(700, t, 1.5, 0.14, 'triangle', 0.12); souffle(t + 1.6, 0.9, 0.5, 200, 0.5); [220, 208, 196, 147].forEach((f, i) => note(f, t + 2.6 + i * 0.32, i === 3 ? 0.9 : 0.3, 0.12, 'sawtooth')); },
  outardes() { if (!pret()) return; for (let i = 0; i < 7; i++) note(300 + (i % 2) * 90, ctx.currentTime + i * 0.17, 0.14, 0.09, 'sawtooth', 1.35); },
  boum() { if (!pret()) return; note(150, ctx.currentTime, 0.4, 0.16, 'sine', 0.3); souffle(ctx.currentTime, 0.5, 0.18, 900); }
};
