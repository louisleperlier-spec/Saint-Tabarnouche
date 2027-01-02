// Le son : une chanson à la fois, avec l'endroit exact où elle est rendue, même quand la vitesse change.
import { prepare } from '../../course-live/src/ma-musique.js'; import { temps } from './tempo.mjs';
let ctx, musique, bruits, sable, S = { musique: true, son: true, avance: 0 }; const pretes = new Map();
export const contexte = () => ctx;
export function regle(r) { S = r; if (ctx) { musique.gain.setTargetAtTime(S.musique ? 1 : 0, ctx.currentTime, 0.05); bruits.gain.setTargetAtTime(S.son ? 0.5 : 0, ctx.currentTime, 0.05); } }
export function reveille() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }); musique = ctx.createGain(); bruits = ctx.createGain(); const c = ctx.createDynamicsCompressor(); musique.connect(c); bruits.connect(c); c.connect(ctx.destination); sable = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = sable.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; regle(S); }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
// Décode et trouve les temps. On garde deux chansons au plus : une chanson décodée pèse lourd dans un téléphone.
export function charge(id, octets) {
  if (!pretes.has(id)) { const p = (async () => { const o = await octets(), x = await prepare(ctx, o, 5), b = x.b, n = b.numberOfChannels; let d = b.getChannelData(0); if (n > 1) { const e = b.getChannelData(1), m = new Float32Array(d.length); for (let i = 0; i < m.length; i++) m[i] = (d[i] + e[i]) / 2; d = m; } const t = temps(d, b.sampleRate); if (t.t.length < 8) throw new Error('pas de rythme'); return { ...x, ...t, id }; })(); pretes.set(id, p); p.catch(() => pretes.delete(id)); }
  return pretes.get(id);
}
export function oublie(sauf) { for (const k of pretes.keys()) if (!sauf.includes(k)) pretes.delete(k); }
let J = null, taux = 1; // J : la chanson qui joue
export function joue(c) {
  const t = ctx.currentTime + 0.04; if (J) { J.g.gain.setTargetAtTime(0, t, 0.08); J.s.stop(t + 0.6); }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = c.b; s.loop = true; s.loopStart = c.a; s.loopEnd = c.z; s.playbackRate.value = taux; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.min(1.6, c.vol * 0.55), t + 0.05); s.connect(g).connect(musique); s.start(t, c.a); J = { c, s, g, t0: t, p0: c.a, tours: 0 };
}
export const chanson = () => J?.c;
const brute = t => J.p0 + (t - J.t0) * taux;
export function vitesse(v) { if (!J || Math.abs(v - taux) < 1e-4) { taux = J ? taux : v; return; } const t = Math.max(ctx.currentTime, J.t0); J.p0 = brute(t); J.t0 = t; taux = v; J.s.playbackRate.cancelScheduledValues(t); J.s.playbackRate.setValueAtTime(v, t); }
// Où on est rendu dans la chanson, telle qu'on l'ENTEND (le haut-parleur a un petit retard).
export function position() { if (!J) return 0; const r = ctx.outputLatency || ctx.baseLatency || 0; return brute(ctx.currentTime - r) + (S.avance || 0) / 1000 * taux; }
export const aFini = () => J && brute(ctx.currentTime) >= J.c.z - 0.03;
export function bis() { if (!J) return; J.p0 = brute(ctx.currentTime) - (J.c.z - J.c.a); J.t0 = ctx.currentTime; }
export function pause(oui) { if (ctx) (oui ? ctx.suspend() : ctx.resume()).catch(() => {}); }
const ok = () => ctx && ctx.state === 'running' && S.son;
function note(f, t, d, vol, type = 'triangle', glisse = 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(bruits); o.start(t); o.stop(t + d + 0.02); }
function souffle(t, d, vol, a, b) { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = sable; f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + d * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f).connect(g).connect(bruits); s.start(t, Math.random() * 0.3); s.stop(t + d); }
const B = f => () => { if (ok()) f(ctx.currentTime); };
export const SONS = { merci: B(t => [1047, 1319, 1568].forEach((f, i) => note(f, t + i * 0.055, 0.25, 0.12))), passer: B(t => souffle(t, 0.5, 0.9, 400, 5000)), vite: B(t => { note(220, t, 0.7, 0.2, 'sawtooth', 4); souffle(t, 0.7, 0.5, 300, 4000); }), garde: B(t => { note(196, t, 0.12, 0.3, 'square'); note(392, t + 0.1, 0.3, 0.3, 'square'); }), choisir: B(t => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => note(f, t + i * 0.07, 0.5, 0.16))), monde: B(t => souffle(t, 1.1, 0.5, 200, 2600)) };
