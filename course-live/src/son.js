// Voix du présentateur (enregistrée), foule, musique et bruits. Une seule voix à la fois : la réplique la plus importante gagne.
import { LIGNES } from './repliques.mjs';
let perso = null, piste = null, ctx, sortie, musique, foule, voix, mesure, bruit, S = { son: true, musique: true, voix: true, vol: 1 }, tampons = {}, encours = null, pas = 0, prochain = 0; const attente = [];
export function regle(r) { S = r; if (ctx) { const t = ctx.currentTime; sortie.gain.setTargetAtTime(S.son ? 0.5 : 0, t, 0.05); musique.gain.setTargetAtTime(S.musique ? 0.17 : 0, t, 0.05); voix.gain.setTargetAtTime(S.voix ? 1.35 : 0, t, 0.05); if (!S.voix) attente.length = 0; } }
const charge = id => fetch(`course/voix/${id}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).then(b => { tampons[id] = b; });
export function reveille(jeu = 'villes') {
  if (!ctx) {
    try { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch {} // iPhone : la première lecture doit partir d'un toucher
    ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor(); c.threshold.value = -14; const fin = ctx.createGain(); fin.gain.value = 0.8; c.connect(fin).connect(ctx.destination); [sortie, musique, foule, voix] = [0, 0, 0, 0].map(() => { const g = ctx.createGain(); g.connect(c); return g; }); foule.gain.value = 0; mesure = ctx.createAnalyser(); mesure.fftSize = 512; voix.connect(mesure);
    bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = bruit.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; regle(S);
    charge('foule').then(() => { const s = ctx.createBufferSource(); s.buffer = tampons.foule; s.loop = true; s.connect(foule); s.start(ctx.currentTime); }).catch(() => {});
    const ids = LIGNES.map(l => l[0]).filter(i => !/-(tete|gagne|attaque)$/.test(i)); charge('but').catch(() => {}); // les répliques générales d'abord, puis celles des équipes, 6 à la fois
    const autres = LIGNES.map(l => l[0]).filter(i => /-(tete|gagne|attaque)$/.test(i) && (jeu === 'pays') === i.startsWith('p-')), file = [...ids, ...autres]; const suite = () => { const id = file.shift(); if (id) charge(id).catch(() => {}).then(suite); }; for (let i = 0; i < 6; i++) suite();
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}
export function chargeJeu(jeu) { if (!ctx) return; for (const [id] of LIGNES) if (/-(tete|gagne|attaque)$/.test(id) && (jeu === 'pays') === id.startsWith('p-') && !tampons[id]) charge(id).catch(() => {}); }
const ok = () => ctx && ctx.state === 'running';
// rang : 5 gagnant et minuit, 4 décompte, 3 tête et gros cadeau, 2 attaque et cadeau, 1 ambiance. vie : secondes avant que la réplique soit périmée.
export function annonce(id, rang = 1, vie = 4, fin = null) {
  if (!ok() || !S.voix) return false; const t = ctx.currentTime; for (let i = attente.length - 1; i >= 0; i--) if (attente[i].rang < rang || attente[i].id === id) attente.splice(i, 1);
  if (encours && rang >= 4 && encours.rang < rang) coupe(); if (rang === 1 && (encours || attente.length)) return false; attente.push({ id, rang, meurt: t + vie, fin }); attente.sort((a, b) => b.rang - a.rang); if (attente.length > 3) attente.length = 3; return true;
}
function coupe() { if (!encours) return; const { s, g } = encours; try { g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); s.stop(ctx.currentTime + 0.15); } catch {} encours = null; }
export const tais = () => { attente.length = 0; aLire = null; taisLecture(); coupe(); };
// À appeler à chaque image : lance la prochaine réplique. Rend celle qui commence, s'il y en a une.
export function avance() {
  if (!ok()) return null; const t = ctx.currentTime; if (encours && t >= encours.finit) { encours = null; } for (let i = attente.length - 1; i >= 0; i--) if (attente[i].meurt < t) attente.splice(i, 1);
  lecture(); if (lu && attente[0]?.rang >= 4) taisLecture(); let neuf = null; if (!encours && !lu) { const i = attente.findIndex(a => tampons[a.id]); if (i >= 0) { const a = attente.splice(i, 1)[0], s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[a.id]; s.connect(g).connect(voix); s.start(t); encours = { ...a, s, g, finit: t + s.buffer.duration + 0.12 }; neuf = { id: a.id, d: s.buffer.duration, rang: a.rang }; } }
  const v = encours || lu ? 0.45 : 1; foule.gain.setTargetAtTime(S.son ? ambiance * v : 0, t, 0.15); musique.gain.setTargetAtTime(S.musique ? 0.17 * (encours || lu ? 0.55 : 1) : 0, t, 0.12); return neuf;
}
// La voix du téléphone lit ce que le présentateur invité écrit. Elle attend la fin d'une réplique enregistrée, et les répliques l'attendent.
let lu = null, aLire = null; export const lit = () => !!lu;
export function lis(texte) { if (S.voix && 'speechSynthesis' in window) aLire = { texte, t: performance.now() }; }
function lecture() {
  if (lu && performance.now() - lu > 9000) taisLecture(); if (!aLire || lu || encours) return; const { texte, t } = aLire; aLire = null; const net = texte.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').trim(); if (!net || document.hidden || performance.now() - t > 8000) return;
  const u = new SpeechSynthesisUtterance(net), v = speechSynthesis.getVoices(), c = v.find(x => /^fr[-_]CA/i.test(x.lang)) || v.find(x => /^fr/i.test(x.lang)); u.lang = 'fr-CA'; if (c) u.voice = c; u.rate = 1.12; u.pitch = 1.15; const n = lu = performance.now(); u.onend = u.onerror = () => { if (lu === n) lu = null; }; speechSynthesis.cancel(); speechSynthesis.speak(u);
}
function taisLecture() { lu = null; try { speechSynthesis.cancel(); } catch {} }
let ambiance = 0.35; export const chaleur = v => { ambiance = v; }; export const occupe = () => !!encours || !!lu || attente.length > 0;
const D = new Uint8Array(512); export function niveau() { if (!encours || !mesure) return 0; mesure.getByteTimeDomainData(D); let m = 0; for (let i = 0; i < 512; i += 4) m = Math.max(m, Math.abs(D[i] - 128)); return Math.min(1, m / 75); }
function note(f, t, d, vol = 0.15, type = 'triangle', glisse = 0, vers = sortie, coupe = 0) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (glisse) o.frequency.exponentialRampToValueAtTime(f * glisse, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); if (coupe) { const b = ctx.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = coupe; o.connect(b).connect(g); } else o.connect(g); g.connect(vers); o.start(t); o.stop(t + d + 0.02); }
function souffle(t, d, vol, f, q = 0.8, vers = sortie) { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = bruit; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(vers); s.start(t, Math.random() * 0.4); s.stop(t + d); }
// ---- fanfare de stade : grosse caisse, claquements, basse, orgue d'aréna ; plus vite au sprint
const hz = n => 440 * 2 ** ((n - 69) / 12), ACC = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [55, 60, 64]], [43, [55, 59, 62]]], ORG = [0, 1, 2, 1, 2, 1, 0, 1], MEL = [76, 0, 76, 74, 72, 0, 74, 0, 72, 0, 69, 0, 72, 74, 0, 0];
// La musique choisie par l'animateur : elle reste dans son téléphone et joue en boucle à la place de la fanfare.
export async function maMusique(octets) {
  if (piste) { try { piste.stop(); } catch {} piste = null; } perso = null; if (!octets) return true; const b = await ctx.decodeAudioData(octets.slice(0)), d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < 0.003) a++; while (z > a && Math.abs(d[z]) < 0.003) z--; if (z - a < b.sampleRate) throw new Error('vide');
  let e = 0; for (let i = a; i < z; i += 50) e += d[i] * d[i]; perso = { b, a: a / b.sampleRate, z: z / b.sampleRate, vol: Math.min(6, 0.42 / Math.max(0.05, Math.sqrt(e / ((z - a) / 50)))) }; return true;
}
export const aMaMusique = () => !!perso;
export function battre(sprint, fete) { if (!ok() || !S.musique) { prochain = 0; return; } if (perso) { if (!piste) { const g = ctx.createGain(); g.gain.value = perso.vol; piste = ctx.createBufferSource(); piste.buffer = perso.b; piste.loop = true; piste.loopStart = perso.a; piste.loopEnd = perso.z; piste.connect(g).connect(musique); piste.start(ctx.currentTime, perso.a); } return; } const T = ctx.currentTime, d = 60 / (sprint ? 152 : 128) / 4; if (prochain < T) prochain = T + 0.05; while (prochain < T + 0.25) { const i = pas++, k = i % 16, m = Math.floor(i / 16) % 4, t = prochain, [b, a] = ACC[m]; if (k % 4 === 0) note(140, t, 0.18, 0.9, 'sine', 0.35, musique); if (k === 4 || k === 12) souffle(t, 0.14, 0.75, 1600, 0.8, musique); if (k % 2) souffle(t, 0.04, 0.22, 8000, 1, musique); if (k % 4 === 2 || k % 8 === 7) note(hz(b), t, d * 1.7, 0.55, 'sawtooth', 0, musique, 500); if (k % 2 === 0) note(hz(a[ORG[k / 2]] + (sprint ? 12 : 0)), t, d * 1.5, 0.16, 'square', 0, musique, 2200); if ((sprint || fete || Math.floor(i / 64) % 2) && MEL[k]) note(hz(MEL[k] + [0, 0, 3, 2][m] - (m === 1 ? 3 : 0)), t, d * 1.8, 0.17, 'sawtooth', 0, musique, 2800); prochain += d; } }
const T = f => (...a) => { if (ok() && S.son) f(ctx.currentTime, ...a); };
export const bruits = {
  // un petit bruit de fond pour chaque activité, appelé aux deux secondes
  activite: T((t, id, vite) => { if (id === 'skidoo') { note(58, t, 2.1, 0.09, 'sawtooth', vite ? 1.5 : 1.25, sortie, 420); note(87, t, 2.1, 0.05, 'square', vite ? 1.5 : 1.2, sortie, 500); } else if (id === 'snow' || id === 'ski') { souffle(t, 0.7, 0.16, 3200, 0.5); souffle(t + 1, 0.8, 0.13, 2600, 0.5); } else if (id === 'surf') { souffle(t, 2.4, 0.3, 480, 0.4); } else if (id === 'tob') souffle(t, 1.9, 0.18, 900, 0.5); else if (id === 'foot') for (const a of [0, 0.7, 1.3]) note(170, t + a, 0.09, 0.2, 'sine', 0.5); }), frappe: T(t => { note(190, t, 0.16, 0.6, 'sine', 0.35); souffle(t, 0.09, 0.4, 1500); }),
  sifflet: T(t => { for (const [a, l] of [[0, 0.16], [0.22, 0.55]]) for (let i = 0; i < 3; i++) note([2350, 2480, 2900][i], t + a, l, 0.09, 'square', 1.01); }), coin: T((t, n = 0) => note(880 * 2 ** ((n % 5) * 2 / 12), t, 0.12, 0.07)), rejoint: T(t => [523, 784].forEach((f, i) => note(f, t + i * 0.07, 0.2, 0.09))),
  cadeau: T(t => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => note(f, t + i * 0.06, 0.4, 0.11))), turbo: T(t => { souffle(t, 0.9, 0.6, 600, 0.6); note(140, t, 0.8, 0.25, 'sawtooth', 4, sortie, 1800); }), tic: T((t, f = 880) => note(f, t, 0.12, 0.18, 'square')),
  corne: T(t => { for (const f of [233, 294, 349]) note(f, t, 1.6, 0.16, 'sawtooth', 1, sortie, 1500); }), tete: T(t => [659, 880].forEach((f, i) => note(f, t + i * 0.09, 0.3, 0.12, 'square', 0, sortie, 2600))), feux: T(t => { for (let i = 0; i < 6; i++) { note(500, t + i * 0.5, 0.35, 0.06, 'sine', 3); souffle(t + i * 0.5 + 0.35, 0.7, 0.4, 900, 0.4); } })
};
