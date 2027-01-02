// Musique et bruits enregistrés, voix du grizzly, phrase du chat lue par la voix du téléphone.
import { IDS } from './repliques.mjs'; import { prepare, enBoucle, sonDeDon, donJoue } from '../../course-live/src/ma-musique.js';
const SONS = ['rugit', 'croque', 'rote', 'renifle', 'cogne', 'porte']; let perso = null, defaut = null, piste = null, pisteDe = null, ctx, sortie, musique, bruit, S = { son: true, musique: true, voix: true, lecture: true }, tampons = {}, voixFin = 0, lit = 0;
export function regle(r) { S = r; if (ctx) { sortie.gain.value = S.son ? 0.75 : 0; musique.gain.cancelScheduledValues(0); musique.gain.value = S.musique ? 0.3 : 0; } if (!S.lecture) tais(); }
const charge = u => fetch(u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status));
export function reveille() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); sortie = ctx.createGain(); musique = ctx.createGain(); const c = ctx.createDynamicsCompressor(); sortie.connect(c); musique.connect(c); c.connect(ctx.destination); bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; regle(S);
    for (const [id, u] of [...IDS.map(i => [i, `grizzly/voix/${i}.mp3`]), ...SONS.map(i => ['~' + i, `grizzly/sons/${i}.mp3`])]) charge(u).then(b => ctx.decodeAudioData(b)).then(b => { tampons[id] = b; }).catch(e => console.warn(id, e));
    charge('grizzly/sons/musique.mp3').then(b => prepare(ctx, b)).then(p => { defaut = p; }).catch(e => console.warn('musique', e));
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {} // iPhone : la première lecture doit partir d'un toucher
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
const ok = () => ctx && ctx.state === 'running';
export function dit(id) { if (!ok() || !S.voix || !tampons[id]) return 0; tais(); const t = Math.max(ctx.currentTime, voixFin); if (t - ctx.currentTime > 1.2) return 0; const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = 1.5; s.buffer = tampons[id]; s.connect(g).connect(ctx.destination); s.start(t); voixFin = t + s.buffer.duration; return s.buffer.duration; }
export function tais() { try { speechSynthesis.cancel(); } catch {} lit = 0; }
export function lis(texte, k = 0.5) {
  if (!S.voix || !S.lecture || !('speechSynthesis' in window) || document.hidden) return; const net = texte.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim(); if (!net) return;
  const u = new SpeechSynthesisUtterance(net), v = speechSynthesis.getVoices(), ca = v.filter(x => /^fr[-_]CA/i.test(x.lang)), l = ca.length ? ca : v.filter(x => /^fr/i.test(x.lang)), c = l[Math.floor(k * 97) % Math.max(1, l.length)]; u.lang = 'fr-CA'; if (c) u.voice = c; u.pitch = 0.9 + k * 0.9; u.rate = 1.1; const n = lit = performance.now(); u.onend = u.onerror = () => { if (lit === n) lit = 0; }; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
export const parleEncore = () => lit > 0 && performance.now() - lit < 10000;
function arrete() { if (piste) { try { piste.stop(); } catch {} piste = null; } }
export async function maMusique(octets) { perso = octets ? await prepare(ctx, octets) : null; return true; }
export const aMaMusique = () => !!perso; export const contexte = () => ctx;
export function battre(fort) { if (!ok()) return; const p = S.musique ? perso || defaut : null; if (p !== pisteDe) { arrete(); pisteDe = p; if (p) piste = enBoucle(ctx, p, musique); } if (p) musique.gain.setTargetAtTime(ctx.currentTime < voixFin || parleEncore() || donJoue(ctx) ? 0.11 : fort ? 0.34 : 0.26, ctx.currentTime, 0.15); }
function note(f, t, d, vol = 0.15, type = 'triangle', glisse = 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(sortie); o.start(t); o.stop(t + d + 0.02); }
function souffle(t, d, vol, f, q = 0.8) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(sortie); s.start(t, Math.random() * 0.5); s.stop(t + d); }
const T = f => (...a) => { if (ok() && S.son) f(ctx.currentTime, ...a); }, joue = (id, vol = 1, v = 1) => T((t, apres = 0) => { const b = tampons['~' + id]; if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = v; g.gain.value = vol; s.connect(g).connect(sortie); s.start(t + apres); });
export const bruits = {
  rugit: joue('rugit', 1.1), croque: joue('croque', 1.3), rote: joue('rote', 1.2), groRot: joue('rote', 1.4, 0.78), renifle: joue('renifle', 1), cogne: joue('cogne', 1.2), porte: joue('porte', 0.8),
  pas: T(t => { note(62, t, 0.22, 0.5, 'sine', 0.6); souffle(t, 0.16, 0.3, 900, 0.5); }), oui: T(t => [523, 659, 784, 1047].forEach((f, i) => note(f, t + i * 0.08, 0.4, 0.14))), cadeau: T(t => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * 0.06, 0.4, 0.11))), arrive: T(t => { note(660, t, 0.15, 0.08); note(880, t + 0.09, 0.25, 0.08); }), geant: T(t => { for (let i = 0; i < 3; i++) { note(70, t + i * 0.45, 0.4, 0.7, 'sine', 0.5); souffle(t + i * 0.45, 0.3, 0.5, 200); } })
};
export const don = i => { if (ok() && S.son && !sonDeDon(ctx, sortie, i)) bruits.cadeau(); };
