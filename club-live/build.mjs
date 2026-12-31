// Bâtit la page du téléphone : ../club.html + ../club/jeu.js + ../club/jeu.css
import { build } from 'esbuild'; import { copyFile, mkdir } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici); await mkdir(f('../club/'), { recursive: true });
await build({ entryPoints: ['src/page.js'], outfile: '../club/jeu.js', bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici.pathname });
for (const [a, b] of [['src/page.html', '../club.html'], ['src/club.css', '../club/jeu.css'], ['node_modules/@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2', '../club/bowlby.woff2'], ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', '../club/barlow.woff2']]) await copyFile(f(a), f(b));
