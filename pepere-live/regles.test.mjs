import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
const lis = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const { trouve, points, duree, donneLettre, DICTONS, DIRE } = new Function(lis('src/dictons.js') + lis('src/regles.js') + ';return{trouve,points,duree,donneLettre,DICTONS,DIRE}')();
const d = m => DICTONS.find(x => x[1] === m);
test('les bonnes réponses passent, avec accents, phrase ou petite faute', () => { for (const [t, m] of [['bûche', 'BUCHE'], ['BUCHE!!', 'BUCHE'], ['tire toi une buche', 'BUCHE'], ['cœur', 'COEUR'], ['coeur ❤️', 'COEUR'], ['pattate', 'PATATE'], ['siaux', 'SIAUX'], ['Éléphant', 'ELEPHANT'], ['s a p i n', 'SAPIN'], ['3', 'TROIS']]) assert.ok(trouve(t, d(m)), t); });
test('les mauvaises ne passent pas', () => { for (const [t, m] of [['allo', 'BUCHE'], ['', 'SAPIN'], ['lapin', 'PAIN'], ['chien', 'CHAT'], ['😂', 'POT'], ['por', 'POT']]) assert.ok(!trouve(t, d(m)), t); });
test('chaque expression est complète, unique, et ne dit pas sa réponse', () => { const vus = new Set(); for (const x of DICTONS) { assert.match(x[1], /^[A-Z]{2,9}$/); assert.ok(x[3]); const k = x[0] + x[1]; assert.ok(!vus.has(k)); vus.add(k); if (x[1] !== 'BEURRE') assert.ok(!trouve(x[0], x), x[0]); } });
test('points, temps et lettres', () => { assert.deepEqual([0, 1, 2, 3].map(r => points(r)), [10, 8, 6, 4]); assert.equal(points(0, 5), 50); assert.equal(duree(1), 30); assert.equal(duree(99), 18); const v = new Set(); while (donneLettre('SAPIN', v)); assert.equal(v.size, 4); });
test('chaque phrase a sa voix', () => { for (const id of [...DICTONS.map((_, i) => 'd' + i), ...Object.keys(DIRE)]) assert.ok(existsSync(new URL(`../pepere/voix/${id}.mp3`, import.meta.url)), id); });
