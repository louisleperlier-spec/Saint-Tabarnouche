// Bâtit la page du téléphone : ../course.html + ../course/jeu.js + ../course/jeu.css
import { build } from 'esbuild'; import { copyFile, mkdir } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici); await mkdir(f('../course/'), { recursive: true });
await build({ entryPoints: ['src/page.js'], outfile: '../course/jeu.js', bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici.pathname });
for (const [a, b] of [['src/page.html', '../course.html'], ['src/course.css', '../course/jeu.css'], ['node_modules/@fontsource/bowlby-one/files/bowlby-one-latin-400-normal.woff2', '../course/bowlby.woff2'], ['node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-700-normal.woff2', '../course/barlow.woff2']]) await copyFile(f(a), f(b));
