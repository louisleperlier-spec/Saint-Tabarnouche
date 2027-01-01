// Bâtit la page du téléphone : ../bye.html + ../bye/jeu.js
import { build, transform } from 'esbuild'; import { readFile, writeFile, copyFile } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici), lis = p => readFile(f('src/' + p), 'utf8');
const e = await build({ entryPoints: ['src/euler.mjs'], bundle: true, format: 'iife', write: false, absWorkingDir: ici.pathname, target: ['safari16'] });
const jeu = [e.outputFiles[0].text, ...await Promise.all(['persos.js', 'textes.js', 'orchestre.js', 'jeu.js'].map(lis))].join('\n;');
await writeFile(f('../bye/jeu.js'), (await transform(jeu, { minify: true, target: 'safari16', charset: 'utf8' })).code);
await copyFile(f('src/three.min.js'), f('../bye/three.min.js')); await copyFile(f('src/page.html'), f('../bye.html'));
