import test from 'node:test';
import assert from 'node:assert/strict';
import { Moteur } from './moteur.mjs';
import { CompteurCadeaux, pseudo } from './tiktok.mjs';

const avance = (m, s) => { const e = []; for (let i = 0; i < s * 60; i++) { m.pas(1 / 60); e.push(...m.image().evts); } return e; };

test('deux robots gagnent le niveau 1, puis le niveau 2 commence', () => {
  const m = new Moteur(); m.nouvelle(1);
  const e = avance(m, 200);
  assert.ok(e.some(x => x.k === 'victoire')); assert.ok(e.some(x => x.k === 'boss')); assert.ok(m.niveau >= 2);
});
test("l'écran d'attente ne démarre jamais une partie tout seul", () => {
  const m = new Moteur(); m.attente(); avance(m, 300); assert.equal(m.phase, 'attente');
});
test('sans personne et sans robot, la partie finit au bout du temps', () => {
  const m = new Moteur({ reglages: { dureeManche: 20 } }); m.robot1 = m.robot2 = false; m.nouvelle(1);
  const e = avance(m, 25); assert.ok(e.some(x => x.k === 'fin')); assert.equal(m.phase, 'fin'); avance(m, 20); assert.equal(m.phase, 'attente');
});
test('un humain attrape puis lance un cadeau au traîneau', () => {
  const m = new Moteur({ hasard: () => 0.5 }); m.robot2 = false; m.nouvelle(1);
  const tete = { x: 0, y: 1.6, z: 0, q: [0, 0, 0, 1] };
  let pris = false, z = 0, livre = false;
  for (let i = 0; i < 60 * 12 && !livre; i++) {
    const it = m.items[0]; let main = { x: 0.3, y: 1.2, z: -0.4, f: false };
    if (it && !pris && it.y < 1.5 && it.etat === 'chute') main = { x: it.x, y: it.y, z: it.z, f: true };
    if (m.j1.mains[1].tient) { pris = true; z += 1 / 60 * 2; main = { x: 0.2, y: 1.4, z: -0.2 - z, f: z < 0.4 }; }
    m.poseGeant({ tete, mains: [null, main] }); m.pas(1 / 60);
    livre = m.image().evts.some(e => e.k === 'livre');
  }
  assert.ok(pris); assert.ok(livre); assert.equal(m.j1.mode, 'casque');
});
test('les cadeaux du live tombent avec le nom du donateur', () => {
  const m = new Moteur(); m.nouvelle(1); m.cadeauLive('DY28', 1000); avance(m, 2);
  assert.ok(m.items.some(i => i.nom === 'DY28' && i.g === 'mega'));
});
test('rafale TikTok : chaque cadeau compte une seule fois (v1 et v3)', () => {
  const c = new CompteurCadeaux(), u = { uniqueId: 'dy', nickname: 'DY28' };
  const l = (n, fin, g) => c.lire({ user: u, giftId: 5, groupId: g, repeatCount: n, repeatEnd: fin, giftDetails: { giftName: 'Rose', diamondCount: 1 } }, 1000).nouveaux;
  assert.deepEqual([l(1, 0, 'a'), l(3, 0, 'a'), l(3, 1, 'a'), l(1, 0, 'b')], [1, 2, 0, 1]);
  const v3 = c.lire({ user: { displayId: 'x', nickname: 'Océ' }, gift: { id: 9, name: 'Galaxie', diamondCount: 1000 }, count: 1 });
  assert.deepEqual(v3, { nom: 'Océ', cadeau: 'Galaxie', pieces: 1000, nouveaux: 1 });
});
test('deux gros cadeaux identiques de suite comptent pour deux', () => {
  const c = new CompteurCadeaux(), d = { user: { displayId: 'x' }, giftId: 7, repeatCount: 1, groupId: '0', gift: { type: 2, name: 'Galaxie', diamondCount: 1000 } };
  assert.deepEqual([c.lire(d, 1).nouveaux, c.lire(d, 900).nouveaux], [1, 1]);
});
test('pseudo : coupé et filtré', () => {
  assert.equal([...pseudo({ user: { nickname: 'a'.repeat(40) } })].length, 15);
  assert.equal(pseudo({ user: { nickname: 'hitler88' } }), 'Un villageois');
});
