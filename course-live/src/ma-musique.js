// « Choisir ma musique », partagé par la course et le doorman : le fichier reste dans le téléphone, et les deux jeux relisent le même.
const $ = id => document.getElementById(id);
const base = () => new Promise((ok, non) => { const r = indexedDB.open('course', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const coffre = async (mode, f) => { const d = await base(); return new Promise((ok, non) => { const r = f(d.transaction('m', mode).objectStore('m')); r.onsuccess = () => { ok(r.result); d.close(); }; r.onerror = () => non(r.error); }); };
// Coupe les silences du début et de la fin pour que la boucle colle, et règle le volume.
export async function prepare(ctx, octets) {
  const b = await ctx.decodeAudioData(octets.slice(0)), d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < 0.003) a++; while (z > a && Math.abs(d[z]) < 0.003) z--; if (z - a < b.sampleRate) throw new Error('vide');
  let e = 0; for (let i = a; i < z; i += 50) e += d[i] * d[i]; return { b, a: a / b.sampleRate, z: z / b.sampleRate, vol: Math.min(6, 0.42 / Math.max(0.05, Math.sqrt(e / ((z - a) / 50)))) };
}
export function enBoucle(ctx, p, vers) { const g = ctx.createGain(), s = ctx.createBufferSource(); g.gain.value = p.vol; s.buffer = p.b; s.loop = true; s.loopStart = p.a; s.loopEnd = p.z; s.connect(g).connect(vers); s.start(ctx.currentTime, p.a); return s; }
// reveille : ouvre le son ; choisie : après un nouveau choix ; revenue : la phrase quand on l'enlève.
export function brancheMusique({ SON, reveille, choisie, revenue }) {
  const note = (t, oui) => { $('mus-note').textContent = t; $('bMus').hidden = !oui; for (const id of ['lMus', 'dMus']) if ($(id)) $(id).textContent = oui ? 'Changer ma musique' : 'Choisir ma musique'; if ($('dmus-note')) { $('dmus-note').textContent = t; $('dmus-note').hidden = false; } };
  $('fMus').onchange = async () => { const f = $('fMus').files[0]; $('fMus').value = ''; if (!f) return; try { reveille(); const octets = await f.arrayBuffer(); await SON.maMusique(octets); choisie(); note(`Ta musique : ${f.name}`, true); try { await coffre('readwrite', s => s.put({ nom: f.name, octets }, 'musique')); } catch { note(`Ta musique : ${f.name}. Ton téléphone n'a pas pu la garder : choisis-la encore la prochaine fois.`, true); } } catch (e) { console.warn(e); note('Ce fichier ne joue pas ici. Essaie un fichier .m4a ou .mp3.', SON.aMaMusique()); } };
  $('bMus').onclick = async () => { await SON.maMusique(null); note(revenue, false); try { await coffre('readwrite', s => s.delete('musique')); } catch {} };
  const lue = coffre('readonly', s => s.get('musique')).then(m => { if (m && !SON.aMaMusique()) note(`Ta musique : ${m.nom}`, true); return m; }).catch(e => { console.warn(e); });
  return { reprend: async () => { const m = await lue; if (m && !SON.aMaMusique()) try { await SON.maMusique(m.octets); } catch (e) { console.warn(e); } } };
}
