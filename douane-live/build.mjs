// Bâtit ../douane/musique.js (esbuild vient de grizzly-live : npm install là-bas d'abord)
import { createRequire } from 'node:module'; const ici = new URL('.', import.meta.url).pathname, { build } = createRequire(ici + '../grizzly-live/')('esbuild');
await build({ entryPoints: ['src/musique.js'], outfile: '../douane/musique.js', bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici });
