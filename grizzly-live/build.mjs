// Bâtit la page du téléphone : ../grizzly.html + ../grizzly/jeu.js + ../grizzly/jeu.css
import { build } from 'esbuild'; import { copyFile, mkdir } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici); await mkdir(f('../grizzly/'), { recursive: true });
await build({ entryPoints: ['src/page.js'], outfile: '../grizzly/jeu.js', bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici.pathname });
for (const [a, b] of [['src/page.html', '../grizzly.html'], ['src/grizzly.css', '../grizzly/jeu.css'], ['node_modules/@fontsource/londrina-solid/files/londrina-solid-latin-900-normal.woff2', '../grizzly/londrina.woff2'], ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', '../grizzly/barlow.woff2']]) await copyFile(f(a), f(b));
