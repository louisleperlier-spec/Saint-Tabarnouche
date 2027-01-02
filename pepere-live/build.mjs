// Bâtit la page du téléphone : ../pepere.html + ../pepere/jeu.js. Persos, orchestre, branchement TikTok, three.js et sons viennent du Bye bye.
import { build, transform } from 'esbuild'; import { readFile, writeFile, copyFile, mkdir } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici), lis = p => readFile(f(p), 'utf8'); await mkdir(f('../pepere/'), { recursive: true });
const e = await build({ entryPoints: ['../bye-live/src/euler.mjs'], bundle: true, format: 'iife', write: false, absWorkingDir: ici.pathname, target: ['safari16'] });
const jeu = [e.outputFiles[0].text, ...await Promise.all(['../bye-live/src/persos.js', '../bye-live/src/orchestre.js', 'src/dictons.js', 'src/regles.js', 'src/cabane.js', 'src/jeu.js'].map(lis))].join('\n;');
await writeFile(f('../pepere/jeu.js'), (await transform(jeu, { minify: true, target: 'safari16', charset: 'utf8' })).code); await copyFile(f('src/page.html'), f('../pepere.html'));
