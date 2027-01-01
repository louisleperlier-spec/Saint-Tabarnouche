// « Choisir ma musique », partagé par la course et le doorman : le fichier reste dans le téléphone, et les deux jeux relisent le même.
const $ = id => document.getElementById(id);
const base = () => new Promise((ok, non) => { const r = indexedDB.open('course', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const coffre = async (mode, f) => { const d = await base(); return new Promise((ok, non) => { const r = f(d.transaction('m', mode).objectStore('m')); r.onsuccess = () => { ok(r.result); d.close(); }; r.onerror = () => non(r.error); }); };
// Coupe les silences du début et de la fin pour que la boucle colle, et règle le volume.
export async function prepare(ctx, octets, mini = 1) {
  const b = await ctx.decodeAudioData(octets.slice(0)), d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < 0.003) a++; while (z > a && Math.abs(d[z]) < 0.003) z--; if (z - a < b.sampleRate * mini) throw new Error('vide');
  let e = 0; for (let i = a; i < z; i += 50) e += d[i] * d[i]; return { b, a: a / b.sampleRate, z: z / b.sampleRate, vol: Math.min(6, 0.42 / Math.max(0.05, Math.sqrt(e / ((z - a) / 50)))) };
}
export function enBoucle(ctx, p, vers) { const g = ctx.createGain(), s = ctx.createBufferSource(); g.gain.value = p.vol; s.buffer = p.b; s.loop = true; s.loopStart = p.a; s.loopEnd = p.z; s.connect(g).connect(vers); s.start(ctx.currentTime, p.a); return s; }
// ---- les sons de dons : joués à tour de rôle à chaque cadeau, 8 secondes au plus
// Une chanson complète : on garde les 8 secondes les plus fortes, qui commencent un peu avant une montée.
function passage(p) {
  const r = p.b.sampleRate, d = p.b.getChannelData(0), q = 0.25, n = Math.floor((p.z - p.a) / q), w = Math.round(LONG / q); if (n <= w) return p; const e = []; for (let i = 0; i < n; i++) { let s = 0, k = 0; for (let j = Math.floor((p.a + i * q) * r), f = j + q * r; j < f; j += 20) { s += d[j] * d[j]; k++; } e.push(s / k); }
  let s = 0, top = -1, o = 0; for (let i = 0; i < n; i++) { s += e[i]; if (i >= w) s -= e[i - w]; if (i >= w - 1) { const a = i - w + 1, avant = a > 3 ? (e[a - 1] + e[a - 2] + e[a - 3] + e[a - 4]) / 4 : 0, v = s / w + 0.5 * Math.max(0, s / w - avant); if (v > top) { top = v; o = a; } } }
  p.a += o * q; p.z = p.a + LONG; p.vol = Math.min(6, 0.42 / Math.max(0.05, Math.sqrt(top / 1.25))); return p;
}
let sons = [], tour = 0, joue = null; const MAX = 6, LONG = 8; export const aMesSons = () => sons.length > 0;
export function sonDeDon(ctx, vers, i = tour++) {
  const s = sons[i % sons.length]; if (!s) return false; const t = ctx.currentTime, d = Math.min(LONG, s.p.z - s.p.a);
  if (joue && t < joue.fin) { if (t - joue.debut < 1.2) { tour = i; return true; } joue.g.gain.setTargetAtTime(0, t, 0.03); joue.s.stop(t + 0.15); } // une rafale de cadeaux ne fait pas de bouillie
  const g = ctx.createGain(), n = ctx.createBufferSource(); n.buffer = s.p.b; g.gain.setValueAtTime(s.p.vol, t); if (d > LONG - 0.01) { g.gain.setValueAtTime(s.p.vol, t + d - 0.5); g.gain.linearRampToValueAtTime(0.0001, t + d); } n.connect(g).connect(vers); n.start(t, s.p.a, d); joue = { s: n, g, debut: t, fin: t + d }; return true;
}
export const donJoue = ctx => !!joue && ctx.currentTime < joue.fin;
// contexte : rend le contexte audio, ouvert ; essaie : fait jouer le son numéro i.
export function brancheSons({ contexte, essaie }) {
  const garde = async () => { try { await coffre('readwrite', s => s.put(sons.map(({ nom, octets }) => ({ nom, octets })), 'sons')); return ''; } catch { return " Ton téléphone n'a pas pu les garder : remets-les la prochaine fois."; } };
  const montre = (x = '') => {
    const n = sons.length, t = (n ? `${n} son${n > 1 ? 's' : ''} de don. ${n > 1 ? 'Ils jouent à tour de rôle' : 'Il joue'} à chaque cadeau.` : 'Un son joue à chaque cadeau. Choisis-en plusieurs et ils jouent à tour de rôle.') + x; $('sons-note').textContent = t; if ($('dsons-note')) { $('dsons-note').textContent = t; $('dsons-note').hidden = !n && !x; } $('lSons').hidden = n >= MAX;
    $('sons').replaceChildren(...sons.map((s, i) => { const li = document.createElement('li'), a = document.createElement('span'), e = document.createElement('button'), r = document.createElement('button'); a.textContent = s.nom; e.textContent = 'Écouter'; e.onclick = () => { contexte(); essaie(i); }; r.textContent = 'Enlever'; r.onclick = async () => { sons = sons.filter(y => y !== s); montre(await garde()); }; li.append(a, e, r); return li; }));
  };
  const ajoute = async l => { let rate = 0; for (const { nom, octets } of l) { if (sons.length >= MAX) break; try { const p = passage(await prepare(contexte(), octets, 0.08)); p.vol = Math.min(5, p.vol * 0.8); sons.push({ nom, octets, p }); } catch (e) { console.warn(e); rate++; } } return rate; };
  $('fSons').onchange = async () => { const f = [...$('fSons').files], trop = sons.length + f.length > MAX; if (!f.length) return; contexte(); const l = await Promise.all(f.map(async x => ({ nom: x.name, octets: await x.arrayBuffer() }))); $('fSons').value = ''; const r = await ajoute(l); montre((r ? ` ${r} fichier${r > 1 ? 's ne jouent' : ' ne joue'} pas ici : essaie .mp3 ou .m4a.` : '') + (trop ? ` Maximum ${MAX} sons.` : '') + await garde()); };
  const lus = coffre('readonly', s => s.get('sons')).catch(e => { console.warn(e); return null; }); lus.then(l => { if (l?.length && !sons.length && $('dsons-note')) { $('dsons-note').hidden = false; $('dsons-note').textContent = `${l.length} son${l.length > 1 ? 's' : ''} de don déjà là : ${l.map(x => x.nom).join(', ')}`; } }); montre();
  return { reprend: async () => { const l = await lus; if (l?.length && !sons.length) { await ajoute(l); montre(); } } };
}
// reveille : ouvre le son ; choisie : après un nouveau choix ; revenue : la phrase quand on l'enlève.
export function brancheMusique({ SON, reveille, choisie, revenue }) {
  const note = (t, oui) => { $('mus-note').textContent = t; $('bMus').hidden = !oui; for (const id of ['lMus', 'dMus']) if ($(id)) $(id).textContent = oui ? 'Changer ma musique' : 'Choisir ma musique'; if ($('dmus-note')) { $('dmus-note').textContent = t; $('dmus-note').hidden = false; } };
  $('fMus').onchange = async () => { const f = $('fMus').files[0]; $('fMus').value = ''; if (!f) return; try { reveille(); const octets = await f.arrayBuffer(); await SON.maMusique(octets); choisie(); note(`Ta musique : ${f.name}`, true); try { await coffre('readwrite', s => s.put({ nom: f.name, octets }, 'musique')); } catch { note(`Ta musique : ${f.name}. Ton téléphone n'a pas pu la garder : choisis-la encore la prochaine fois.`, true); } } catch (e) { console.warn(e); note('Ce fichier ne joue pas ici. Essaie un fichier .m4a ou .mp3.', SON.aMaMusique()); } };
  $('bMus').onclick = async () => { await SON.maMusique(null); note(revenue, false); try { await coffre('readwrite', s => s.delete('musique')); } catch {} };
  const lue = coffre('readonly', s => s.get('musique')).then(m => { if (m && !SON.aMaMusique()) note(`Ta musique : ${m.nom}`, true); return m; }).catch(e => { console.warn(e); });
  return { reprend: async () => { const m = await lue; if (m && !SON.aMaMusique()) try { await SON.maMusique(m.octets); } catch (e) { console.warn(e); } } };
}
