import test from 'node:test';
import assert from 'node:assert/strict';
import { Train, lisMot, palierDe, REGLAGES } from './src/train.mjs';

const roule = (t, s, fn) => { for (let i = 0; i < s * 10; i++) { fn?.(i); t.avance(0.1); } };
const neuf = (o = {}) => new Train({ hasard: () => 0.9, ...o });

test('mots du chat', () => {
  assert.deepEqual(lisMot('1'), { voie: 1 }); assert.deepEqual(lisMot(' 2 !'), { voie: 2 }); assert.deepEqual(lisMot('voie 2'), { voie: 2 });
  assert.equal(lisMot('12'), null); assert.equal(lisMot('10'), null); assert.equal(lisMot('salut'), null);
  assert.deepEqual(lisMot('TCHOU TCHOUUU'), { mot: 'tchou' }); assert.deepEqual(lisMot('Swing la bacaisse'), { mot: 'swing' }); assert.deepEqual(lisMot('OUSTE!'), { mot: 'ouste' });
});
test('paliers', () => { assert.deepEqual([1, 5, 10, 30, 99, 100, 999, 1000, 5000].map(palierDe), ['accelere', 'freine', 'toit', 'sirop', 'sirop', 'pont', 'pont', 'aurore', 'aurore']); });
test('personne ne joue : le train ne tombe jamais', () => { const t = neuf(); roule(t, 1800); assert.ok(t.d > 1500, `d=${t.d}`); assert.ok(!t.vide().some(e => e.type === 'chute')); });
test('une personne qui tape garde le train en vie, un petit groupe avance plus vite', () => {
  const a = neuf(), b = neuf(); roule(a, 300, i => i % 10 === 0 && a.jaime('a', 'A', 6)); roule(b, 300, i => i % 10 === 0 && b.jaime('a', 'A', 14));
  assert.ok(a.carnet.record > 1200, `a=${a.carnet.record}`); assert.ok(b.carnet.record > a.carnet.record * 1.3, `b=${b.carnet.record}`);
});
test('le sabotage peut faire tomber le train, puis il repart avec ses wagons', () => {
  const t = neuf(); t.abonne('z', 'Zoé'); let chute = false;
  for (let i = 0; i < 4000 && !chute; i++) { if (i % 20 === 0) t.cadeau('m', 'Max', 1); t.avance(0.1); chute = t.chute > 0; }
  assert.ok(chute); roule(t, REGLAGES.CHUTE_DUREE + 1); assert.equal(t.chute, 0); assert.ok(t.d < 20); assert.equal(t.wagons[0].nom, 'Zoé');
});
test('fourche : le vote décide, le piège coûte sans tuer, le secret reste secret', () => {
  for (const [voie, type] of [[1, 'bonne-voie'], [2, 'piege']]) {
    const t = neuf(); let vu; const evts = [];
    for (let i = 0; i < 3000 && !evts.some(e => ['piege', 'bonne-voie'].includes(e.type)); i++) {
      if (t.fourche && !vu) { vu = 1; t.chat('x', 'X', String(3 - voie)); t.chat('x', 'X', String(voie)); assert.equal(t.compteVotes()[voie - 1], 1); assert.equal(t.etat().fourche.piege, 0); }
      t.jaime('x', 'X', 1); t.avance(0.1); evts.push(...t.vide());
    }
    assert.ok(evts.some(e => e.type === type), type); assert.ok(t.rails > 0);
  }
});
test('sirop : les rails ne baissent plus', () => { const t = neuf(); t.cadeau('a', 'A', 30); roule(t, 10); assert.equal(t.rails, 120); });
test('raton : OUSTE le chasse, sinon il vole', () => {
  const t = neuf(); let r = 0; roule(t, 600, () => { if (t.raton.reste && !r) { r = 1; for (const c of 'abc') t.chat(c, c, 'ouste'); } }); assert.ok(t.vide().some(e => e.type === 'raton-parti'));
  const u = neuf(); roule(u, 600, i => i % 10 === 0 && u.jaime('a', 'A', 8)); assert.ok(u.vide().some(e => e.type === 'raton-vole'));
});
test('abonné une seule fois, but atteint = party', () => { const t = neuf(); t.abonne('a', 'A'); t.abonne('a', 'A'); assert.equal(t.abonnes, 1); for (let i = 0; i < 19; i++) t.abonne('u' + i, 'U'); assert.ok(t.party > 0); assert.equal(t.wagons.length, REGLAGES.MAX_WAGONS); });
test('revenir un autre jour = wagon d’argent, puis d’or', () => {
  let h = new Date(2026, 11, 27, 20).getTime(); const carnet = {}; let t = neuf({ carnet, horloge: () => h }); t.chat('a', 'A', 'allo'); assert.equal(t.wagons.length, 0);
  for (const g of ['argent', 'or']) { h += 864e5; t = neuf({ carnet: JSON.parse(JSON.stringify(t.carnet)), horloge: () => h }); t.chat('a', 'A', 'allo'); t.chat('a', 'A', 'allo'); assert.equal(t.wagons[0].genre, g); }
});
test('reprise après un redémarrage', () => { const t = neuf(); t.abonne('a', 'A'); t.cadeau('b', 'B', 10, 2); roule(t, 30); const u = neuf({ carnet: t.carnet, reprise: JSON.parse(JSON.stringify(t.sauve())) }); assert.equal(u.d, t.d); u.abonne('a', 'A'); assert.equal(u.abonnes, 1); assert.equal(u.roi.pieces, 20); roule(u, 60); });
test('messages Euler (v1 et v2) → jeu', async () => {
  const { Live } = await import('./src/evenements.mjs'); const t = neuf(), l = new Live(t); let n = 1;
  const v2 = (type, x, key) => ({ type: `Webcast${type}Message`, data: { common: { msgId: String(n++), displayText: key && { key } }, ...x } });
  const zoe = { user: { displayId: 'zoe', nickname: 'Zoé' } }, max = { user: { uniqueId: 'max', nickname: 'Max' } };
  const m = v2('Chat', { ...zoe, content: 'TCHOU TCHOU' }); l.euler({ messages: [m, m] }); assert.equal(t.rails, 123);
  l.euler({ messages: [v2('Like', { ...max, likeCount: 12 }), v2('Social', max, 'pm_main_follow_message_viewer_2'), v2('Social', max, 'pm_mt_guidance_share')] }); assert.equal(t.rails, 123 + 12 + 15 + 20); assert.equal(t.wagons[0].nom, 'Max');
  l.euler({ type: 'WebcastSocialMessage', data: { event: { msgId: '99', eventDetails: { displayType: 'pm_main_follow_message_viewer_2' } }, ...zoe } }); assert.equal(t.abonnes, 2);
  for (const [r, f] of [[1, 0], [3, 0], [3, 1]]) l.euler({ messages: [v2('Gift', { ...zoe, giftId: 5, groupId: '7', repeatCount: r, repeatEnd: f, giftDetails: { giftName: 'Rose', diamondCount: 1, giftType: 1 } })] }); assert.equal(t.roi.pieces, 3);
  l.euler({ messages: [v2('Member', zoe), { type: 'roomInfo', data: {} }, null] }); l.calme(); l.euler({ messages: [v2('Gift', { ...max, giftId: 9, repeatCount: 1, repeatEnd: 1, giftDetails: { giftName: 'Galaxy', diamondCount: 1000, giftType: 2 } })] }); assert.equal(t.aurore, 0);
});
