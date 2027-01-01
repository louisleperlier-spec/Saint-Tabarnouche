// Musique et bruits fabriqués ici, voix du doorman enregistrée, phrase du chat lue par la voix du téléphone.
import { IDS } from './repliques.mjs'; import { prepare, enBoucle, sonDeDon, donJoue } from '../../course-live/src/ma-musique.js';
let perso = null, piste = null, ctx, sortie, musique, bruit, S = { son: true, musique: true, voix: true, lecture: true }, tampons = {}, voixFin = 0, pas = 0, prochain = 0, fete = false, lit = 0;
export function regle(r) { S = r; if (ctx) { sortie.gain.value = S.son ? 0.55 : 0; musique.gain.cancelScheduledValues(0); musique.gain.value = S.musique ? 0.2 : 0; } if (!S.lecture) tais(); }
export function reveille() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createGain(); musique = ctx.createGain(); const c = ctx.createDynamicsCompressor(); sortie.connect(c); musique.connect(c); c.connect(ctx.destination); bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; regle(S);
    for (const id of IDS) fetch(`club/voix/${id}.mp3`).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(b => { tampons[id] = b; }).catch(() => {});
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {} // iPhone : la première lecture doit partir d'un toucher
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
const ok = () => ctx && ctx.state === 'running';
function note(f, t, d, vol = 0.15, type = 'triangle', glisse = 0, vers = sortie, coupe = 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); if (coupe) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = coupe; o.connect(b).connect(g); } else o.connect(g); g.connect(vers); o.start(t); o.stop(t + d + 0.02); }
function souffle(t, d, vol, f, q = 0.8, vers = sortie) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(vers); s.start(t, Math.random() * 0.5); s.stop(t + d); }
// ---- voix
export function dit(id) { if (!ok() || !S.voix || !tampons[id]) return 0; tais(); const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.5; s.buffer = tampons[id]; s.connect(g).connect(ctx.destination); const t = Math.max(ctx.currentTime, voixFin); if (t - ctx.currentTime > 1.2) return 0; s.start(t); voixFin = t + s.buffer.duration; return s.buffer.duration; }
export function tais() { try { speechSynthesis.cancel(); } catch {} lit = 0; }
export function lis(texte, k = 0.5) { // la phrase de la personne
  if (!S.voix || !S.lecture || !('speechSynthesis' in window) || document.hidden) return; const net = texte.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim(); if (!net) return;
  const u = new SpeechSynthesisUtterance(net), v = speechSynthesis.getVoices(), l = v.filter(x => /^fr[-_]CA/i.test(x.lang)); u.lang = 'fr-CA'; const c = (l.length ? l : v.filter(x => /^fr/i.test(x.lang)))[Math.floor(k * 97) % Math.max(1, l.length)]; if (c) u.voice = c; u.pitch = 0.8 + k * 0.8; u.rate = 1.08; const n = lit = performance.now(); u.onend = u.onerror = () => { if (lit === n) lit = 0; }; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
export const parleEncore = () => lit > 0 && performance.now() - lit < 9000;
// ---- le beat du club, étouffé dehors, plus clair quand la porte ouvre
const BASSE = [45, 45, 0, 45, 48, 0, 48, 50, 41, 41, 0, 41, 43, 0, 43, 40], RIFF = [69, 0, 72, 74, 0, 72, 69, 0, 67, 69, 0, 64, 0, 67, 0, 0], hz = n => 440 * 2 ** ((n - 69) / 12);
// La musique choisie par l'animateur joue à la place du beat, et baisse quand quelqu'un parle.
export async function maMusique(octets) { if (piste) { try { piste.stop(); } catch {} piste = null; } perso = null; prochain = 0; if (octets) perso = await prepare(ctx, octets); return true; }
export const aMaMusique = () => !!perso;
export function battre(f) { fete = f; if (!ok() || !S.musique) { prochain = 0; return; } if (perso) { piste ||= enBoucle(ctx, perso, musique); musique.gain.setTargetAtTime(ctx.currentTime < voixFin || parleEncore() || donJoue(ctx) ? 0.1 : 0.2, ctx.currentTime, 0.12); return; } const T = ctx.currentTime, d = 60 / 122 / 4; if (prochain < T) prochain = T + 0.05; while (prochain < T + 0.25) { const i = pas++, k = i % 16, m = Math.floor(i / 16) % 4, t = prochain; if (i % 4 === 0) note(150, t, 0.17, 0.9, 'sine', 0.32, musique); if (i % 4 === 2) souffle(t, 0.05, fete ? 0.5 : 0.12, 7000, 1, musique); if (i % 8 === 4) souffle(t, 0.13, fete ? 0.6 : 0.2, 1700, 0.8, musique); const b = BASSE[(k + (m > 1 ? 8 : 0)) % 16]; if (b) note(hz(b - 12), t, d * 1.6, 0.5, 'sawtooth', 0, musique, fete ? 900 : 260); if (fete && RIFF[k] && m !== 3) note(hz(RIFF[k] + (m === 1 ? 3 : 0)), t, d * 1.4, 0.22, 'square', 0, musique, 2600); prochain += d; } }
export const contexte = () => ctx;
// Un cadeau : le son choisi par l'animateur, sinon la petite fanfare.
export const don = i => { if (ok() && S.son && !sonDeDon(ctx, sortie, i)) bruits.cadeau(); };
const T = f => (...a) => { if (ok() && S.son) f(ctx.currentTime, ...a); };
export const bruits = {
  oui: T(t => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * 0.08, 0.35, 0.14))), non: T(t => { note(196, t, 0.28, 0.16, 'square', 0.9); note(147, t + 0.22, 0.5, 0.18, 'square', 0.8); }),
  coup: T(t => { note(120, t, 0.35, 0.6, 'sine', 0.3); souffle(t, 0.22, 0.6, 700); note(380, t + 0.05, 0.9, 0.16, 'triangle', 2.6); }), neige: T(t => { souffle(t, 0.4, 0.7, 320, 0.5); note(90, t, 0.25, 0.4, 'sine', 0.5); }), trappe: T(t => { souffle(t, 0.12, 0.5, 500, 2); note(900, t + 0.08, 1.1, 0.14, 'triangle', 0.12); }),
  roule: T(t => { souffle(t, 1.6, 0.5, 160, 0.6); }), cadeau: T(t => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * 0.06, 0.4, 0.11))), colere: T(t => { note(98, t, 1.3, 0.3, 'sawtooth', 0.7); note(104, t, 1.3, 0.25, 'sawtooth', 0.72); souffle(t, 0.9, 0.3, 400); }), tic: T((t, f = 880) => note(f, t, 0.12, 0.2, 'square')), toc: T(t => { souffle(t, 0.06, 0.4, 900, 2); souffle(t + 0.16, 0.06, 0.4, 900, 2); }),
  feux: T(t => { for (let i = 0; i < 6; i++) { note(500, t + i * 0.5, 0.35, 0.06, 'sine', 3); souffle(t + i * 0.5 + 0.35, 0.7, 0.4, 900, 0.4); } })
};
