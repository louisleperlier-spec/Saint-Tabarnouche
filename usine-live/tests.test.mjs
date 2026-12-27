import test from 'node:test';
import assert from 'node:assert/strict';
import { Usine, lisCommande } from './usine.mjs';
import { lisDecor, Mission, effetsDe, lisCamp } from './moto.mjs';
import { lisLoi, lisAvis, effetDe, lisDemande } from './douane.mjs';
import { Sport, lisSport } from './sports.mjs';
import { CompteurCadeaux, DejaVus } from './tiktok.mjs';
import { nettoie } from './dessin-regles.mjs';
const avance = (u, s) => { const e = []; for (let i = 0; i < s * 30; i++) { u.pas(1 / 30); e.push(...u.image().evts); } return e; };

test('le chat : ce qui est une commande et ce qui ne l’est pas', () => {
  const l = lisCommande;
  assert.match(l('Je veux que tu crées un t-shirt avec un castor en skidoo').texte, /^un castor en skidoo$/);
  assert.match(l('fais un tshirt de mon chat').texte, /mon chat/); assert.match(l('T-SHIRT : poutine géante').texte, /poutine/);
  assert.equal(l('crée un t-shirt de ma photo de profil').type, 'profil'); assert.equal(l('ma photo de profil stp').type, 'profil');
  assert.equal(l('fais moi un chandail').texte, 'Surprise !');
  for (const t of ['salut tout le monde', 'lol', '8', 'beau t-shirt']) assert.equal(l(t), null, t);
});
test('de la commande au camion, avec le robot aux cartons', () => {
  const u = new Usine(); const c = u.commande({ nom: 'DY28', cle: 'dy', type: 'idee', texte: 'castor' });
  assert.equal(u.actuelle, null, 'rien à l’écran avant l’accord du collègue'); u.accepte(c.id); assert.equal(u.actuelle.nom, 'DY28');
  assert.ok(u.op({ t: 'cire', c: '#ff0000', e: 0.02, p: [0.4, 0.4] })); assert.ok(u.op({ t: 'suite', p: [0.5, 0.5] })); assert.equal(u.dessin.ops[0].p.length, 4);
  const id = u.dessin.id; u.decroche(1); assert.equal(u.op({ t: 'trait', p: [0, 0] }), null); u.pose(); u.note('a', 8); u.note('b', 10); u.note('a', 6);
  const e = avance(u, 30), x = e.find(v => v.k === 'expedie'); assert.equal(x.nom, 'DY28'); assert.equal(x.note, 8); assert.equal(x.id, id); assert.equal(e.filter(v => v.k === 'machine').length, 3); assert.equal(u.dessins.get(id).ops.length, 1);
});
test('le collègue au clavier : mauvaise touche refusée, bonne séquence acceptée', () => {
  const u = new Usine(); u.robot2 = false; u.pose(); avance(u, 20); const p = u.poste; assert.ok(p); avance(u, 5); assert.equal(p.etape, 0);
  const bon = 'SML'.indexOf(p.taille) + 1; assert.equal(u.touche(String(bon % 3 + 1)), false); assert.ok(u.touche(String(bon))); for (let i = 0; i < 3; i++) u.touche('espace'); for (const l of p.code) assert.ok(u.touche(l.toLowerCase())); assert.ok(u.touche('entree')); assert.equal(u.livres, 1);
});
test('les cadeaux accélèrent le tapis et montent le niveau, sans changer l’ordre des commandes', () => {
  const u = new Usine(), v = new Usine(); u.pose(); v.pose(); u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x' }); u.commande({ nom: 'B', cle: 'b', type: 'idee', texte: 'x' });
  u.cadeau('B', 200); avance(u, 4); avance(v, 4); assert.ok(u.chemises[0].s > v.chemises[0].s * 2); assert.equal(u.niveau, 1); assert.deepEqual(u.commandes.map(c => c.nom), ['A', 'B']);
});
test('plusieurs t-shirts font la file sans se dépasser', () => { const u = new Usine(); u.robot2 = false; u.pose(); u.pose(); u.pose(); avance(u, 40); const s = u.chemises.map(c => c.s); assert.ok(s[0] > s[1] && s[1] > s[2]); });
test('réalisme : gratuit = crayon de cire, les pièces de la personne débloquent ses outils', () => {
  const u = new Usine(), cire = { t: 'cire', p: [0.5, 0.5] }, aero = { t: 'aero', p: [0.5, 0.5] };
  u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x', accepte: true }); assert.ok(u.op(cire)); assert.equal(u.op(aero), null);
  u.cadeau('A', 499, 'a'); assert.equal(u.real, 2); assert.equal(u.op(aero), null); u.cadeau('C', 1, 'c'); assert.equal(u.real, 3, 'les pièces de tout le monde s’additionnent'); assert.ok(u.op(aero)); u.cadeau('B', 1000, 'b');
  u.commande({ nom: 'B', cle: 'b', type: 'idee', texte: 'y', accepte: true }); assert.equal(u.commandes[0].real, 4, 'don reçu avant la commande'); u.pose(); assert.equal(u.actuelle.nom, 'B');
  u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'z' }); assert.equal(u.commandes[0].real, 0, 'un nouveau t-shirt repart gratuit');
});
test('un coup de pinceau louche est refusé', () => {
  for (const o of [null, {}, { t: 'photo', u: 'http://x', x: 0, y: 0 }, { t: 'photo', u: '/avatar/../x', x: 0, y: 0 }, { t: 'trait', p: [1] }, { t: 'trait', p: ['a', 1] }, { t: 'etampe', i: 99, x: 0, y: 0 }]) assert.equal(nettoie(o), null);
  assert.equal(nettoie({ t: 'trait', c: 'url(x)', p: [0, 0] }).c, '#000000');
});
test('pochoirs : seulement pour les t-shirts des personnes qui donnent, et le carton s’enlève avant le tapis', () => {
  const u = new Usine(), p = (i, x = {}) => ({ t: 'pochoir', i, x: 0.5, y: 0.5, e: 0.4, ...x }); u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x', accepte: true });
  assert.equal(u.op(p(0)), null); u.cadeau('A', 10, 'a'); assert.ok(u.op(p(3))); assert.equal(u.op(p(4)), null); assert.ok(u.op(p(16)), 'beigne'); assert.equal(u.op(p(17)), null); assert.ok(u.op(p(30)), 'casse-croûte'); assert.equal(u.op(p(31)), null); assert.ok(u.op(p(44)), 'renard'); assert.equal(u.op(p(45)), null); assert.equal(u.op(p(54)), null); assert.equal(u.op(p(undefined, { u: '/avatar/a1' })), null); u.cadeau('A', 90, 'a'); assert.ok(u.op(p(7))); assert.ok(u.op(p(undefined, { u: '/avatar/a1' }))); assert.equal(u.op(p(undefined, { u: 'http://x' })), null);
  const d = u.dessin; u.decroche(1); assert.equal(d.ops.at(-1).i, -1); u.pose(); assert.equal(d.ops.filter(o => o.i === -1).length, 1);
});
test('emballage cadeau : une étape de plus pour ceux qui donnent, aucune pour les autres', () => {
  for (const [pieces, reste] of [[0, null], [100, 2]]) { const u = new Usine(); u.robot2 = false; u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x', accepte: true }); if (pieces) u.cadeau('A', pieces, 'a'); u.pose(); avance(u, 20); const p = u.poste; u.touche(String('SML'.indexOf(p.taille) + 1)); for (let i = 0; i < 3; i++) u.touche('espace'); assert.equal(p.etape, pieces ? 1.5 : 2); if (pieces) { assert.equal(u.touche('3'), false, 'papier pas débloqué'); assert.ok(u.touche(String(reste))); } for (const l of p.code) u.touche(l); u.touche('entree'); assert.equal(u.livres, 1); }
  const r = new Usine(); r.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x', accepte: true }); r.cadeau('A', 1000, 'a'); r.pose(); avance(r, 30); assert.equal(r.livres, 1, 'le robot sait emballer');
});
test('cadeaux : commande écrite à la main reconnue par le nom', () => {
  const u = new Usine(); u.commande({ nom: 'DY28', cle: '', type: 'idee', texte: 'x', accepte: true }); u.cadeau('dy28', 6, 'compte'); u.cadeau('dy28', 4, 'compte'); assert.equal(u.real, 1); assert.equal(u.actuelle.pieces, 10);
  assert.deepEqual(u.dessin.mains, ['dy28']); assert.equal(u.dessin.fini, 1); assert.equal(u.op({ t: 'photo', u: '/avatar/a1', x: 0.5, y: 0.5, e: 0.3 }), null, 'outil photo enlevé');
});
test('cadeaux TikTok : rafale, gros cadeau, et combo sans doublon', () => {
  const c = new CompteurCadeaux(), g = (n, fin, id = 'g1') => ({ user: { uniqueId: 'u', nickname: 'U' }, giftDetails: { giftName: 'Rose', diamondCount: 1, giftType: 1 }, giftId: 5655, repeatCount: n, repeatEnd: fin, groupId: id }); let t = 0; for (const [n, f] of [[1, 0], [4, 0], [10, 0], [10, 1]]) t += c.lire(g(n, f)).nouveaux; assert.equal(t, 10); t = 0; for (const [n, f] of [[1, 0], [2, 1]]) t += c.lire(g(n, f, 'g2')).nouveaux; assert.equal(t, 2);
  const gros = c.lire({ user: { uniqueId: 'u' }, giftDetails: { giftName: 'Galaxy', diamondCount: 1000, giftType: 2 }, giftId: 1, repeatCount: 1, repeatEnd: 1 }); assert.equal(gros.nouveaux * gros.pieces, 1000);
});
test('la magie : sans commande, le cadeau embellit le t-shirt en cours ; avec une commande en attente, il va au sien', () => {
  const u = new Usine(); u.cadeau('X', 1, 'x'); assert.deepEqual([u.dessin.fini, u.dessin.mains], [0, ['X']]); u.cadeau('Y', 99, 'y'); assert.equal(u.dessin.fini, 2); assert.deepEqual(u.dessin.mains, ['X', 'Y']);
  u.commande({ nom: 'Z', cle: 'z', type: 'idee', texte: 'z', accepte: true }); assert.equal(u.actuelle.nom, 'Z'); assert.equal(u.real, 2, 'la magie déjà là compte pour les outils');
  u.commande({ nom: 'W', cle: 'w', type: 'idee', texte: 'w', accepte: true }); u.cadeau('W', 500, 'w'); assert.equal(u.dessin.fini, 2); u.pose(); assert.equal(u.actuelle.nom, 'W'); assert.deepEqual([u.dessin.fini, u.dessin.pieces, u.dessin.mains], [3, 500, ['W']]);
});
test('un redémarrage reprend la partie où elle était', () => {
  const u = new Usine(); u.commande({ nom: 'A', cle: 'a', type: 'idee', texte: 'x', accepte: true }); u.commande({ nom: 'B', cle: 'b', type: 'idee', texte: 'y', accepte: true }); u.op({ t: 'cire', p: [0.5, 0.5] }); u.pose(); u.cadeau('B', 200, 'b'); u.note('q', 9); avance(u, 2);
  const v = new Usine(); assert.ok(v.restaure(JSON.parse(JSON.stringify(u.sauve())))); assert.equal(v.points, u.points); assert.equal(v.actuelle.nom, 'B'); assert.equal(v.dessin.fini, 2); assert.equal(v.dessin.id, u.dessin.id); assert.ok(v.id > v.dessin.id); avance(v, 30); assert.equal(v.livres, 1); assert.equal(v.restaure({ dessins: [], dessin: 1 }), false);
});

test('un message renvoyé par TikTok après une reconnexion ne compte qu’une fois', () => {
  const v = new DejaVus(), m = (id, n, fin) => ({ common: { msgId: id }, repeatCount: n, repeatEnd: fin });
  assert.ok(v.neuf(m('1'))); assert.ok(!v.neuf(m('1'))); assert.ok(v.neuf(m('2', 1, 0))); assert.ok(v.neuf(m('2', 5, 1)), 'rafale'); assert.ok(!v.neuf(m('2', 5, 1)));
  const apres = new DejaVus(JSON.parse(JSON.stringify(v.liste()))); assert.ok(!apres.neuf(m('1')), 'gardé au redémarrage'); assert.ok(apres.neuf(m('3'))); assert.ok(apres.neuf({}) && apres.neuf({}), 'sans numéro');
});

test('mission moto : livrer, voter le décor, partager, revenir à l’atelier', () => {
  let g = 7; const h = () => (g = (g * 16807) % 2147483647) / 2147483647, u = new Usine({ hasard: h }); assert.ok(u.partEnMission(['MIA', 'LÉO'], { duree: 60 })); assert.ok(!u.partEnMission()); const m = u.mission; assert.equal(m.maisons[0].nom, 'MIA');
  assert.equal(m.lance([0, 1.5, 0], [3, 1, 0]), null, 'pas avant le départ'); u.geant([0, 1.6, 0, 0, 0, 0, 1], [null, null]); for (let i = 0; i < 60 * 4.2; i++) { u.geant([0, 1.6, 0, 0, 0, 0, 1], [null, null]); u.pas(1 / 60); } assert.equal(m.phase, 'route');
  while (m.maisons[0].s - m.s > 10) { u.geant([0, 1.6, 0, 0, 0, 0, 1], [null, null]); u.pas(1 / 60); } const c = m.maisons[0].c; assert.equal(m.lance([0, 1.5, -0.3], [-c * 4, 1, 3]).m, 0, 'dans le mauvais sens'); for (let i = 0; i < 10; i++) m.pas(1 / 60); assert.equal(m.lance([0, 1.5, -0.3], [c * 4, 1, -5]).m, m.maisons[0].id); const p0 = u.points; for (let i = 0; i < 80; i++) u.pas(1 / 60); assert.equal(m.livres, 1); assert.equal(u.points, p0 + 10);
  assert.ok(m.vote('a', 'lune')); assert.ok(!m.vote('a', 'mars')); assert.equal(lisDecor('La FORÊT svp'), 'foret'); assert.equal(lisDecor('allo'), null); const r = m.reste; u.partage('ZOÉ'); assert.ok(m.reste > r + 4); assert.ok(m.file.some(f => f.nom === 'ZOÉ' && f.or) || m.maisons.some(x => x.nom === 'ZOÉ' && x.or));
  for (let i = 0; i < 60 * 90 && u.mission; i++) { u.t += 5; u.pas(1 / 60); } assert.equal(u.mission, null); assert.equal(m.decors[1], 'lune'); assert.ok(m.livres > 10, 'le robot livre'); u.partage('ZOÉ'); assert.equal(u.partages, 1);
});

test('mission moto : les surprises à partir de 200 pièces', () => {
  const pas = (m, s) => { for (let i = 0; i < s * 60; i++) m.pas(1 / 60); }, neuf = () => { const m = new Mission({ hasard: () => 0.9 }); pas(m, 4.2); return m; }, prend = m => m.evts.splice(0).filter(e => ['m-surprise', 'm-effet', 'm-libre'].includes(e.k)).map(e => e.k.slice(2) + ':' + e.e).join(' ');
  assert.equal(effetsDe(199).length, 0); assert.deepEqual([200, 299, 300, 500, 999, 1000].map(n => effetsDe(n)[0].k), ['gel', 'gel', 'sirop', 'boost', 'boost', 'totale']); assert.equal(effetsDe(200, 'boost')[0].k, 'boost'); assert.equal(effetsDe(700, 'piege').length, 2); assert.equal(lisCamp('Piège !'), 'piege'); assert.equal(lisCamp('allo'), null);
  let m = neuf(); m.bonus('cadeau', 'KIM', 199, 'k'); assert.equal(m.nitro, 0, 'pas de boost sous 200'); pas(m, 1); assert.equal(m.effet, null); m.bonus('cadeau', 'KIM', 1, 'k'); m.bonus('cadeau', 'LEO', 500, 'l'); pas(m, 1); assert.equal(m.effet.k, 'gel'); assert.ok(m.v > 5, 'la boîte arrive d’abord'); pas(m, 2); const r = m.reste; assert.ok(m.v < 0.2, 'gelé'); assert.equal(m.lance([0, 1.5, 0], [4, 1, -4]), null); pas(m, 1); assert.equal(m.reste, r, 'le chrono attend'); pas(m, 8); assert.ok(m.v > 12, 'le boost attendait son tour'); assert.ok(m.livres > 0, 'les colis partent seuls'); assert.equal(prend(m), 'surprise:gel effet:gel libre:gel surprise:boost effet:boost');
  m = neuf(); m.bonus('cadeau', 'KIM', 200, 'k'); pas(m, 2.9); for (let i = 0; i < 40; i++) m.secoue([[0, i % 2 * 0.15, 0], [0, i % 2 * 0.15, 0]]); pas(m, 0.1); assert.match(prend(m), /libre:gel/, 'secouer casse la glace');
  m = neuf(); m.reste = 0.5; m.bonus('cadeau', 'KIM', 300, 'k'); pas(m, 6); assert.equal(m.phase, 'route', 'la fin attend la surprise'); pas(m, 4); assert.equal(m.phase, 'arrivee');
});

test('Saint-T Sports : trois manches, votes, cadeaux, record', () => {
  let g = 11; const h = () => (g = (g * 16807) % 2147483647) / 2147483647, u = new Usine({ hasard: h }); u.j1.vu = -99; assert.ok(u.joue({ noms: ['MIA'], reglages: { duree: 30, dureeMax: 60 } })); assert.ok(!u.partEnMission()); const s = u.sport, av = n => { for (let i = 0; i < n * 60 && u.sport; i++) { u.t += 5; u.pas(1 / 60); } };
  av(6); assert.equal(s.phase, 'jeu'); assert.ok(s.vote('a', 'baseball')); assert.ok(!s.vote('a', 'quilles'), 'déjà fait'); assert.equal(lisSport('vas-y BASEBALL'), 'baseball'); assert.equal(lisSport('allo'), null);
  const r = s.reste; u.cadeau('ZOÉ', 1); assert.ok(s.places.some(p => p.nom === 'ZOÉ' && p.vip)); assert.ok(!s.geant); u.cadeau('ZOÉ', 100); assert.ok(s.geant); assert.equal(s.multi, 2); assert.equal(Math.round(s.reste - r), 30, '101 pièces remplissent deux coffres');
  av(71); assert.equal(s.sport, 'baseball', 'choix du chat'); assert.ok(s.records.quilles > 0); av(200); assert.equal(u.sport, null); assert.ok(s.records.boxe > 0 && s.records.baseball > 0); assert.equal(s.total, u.points - 101, 'les points vont à l’usine'); assert.ok(u.records.boxe);
});
test('Saint-T Sports : les vrais gestes', () => {
  const m = (x, y, z) => [x, y, z, 0, 0, 0, 1, 0], pas = (s, n = 1) => { for (let i = 0; i < n; i++) s.pas(1 / 30); }, b = new Sport({ premier: 'boxe' }); b.phase = 'jeu'; b.boxe.garde = 'haut'; b.boxe.gardeT = b.boxe.coupT = 99; const T = [0, 1.6, 0, 0, 0, 0, 1];
  for (let i = 0; i < 6; i++) { pas(b); b.bouge(T, [null, m(0.1, 1.12, -0.3 - i * 0.12)]); } assert.ok(b.points > 0, 'un crochet au ventre'); const p = b.points; pas(b, 12); for (let i = 0; i < 6; i++) { pas(b); b.bouge(T, [m(0, 1.6, -0.3 - i * 0.12), null]); } assert.equal(b.points, p, 'la garde bloque');
  b.taille = 1.6; b.boxe.coup = { t: 0.05, c: 1 }; b.bouge([0.3, 1.6, 0, 0, 0, 0, 1], [null, null]); pas(b, 3); assert.equal(b.points, p + 3, 'esquive'); b.boxe.coup = { t: 0.05, c: 1 }; b.bouge(T, [null, null]); pas(b, 3); assert.equal(b.points, p + 1, 'touché');
  const q = new Sport({ premier: 'quilles' }); q.phase = 'jeu'; assert.ok(!q.lance([0, 0.6, 0], [0, 0, 2]), 'vers l’arrière'); assert.ok(q.lance([0.08, 0.6, -0.4], [0, 0, -4])); pas(q, 90); assert.ok(q.points >= 3 || q.quilles.some(k => k.bas));
  const k = new Sport({ premier: 'baseball', hasard: () => 0.5 }); k.phase = 'jeu'; pas(k, 32); let n = 0; for (let i = 0; i < 60 && !n; i++) { pas(k); const z = k.balle?.z ?? -9, a = z > -1.6 ? (z + 1.6) * 1.6 : 0; k.bouge(T, [null, m(0.75 - a * 0.7, 0.75, -0.15)]); n = k.points; } assert.ok(n > 0, 'le bâton touche la balle');
});
test('la douane : lois du chat, avis, tampons, cadeaux sans passe-droit', () => {
  assert.equal(lisLoi('Dans cette ville, il pleut de la poutine !!'), 'il pleut de la poutine'); assert.equal(lisLoi('DANS CETTE VILLE les chats dansent'), 'les chats dansent'); assert.equal(lisLoi('Tout le monde a un castor'), 'tout le monde a un castor'); for (const x of ['allo la gang ça va', 'salut', 'dans cette ville', 'dans cette ville va sur www.x.com', 'dans cette ville appelle 514 555 1234', 'on dort']) assert.equal(lisLoi(x), null, x);
  assert.deepEqual(lisDemande('je veux entrer'), { texte: 'je veux entrer', loi: 0 }); assert.equal(lisDemande('allo').texte, 'allo'); for (const x of ['je suis avec ta mère', 'allo ta sœur', 'boise la']) assert.equal(lisDemande(x), null, x); assert.equal(lisDemande('va sur www.x.com vite'), null);
  assert.equal(lisAvis('OUI!!'), 'oui'); assert.equal(lisAvis('Refusé'), 'non'); assert.equal(lisAvis('nono le robot'), null); assert.deepEqual(effetDe('il pleut de la poutine'), { k: 'pluie', i: 12 }); assert.equal(effetDe('les chats dansent').k, 'danse');
  const u = new Usine({ hasard: () => 0.5 }), T = [0, 1.6, 0, 0, 0, 0, 1], M = y => [0.05, y, -0.45, 0, 0, 0, 1, 0]; let b = [null, null]; const av = s => { for (let i = 0; i < s * 60 && u.douane; i++) { u.geant(T, b); u.pas(1 / 60); } }; av(0.1); assert.ok(u.ouvreDouane({ repos: 45 })); const d = u.douane; assert.ok(!u.joue()); assert.ok(!u.partEnMission());
  assert.ok(d.entre({ nom: 'MIA', cle: 'm', texte: 'les chats dansent' })); assert.ok(!d.entre({ nom: 'MIA', cle: 'm', texte: 'encore moi ici' })); assert.ok(d.entre({ nom: 'LEO', cle: 'l', texte: 'il neige du café' })); u.cadeau('LEO', 1000, 'l'); assert.equal(d.file[0].nom, 'MIA', 'un cadeau ne fait pas passer devant'); assert.equal(d.reg.statue, 'LEO');
  av(6.9); assert.equal(d.v.nom, 'MIA'); assert.equal(d.v.e, 'attend'); assert.ok(d.avis('x', 'non')); for (let y = 1.4; y > 1.0; y -= 0.012) { u.geant(T, [null, M(y)]); u.geant(T, [null, M(y - 0.006)]); u.pas(1 / 60); u.pas(1 / 60); } assert.equal(d.v.e, 'attend', 'un geste lent ne tamponne rien'); const pts = u.points; const coup = i => { for (const y of [1.4, 1.32, 1.24, 1.16, 1.08, 1.0]) { b = [null, null]; b[i] = M(y); u.geant(T, b); for (let k = 0; k < 2; k++) u.pas(1 / 60); } b = [null, null]; }; coup(1); assert.equal(d.v.e, 'oui'); assert.equal(u.points, pts + 5, 'le tampon donne ses points'); assert.ok(d.reg.habitants.includes('MIA')); assert.equal(d.effet.k, 'danse');
  av(6); assert.equal(d.v.nom, 'LEO'); coup(0); assert.equal(d.v.e, 'non'); assert.equal(d.reg.non, 1); assert.ok(!d.entre({ nom: 'MIA', cle: 'm', texte: 'encore moi ici' }), 'une pause entre deux demandes'); av(7.5); assert.equal(d.v, null, 'personne en file : aucun texte inventé'); assert.ok(d.entre({ nom: 'ZOÉ', cle: 'z', texte: 'salut la gang', loi: 0 })); av(3); d.avis('a', 'non'); av(26); assert.equal(d.reg.non, 2, 'trop long : le chat décide');
  d.fini(); av(7); assert.equal(u.douane, null); assert.ok(u.points > 1000); const w = new Usine(); w.restaure(JSON.parse(JSON.stringify(u.sauve()))); assert.equal(w.registre.non, 2, 'le registre reste après un redémarrage');
});
