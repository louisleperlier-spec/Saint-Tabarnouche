// Prépare les textes à enregistrer, par lots, pour voix.py : node lots.mjs dossier
import { writeFileSync } from 'node:fs'; import { LIGNES } from './src/repliques.mjs';
const N = 18, d = process.argv[2]; const ton = id => /gagne|minuit|grand|grosc/.test(id) ? '[shouting]' : /^c\d|sprint|tete|turbo/.test(id) ? '[shouting]' : '[excited]';
const lots = []; for (let i = 0; i < LIGNES.length; i += N) lots.push(LIGNES.slice(i, i + N)); if (lots.at(-1).length < 5) { const x = lots.pop(); lots.at(-1).push(...x); }
writeFileSync(d + '/lots.json', JSON.stringify(lots.map(l => ({ ids: l.map(x => x[0]), textes: l.map(x => x[1]), prompt: l.map(([id, t]) => `${ton(id)} ${t.replace('BUUUUUT', 'BUUUUUUUUUUUUUUT')}`).join(' [pause]\n\n') }))));
console.log(lots.length, 'lots', lots.reduce((a, l) => a + l.reduce((b, x) => b + x[1].length, 0), 0), 'lettres');
