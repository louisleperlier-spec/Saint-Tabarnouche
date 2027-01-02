// Prépare les textes à enregistrer par lots, pour voix.py : node lots.mjs dossier
import { writeFileSync } from 'node:fs'; import { REPLIQUES, IDS } from './src/repliques.mjs';
const lots = [], n = Math.ceil(IDS.length / 16); for (let i = 0; i < n; i++) { const ids = IDS.slice(i * 16, i * 16 + 16); lots.push({ ids, textes: ids.map(x => REPLIQUES[x].texte) }); }
lots.forEach((l, i) => { l.prompt = l.textes.map(t => `[menacing] ${t}`).join(' [pause]\n\n'); console.log(`--- ${i}\n${l.prompt}`); }); writeFileSync(process.argv[2] + '/lots.json', JSON.stringify(lots));
