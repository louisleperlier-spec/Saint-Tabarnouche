// Une seule fois : lit la partie du serveur qui tourne (ancienne version) et écrit etat.json pour la nouvelle.
import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { join, resolve } from 'node:path';
const [dossier, port = '4200'] = process.argv.slice(2), WS = createRequire(join(resolve(dossier), 'server.mjs'))('ws');
const w = new WS(`ws://localhost:${port}/?role=collegue`, { origin: `http://localhost:${port}` }), d = new Map(); let E, I, M = [];
w.on('error', e => { console.error('échec', e.message); process.exit(1); });
w.on('message', b => { const m = JSON.parse(b); if (m.type === 'dessin') d.set(m.id, { id: m.id, couleur: m.couleur, ops: m.ops, pieces: 0, fini: 0, mains: [] }); else if (m.type === 'op') { const o = d.get(m.id); if (o) { if (m.op.t === 'suite') o.ops.at(-1)?.p?.push(...m.op.p); else o.ops.push(m.op); } } else if (m.type === 'etat') E = m; else if (m.type === 'infos') I = m; else if (m.type === 'mercis') M = m.liste; });
setTimeout(() => {
  if (!E || !I || !d.has(E.dessin)) { console.error('état incomplet'); process.exit(1); }
  const jeu = { id: Math.max(...d.keys()) + 1, commandes: I.commandes.map(c => ({ cle: '', ...c })), actuelle: E.actuelle && { cle: '', ok: true, ...E.actuelle }, chrono: E.chrono, dessin: E.dessin, dessins: [...d.values()], points: E.points, niveau: E.niveau, turbo: E.turbo, livres: E.livres, mur: E.mur, noms: I.noms, robot2: I.robot, dons: [], merci: E.merci.map((n, i) => [n, 10 - i]), infosT: [], chemises: E.chemises.map(([id, s, nom]) => ({ id, s, nom, cle: '', real: 0, pieces: 0, texte: '', notes: [], vus: {} })) };
  writeFileSync(join(resolve(dossier), 'etat.json'), JSON.stringify({ quand: Date.now(), jeu, branches: I.branches, compte: I.compte, change: false, mercis: M, bloques: [] })); console.log(`gardé : ${E.livres} expédiés, ${E.points} points, ${I.commandes.length} commandes, ${d.size} dessins, cadeaux ${I.branches ? 'branchés' : 'débranchés'}, casques ${I.casques}`); process.exit(0);
}, 3500);
