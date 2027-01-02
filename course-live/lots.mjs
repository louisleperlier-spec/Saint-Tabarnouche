// Prépare les textes à enregistrer, par lots, pour voix.py : node lots.mjs dossier [filtre] [voix : tiguy, ginette ou anglais]
import { writeFileSync } from 'node:fs'; import { LIGNES as TOUT, voixDe } from './src/repliques.mjs';
const N = 18, d = process.argv[2], F = new RegExp(process.argv[3] || '.'), V = process.argv[4], LIGNES = TOUT.filter(([id]) => F.test(id) && (!V || voixDe(id) === V)); const ton = id => /^c\d|-c\d|sprint|spr$|tete|turbo|gagne|minuit|grand|grosc|tap|evo|photo|fin$|dix|allez|pousse/.test(id) ? '[shouting]' : '[excited]';
const lots = []; for (let i = 0; i < LIGNES.length; i += N) lots.push(LIGNES.slice(i, i + N)); if (lots.length > 1 && lots.at(-1).length < 5) { const x = lots.pop(); lots.at(-1).push(...x); }
writeFileSync(d + '/lots.json', JSON.stringify(lots.map(l => ({ ids: l.map(x => x[0]), textes: l.map(x => x[1]), prompt: l.map(([id, t]) => `${ton(id)} ${t.replace('BUUUUUT', 'BUUUUUUUUUUUUUUT')}`).join(' [pause]\n\n') }))));
console.log(lots.length, 'lots', lots.reduce((a, l) => a + l.reduce((b, x) => b + x[1].length, 0), 0), 'lettres');
