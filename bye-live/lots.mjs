// Prépare les textes à enregistrer, par voix et par lots, pour voix.py : node lots.mjs dossier
import { readFileSync, writeFileSync } from 'node:fs';
const { SKETCHS, VOIX, V } = new Function(readFileSync(new URL('src/textes.js', import.meta.url), 'utf8') + ';return{SKETCHS,VOIX,V}')();
const par = {}; for (const [t, id] of Object.entries(VOIX)) { const m = /^s(\d+)-/.exec(id), v = m ? SKETCHS[m[1] - 1].v : V.chaud; (par[v] ||= []).push([id, t]); }
const lots = []; for (const [voix, l] of Object.entries(par)) { const n = Math.ceil(l.length / 17), q = Math.ceil(l.length / n); for (let i = 0; i < l.length; i += q) lots.push({ voix, ids: l.slice(i, i + q).map(x => x[0]), textes: l.slice(i, i + q).map(x => x[1]) }); }
lots.forEach(l => { l.prompt = l.textes.map(t => `[excited] ${t}`).join(' [pause]\n\n'); });
writeFileSync(process.argv[2] + '/lots.json', JSON.stringify(lots)); lots.forEach((l, i) => console.log(`--- ${i} ${l.voix} ${l.ids.length}\n${l.prompt}`));
