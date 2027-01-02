// Bâtit la page du téléphone : ../pieds.html + ../pieds/jeu.js + ../pieds/jeu.css
import { build } from 'esbuild'; import { copyFile, mkdir } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici); await mkdir(f('../pieds/'), { recursive: true });
await build({ entryPoints: ['src/page.js'], outfile: '../pieds/jeu.js', bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici.pathname, nodePaths: [f('node_modules').pathname] });
for (const [a, b] of [['src/page.html', '../pieds.html'], ['src/pieds.css', '../pieds/jeu.css'], ['node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff2', '../pieds/titan.woff2'], ['node_modules/@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2', '../pieds/baloo.woff2']]) await copyFile(f(a), f(b));
