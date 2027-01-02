// Textes à enregistrer, par lots, pour voix.py : node lots.mjs dossier
import { readFileSync, writeFileSync } from 'node:fs';
const { DICTONS, DIRE } = new Function(readFileSync(new URL('src/dictons.js', import.meta.url), 'utf8') + ';return{DICTONS,DIRE}')();
const ACC = { BUCHE: 'bûche', BENIT: 'bénit', BOEUF: 'bœuf', BOEUFS: 'bœufs', OEUFS: 'œufs', COEUR: 'cœur', BATON: 'bâton', SERREE: 'serrée', EGAL: 'égal', ELEPHANT: 'éléphant', PATE: 'pâte', ANE: 'âne', PAPINEAU: 'Papineau', JACQUES: 'Jacques' };
const l = [...DICTONS.map((d, i) => ['d' + i, (d[0] + (/'$/.test(d[0]) ? '' : ' ') + (ACC[d[1]] || d[1].toLowerCase()) + '!').replace('oeuf', 'œuf')]), ...Object.entries(DIRE)];
const lots = []; for (let i = 0; i < l.length; i += 17) { const q = l.slice(i, i + 17); lots.push({ ids: q.map(x => x[0]), textes: q.map(x => x[1]) }); }
writeFileSync(process.argv[2] + '/lots.json', JSON.stringify(lots));
lots.forEach((x, i) => console.log(`--- ${i}\n` + x.textes.map(t => `[cheerful] ${t}`).join(' [pause]\n\n')));
