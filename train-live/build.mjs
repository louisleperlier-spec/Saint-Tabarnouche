// Bâtit l'écran du Mac (public/ecran.js) et la page du téléphone (../train.html + ../train/).
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
const ici = new URL('.', import.meta.url), f = p => new URL(p, ici), lis = p => readFile(f(p), 'utf8');
const o = { bundle: true, minify: true, format: 'iife', target: ['safari16', 'chrome110'], absWorkingDir: ici.pathname };
await mkdir(f('../train/'), { recursive: true });
await Promise.all([build({ ...o, entryPoints: ['src/ecran.js'], outfile: 'public/ecran.js' }), build({ ...o, entryPoints: ['src/mobile.js'], outfile: '../train/jeu.js' }),
  ...['alfa.woff2', 'barlow.woff2'].map(x => copyFile(f('public/' + x), f('../train/' + x)))]);
await writeFile(f('../train/jeu.css'), await lis('public/ecran.css') + await lis('src/mobile.css'));
const tete = `<title>Le train en tabarnouche</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#17202b">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Train Saint-T">
<link rel="apple-touch-icon" href="train/icone-180.png">
<link rel="icon" href="train/icone-180.png">
<link rel="manifest" href="train.webmanifest">`;
let h = await lis('public/index.html');
const change = (a, b) => { if (!h.includes(a)) throw new Error('Introuvable dans index.html : ' + a); h = h.replace(a, () => b); };
change('<title>Le train en tabarnouche</title>', tete); change('initial-scale=1', 'initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover'); change('href="ecran.css"', 'href="train/jeu.css"');
change('  <nav id="demo" hidden></nav>\n', await lis('src/mobile.html')); change('<script src="ecran.js"></script>', '<script>window.TRAIN_MOBILE = true</script>\n<script src="train/jeu.js"></script>');
await writeFile(f('../train.html'), h);
